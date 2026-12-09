import dns from 'node:dns/promises';
import net from 'node:net';
import type { Request, Response, NextFunction, RequestHandler } from 'express';

export interface ExternalUrlValidationOptions {
  allowedHosts?: readonly string[];
  allowHttp?: boolean;
  dnsLookup?: (hostname: string) => Promise<Array<{ address: string; family: number }>>;
}

export interface ExternalUrlValidationResult {
  valid: boolean;
  normalizedUrl?: string;
  resolvedIps?: string[];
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
  /^192\.0\.0\./,
  /^192\.0\.2\./,
  /^198\.18\./,
  /^198\.19\./,
  /^198\.51\.100\./,
  /^203\.0\.113\./,
  /^(22[4-9]|23\d|24\d|25[0-5])\./,
];

export function isBlockedIpAddress(rawIp: string): boolean {
  const ip = rawIp.toLowerCase().trim().replace(/^\[|\]$/g, '');
  if (!ip) return true;

  if (net.isIPv4(ip)) {
    return PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(ip));
  }

  if (net.isIPv6(ip)) {
    if (
      ip === '::1' ||
      ip === '::' ||
      ip.startsWith('fe80:') ||
      ip.startsWith('fc') ||
      ip.startsWith('fd') ||
      ip.startsWith('ff')
    ) {
      return true;
    }
    if (ip.startsWith('::ffff:')) {
      const mapped = ip.slice('::ffff:'.length);
      return net.isIPv4(mapped) ? PRIVATE_IPV4_PATTERNS.some((p) => p.test(mapped)) : true;
    }
    return false;
  }

  return true;
}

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

  // Numeric/hex/octal IPv4 obfuscation (e.g. http://2130706433 or 0x7f000001)
  if (/^(0x[0-9a-f]+|\d+)$/i.test(host)) {
    return true;
  }

  if (net.isIP(host)) {
    return isBlockedIpAddress(host);
  }

  return false;
}

/**
 * Synchronous structural validation for outbound URLs (scheme, credentials, hostname, allowlist).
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
 * Full outbound URL validation including DNS resolution checks to prevent DNS rebinding
 * to private, loopback, link-local, or cloud metadata IP addresses.
 */
export async function validateSafeExternalUrlAsync(
  rawUrl: unknown,
  options: ExternalUrlValidationOptions = {}
): Promise<ExternalUrlValidationResult> {
  const baseCheck = validateSafeExternalUrl(rawUrl, options);
  if (!baseCheck.valid || !baseCheck.normalizedUrl) {
    return baseCheck;
  }

  const parsed = new URL(baseCheck.normalizedUrl);
  const host = parsed.hostname.replace(/^\[|\]$/g, '');

  if (net.isIP(host)) {
    if (isBlockedIpAddress(host)) {
      return { valid: false, reason: 'Private, loopback, or internal IP addresses are blocked.' };
    }
    return { ...baseCheck, resolvedIps: [host] };
  }

  const lookupFn =
    options.dnsLookup ??
    (async (hostname: string) => {
      const records = await dns.lookup(hostname, { all: true });
      return records.map((r) => ({ address: r.address, family: r.family }));
    });

  try {
    const records = await lookupFn(host);
    if (!records || records.length === 0) {
      return { valid: false, reason: 'Unable to resolve target host DNS.' };
    }
    for (const record of records) {
      if (isBlockedIpAddress(record.address)) {
        return {
          valid: false,
          reason: `Resolved address for "${host}" points to a blocked private or internal network.`,
        };
      }
    }
    return {
      ...baseCheck,
      resolvedIps: records.map((r) => r.address),
    };
  } catch {
    return { valid: false, reason: `DNS resolution failed for "${host}".` };
  }
}

// Strict structural allowlist SVG sanitizer (replaces regex-only stripping)
const ALLOWED_SVG_TAGS = new Set([
  'svg',
  'defs',
  'g',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'path',
  'text',
  'tspan',
  'lineargradient',
  'radialgradient',
  'stop',
  'clippath',
  'mask',
  'pattern',
  'filter',
  'fegaussianblur',
  'fedropshadow',
  'title',
  'desc',
]);

const DROP_SUBTREE_TAGS = new Set([
  'script',
  'style',
  'foreignobject',
  'iframe',
  'object',
  'embed',
  'applet',
  'link',
  'meta',
  'animate',
  'animatemotion',
  'animatetransform',
  'set',
  'handler',
]);

const ALLOWED_SVG_ATTRIBUTES = new Set([
  'xmlns',
  'viewbox',
  'width',
  'height',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'd',
  'points',
  'fill',
  'fill-opacity',
  'fill-rule',
  'stroke',
  'stroke-width',
  'stroke-opacity',
  'stroke-linecap',
  'stroke-linejoin',
  'stroke-dasharray',
  'stroke-dashoffset',
  'opacity',
  'transform',
  'id',
  'offset',
  'stop-color',
  'stop-opacity',
  'gradientunits',
  'gradienttransform',
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'text-anchor',
  'dominant-baseline',
  'letter-spacing',
  'clip-path',
  'mask',
  'filter',
  'stddeviation',
  'dx',
  'dy',
  'flood-color',
  'flood-opacity',
  'preserveaspectratio',
]);

const CANONICAL_SVG_TAG_NAMES: Record<string, string> = {
  lineargradient: 'linearGradient',
  radialgradient: 'radialGradient',
  clippath: 'clipPath',
  fegaussianblur: 'feGaussianBlur',
  fedropshadow: 'feDropShadow',
};

const CANONICAL_SVG_ATTR_NAMES: Record<string, string> = {
  viewbox: 'viewBox',
  gradientunits: 'gradientUnits',
  gradienttransform: 'gradientTransform',
  stddeviation: 'stdDeviation',
  preserveaspectratio: 'preserveAspectRatio',
};

function isSafeSvgAttributeValue(attrName: string, rawVal: string): boolean {
  const value = rawVal.trim();
  if (value.length > 4096) return false;
  const lower = value.toLowerCase();

  if (
    lower.includes('javascript:') ||
    lower.includes('vbscript:') ||
    lower.includes('data:') ||
    lower.includes('expression(') ||
    lower.includes('@import')
  ) {
    return false;
  }

  // Only permit internal fragment references inside url(...)
  if (lower.includes('url(')) {
    const urlRefs = lower.match(/url\(([^)]*)\)/g) || [];
    for (const ref of urlRefs) {
      const inner = ref.slice(4, -1).trim().replace(/^['"]|['"]$/g, '');
      if (!/^#[a-z0-9_-]+$/i.test(inner)) {
        return false;
      }
    }
  }

  if (attrName === 'xmlns') {
    return value === 'http://www.w3.org/2000/svg';
  }

  return true;
}

function escapeXmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXmlText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * Parses and rebuilds an SVG document using a strict element & attribute allowlist.
 * Disallowed tags (script, foreignObject, iframe, style, animate, etc.), event handlers,
 * and external URI references are structurally omitted.
 */
export function sanitizeGeneratedSvg(raw: string): string {
  if (typeof raw !== 'string' || !raw.trim()) return '';
  const svgStart = raw.search(/<svg\b/i);
  const svgEnd = raw.search(/<\/svg\s*>/i);
  if (svgStart === -1 || svgEnd === -1 || svgEnd <= svgStart) return '';

  const slice = raw.slice(svgStart, svgEnd + raw.slice(svgEnd).indexOf('>') + 1);
  // Strip XML comments, CDATA, and processing instructions first
  const stripped = slice
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/gi, '')
    .replace(/<\?[\s\S]*?\?>/g, '');

  const tokenRegex = /<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)([^>]*)>|([^<]+)/g;
  const output: string[] = [];
  const droppedStack: string[] = [];
  let hasRootSvg = false;

  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(stripped)) !== null) {
    const [, closingSlash, rawTagName, rawAttrs = '', textNode] = match;

    if (textNode !== undefined) {
      if (droppedStack.length === 0) {
        output.push(escapeXmlText(textNode));
      }
      continue;
    }

    const lowerTag = rawTagName.toLowerCase();
    const isClosing = closingSlash === '/';
    const isSelfClosing = !isClosing && /\/\s*$/.test(rawAttrs);

    if (isClosing) {
      if (droppedStack.length > 0) {
        if (droppedStack[droppedStack.length - 1] === lowerTag) {
          droppedStack.pop();
        }
        continue;
      }
      if (ALLOWED_SVG_TAGS.has(lowerTag)) {
        const canonical = CANONICAL_SVG_TAG_NAMES[lowerTag] || lowerTag;
        output.push(`</${canonical}>`);
      }
      continue;
    }

    if (droppedStack.length > 0) {
      if (!isSelfClosing && DROP_SUBTREE_TAGS.has(lowerTag)) {
        droppedStack.push(lowerTag);
      }
      continue;
    }

    if (DROP_SUBTREE_TAGS.has(lowerTag)) {
      if (!isSelfClosing) {
        droppedStack.push(lowerTag);
      }
      continue;
    }

    if (!ALLOWED_SVG_TAGS.has(lowerTag)) {
      continue;
    }

    const canonicalTag = CANONICAL_SVG_TAG_NAMES[lowerTag] || lowerTag;
    if (canonicalTag === 'svg') {
      hasRootSvg = true;
    }

    const attrParts: string[] = [];
    const attrRegex = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let attrMatch: RegExpExecArray | null;
    while ((attrMatch = attrRegex.exec(rawAttrs)) !== null) {
      const rawAttrName = attrMatch[1];
      const lowerAttr = rawAttrName.toLowerCase();
      const attrVal = attrMatch[2] ?? attrMatch[3] ?? '';
      if (lowerAttr.startsWith('on')) continue;
      if (!ALLOWED_SVG_ATTRIBUTES.has(lowerAttr)) continue;
      if (!isSafeSvgAttributeValue(lowerAttr, attrVal)) continue;

      const canonicalAttr = CANONICAL_SVG_ATTR_NAMES[lowerAttr] || lowerAttr;
      attrParts.push(`${canonicalAttr}="${escapeXmlAttr(attrVal)}"`);
    }

    if (canonicalTag === 'svg' && !attrParts.some((a) => a.startsWith('xmlns='))) {
      attrParts.unshift('xmlns="http://www.w3.org/2000/svg"');
    }

    const attrsStr = attrParts.length > 0 ? ` ${attrParts.join(' ')}` : '';
    output.push(`<${canonicalTag}${attrsStr}${isSelfClosing ? ' />' : '>'}`);
  }

  if (!hasRootSvg) return '';
  return output.join('').trim();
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
 * Parses TRUST_PROXY environment configuration safely.
 * Defaults to false so raw X-Forwarded-For headers cannot be spoofed unless
 * explicitly deployed behind a trusted proxy hop (e.g., TRUST_PROXY=1 on Cloud Run).
 */
export function parseTrustProxySetting(raw: string | undefined): boolean | number | string {
  if (!raw || !raw.trim()) return false;
  const trimmed = raw.trim().toLowerCase();
  if (trimmed === 'false' || trimmed === '0') return false;
  if (trimmed === 'true') return 1;
  const asInt = Number.parseInt(trimmed, 10);
  if (Number.isFinite(asInt) && String(asInt) === trimmed && asInt >= 0) {
    return asInt;
  }
  return raw.trim();
}

/**
 * Builds a Content Security Policy compatible with Vite, Firebase Auth popups,
 * canvas/media previews, and AI Studio's preview iframe (no frame-ancestors 'none').
 */
export function buildContentSecurityPolicy(isProduction: boolean): string {
  const scriptSrc = isProduction
    ? "'self' 'unsafe-inline' https://apis.google.com https://accounts.google.com https://www.gstatic.com"
    : "'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://accounts.google.com https://www.gstatic.com";

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://accounts.google.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' data: blob:",
    "connect-src 'self' https://accounts.google.com https://*.googleapis.com https://*.firebaseio.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://firestore.googleapis.com wss:",
    "frame-src 'self' https://*.firebaseapp.com https://accounts.google.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');
}

/**
 * Sets defensive HTTP response headers including Content-Security-Policy while
 * remaining compatible with AI Studio's embedded preview iframe (no X-Frame-Options: DENY).
 */
export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  const isProd = process.env.NODE_ENV === 'production';
  res.setHeader('Content-Security-Policy', buildContentSecurityPolicy(isProd));
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), geolocation=(), payment=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  if (req.secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  maxTrackedKeys?: number;
  keyResolver?: (req: Request) => string;
}

/**
 * Bounded in-memory sliding-window rate limiter that derives client identity from
 * Express's configured req.ip (respecting app.set('trust proxy', ...)) rather than
 * blindly trusting spoofable X-Forwarded-For headers.
 */
export function createRateLimiter(options: RateLimiterOptions): RequestHandler {
  const { windowMs, maxRequests, maxTrackedKeys = 2000, keyResolver } = options;
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    const clientKey = keyResolver
      ? keyResolver(req)
      : `ip:${req.ip || req.socket.remoteAddress || 'unknown'}`;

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

    const existing = buckets.get(clientKey);
    const activeBucket =
      existing && existing.resetAt > now
        ? existing
        : { count: 0, resetAt: now + windowMs };

    activeBucket.count += 1;
    buckets.set(clientKey, activeBucket);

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

/**
 * Executes fetch with an enforced timeout so upstream services cannot stall the API server.
 */
export async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 15_000
): Promise<globalThis.Response> {
  const signal = init.signal
    ? AbortSignal.any([init.signal, AbortSignal.timeout(timeoutMs)])
    : AbortSignal.timeout(timeoutMs);

  return fetch(url, {
    ...init,
    signal,
  });
}
