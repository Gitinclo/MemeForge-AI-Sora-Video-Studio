import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { Request, Response, NextFunction, RequestHandler } from 'express';
import { fetchWithTimeout } from './securityMiddleware';

export interface VerifiedStudioAuth {
  authenticated: boolean;
  mode: 'verified' | 'guest';
  uid?: string;
  email?: string;
  emailVerified?: boolean;
}

export interface AuthenticatedStudioRequest extends Request {
  studioAuth?: VerifiedStudioAuth;
}

const GOOGLE_SECURETOKEN_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

interface CertCache {
  certs: Record<string, string>;
  expiresAtMs: number;
}

let cachedGoogleCerts: CertCache | null = null;

function decodeBase64UrlToBuffer(segment: string): Buffer {
  const padded = segment.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export function resolveFirebaseProjectId(): string {
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PROJECT_ID.trim()) {
    return process.env.FIREBASE_PROJECT_ID.trim();
  }
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { projectId?: string };
      if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
        return parsed.projectId;
      }
    }
  } catch {
    // Fallback to empty string when no config exists
  }
  return '';
}

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (cachedGoogleCerts && cachedGoogleCerts.expiresAtMs > now) {
    return cachedGoogleCerts.certs;
  }

  const res = await fetchWithTimeout(GOOGLE_SECURETOKEN_CERTS_URL, { method: 'GET' }, 8_000);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public signing certificates (HTTP ${res.status})`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const maxAgeSec = maxAgeMatch ? Math.max(60, Number.parseInt(maxAgeMatch[1], 10)) : 3600;
  const certs = (await res.json()) as Record<string, string>;

  cachedGoogleCerts = {
    certs,
    expiresAtMs: now + maxAgeSec * 1000,
  };
  return certs;
}

export interface VerifyFirebaseTokenOptions {
  projectId: string;
  getPublicKeys?: () => Promise<Record<string, string>>;
  nowSec?: number;
}

export interface VerifiedTokenClaims {
  uid: string;
  email?: string;
  emailVerified: boolean;
}

/**
 * Cryptographically verifies a Firebase ID token (RS256) against Google's
 * SecureToken X.509 certificates (no Admin SDK IAM required; works on both
 * Starter Tier and user-owned Firebase projects).
 */
export async function verifyFirebaseIdToken(
  token: string,
  options: VerifyFirebaseTokenOptions
): Promise<VerifiedTokenClaims> {
  const { projectId, getPublicKeys = fetchGooglePublicCerts } = options;
  if (!projectId) {
    throw new Error('Firebase project ID is not configured for token verification.');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT token.');
  }

  const [headerB64, payloadB64, sigB64] = parts;
  const header = JSON.parse(decodeBase64UrlToBuffer(headerB64).toString('utf-8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(decodeBase64UrlToBuffer(payloadB64).toString('utf-8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported Firebase token signing algorithm.');
  }

  const nowSec = options.nowSec ?? Math.floor(Date.now() / 1000);
  if (typeof payload.exp !== 'number' || payload.exp <= nowSec) {
    throw new Error('Firebase ID token has expired.');
  }
  if (typeof payload.iat !== 'number' || payload.iat > nowSec + 300) {
    throw new Error('Firebase ID token issued-at timestamp is invalid.');
  }
  if (payload.aud !== projectId) {
    throw new Error('Firebase ID token audience does not match project.');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('Firebase ID token issuer does not match project.');
  }
  if (typeof payload.sub !== 'string' || !payload.sub.trim() || payload.sub.length > 128) {
    throw new Error('Firebase ID token subject is missing.');
  }

  const keys = await getPublicKeys();
  const publicCertOrKey = keys[header.kid];
  if (!publicCertOrKey) {
    throw new Error('Firebase signing key ID not recognized.');
  }

  const signingInput = Buffer.from(`${headerB64}.${payloadB64}`, 'utf-8');
  const signature = decodeBase64UrlToBuffer(sigB64);
  const verified = crypto.verify('RSA-SHA256', signingInput, publicCertOrKey, signature);
  if (!verified) {
    throw new Error('Firebase ID token signature verification failed.');
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : undefined,
    emailVerified: payload.email_verified === true,
  };
}

export interface StudioAuthMiddlewareOptions {
  requireAuthForAi: boolean;
  projectId: string;
  tokenVerifier?: (token: string) => Promise<VerifiedTokenClaims>;
}

/**
 * Resolves caller identity from Authorization: Bearer <Firebase ID Token>.
 * - Rejects malformed or expired Bearer tokens with HTTP 401.
 * - When requireAuthForAi is true, requires verified sign-in for protected AI routes.
 * - When requireAuthForAi is false, permits preview guest mode subject to strict guest quotas.
 */
export function createStudioAuthMiddleware(options: StudioAuthMiddlewareOptions): RequestHandler {
  const verify =
    options.tokenVerifier ??
    ((token: string) => verifyFirebaseIdToken(token, { projectId: options.projectId }));

  return async (req: Request, res: Response, next: NextFunction) => {
    const authReq = req as AuthenticatedStudioRequest;
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.slice(7).trim();
      if (!token) {
        res.status(401).json({
          error: 'Invalid Authorization header.',
          code: 'INVALID_TOKEN',
        });
        return;
      }

      try {
        const claims = await verify(token);
        authReq.studioAuth = {
          authenticated: true,
          mode: 'verified',
          uid: claims.uid,
          email: claims.email,
          emailVerified: claims.emailVerified,
        };
        res.setHeader('X-Studio-Auth-Mode', 'verified');
        next();
        return;
      } catch {
        res.status(401).json({
          error: 'Your sign-in session is invalid or expired. Please sign in again.',
          code: 'INVALID_TOKEN',
        });
        return;
      }
    }

    if (options.requireAuthForAi) {
      res.status(401).json({
        error: 'Sign in with Google to use AI studio generation endpoints.',
        code: 'AUTH_REQUIRED',
      });
      return;
    }

    authReq.studioAuth = {
      authenticated: false,
      mode: 'guest',
    };
    res.setHeader('X-Studio-Auth-Mode', 'guest-preview');
    next();
  };
}
