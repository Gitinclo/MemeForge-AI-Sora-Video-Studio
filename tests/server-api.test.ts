import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import type { AddressInfo } from 'node:net';
import { createStudioApp, StudioAppOptions } from '../server';
import {
  clampDiagnosticYear,
  parseTrustProxySetting,
  sanitizeGeneratedSvg,
  validateSafeExternalUrl,
  validateSafeExternalUrlAsync,
} from '../src/server/securityMiddleware';
import { validateBase64Image, validateBase64Video } from '../src/server/mediaValidator';
import { verifyFirebaseIdToken } from '../src/server/firebaseAuthMiddleware';
import { verifyBillingWebhookSignature } from '../src/server/creditLedger';

async function withServer(
  options: StudioAppOptions,
  fn: (baseUrl: string) => Promise<void>
) {
  const app = createStudioApp(options);
  const server = await new Promise<ReturnType<typeof app.listen>>((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const port = (server.address() as AddressInfo).port;
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  }
}

function base64Url(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf-8') : input;
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

function signTestRs256Jwt(
  payload: Record<string, unknown>,
  privateKeyPem: string,
  kid = 'test-key-1'
): string {
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT', kid }));
  const body = base64Url(JSON.stringify(payload));
  const sig = crypto.sign('RSA-SHA256', Buffer.from(`${header}.${body}`, 'utf-8'), privateKeyPem);
  return `${header}.${body}.${base64Url(sig)}`;
}

test('GET /api/health returns CSP + defensive headers and omits X-Powered-By', async () => {
  await withServer({ rateLimitMax: 50 }, async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('x-powered-by'), null);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.match(res.headers.get('content-security-policy') || '', /default-src 'self'/);
    assert.match(res.headers.get('content-security-policy') || '', /object-src 'none'/);

    const body = (await res.json()) as { status: string; securityPosture: { authRequiredForAi: boolean } };
    assert.equal(body.status, 'ok');
    assert.equal(typeof body.securityPosture.authRequiredForAi, 'boolean');
  });
});

test('Rate limiter cannot be evaded by spoofing X-Forwarded-For when trustProxy is disabled', async () => {
  await withServer({ rateLimitMax: 2, rateLimitWindowMs: 60_000, trustProxy: false }, async (baseUrl) => {
    const r1 = await fetch(`${baseUrl}/api/health`, {
      headers: { 'X-Forwarded-For': '203.0.113.10' },
    });
    const r2 = await fetch(`${baseUrl}/api/health`, {
      headers: { 'X-Forwarded-For': '203.0.113.11' },
    });
    const r3 = await fetch(`${baseUrl}/api/health`, {
      headers: { 'X-Forwarded-For': '203.0.113.12' },
    });

    assert.equal(r1.status, 200);
    assert.equal(r2.status, 200);
    assert.equal(r3.status, 429);
    assert.ok(Number(r3.headers.get('retry-after')) >= 1);
  });

  assert.equal(parseTrustProxySetting(undefined), false);
  assert.equal(parseTrustProxySetting('false'), false);
  assert.equal(parseTrustProxySetting('1'), 1);
  assert.equal(parseTrustProxySetting('true'), 1);
});

test('RS256 Firebase ID token verification validates signatures, audience, issuer, and expiry', async () => {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
    modulusLength: 2048,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });

  const nowSec = Math.floor(Date.now() / 1000);
  const projectId = 'memeforge-test-proj';
  const validToken = signTestRs256Jwt(
    {
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: 'user_abc_123',
      email: 'creator@example.com',
      email_verified: true,
      iat: nowSec - 10,
      exp: nowSec + 3600,
    },
    privateKey
  );

  const claims = await verifyFirebaseIdToken(validToken, {
    projectId,
    getPublicKeys: async () => ({ 'test-key-1': publicKey }),
    nowSec,
  });
  assert.equal(claims.uid, 'user_abc_123');
  assert.equal(claims.emailVerified, true);

  // Expired token rejected
  const expiredToken = signTestRs256Jwt(
    {
      aud: projectId,
      iss: `https://securetoken.google.com/${projectId}`,
      sub: 'user_abc_123',
      iat: nowSec - 7200,
      exp: nowSec - 10,
    },
    privateKey
  );
  await assert.rejects(
    verifyFirebaseIdToken(expiredToken, {
      projectId,
      getPublicKeys: async () => ({ 'test-key-1': publicKey }),
      nowSec,
    }),
    /expired/i
  );

  // Wrong audience rejected
  const wrongAud = signTestRs256Jwt(
    {
      aud: 'other-project',
      iss: `https://securetoken.google.com/${projectId}`,
      sub: 'user_abc_123',
      iat: nowSec - 10,
      exp: nowSec + 3600,
    },
    privateKey
  );
  await assert.rejects(
    verifyFirebaseIdToken(wrongAud, {
      projectId,
      getPublicKeys: async () => ({ 'test-key-1': publicKey }),
      nowSec,
    }),
    /audience/i
  );
});

test('AI endpoints enforce Firebase sign-in when requireAuthForAi is true and deduct server credits', async () => {
  await withServer(
    {
      requireAuthForAi: true,
      userStarterCredits: 2,
      tokenVerifier: async (token) => {
        if (token === 'valid-creator-token') {
          return { uid: 'creator_42', email: 'creator@example.com', emailVerified: true };
        }
        throw new Error('Invalid token');
      },
    },
    async (baseUrl) => {
      // Unauthenticated call denied with 401
      const unauth = await fetch(`${baseUrl}/api/expand-prompt`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'Cat coding at 3am' }),
      });
      assert.equal(unauth.status, 401);

      // Invalid token denied with 401
      const badToken = await fetch(`${baseUrl}/api/expand-prompt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer forged-token',
        },
        body: JSON.stringify({ prompt: 'Cat coding at 3am' }),
      });
      assert.equal(badToken.status, 401);

      // Valid token consumes 1 credit each time until exhausted (HTTP 402)
      const ok1 = await fetch(`${baseUrl}/api/expand-prompt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-creator-token',
        },
        body: JSON.stringify({ prompt: 'Cat coding at 3am' }),
      });
      assert.equal(ok1.status, 200);
      assert.equal(ok1.headers.get('x-studio-credits-remaining'), '1');

      const ok2 = await fetch(`${baseUrl}/api/expand-prompt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-creator-token',
        },
        body: JSON.stringify({ prompt: 'Dog driving spaceship' }),
      });
      assert.equal(ok2.status, 200);
      assert.equal(ok2.headers.get('x-studio-credits-remaining'), '0');

      const exhausted = await fetch(`${baseUrl}/api/expand-prompt`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer valid-creator-token',
        },
        body: JSON.stringify({ prompt: 'One more prompt' }),
      });
      assert.equal(exhausted.status, 402);
    }
  );
});

test('POST /api/billing/webhook verifies HMAC-SHA256 signatures and tops up user credits', async () => {
  const prevSecret = process.env.BILLING_WEBHOOK_SECRET;
  process.env.BILLING_WEBHOOK_SECRET = 'test_webhook_secret_12345';

  try {
    await withServer(
      {
        userStarterCredits: 5,
        tokenVerifier: async () => ({ uid: 'buyer_1', emailVerified: true }),
      },
      async (baseUrl) => {
        const payload = { uid: 'buyer_1', creditsToAdd: 100, plan: 'starter' };
        const raw = JSON.stringify(payload);
        const validSig = crypto
          .createHmac('sha256', process.env.BILLING_WEBHOOK_SECRET!)
          .update(raw, 'utf-8')
          .digest('hex');

        // Reject invalid signature
        const badRes = await fetch(`${baseUrl}/api/billing/webhook`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Billing-Signature': '0'.repeat(64),
          },
          body: raw,
        });
        assert.equal(badRes.status, 401);

        // Accept valid HMAC signature
        const okRes = await fetch(`${baseUrl}/api/billing/webhook`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Billing-Signature': `sha256=${validSig}`,
          },
          body: raw,
        });
        assert.equal(okRes.status, 200);
        const data = (await okRes.json()) as { creditsRemaining: number; plan: string };
        assert.equal(data.creditsRemaining, 105);
        assert.equal(data.plan, 'starter');
      }
    );
  } finally {
    if (prevSecret === undefined) {
      delete process.env.BILLING_WEBHOOK_SECRET;
    } else {
      process.env.BILLING_WEBHOOK_SECRET = prevSecret;
    }
  }

  assert.equal(verifyBillingWebhookSignature('{}', 'invalid', 'secret'), false);
});

test('Simulated endpoints explicitly report simulated status and gate disabled experimental routes', async () => {
  await withServer({ experimentalRoutesEnabled: false, guestTrialCredits: 20 }, async (baseUrl) => {
    const qRes = await fetch(`${baseUrl}/api/quantum/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fps: 60 }),
    });
    assert.equal(qRes.status, 404);

    const mhRes = await fetch(`${baseUrl}/api/magic-hour/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'Neon skyline', mode: 'text-to-video' }),
    });
    assert.equal(mhRes.status, 200);
    const mhBody = (await mhRes.json()) as { simulated: boolean; status: string };
    assert.equal(mhBody.simulated, true);
    assert.equal(mhBody.status, 'simulated');

    const ytRes = await fetch(`${baseUrl}/api/youtube/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Demo clip' }),
    });
    assert.equal(ytRes.status, 200);
    const ytBody = (await ytRes.json()) as { simulated: boolean; status: string; watchUrl: string | null };
    assert.equal(ytBody.simulated, true);
    assert.equal(ytBody.status, 'simulated');
    assert.equal(ytBody.watchUrl, null);
  });
});

test('Media validators enforce binary magic bytes and reject spoofed base64 payloads on HTTP routes', async () => {
  // Valid 16-byte PNG header
  const pngBytes = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
  ]);
  const validPng = `data:image/png;base64,${pngBytes.toString('base64')}`;
  assert.equal(validateBase64Image(validPng).valid, true);

  // Spoofed HTML pretending to be JPEG
  const spoofedJpeg = `data:image/jpeg;base64,${Buffer.from('<html><script>alert(1)</script></html>').toString('base64')}`;
  assert.equal(validateBase64Image(spoofedJpeg).valid, false);

  // Valid MP4 ftyp header
  const mp4Bytes = Buffer.from([
    0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70,
    0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x02, 0x00,
  ]);
  assert.equal(validateBase64Video(`data:video/mp4;base64,${mp4Bytes.toString('base64')}`).valid, true);
  assert.equal(validateBase64Video(`data:video/mp4;base64,${Buffer.from('not-a-real-video-file').toString('base64')}`).valid, false);

  await withServer({ guestTrialCredits: 20 }, async (baseUrl) => {
    const badCaptionRes = await fetch(`${baseUrl}/api/magic-captions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64: spoofedJpeg }),
    });
    assert.equal(badCaptionRes.status, 400);

    const badUploadRes = await fetch(`${baseUrl}/api/youtube/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Spoofed Video',
        videoBase64: `data:video/mp4;base64,${Buffer.from('plain text masquerading as mp4').toString('base64')}`,
      }),
    });
    assert.equal(badUploadRes.status, 400);
  });
});

test('Allowlist SVG sanitizer strips active payloads and DNS-checked URL guard blocks private resolutions', async () => {
  const maliciousSvg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" onload="alert(1)">' +
    '<defs><linearGradient id="bg"><stop offset="0%" stop-color="#000"/></linearGradient></defs>' +
    '<style>@import url(https://evil.test/x.css);</style>' +
    '<script>alert(1)</script>' +
    '<foreignObject><body onload="alert(2)">hi</body></foreignObject>' +
    '<animate attributeName="x" values="0;10" />' +
    '<a href="javascript:alert(3)"><rect width="100" height="100" fill="url(#bg)" onclick="evil()" /></a>' +
    '<rect width="50" height="50" fill="url(https://evil.test/steal)" />' +
    '<text x="50" y="50">Safe Caption</text>' +
    '</svg>';

  const sanitized = sanitizeGeneratedSvg(maliciousSvg);
  assert.ok(sanitized.startsWith('<svg'));
  assert.doesNotMatch(sanitized, /<script/i);
  assert.doesNotMatch(sanitized, /<foreignObject/i);
  assert.doesNotMatch(sanitized, /<style/i);
  assert.doesNotMatch(sanitized, /<animate/i);
  assert.doesNotMatch(sanitized, /onload=/i);
  assert.doesNotMatch(sanitized, /onclick=/i);
  assert.doesNotMatch(sanitized, /javascript:/i);
  assert.doesNotMatch(sanitized, /evil\.test/i);
  assert.match(sanitized, /fill="url\(#bg\)"/);
  assert.match(sanitized, /Safe Caption/);

  // Synchronous URL checks
  assert.equal(validateSafeExternalUrl('http://169.254.169.254/latest/meta-data/').valid, false);
  assert.equal(
    validateSafeExternalUrl('https://upload.googleapis.com/upload/youtube/v3/videos', {
      allowedHosts: ['www.googleapis.com', 'upload.googleapis.com'],
    }).valid,
    true
  );

  // Async DNS rebinding guard: hostname resolves to private/metadata IP -> rejected
  const rebindCheck = await validateSafeExternalUrlAsync('https://rebind.example.com/clip.mp4', {
    dnsLookup: async () => [{ address: '169.254.169.254', family: 4 }],
  });
  assert.equal(rebindCheck.valid, false);

  const safePublicCheck = await validateSafeExternalUrlAsync('https://cdn.example.com/clip.mp4', {
    dnsLookup: async () => [{ address: '93.184.216.34', family: 4 }],
  });
  assert.equal(safePublicCheck.valid, true);

  assert.equal(clampDiagnosticYear('999999999'), 9999);
  assert.equal(clampDiagnosticYear('-500'), 1970);
});

test('Webhook verifies exact raw wire bytes and deduplicates replayed eventIds', async () => {
  const prevSecret = process.env.BILLING_WEBHOOK_SECRET;
  process.env.BILLING_WEBHOOK_SECRET = 'raw_wire_secret_98765';

  try {
    await withServer({ userStarterCredits: 10 }, async (baseUrl) => {
      // Formatted JSON with spaces/newlines (differs from JSON.stringify compact output)
      const prettyRawBody =
        '{\n  "uid": "buyer_replay_1",\n  "creditsToAdd": 50,\n  "plan": "pro",\n  "eventId": "evt_unique_001"\n}';
      const sig = crypto
        .createHmac('sha256', process.env.BILLING_WEBHOOK_SECRET!)
        .update(prettyRawBody, 'utf-8')
        .digest('hex');

      const first = await fetch(`${baseUrl}/api/billing/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Billing-Signature': `sha256=${sig}`,
        },
        body: prettyRawBody,
      });
      assert.equal(first.status, 200);
      const firstBody = (await first.json()) as {
        duplicate: boolean;
        creditsRemaining: number;
        plan: string;
      };
      assert.equal(firstBody.duplicate, false);
      assert.equal(firstBody.creditsRemaining, 60);
      assert.equal(firstBody.plan, 'pro');

      // Replaying the exact same signed event must NOT double-credit the account
      const replay = await fetch(`${baseUrl}/api/billing/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Billing-Signature': `sha256=${sig}`,
        },
        body: prettyRawBody,
      });
      assert.equal(replay.status, 200);
      const replayBody = (await replay.json()) as {
        duplicate: boolean;
        creditsRemaining: number;
      };
      assert.equal(replayBody.duplicate, true);
      assert.equal(replayBody.creditsRemaining, 60);
    });
  } finally {
    if (prevSecret === undefined) {
      delete process.env.BILLING_WEBHOOK_SECRET;
    } else {
      process.env.BILLING_WEBHOOK_SECRET = prevSecret;
    }
  }
});

test('API returns structured JSON for malformed JSON (400), unknown routes (404), and allows GSI in CSP', async () => {
  await withServer({}, async (baseUrl) => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    const csp = healthRes.headers.get('content-security-policy') || '';
    assert.match(csp, /script-src[^;]*https:\/\/accounts\.google\.com/);
    assert.match(csp, /connect-src[^;]*https:\/\/accounts\.google\.com/);

    const malformed = await fetch(`${baseUrl}/api/expand-prompt`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"prompt": broken-json',
    });
    assert.equal(malformed.status, 400);
    const malformedBody = (await malformed.json()) as { code: string };
    assert.equal(malformedBody.code, 'INVALID_JSON');

    const missing = await fetch(`${baseUrl}/api/does-not-exist`);
    assert.equal(missing.status, 404);
    const missingBody = (await missing.json()) as { code: string };
    assert.equal(missingBody.code, 'API_NOT_FOUND');
  });
});

