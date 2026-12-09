# Deployment & Production Hardening Guide

**Last Updated:** 2026-12-08  
**Target Platform:** Web-First Production (Docker / Google Cloud Run / Render / Railway / Fly.io) + Optional Android Capacitor Wrapper

---

## 1. Required Production Environment Variables

Configure secrets strictly in your cloud provider's secret manager (never commit `.env` files):

| Variable | Recommended Production Value | Purpose |
|---|---|---|
| `NODE_ENV` | `production` | Serves static prebuilt `dist/` bundle and enables strict production CSP. |
| `PORT` | `3000` (or platform port) | Express 5 HTTP listener port (`HOST=0.0.0.0`). |
| `TRUST_PROXY` | `1` | Trusts exactly 1 reverse-proxy hop (Cloud Run / NGINX / Render) so `req.ip` is accurate without allowing `X-Forwarded-For` spoofing. Leave `false` if directly exposed without a proxy. |
| `REQUIRE_AUTH_FOR_AI` | `true` | Requires verified Firebase Google Sign-In (`Authorization: Bearer <ID Token>`) on all AI endpoints. |
| `ENABLE_EXPERIMENTAL_ROUTES` | `false` | Disables simulated `/api/quantum/generate` endpoint in production. |
| `GEMINI_API_KEY` | `<your-secret-key>` | Server-side Google GenAI SDK key (set hard monthly billing caps in Google Cloud Billing!). |
| `BILLING_WEBHOOK_SECRET` | `<32-byte-hex-secret>` | HMAC-SHA256 secret for verifying signed payment webhooks (`POST /api/billing/webhook`). |
| `GUEST_TRIAL_CREDITS` | `3` | Free trial credits if `REQUIRE_AUTH_FOR_AI=false`. |
| `USER_STARTER_CREDITS` | `25` | Starter credits for newly signed-in creators. |
| `FIREBASE_PROJECT_ID` | `<your-project-id>` | Optional explicit override for RS256 Firebase ID token audience/issuer verification. |

---

## 2. Container Build & Run (Docker / Cloud Run)

```bash
# Build production container
docker build -t memeforge-studio:latest .

# Run locally with hardened production defaults
docker run --rm -p 3000:3000 \
  -e GEMINI_API_KEY="your-key" \
  -e TRUST_PROXY=1 \
  -e REQUIRE_AUTH_FOR_AI=true \
  -e ENABLE_EXPERIMENTAL_ROUTES=false \
  memeforge-studio:latest
```

### Google Cloud Run Quick Deploy

```bash
gcloud run deploy memeforge-studio \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars "NODE_ENV=production,TRUST_PROXY=1,REQUIRE_AUTH_FOR_AI=true,ENABLE_EXPERIMENTAL_ROUTES=false" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest,BILLING_WEBHOOK_SECRET=BILLING_WEBHOOK_SECRET:latest"
```

> **Multi-Instance Scaling Note:** The built-in rate limiter and credit ledger run in process memory for zero-friction single-instance deployment. When scaling horizontally beyond 1 instance (`--max-instances > 1`), back rate limits and credit balances with a shared Redis or server-side database store, and set hard provider spending budgets inside Google Cloud Billing.

---

## 3. Payment Gateway Webhook Integration

Client-side browser plan switching has been removed. To monetize with **Stripe**, **Razorpay**, or **Lemon Squeezy**:

1. Create checkout links or sessions for credit packs (`Starter: 100 credits`, `Pro: 350 credits`) passing the authenticated Firebase `uid` in checkout metadata.
2. Configure your payment provider webhook relay to sign payloads with HMAC-SHA256 (`X-Billing-Signature: sha256=<hex>`) using `BILLING_WEBHOOK_SECRET` and POST `{ "uid": "<firebase-uid>", "creditsToAdd": 100, "plan": "starter" }` to `POST /api/billing/webhook`.
3. Never expose `activePlan` writes to client Firestore rules — `firestore.rules` locks `activePlan` to `'free'` on creation and forbids client updates.

---

## 4. Firestore Rules & Runtime Verification

```bash
# Static security rules lint
npm run lint:rules

# Runtime Firebase Firestore Emulator authorization suite (requires Java 21 + firebase-tools)
npm run test:rules:emulator
```

---

## 5. Android Wrapper Packaging (Secondary Target)

Web-first stability is prioritized before mobile packaging. When building Android artifacts (`scripts/build-apk-aab.sh`):

1. Ensure `android/gradlew` is generated via `gradle wrapper --gradle-version 8.11.1` and committed for reproducible CI builds.
2. Provide `KEYSTORE_PATH`, `STORE_PASSWORD`, `KEY_ALIAS`, and `KEY_PASSWORD` strictly via CI secrets or local environment variables.
3. Run `bash scripts/build-apk-aab.sh`.
