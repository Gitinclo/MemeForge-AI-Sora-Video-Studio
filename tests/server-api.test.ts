import test from 'node:test';
import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { createStudioApp } from '../server';
import {
  clampDiagnosticYear,
  sanitizeGeneratedSvg,
  validateSafeExternalUrl,
} from '../src/server/securityMiddleware';

async function withServer<T>(
  options: { rateLimitMax?: number; rateLimitWindowMs?: number },
  fn: (baseUrl: string) => Promise<T>
): Promise<T> {
  const app = createStudioApp(options);
  const server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  try {
    return await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
}

test('GET /api/health returns v2.4.0 capabilities and hardened security headers without X-Powered-By', async () => {
  await withServer({}, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(res.headers.get('x-ratelimit-limit'));

    const body = (await res.json()) as {
      status: string;
      version: string;
      endpoints: string[];
      capabilities: { aiVoiceoverTts: boolean; cloudSync: boolean };
    };
    assert.equal(body.status, 'ok');
    assert.equal(body.version, '2.4.0');
    assert.equal(body.endpoints.length, 15);
    assert.equal(body.capabilities.aiVoiceoverTts, true);
    assert.equal(body.capabilities.cloudSync, true);
  });
});

test('GET /api/epoch/verify-time-integrity clamps malformed and extreme year inputs safely', async () => {
  await withServer({}, async (baseUrl) => {
    const resExtreme = await fetch(`${baseUrl}/api/epoch/verify-time-integrity?year=999999999`);
    assert.equal(resExtreme.status, 200);
    const extremeBody = (await resExtreme.json()) as { testYear: number; isoTimestamp: string };
    assert.equal(extremeBody.testYear, 9999);
    assert.equal(extremeBody.isoTimestamp, '9999-01-01T00:00:00.000Z');

    const resInvalid = await fetch(`${baseUrl}/api/epoch/verify-time-integrity?year=notayear`);
    assert.equal(resInvalid.status, 200);
    const invalidBody = (await resInvalid.json()) as { testYear: number };
    assert.equal(invalidBody.testYear, 2060);
  });
});

test('POST /api/magic-hour/generate blocks private, loopback, metadata, and non-HTTPS sourceVideoUrl values', async () => {
  await withServer({}, async (baseUrl) => {
    const blockedUrls = [
      'http://169.254.169.254/latest/meta-data/',
      'http://127.0.0.1:3000/api/health',
      'https://localhost/internal',
      'https://192.168.1.10/video.mp4',
      'https://10.0.0.5/private.mp4',
      'https://[::1]/loopback.mp4',
      'https://user:pass@cdn.example.com/video.mp4',
      'ftp://cdn.example.com/video.mp4',
    ];

    for (const url of blockedUrls) {
      const res = await fetch(`${baseUrl}/api/magic-hour/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'video-to-video',
          prompt: 'cyberpunk neon',
          sourceVideoUrl: url,
        }),
      });
      assert.equal(res.status, 400, `Expected HTTP 400 for blocked URL: ${url}`);
    }

    const okRes = await fetch(`${baseUrl}/api/magic-hour/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'video-to-video',
        prompt: 'cyberpunk neon',
        sourceVideoUrl: 'https://cdn.example.com/sample.mp4',
      }),
    });
    assert.equal(okRes.status, 200);
  });
});

test('POST /api/generate-meme-image, /api/youtube/upload, /api/expand-prompt, and /api/animation/storyboard enforce input validation', async () => {
  await withServer({}, async (baseUrl) => {
    const emptyMeme = await fetch(`${baseUrl}/api/generate-meme-image`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '   ' }),
    });
    assert.equal(emptyMeme.status, 400);

    const emptyExpand = await fetch(`${baseUrl}/api/expand-prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: '' }),
    });
    assert.equal(emptyExpand.status, 400);

    const emptyUpload = await fetch(`${baseUrl}/api/youtube/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description: 'missing title' }),
    });
    assert.equal(emptyUpload.status, 400);

    const ytMeta = await fetch(`${baseUrl}/api/youtube/generate-metadata`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Neon Cat Studio' }),
    });
    assert.equal(ytMeta.status, 200);
    const ytBody = (await ytMeta.json()) as { success: boolean; modelUsed: string };
    assert.equal(ytBody.success, true);
    assert.ok(ytBody.modelUsed.includes('gemini-4-hydrogen'));

    const animRes = await fetch(`${baseUrl}/api/animation/storyboard`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'A starship enters a glowing time vortex over a cosmic nebula.' }),
    });
    assert.equal(animRes.status, 200);
    const animBody = (await animRes.json()) as { success: boolean; project: { scenes: unknown[] } };
    assert.equal(animBody.success, true);
    assert.ok(animBody.project.scenes.length >= 2);
  });
});

test('API sliding-window rate limiter enforces HTTP 429 and Retry-After header', async () => {
  await withServer({ rateLimitMax: 3, rateLimitWindowMs: 60_000 }, async (baseUrl) => {
    for (let i = 0; i < 3; i++) {
      const ok = await fetch(`${baseUrl}/api/health`);
      assert.equal(ok.status, 200);
    }
    const limited = await fetch(`${baseUrl}/api/health`);
    assert.equal(limited.status, 429);
    assert.ok(Number(limited.headers.get('retry-after')) >= 1);
  });
});

test('sanitizeGeneratedSvg strips scripts, foreignObject, iframes, event handlers, and javascript URIs', () => {
  const malicious = `
    <svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)">
      <script>alert('xss')</script>
      <foreignObject><body onload="alert(2)">hack</body></foreignObject>
      <iframe src="https://evil.example"></iframe>
      <a xlink:href="javascript:alert(3)" href="javascript:alert(4)">
        <rect width="100" height="100" onclick="steal()" fill="#06b6d4"/>
      </a>
    </svg>
  `;
  const cleaned = sanitizeGeneratedSvg(malicious);
  assert.ok(cleaned.startsWith('<svg'));
  assert.ok(cleaned.endsWith('</svg>'));
  assert.equal(/<script/i.test(cleaned), false);
  assert.equal(/<foreignObject/i.test(cleaned), false);
  assert.equal(/<iframe/i.test(cleaned), false);
  assert.equal(/\son[a-z]+\s*=/i.test(cleaned), false);
  assert.equal(/javascript:/i.test(cleaned), false);
});

test('validateSafeExternalUrl enforces allowlists for YouTube upload destinations and clampDiagnosticYear bounds years', () => {
  const allowed = validateSafeExternalUrl('https://www.googleapis.com/upload/youtube/v3/videos?upload_id=abc', {
    allowedHosts: ['www.googleapis.com', 'upload.googleapis.com'],
  });
  assert.equal(allowed.valid, true);

  const rejectedHost = validateSafeExternalUrl('https://attacker.example.com/upload', {
    allowedHosts: ['www.googleapis.com', 'upload.googleapis.com'],
  });
  assert.equal(rejectedHost.valid, false);

  const rejectedHexIp = validateSafeExternalUrl('https://0x7f000001/secret');
  assert.equal(rejectedHexIp.valid, false);

  assert.equal(clampDiagnosticYear('2060'), 2060);
  assert.equal(clampDiagnosticYear('1200'), 1970);
  assert.equal(clampDiagnosticYear('999999'), 9999);
  assert.equal(clampDiagnosticYear('invalid', 2060), 2060);
});
