# MemeForge AI & LEO Video Studio (v2.4.0)

> **Web-first AI creative studio unifying Meme 2D Studio with Gemini AI Voiceover TTS (`gemini-3.8-flash-lite-tts`), Text-to-Animation Storyboard & Video Synthesis (`gemini-4-hydrogen`), YouTube SEO & Resumable Upload Studio, and Firebase Auth + Firestore Cloud Sync — backed by an authenticated, credit-metered Express 5 API, offline-capable PWA, Docker deployment, and hardened Android packaging.**

[![Version](https://img.shields.io/badge/Release-v2.4.0-06b6d4?style=for-the-badge)](package.json)
[![Gemini SDK](https://img.shields.io/badge/Gemini%20SDK-4%20Hydrogen%20%7C%203.1%20Flash%20Lite%20%7C%203.8%20TTS-7c3aed?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%7C%20Vite%208%20%7C%20Express%205%20%7C%20Firebase%2013-22d3ee?style=for-the-badge)](package.json)
[![Tests](https://img.shields.io/badge/Tests-122%20Passing%20(24%20Files%20%2B%20Emulator)-10b981?style=for-the-badge)](#3-run-automated-tests--validation)
[![Deployment](https://img.shields.io/badge/Deploy-Docker%20%7C%20Cloud%20Run%20%7C%20PWA%20%7C%20Android-f59e0b?style=for-the-badge)](DEPLOYMENT.md)

---

## Core Studio Workflows

The default navigation rail (`StudioSidebar.tsx`) focuses on **4 core working workflows** so creators get straight to production without clutter:

| Core Workflow | Capabilities |
| :--- | :--- |
| **Meme Studio** | Multimodal Gemini Vision auto-captioning (`gemini-4-hydrogen`), draggable typography canvas, Emoji Palette sticker picker, AI Voiceover TTS narration (`gemini-3.8-flash-lite-tts`), Web Audio SFX & `.webm` video export |
| **Text-to-Animation** | Prompt & Chronicle-to-Video storyboard engine (`gemini-4-hydrogen`), 8 procedural canvas motifs, Web Audio chord synth, `.webm` MediaRecorder export |
| **YouTube Studio** | Data API v3 resumable video uploader with client Bearer OAuth token, `gemini-4-hydrogen` viral titles/descriptions/tags generator, and Firestore cloud draft sync |
| **Cloud Library** | Google Sign-In (`FirebaseContext.tsx`), private Firestore project & draft sync, and paginated **Delete My Data** controls (local, cloud, or full account wipe) |

### Experimental Labs (Opt-In)
Ten additional R&D and prototype workspaces (**LEO 8K**, **Quantum DiT**, **Chronicles**, **AI Directors**, **Cinema VFX**, **Holo 3D**, **Team**, **Enterprise B2B**, **Market**, and **Epoch 2060**) remain available behind the opt-in **Experimental Labs** toggle in the sidebar (off by default) and display a clear preview banner when active. Server-side experimental routes can also be disabled completely via `ENABLE_EXPERIMENTAL_ROUTES=false`.

---

## Security, Auth & Server-Authoritative Credits

- **Firebase ID Token Verification (`src/server/firebaseAuthMiddleware.ts`)**: Express verifies Firebase Google Sign-In RS256 ID tokens natively using Google's public SecureToken X.509 certificates (no service-account private key required). Set `REQUIRE_AUTH_FOR_AI=true` in production to reject anonymous AI requests, or leave `false` for bounded preview guest access.
- **Server-Authoritative Credit Metering (`src/server/creditLedger.ts`)**: AI generation routes deduct credits on the server, refund automatically on `5xx` upstream failures, return HTTP `402` when depleted, and advertise remaining credits via `X-Studio-Credits-Remaining`.
- **Immutable Firestore Plans & Billing Webhook (`firestore.rules`, `src/server/routes/billingRoutes.ts`)**: Client profiles are locked to `activePlan == 'free'` on creation and cannot self-escalate plans on update. Production plan upgrades and credit top-ups flow through the HMAC-SHA256-verified `POST /api/billing/webhook` endpoint (`BILLING_WEBHOOK_SECRET`).
- **Proxy-Safe Rate Limiting & Strict Media/SVG/URL Guards (`src/server/securityMiddleware.ts`, `src/server/mediaValidator.ts`)**:
  - Sliding-window rate limiting keys on Express `req.ip` controlled by `TRUST_PROXY` (default `false`), preventing `X-Forwarded-For` spoofing.
  - Base64 image and video uploads validate decoded binary magic bytes (JPEG, PNG, WebP, GIF, MP4/QuickTime, WebM) under route-scoped JSON limits (`2mb` default, `15mb` image routes, `50mb` video upload).
  - Generated SVGs pass through an explicit element/attribute allowlist tokenizer, outbound URLs pass DNS-resolved private-IP checks, and responses include a Content Security Policy (CSP) header.
- **Complete Paginated Cloud Deletion (`src/utils/cloudDeletionEngine.ts`)**: **Delete My Data** pages directly through Firestore `projects` and `youtubeDrafts` subcollections in batches with retry backoff and preserves `/users/{uid}` if any subcollection deletion fails.

---

## Getting Started (Local Development)

### Prerequisites
- **[Node.js](https://nodejs.org/)**: `v20.0.0+` (CI verified on `20.x` & `22.x`)
- **npm**: `v9.0.0+`
- *(Optional)* **Java 21+** & `firebase-tools` for running local Firestore Emulator rules tests (`npm run test:rules:emulator`)

### 1. Installation
```bash
git clone https://github.com/Gitinclo/MemeForge-AI-Sora-Video-Studio.git
cd MemeForge-AI-Sora-Video-Studio
npm install
```

### 2. Environment Configuration
```bash
cp .env.example .env
```

| Variable | Required | Description | Example / Dummy Format |
| :--- | :---: | :--- | :--- |
| `GEMINI_API_KEY` | Optional | Server-side Google GenAI SDK key (explicitly labeled simulated fallbacks activate if omitted) | `your-gemini-api-key` |
| `MAGIC_HOUR_API_KEY` | Optional | Optional Magic Hour video cluster API key | `your-magic-hour-key` |
| `REQUIRE_AUTH_FOR_AI` | Recommended (Prod) | Set `true` to require verified Firebase Google Sign-In for all AI routes | `true` |
| `TRUST_PROXY` | Proxy/Cloud Run | Express `trust proxy` setting (`false`, `1`, `loopback`) for accurate rate-limit IPs | `1` |
| `BILLING_WEBHOOK_SECRET` | Billing only | HMAC-SHA256 secret verifying `POST /api/billing/webhook` | `whsec_change_me` |
| `ENABLE_EXPERIMENTAL_ROUTES` | Optional | Set `false` to disable prototype API endpoints (`403`) in production | `true` |
| `PORT` | Optional | Express 5 + Vite 8 server port (defaults to `3000`) | `3000` |
| `NODE_ENV` | Optional | Runtime environment (`development` or `production`) | `development` |
| `APP_URL` | Optional | Public origin URL for server metadata & CORS/links | `http://localhost:3000` |
| `KEYSTORE_PATH` / `STORE_PASSWORD` / `KEY_ALIAS` / `KEY_PASSWORD` | Release APK/AAB only | Android release signing credentials (never committed) | `/path/to/release.jks` |

### 3. Run Automated Tests & Validation
```bash
# Run TypeScript check, Firestore rules lint, all 122 tests (24 files), Vite build, and bundle budget check:
npm run validate

# Run individual checks:
npm run lint                  # tsc --noEmit
npm run lint:rules            # eslint firestore.rules
npm test                      # 122 tests across 24 files (unit, API security, deletion, performance)
npm run test:rules:emulator   # Runtime Firestore Emulator authorization tests (requires Java 21)
npm run build                 # Vite 8 + VitePWA code-split production bundle
npm run check:bundle          # Verifies <= 500 KB primary entry JS chunk & multi-chunk splitting
```

### 4. Start the Full-Stack Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) and verify health & security posture via:
```bash
curl http://localhost:3000/api/health
```

---

## Production Deployment & Mobile Packaging

- **Docker / Cloud Run / VPS**: See **[DEPLOYMENT.md](DEPLOYMENT.md)** for multi-stage `Dockerfile` build instructions, Cloud Run deployment commands, `TRUST_PROXY` / `REQUIRE_AUTH_FOR_AI` hardening, and billing webhook configuration.
- **Android APK & AAB**:
  ```bash
  # Optional strict reproducibility flag requiring committed android/gradlew:
  REQUIRE_GRADLE_WRAPPER=true ./scripts/build-apk-aab.sh
  ```

---

## Backend API Reference (Modular Express 5 Routers)

| Router Module | Endpoints | Purpose |
| :--- | :--- | :--- |
| `src/server/routes/diagnosticsRoutes.ts` | `GET /api/health`, `GET /api/epoch/verify-time-integrity`, `GET /api/architecture/06-11-2026` | Server health, security posture, Epoch 2060 validator, architecture metadata |
| `src/server/routes/aiRoutes.ts` | `POST /api/magic-captions`, `/api/generate-meme-image`, `/api/audio/tts`, `/api/chat-director`, `/api/expand-prompt`, `/api/animation/storyboard` | Authenticated, credit-metered Gemini AI workflows (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`, `gemini-3.8-flash-lite-tts`) |
| `src/server/routes/youtubeRoutes.ts` | `POST /api/youtube/generate-metadata`, `POST /api/youtube/upload` | Viral YouTube metadata generation & validated resumable Data API v3 upload |
| `src/server/routes/billingRoutes.ts` | `GET /api/account/credits`, `POST /api/billing/webhook` | Server-authoritative credit balance lookup & HMAC-SHA256 billing webhook |
| `src/server/routes/experimentalRoutes.ts` | `POST /api/leo/vlm-recaption`, `/api/magic-hour/generate`, `/api/quantum/generate`, `/api/director/dialogue` | Opt-in Experimental Labs endpoints gated by `ENABLE_EXPERIMENTAL_ROUTES` |

---

## Project Directory Structure

```text
├── .github/workflows/build.yml        # CI: Node 20/22 validate, npm audit, & Java 21 Firestore Emulator rules job
├── AUDIT_REPORT.md                    # Full audit report documenting all 12 resolved findings & verified metrics
├── DEPLOYMENT.md                      # Production Docker, Cloud Run, proxy, webhook & Firebase rules deploy guide
├── Dockerfile                         # Hardened multi-stage production container (non-root user, port 3000)
├── android/                           # Hardened Capacitor Android project (v2.4.0)
├── firebase.json                      # Local & CI Firestore Emulator configuration
├── firebase-blueprint.json            # Firestore data schema & collection blueprint
├── firestore.rules                    # Deployed security rules with immutable activePlan protection
├── scripts/                           # Fail-fast APK/AAB build script, bundle budget check & PWA icon generator
├── tests/
│   ├── cloud-deletion.test.ts         # Paginated deletion, retry backoff & partial-failure preservation tests
│   ├── firestore-rules-spec.test.ts   # Static rules invariants & cloudSyncUtils tests
│   ├── firestore-rules.emulator.test.mjs # Live Firestore Emulator authorization test suite
│   ├── meme-logic.test.ts             # Word wrap, mood filter & Web3/UPI wallet tests
│   ├── performance-stress.test.ts     # SVG allowlist, 2MB magic-byte & 50-layer cloud payload benchmarks
│   └── server-api.test.ts             # Live HTTP tests: CSP, rate limit, RS256 auth, credits, webhooks & validators
├── src/
│   ├── components/                    # Streamlined core workspaces, opt-in Experimental Labs & SubscriptionModal
│   ├── contexts/FirebaseContext.tsx   # Google Auth, Firestore CRUD & paginated Delete My Data provider
│   ├── lib/
│   │   ├── firebase.ts                # Firebase App, Auth & Firestore initialization
│   │   └── studioApiClient.ts         # Authenticated fetch helper attaching Firebase ID tokens & credit sync
│   ├── server/
│   │   ├── creditLedger.ts            # Per-identity credit metering, 5xx refund & HMAC webhook verification
│   │   ├── firebaseAuthMiddleware.ts  # Native RS256 Firebase ID token verification & preview guest fallback
│   │   ├── mediaValidator.ts          # Binary magic-byte validators for base64 image & video uploads
│   │   ├── securityMiddleware.ts      # Proxy-safe rate limiter, CSP headers, allowlist SVG sanitizer & DNS URL guard
│   │   └── routes/                    # Modular Express routers (diagnostics, ai, youtube, billing, experimental)
│   └── utils/
│       ├── cloudDeletionEngine.ts     # Paginated batch deletion engine for Firestore subcollections
│       └── ...                        # Renderers, audio PCM, cloudSyncUtils, studioHealth & unit tests
└── server.ts                          # Clean 206-line Express 5 app factory (createStudioApp) + Vite middleware
```

---

## Security, Legal & Licensing

- **[Full Audit Report (AUDIT_REPORT.md)](AUDIT_REPORT.md)** · **[Deployment Guide (DEPLOYMENT.md)](DEPLOYMENT.md)** · **[Security Policy (SECURITY.md)](SECURITY.md)** · **[Privacy Policy (PRIVACY.md)](PRIVACY.md)** · **[Terms of Service (TERMS.md)](TERMS.md)** · **[Apache License 2.0 (LICENSE)](LICENSE)**

Licensed under **Apache License, Version 2.0**.
