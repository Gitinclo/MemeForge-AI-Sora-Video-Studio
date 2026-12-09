export interface MediaValidationResult {
  valid: boolean;
  mimeType?: string;
  buffer?: Buffer;
  base64Data?: string;
  byteLength?: number;
  reason?: string;
}

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);

const STRICT_BASE64_REGEX = /^[A-Za-z0-9+/]+={0,2}$/;

function detectImageSignature(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }
  // GIF: GIF87a / GIF89a
  const gifHeader = buf.subarray(0, 6).toString('ascii');
  if (gifHeader === 'GIF87a' || gifHeader === 'GIF89a') {
    return 'image/gif';
  }
  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

function detectVideoSignature(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // WebM / Matroska EBML header: 1A 45 DF A3
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return 'video/webm';
  }
  // ISO Base Media File Format (MP4 / QuickTime MOV): "ftyp" at offset 4
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii').toLowerCase();
    return brand === 'qt  ' ? 'video/quicktime' : 'video/mp4';
  }

  return null;
}

function parseDataUriOrRawBase64(raw: string): { declaredMime: string | null; cleanBase64: string } {
  const trimmed = raw.trim();
  const dataUriMatch = trimmed.match(/^data:([a-zA-Z0-9.+/-]+);base64,([\s\S]+)$/);
  if (dataUriMatch) {
    return {
      declaredMime: dataUriMatch[1].toLowerCase(),
      cleanBase64: dataUriMatch[2].replace(/\s+/g, ''),
    };
  }
  return {
    declaredMime: null,
    cleanBase64: trimmed.replace(/\s+/g, ''),
  };
}

function decodeStrictBase64(cleanBase64: string, maxBytes: number): { buffer?: Buffer; reason?: string } {
  if (!cleanBase64 || cleanBase64.length % 4 !== 0 || !STRICT_BASE64_REGEX.test(cleanBase64)) {
    return { reason: 'Malformed base64 media payload.' };
  }

  const estimatedBytes = Math.floor((cleanBase64.length * 3) / 4);
  if (estimatedBytes > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    return { reason: `Decoded media exceeds the ${maxMb} MB limit.` };
  }

  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length === 0 || buffer.length > maxBytes) {
    const maxMb = (maxBytes / (1024 * 1024)).toFixed(1);
    return { reason: `Decoded media exceeds the ${maxMb} MB limit.` };
  }

  return { buffer };
}

/**
 * Validates a base64-encoded raster image by verifying strict base64 syntax,
 * decoded byte bounds, binary magic-byte header signatures, and MIME consistency.
 */
export function validateBase64Image(
  rawInput: unknown,
  maxBytes = 10 * 1024 * 1024
): MediaValidationResult {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    return { valid: false, reason: 'Image payload must be a non-empty base64 string.' };
  }

  const { declaredMime, cleanBase64 } = parseDataUriOrRawBase64(rawInput);

  if (declaredMime && !ALLOWED_IMAGE_MIMES.has(declaredMime)) {
    return {
      valid: false,
      reason: `Unsupported image format "${declaredMime}". Allowed formats: JPEG, PNG, WebP, GIF.`,
    };
  }

  const decoded = decodeStrictBase64(cleanBase64, maxBytes);
  if (!decoded.buffer) {
    return { valid: false, reason: decoded.reason };
  }

  const detectedMime = detectImageSignature(decoded.buffer);
  if (!detectedMime) {
    return {
      valid: false,
      reason: 'Image bytes do not match a valid JPEG, PNG, WebP, or GIF signature.',
    };
  }

  if (declaredMime && declaredMime !== detectedMime) {
    return {
      valid: false,
      reason: `Declared image MIME (${declaredMime}) does not match file signature (${detectedMime}).`,
    };
  }

  return {
    valid: true,
    mimeType: detectedMime,
    buffer: decoded.buffer,
    base64Data: cleanBase64,
    byteLength: decoded.buffer.length,
  };
}

/**
 * Validates a base64-encoded video payload by verifying strict base64 syntax,
 * decoded byte bounds, MP4/WebM/QuickTime binary signatures, and MIME consistency.
 */
export function validateBase64Video(
  rawInput: unknown,
  maxBytes = 35 * 1024 * 1024
): MediaValidationResult {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    return { valid: false, reason: 'Video payload must be a non-empty base64 string.' };
  }

  const { declaredMime, cleanBase64 } = parseDataUriOrRawBase64(rawInput);

  if (declaredMime && !ALLOWED_VIDEO_MIMES.has(declaredMime)) {
    return {
      valid: false,
      reason: `Unsupported video format "${declaredMime}". Allowed formats: MP4, WebM, QuickTime.`,
    };
  }

  const decoded = decodeStrictBase64(cleanBase64, maxBytes);
  if (!decoded.buffer) {
    return { valid: false, reason: decoded.reason };
  }

  const detectedMime = detectVideoSignature(decoded.buffer);
  if (!detectedMime) {
    return {
      valid: false,
      reason: 'Video bytes do not match a valid MP4, WebM, or QuickTime file signature.',
    };
  }

  const compatibleMp4 =
    (declaredMime === 'video/mp4' && detectedMime === 'video/quicktime') ||
    (declaredMime === 'video/quicktime' && detectedMime === 'video/mp4');

  if (declaredMime && declaredMime !== detectedMime && !compatibleMp4) {
    return {
      valid: false,
      reason: `Declared video MIME (${declaredMime}) does not match file signature (${detectedMime}).`,
    };
  }

  return {
    valid: true,
    mimeType: declaredMime || detectedMime,
    buffer: decoded.buffer,
    base64Data: cleanBase64,
    byteLength: decoded.buffer.length,
  };
}
