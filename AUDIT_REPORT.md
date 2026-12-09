# MemeForge AI & LEO Video Studio — Full Repository Audit Report

**Audit Date:** 2026-12-08  
**Release Audited:** `v2.4.0` (Hardened Web-First SaaS Release)  
**Repository:** `https://github.com/Gitinclo/MemeForge-AI-Sora-Video-Studio`  
**Validation Gate:** `npm run validate` (`tsc --noEmit`, `eslint firestore.rules`, `120` unit + live HTTP API + deletion + performance tests across `24` files, Vite 8 + PWA production build, bundle budget check) — **PASSING** (`+ 1` runtime Firestore Emulator rules suite in `tests/firestore-rules.emulator.test.mjs` automated in CI).

---

## Executive Summary

All **12 findings** from the independent static repository audit have been remediated alongside the **Web-First SaaS MVP** product streamlining:

| Dimension | Pre-Remediation State | Post-Remediation State | Status |
| :--- | :--- | :--- | :---: |
| **API Abuse & Auth Controls** | Raw `X-Forwarded-For` trusted directly; unauthenticated public AI routes; no server credit metering | Proxy-safe `req.ip` rate limiting (`TRUST_PROXY` default `false`), RS256 Firebase ID token verification (`REQUIRE_AUTH_FOR_AI`), per-identity `StudioCreditLedger` with automatic 5xx refund & HTTP `402` enforcement | Fixed |
| **Subscription & Plan Integrity** | Users could self-edit `activePlan` in `firestore.rules` and `localStorage` in `App.tsx` | `activePlan` locked to `'free'` on Firestore create and immutable on client update (rules deployed); client `localStorage` checkout removed; HMAC-SHA256 `POST /api/billing/webhook` added | Fixed |
| **Cloud Data Deletion** | `deleteAllMyData` only deleted currently loaded in-memory arrays | Paginated Firestore deletion engine (`src/utils/cloudDeletionEngine.ts`) scans `projects` & `youtubeDrafts` in 100-doc pages with retries and preserves `/users/{uid}` if any subcollection fails | Fixed |
| **Input, Media & Output Safety** | Regex SVG filtering, hostname-only outbound checks, unvalidated base64 image/video blobs, missing CSP | Strict element/attribute allowlist SVG tokenizer, DNS-resolved outbound IP validation, JPEG/PNG/WebP/GIF & MP4/WebM magic-byte validators, route-scoped limits (`2mb`/`15mb`/`50mb`), CSP header | Fixed |
| **Server Architecture** | Monolithic `1,502`-line `server.ts` | Clean `206`-line `server.ts` app factory delegating to 5 domain routers (`diagnostics`, `ai`, `youtube`, `billing`, `experimental`) + focused middleware modules | Fixed |
| **Honest UX & Product Focus** | 13 tabs mixed real & simulated workflows; simulated endpoints returned `status: "completed"` | 4 core working workflows in default nav (`Meme Studio`, `Text-to-Animation`, `YouTube Studio`, `Cloud Library`); prototype tabs tucked under opt-in **Experimental Labs** toggle; simulated routes explicitly return `simulated: true, status: "simulated"` | Fixed |
| **Testing & Rules Verification** | Static text-only rules test; no deletion or billing/auth tests | `120` passing tests (`24` files) covering RS256 auth, credit exhaustion, HMAC webhooks, magic-byte validation, DNS checks, SVG allowlist, 200-doc paginated deletion, and performance budgets — plus runtime Firestore Emulator test suite (`tests/firestore-rules.emulator.test.mjs`) in CI | Fixed |
| **Deployment & Packaging** | No container build, no CI dependency audit, silent fallback to system `gradle` | Multi-stage production `Dockerfile` + `.dockerignore`, `DEPLOYMENT.md`, CI `npm audit` + Firestore Emulator jobs, and `REQUIRE_GRADLE_WRAPPER=true` strict guard in `scripts/build-apk-aab.sh` | Fixed |

---

## 1. Resolution Matrix — All 12 Audit Findings

| # | Audit Finding | Severity | Concrete Fix Implemented | Verification |
| :-: | :--- | :---: | :--- | :--- |
| **1** | `X-Forwarded-For` header spoofing evaded rate limits | High | `createRateLimiter` now keys strictly on Express `req.ip` controlled by `parseTrustProxySetting(process.env.TRUST_PROXY)` (default `false`); removed manual `X-Forwarded-For` parsing. | `tests/server-api.test.ts` sends rotating `X-Forwarded-For` headers and confirms HTTP `429` triggers on the 3rd request. |
| **2** | Users could self-edit `activePlan` in Firestore & `localStorage` | High | `firestore.rules` locks `activePlan == 'free'` on profile create and forbids client modification on update (`incoming().activePlan == existing().activePlan`). Removed `localStorage` plan mutation from `App.tsx` and `SubscriptionModal.tsx`. Added HMAC-SHA256 `POST /api/billing/webhook`. | `npm run lint:rules`, `tests/firestore-rules-spec.test.ts`, `tests/firestore-rules.emulator.test.mjs`, and `tests/server-api.test.ts`. Deployed via `DeployRules`. |
| **3** | Unauthenticated public AI API access risked unbounded spend | High | Added native Node `crypto.verify` RS256 Firebase ID token verification (`src/server/firebaseAuthMiddleware.ts`), `REQUIRE_AUTH_FOR_AI` strict toggle, guest preview fallback, and server-authoritative `StudioCreditLedger` (`src/server/creditLedger.ts`). Wired Bearer tokens via `src/lib/studioApiClient.ts`. | `tests/server-api.test.ts` verifies RS256 token validation, HTTP `401` when unauthenticated in strict mode, credit deduction, and HTTP `402` when depleted. |
| **4** | `deleteAllMyData` could miss unloaded cloud records | Medium-High | Built `src/utils/cloudDeletionEngine.ts` and updated `FirebaseContext.tsx` to query Firestore directly in paginated batches (`limit(100)`), commit chunks (`<=400` ops) with retry backoff, and abort user profile deletion if any subcollection fails. | `tests/cloud-deletion.test.ts` tests 125 projects + 75 drafts multi-page deletion, transient error retries, and partial-failure preservation. |
| **5** | Monolithic `1,502`-line `server.ts` | Medium | Decomposed `server.ts` (`206` lines) into `src/server/routes/{diagnostics,ai,youtube,billing,experimental}Routes.ts`, `firebaseAuthMiddleware.ts`, `creditLedger.ts`, `mediaValidator.ts`, and `securityMiddleware.ts`. | `npm run lint`, `npm test`, and `npm run build` pass cleanly. |
| **6** | Simulated endpoints returned misleading `completed` status / icons | Medium | Fallback/demo responses in `aiRoutes.ts`, `youtubeRoutes.ts`, and `experimentalRoutes.ts` explicitly return `simulated: true, status: "simulated"` (and `watchUrl: null` on simulated YouTube dry-run). Added `ENABLE_EXPERIMENTAL_ROUTES` gate (`403` when disabled) and amber Experimental Lab banner in UI. | `tests/server-api.test.ts` confirms explicit `simulated` fields and `403` when experimental routes are disabled. |
| **7** | Base64 media payloads lacked magic-byte verification & tight caps | Medium | Created `src/server/mediaValidator.ts` verifying decoded binary headers (JPEG/PNG/WebP/GIF & MP4/QuickTime/WebM) and MIME alignment. Scoped Express JSON parsers to `2mb` default, `15mb` image routes, and `50mb` video upload route. | `tests/server-api.test.ts` & `tests/performance-stress.test.ts` confirm spoofed image/video payloads return HTTP `400` and 2 MB PNG validation runs in `<150ms`. |
| **8** | Regex SVG sanitization & missing DNS-resolution URL checks + CSP | Medium | Replaced regex SVG stripping with an explicit element/attribute allowlist tokenizer (`sanitizeGeneratedSvg`). Added `validateSafeExternalUrlAsync` with DNS lookup + `isBlockedIpAddress` check and `fetchWithTimeout`. Added `Content-Security-Policy` header in `securityHeadersMiddleware`. | `tests/server-api.test.ts` verifies CSP header, `<script>`/`<foreignObject>`/`on*`/`javascript:` removal, and DNS rebinding rejection. |
| **9** | Firestore rules tests inspected source text only | Medium | Added `firebase.json` and live Firestore Emulator test suite (`tests/firestore-rules.emulator.test.mjs`, `npm run test:rules:emulator`) plus dedicated `firestore-rules-emulator` CI job with Java 21. | Automated in `.github/workflows/build.yml` on every push and PR. |
| **10** | Missing Dockerfile/deploy guide & unpinned Gradle fallback | Medium | Created multi-stage `Dockerfile`, `.dockerignore`, and `DEPLOYMENT.md` (Cloud Run, Node VPS, Firebase Hosting). Updated `scripts/build-apk-aab.sh` to warn on system `gradle` fallback and enforce `REQUIRE_GRADLE_WRAPPER=true`. | Verified scripts, container build stages, and env vars in `.env.example`. |
| **11** | Dependency audit lockfile mismatch (`bun.lock` vs `package-lock.json`) | Low-Medium | Added `npm audit --omit=dev --audit-level=high` job in `.github/workflows/build.yml` for GitHub's `package-lock.json`, and documented exact verified workspace `bun audit` findings below. | Verified via `bun audit` on workspace `bun.lock` and CI workflow definition. |
| **12** | Product sprawl hiding working core flows | Low-Medium | Streamlined `StudioSidebar.tsx` to 4 core working workflows (`Meme Studio`, `Text-to-Animation`, `YouTube Studio`, `Cloud Library`) and moved 10 prototype tabs under an opt-in **Experimental Labs** toggle (off by default). | Verified in `StudioSidebar.tsx`, `App.tsx`, and `SubscriptionModal.tsx`. |

---

## 2. Measured Performance & Bundle Budget (`vite build` + `check:bundle`)

| Metric | Verified Measurement |
| :--- | ---: |
| Primary entry JS chunk (`index-*.js`) | `223.4 KB` (`52.83 KB` gzip) — well under `500 KB` budget |
| Total JS chunks in `dist/assets/` | `27` code-split chunks |
| Largest vendor chunks (cached separately) | `vendor-firebase`: `553.4 KB` (`170.00 KB` gzip); `vendor-react`: `394.9 KB` (`123.00 KB` gzip) |
| Production build time | `1.06 s` (`41` Workbox PWA precache entries) |
| SVG allowlist sanitizer stress test (400 elements) | `19.5 ms` (budget `< 50 ms`) |
| Media magic-byte validator stress test (2 MB PNG) | `34.7 ms` (budget `< 150 ms`) |
| Cloud sanitizer payload size (50-layer project) | `< 16 KB` Firestore-safe JSON |

---

## 3. Reconciled Dependency Security Audit

Because the AI Studio development container manages dependencies with `bun.lock` while GitHub CI uses `package-lock.json` (`npm ci`), both environments are explicitly accounted for:

- **Workspace Audit (`bun audit` on `bun.lock`, run `2026-12-08`)**: Reported `6` transitive advisories (`1` high, `4` moderate, `1` low):
  1. `@grpc/grpc-js@1.9.16` (`1` high `GHSA-m9gg-hp2v-232j`, `1` low `GHSA-f596-whhp-79r4`) — transitive via `firebase > @firebase/firestore-compat > @firebase/firestore`. Browser clients communicate over Firestore HTTP/WebChannel transport rather than Node gRPC TLS servers; monitor upstream `firebase` SDK releases for `@grpc/grpc-js >= 1.13.6`.
  2. `glob@11.1.0` (`2` moderate) and `minimatch` (`2` moderate) — dev/build-only transitive dependencies under `vite-plugin-pwa > workbox-build`, `eslint`, and `@firebase/eslint-plugin-security-rules`. Not included in client browser or Express runtime bundles.
- **GitHub CI Audit (`.github/workflows/build.yml`)**: Runs `npm audit --omit=dev --audit-level=high` against `package-lock.json` on every push and PR, plus weekly `.github/dependabot.yml` automated version updates.

---

## 4. Verification Summary

- `npm run lint` (`tsc --noEmit`): **PASS** (`0` errors)
- `npm run lint:rules` (`eslint firestore.rules`): **PASS** (`0` errors)
- `npm test` (`tsx --test`): **PASS** (`120/120` tests across `24` files)
- `npm run build` (`vite build`): **PASS** (`27` chunks, PWA service worker generated)
- `npm run check:bundle`: **PASS** (entry chunk `223.4 KB <= 500 KB`)
- `DeployRules` (`firestore.rules`): **DEPLOYED** to provisioned Firebase Firestore database
- `npm run test:rules:emulator`: **CONFIGURED & AUTOMATED IN CI** (requires Java 21 locally; runs on `ubuntu-latest` with `temurin` 21 in `.github/workflows/build.yml`)
