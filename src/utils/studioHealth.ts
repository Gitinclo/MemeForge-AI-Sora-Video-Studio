export const STUDIO_VERSION = '2.4.0';
export const STUDIO_ARCHITECTURE_STANDARD = '06/11/2026-ARCHITECT-STABLE';

export interface StudioHealthPayload {
  status: 'ok';
  service: string;
  version: string;
  architectureStandard: string;
  geminiConfigured: boolean;
  timestampEpochMs: number;
  isoTimestamp: string;
  is64BitSafe: boolean;
  y2060Resilient: boolean;
  capabilities: {
    textToAnimation: boolean;
    quantumDiT: boolean;
    holo3D: boolean;
    cinemaVfx32K: boolean;
    chroniclesCodex: boolean;
    enterpriseB2B: boolean;
    androidPackaging: boolean;
    aiVoiceoverTts: boolean;
    cloudSync: boolean;
  };
  endpoints: string[];
}

export const REGISTERED_API_ENDPOINTS: string[] = [
  'GET /api/health',
  'GET /api/account/credits',
  'POST /api/billing/webhook',
  'GET /api/epoch/verify-time-integrity',
  'GET /api/architecture/06-11-2026',
  'POST /api/magic-captions',
  'POST /api/generate-meme-image',
  'POST /api/audio/tts',
  'POST /api/chat-director',
  'POST /api/expand-prompt',
  'POST /api/leo/vlm-recaption',
  'POST /api/youtube/generate-metadata',
  'POST /api/youtube/upload',
  'POST /api/magic-hour/generate',
  'POST /api/quantum/generate',
  'POST /api/director/dialogue',
  'POST /api/animation/storyboard',
];

export function buildStudioHealthPayload(options: {
  geminiConfigured: boolean;
  epochMs?: number;
}): StudioHealthPayload {
  const epochMs = typeof options.epochMs === 'number' && Number.isFinite(options.epochMs)
    ? options.epochMs
    : Date.now();
  const is64BitSafe = epochMs > 0 && epochMs <= Number.MAX_SAFE_INTEGER;

  return {
    status: 'ok',
    service: 'MemeForge 2060 Studio API',
    version: STUDIO_VERSION,
    architectureStandard: STUDIO_ARCHITECTURE_STANDARD,
    geminiConfigured: options.geminiConfigured,
    timestampEpochMs: epochMs,
    isoTimestamp: new Date(epochMs).toISOString(),
    is64BitSafe,
    y2060Resilient: is64BitSafe,
    capabilities: {
      textToAnimation: true,
      quantumDiT: true,
      holo3D: true,
      cinemaVfx32K: true,
      chroniclesCodex: true,
      enterpriseB2B: true,
      androidPackaging: true,
      aiVoiceoverTts: true,
      cloudSync: true,
    },
    endpoints: [...REGISTERED_API_ENDPOINTS],
  };
}
