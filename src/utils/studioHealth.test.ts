import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudioHealthPayload,
  REGISTERED_API_ENDPOINTS,
  STUDIO_VERSION,
} from './studioHealth';

test('buildStudioHealthPayload reports healthy 2.4.0 status and 64-bit Epoch safety', () => {
  const epoch2060 = Date.UTC(2060, 0, 1, 0, 0, 0);
  const payload = buildStudioHealthPayload({
    geminiConfigured: true,
    epochMs: epoch2060,
  });

  assert.equal(payload.status, 'ok');
  assert.equal(payload.version, STUDIO_VERSION);
  assert.equal(payload.geminiConfigured, true);
  assert.equal(payload.is64BitSafe, true);
  assert.equal(payload.y2060Resilient, true);
  assert.equal(payload.isoTimestamp, '2060-01-01T00:00:00.000Z');
  assert.equal(payload.capabilities.textToAnimation, true);
  assert.equal(payload.capabilities.chroniclesCodex, true);
  assert.equal(payload.capabilities.aiVoiceoverTts, true);
  assert.equal(payload.capabilities.cloudSync, true);
});

test('REGISTERED_API_ENDPOINTS lists health, credits, billing webhook, TTS, animation, and 2060 architecture routes', () => {
  assert.ok(REGISTERED_API_ENDPOINTS.includes('GET /api/health'));
  assert.ok(REGISTERED_API_ENDPOINTS.includes('GET /api/account/credits'));
  assert.ok(REGISTERED_API_ENDPOINTS.includes('POST /api/billing/webhook'));
  assert.ok(REGISTERED_API_ENDPOINTS.includes('POST /api/audio/tts'));
  assert.ok(REGISTERED_API_ENDPOINTS.includes('POST /api/animation/storyboard'));
  assert.ok(REGISTERED_API_ENDPOINTS.includes('GET /api/architecture/06-11-2026'));
  assert.equal(REGISTERED_API_ENDPOINTS.length, 17);
});
