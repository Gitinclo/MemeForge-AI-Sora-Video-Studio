import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeGeneratedSvg } from '../src/server/securityMiddleware';
import { validateBase64Image } from '../src/server/mediaValidator';
import { sanitizeStudioProjectForCloud } from '../src/utils/cloudSyncUtils';

test('Performance budget: SVG allowlist sanitizer handles complex 400-element vector scene in <50ms', () => {
  const shapes = Array.from(
    { length: 400 },
    (_, i) => `<circle cx="${i}" cy="${i % 100}" r="8" fill="#22d3ee" opacity="0.5" />`
  ).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${shapes}</svg>`;

  const start = performance.now();
  const out = sanitizeGeneratedSvg(svg);
  const elapsedMs = performance.now() - start;

  assert.ok(out.includes('<circle'));
  assert.ok(elapsedMs < 50, `Expected SVG sanitization <50ms, took ${elapsedMs.toFixed(2)}ms`);
});

test('Performance budget: media magic-byte validation inspects 2MB PNG payload in <150ms', () => {
  const buf = Buffer.alloc(2 * 1024 * 1024, 0x42);
  buf.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const dataUri = `data:image/png;base64,${buf.toString('base64')}`;

  const start = performance.now();
  const result = validateBase64Image(dataUri, 10 * 1024 * 1024);
  const elapsedMs = performance.now() - start;

  assert.equal(result.valid, true);
  assert.equal(result.byteLength, 2 * 1024 * 1024);
  assert.ok(elapsedMs < 150, `Expected 2MB image validation <150ms, took ${elapsedMs.toFixed(2)}ms`);
});

test('Performance budget: cloud project sanitizer strips large multi-layer blobs into compact Firestore payload', () => {
  const bigDataUri = 'data:image/png;base64,' + 'A'.repeat(250_000);
  const start = performance.now();
  const sanitized = sanitizeStudioProjectForCloud({
    ownerId: 'creator_perf',
    kind: 'meme',
    title: 'Heavy 50-Layer Meme Composition',
    summary: 'Stress test summary',
    payload: {
      background: bigDataUri,
      layers: Array.from({ length: 50 }, (_, i) => ({
        id: `layer_${i}`,
        text: `Caption ${i}`,
        preview: bigDataUri,
      })),
    },
  });
  const elapsedMs = performance.now() - start;
  const serializedBytes = Buffer.byteLength(JSON.stringify(sanitized), 'utf-8');

  assert.ok(serializedBytes < 16_384, `Expected compact cloud payload <16KB, got ${serializedBytes}B`);
  assert.ok(elapsedMs < 50, `Expected project sanitization <50ms, took ${elapsedMs.toFixed(2)}ms`);
});
