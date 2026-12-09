import type { Request, Response, NextFunction, RequestHandler } from 'express';

export interface ExternalUrlValidationOptions {
  allowedHosts?: readonly string[];
  allowHttp?: boolean;
}

export interface ExternalUrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  reason?: string;
}

const PRIVATE_IPV4_PATTERNS: RegExp[] = [
  /^0\./,
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^100\.(6[4-9]|[7-9]\d|1[0-1]\d|12[0-7])\./,
  /^(22[4-9]|23\d|24\d|25[0-5])\./,
];

function isBlockedHostname(rawHost: string): boolean {
  const host = rawHost.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return true;
  }

  // IPv6 loopback, unspecified, link-local, unique local, or IPv4-mapped addresses
  if (
    host === '::1' ||
    host === '::' ||
    host.startsWith('fe80:') ||
    host.startsWith('fc') ||
    host.startsWith('fd') ||
    host.startsWith('::ffff:')
  ) {
    return true;
  }

  // Numeric/hex IPv4 obfuscation (e.g. http://2130706433 or 0x7f000001)
  if (/^(0x[0-9a-f]+|\d+)$/i.test(host)) {
    return true;
  }

  // Standard dotted IPv4 private/reserved ranges
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) {
    return PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(host));
  }

  return false;
}

/**
 * Validates outbound URLs before server-side fetch to block unsafe schemes,
 * embedded credentials, loopback/private/link-local metadata targets, and
 * unapproved hosts.
 */
export function validateSafeExternalUrl(
  rawUrl: unknown,
  options: ExternalUrlValidationOptions = {}
): ExternalUrlValidationResult {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { valid: false, reason: 'URL must be a non-empty string.' };
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > 2048) {
    return { valid: false, reason: 'URL exceeds maximum allowed length.' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { valid: false, reason: 'URL format is invalid.' };
  }

  const allowedProtocols = options.allowHttp ? ['https:', 'http:'] : ['https:'];
  if (!allowedProtocols.includes(parsed.protocol)) {
    return { valid: false, reason: 'Only HTTPS URLs are permitted.' };
  }

  if (parsed.username || parsed.password) {
    return { valid: false, reason: 'URLs with embedded credentials are not allowed.' };
  }

  if (isBlockedHostname(parsed.hostname)) {
    return { valid: false, reason: 'Private, loopback, or internal network hosts are blocked.' };
  }

  if (options.allowedHosts && options.allowedHosts.length > 0) {
    const normalizedHost = parsed.hostname.toLowerCase();
    const allowed = options.allowedHosts.some((h) => h.toLowerCase() === normalizedHost);
    if (!allowed) {
      return { valid: false, reason: `Host "${parsed.hostname}" is not in the allowlist.` };
    }
  }

  return { valid: true, normalizedUrl: parsed.toString() };
}

/**
 * Extracts and sanitizes a generated SVG document to prevent script execution,
 * embedded HTML/foreignObject payloads, inline event handlers, and unsafe URI schemes.
 */
export function sanitizeGeneratedSvg(raw: string): string {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  const match = raw.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return '';

  return match[0]
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<(iframe|object|embed|applet|link)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(iframe|object|embed|applet|link)[^>]*\/?>/gi, '')
    .replace(/@import\s+[^;]+;?/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\b(xlink:href|href)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html)[^']*')/gi, '$1="#"');
}

/**
 * Clamps diagnostic year parameters to a safe ISO-8601 range so malformed query
 * parameters never cause RangeError crashes on Date.toISOString().
 */
export function clampDiagnosticYear(rawYear: unknown, fallback = 2060): number {
  const parsed = typeof rawYear === 'number' ? rawYear : parseInt(String(rawYear ?? ''), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.max(1970, Math.min(9999, Math.trunc(parsed)));
}

/**
 * Extracts a safe string message from an unknown thrown value.
 */
export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (typeof err === 'string' && err.trim()) {
    return err.trim();
  }
  return fallback;
}

/**
 * Sets defensive HTTP response headers while remaining compatible with
 * AI Studio's embedded preview iframe (no X-Frame-Options: DENY).
 */
export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxTrackedKeys?: number;
}

/**
 * Lightweight, bounded in-memory sliding-window rate limiter for API routes.
 */
export function createRateLimiter(options: RateLimiterOptions): RequestHandler {
  const { windowMs, maxRequests, maxTrackedKeys = 2000 } = options;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const forwarded = req.headers['x-forwarded-for'];
    const clientIp =
      (Array.isArray(forwarded) ? forwarded[0] : typeof forwarded === 'string' ? forwarded.split(',')[0] : '')?.trim() ||
      req.ip ||
      req.socket.remoteAddress ||
      'unknown';

    // Periodic eviction when map reaches bound
    if (buckets.size >= maxTrackedKeys) {
      for (const [key, bucket] of buckets.entries()) {
        if (bucket.resetAt <= now) {
          buckets.delete(key);
        }
      }
      if (buckets.size >= maxTrackedKeys) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey) buckets.delete(oldestKey);
      }
    }

    const existing = buckets.get(clientIp);
    const activeBucket =
      existing && existing.resetAt > now
        ? existing
        : { count: 0, resetAt: now + windowMs };

    activeBucket.count += 1;
    buckets.set(clientIp, activeBucket);

    const remaining = Math.max(0, maxRequests - activeBucket.count);
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(remaining));

    if (activeBucket.count > maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((activeBucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: 'Too many requests. Please wait a moment before trying again.',
        retryAfterSeconds: retryAfterSec,
      });
      return;
    }

    next();
  };
}
