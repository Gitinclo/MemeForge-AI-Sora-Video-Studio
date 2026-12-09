# MemeForge AI & LEO Video Studio (v2.4.0)

> **Full-stack AI creative production workstation unifying Meme 2D Studio with Gemini AI Voiceover TTS (`gemini-3.8-flash-lite-tts`), Text-to-Animation Video Synthesis (`gemini-4-hydrogen`), Quantum-Temporal DiT video diffusion, Holographic 3D Spatial Canvas, 32K/1000 FPS Cinema VFX mastering, Unified Crossover Chronicles & 100-Species Cosmic Codex, Firebase Auth & Firestore Cloud Sync with Delete My Data privacy controls, offline-capable PWA (`vite-plugin-pwa`), and hardened Android APK/AAB packaging.**

[![Version](https://img.shields.io/badge/Release-v2.4.0-06b6d4?style=for-the-badge)](package.json)
[![Gemini SDK](https://img.shields.io/badge/Gemini%20SDK-4%20Hydrogen%20%7C%203.1%20Flash%20Lite%20%7C%203.8%20TTS-7c3aed?style=for-the-badge&logo=google)](https://ai.google.dev/)
[![Stack](https://img.shields.io/badge/Stack-React%2019%20%7C%20Vite%208%20%7C%20Express%205%20%7C%20Firebase%2013-22d3ee?style=for-the-badge)](package.json)
[![Tests](https://img.shields.io/badge/Tests-113%20Passing%20(22%20Files)-10b981?style=for-the-badge)](#3-run-automated-tests--validation)
[![PWA & Android](https://img.shields.io/badge/PWA%20%26%20Android-Offline%20Ready%20%7C%20Hardened-f59e0b?style=for-the-badge&logo=android)](#-android-build-instructions)

---

## Workstation Overview

**MemeForge AI & LEO Video Studio (`v2.4.0`)** organizes all **13 studio workspaces** in a collapsible navigation sidebar (`StudioSidebar.tsx`) with a clean single-row top bar, hybrid local + Firebase cloud sync drawer (`CloudProjectsDrawer.tsx`), and live offline detection (`OfflineIndicator.tsx`):

| Sidebar Group | Studio Module | Core Capabilities |
| :--- | :--- | :--- |
| **Create** | **Meme 2D** | Multimodal Gemini Vision auto-captioning, draggable typography canvas, Emoji Palette sticker picker, AI Voiceover TTS narration (`gemini-3.8-flash-lite-tts`), synthetic Web Audio SFX & `.webm` export |
| **Create** | **Text-to-Animation** | Prompt & Chronicle-to-Video storyboard engine (`gemini-4-hydrogen`), 8 procedural canvas motifs, Web Audio chord synth, `.webm` MediaRecorder video export |
| **Create** | **LEO 8K** | Long-form AI video synthesis up to **100 hours max duration**, VLM dense re-captioner (`gemini-3.1-flash-lite`), Magic Hour 2026 cluster dispatch |
| **Create** | **Quantum DiT** | Continuous spacetime ODE flow solvers (Dormand-Prince 5, RK4, Euler), 4K–16K synthesis telemetry, non-destructive Cinema VFX layer handoff |
| **Create** | **Chronicles** | **Unified Master Timeline** (Ages 0–5 & The Loop), **Tiers 1–5 Lore Codex**, **100-Species Cosmic Codex**, 1-click **Animate 5-Age Spine** |
| **Create** | **AI Directors** | 4 autonomous agents (*Aura Vance*, *Kaelen Thorne*, *Lyra Solis*, *Orion Kross*) collaborating with 1-click camera/lighting cues |
| **Finish & Publish** | **Cinema VFX** | 32K (32000×32000) @ 1000 FPS NLE workstation, 120 GHz `BigInt` sub-frame timebase, ACES 2.0 AP0, `.cube` 3D LUTs, HDR scopes & 192 kHz Fairlight audio |
| **Finish & Publish** | **Holo 3D** | 32-layer stratified depth slicing, 6-axis camera orbit lightfield viewport, `.holo` volumetric JSON manifest export |
| **Finish & Publish** | **YouTube** | Data API v3 resumable video uploader, `gemini-4-hydrogen` viral metadata generator, Google Account sign-in & Firestore cloud draft sync |
| **Systems & Commerce** | **Team** | Up to 50 RBAC seats, 10 isolated production workspaces, 50 TB AES-256 GCM vault, live queue telemetry & version rollback snapshots |
| **Systems & Commerce** | **Enterprise B2B** | Corporate B2B production pipelines, custom model builder, telemetry compliance, 18% GST tax invoicing |
| **Systems & Commerce** | **Market** | Web3 crypto (`ETH`, `SOL`, `MEME`, `USDT`) & Indian UPI dynamic QR template marketplace with audit ledger |
| **Systems & Commerce** | **Epoch 2060** | Interactive time-travel audit (1970–2100+), Y2038 32-bit rollover immunity verification, IEEE 754 64-bit safe timestamp normalizer |

---

## Key Capabilities in v2.4.0

### 1. Hybrid Local Storage + Firebase Auth & Firestore Cloud Sync
- **Instant Offline Workflow**: Meme canvases, audio layers, and workspace state stay responsive in local browser storage even when offline (`useOnlineStatus.ts` + `OfflineIndicator.tsx`).
- **Private Cloud Projects & Drafts**: Sign in with Google (`FirebaseContext.tsx`) to save and load Meme Studio projects (`/users/{userId}/projects/{projectId}`) and YouTube metadata drafts (`/users/{userId}/youtubeDrafts/{draftId}`) privately in Firestore. Large base64 blobs are stripped before cloud serialization (`src/utils/cloudSyncUtils.ts`) so documents stay lightweight and fast.
- **Granular Privacy & Delete My Data**: Inside `CloudProjectsDrawer.tsx`, creators can clear **Local Browser Data**, **Cloud Firestore Data**, or **Delete Everything** with confirmation safeguards.
- **Hardened Security Rules**: `firestore.rules` enforces default-deny, strict owner scoping (`request.auth.uid == userId`), document ID format checks, exact field whitelists (`hasOnly`), and server-time invariants, validated in CI via `npm run lint:rules` (`@firebase/eslint-plugin-security-rules`).

### 2. Real Gemini AI Workflows & Voiceover Narration
- **AI Voiceover Narration (`POST /api/audio/tts`)**: Powered by **`gemini-3.8-flash-lite-tts`** (via `@google/genai` `v1beta`), turning punchlines or narration scripts into playable `audio/wav` tracks directly inside `MemeAudioLayerPanel.tsx` for `.webm` video export.
- **Multimodal Vision, Storyboarding & Co-Director**: Powered by **`gemini-4-hydrogen`** and **`gemini-3.1-flash-lite`** across `/api/magic-captions`, `/api/generate-meme-image`, `/api/chat-director`, `/api/animation/storyboard`, `/api/youtube/generate-metadata`, `/api/director/dialogue`, `/api/expand-prompt`, and `/api/leo/vlm-recaption`, all with deterministic local fallbacks when offline or when `GEMINI_API_KEY` is omitted.

### 3. PWA & Hardened Android Packaging
- **Installable Offline PWA**: Configured via `vite-plugin-pwa` in `vite.config.ts` with Workbox precaching, Google Fonts runtime caching, `public/manifest.webmanifest` (`short_name: "MemeForge"`), and an accessible in-app install guide modal (`PWAInstallButton.tsx`).
- **Hardened Android Build**: `android/app/src/main/AndroidManifest.xml` enforces `android:allowBackup="false"` and `android:usesCleartextTraffic="false"`, `capacitor.config.json` enforces `"cleartext": false`, and `android/app/build.gradle.kts` activates release signing strictly from environment variables (`KEYSTORE_PATH`, `STORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`) with zero hardcoded fallback passwords.

---

## Getting Started (Local Development)

### Prerequisites
- **[Node.js](https://nodejs.org/)**: `v20.0.0+` (CI verified on `20.x` & `22.x`)
- **npm**: `v9.0.0+`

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
| `GEMINI_API_KEY` | Optional | Server-side Google GenAI SDK key (deterministic local fallbacks activate if omitted) | `your-gemini-api-key` |
| `MAGIC_HOUR_API_KEY` | Optional | Optional Magic Hour 2026 video cluster API key | `your-magic-hour-key` |
| `PORT` | Optional | Express 5 + Vite 8 server port (defaults to `3000`) | `3000` |
| `NODE_ENV` | Optional | Runtime environment (`development` or `production`) | `development` |
| `APP_URL` | Optional | Public origin URL for full-stack server links | `http://localhost:3000` |
| `KEYSTORE_PATH` | Release APK/AAB only | Path to local Android release `.jks` keystore | `/path/to/release.jks` |
| `STORE_PASSWORD` | Release APK/AAB only | Android keystore store password | `change-me-store-pass` |
| `KEY_ALIAS` | Release APK/AAB only | Android signing key alias | `memeforge-release` |
| `KEY_PASSWORD` | Release APK/AAB only | Android signing key password | `change-me-key-pass` |

### 3. Run Automated Tests & Validation
```bash
# Run TypeScript check, Firestore rules lint, all 113 tests (unit + API), Vite build, and bundle budget check:
npm run validate

# Or run individually:
npm run lint          # tsc --noEmit
npm run lint:rules    # eslint firestore.rules
npm test              # 113 tests across 22 test files via tsx --test
npm run build         # Vite 8 + VitePWA code-split production bundle
npm run check:bundle  # Verifies <= 500 KB primary entry JS chunk & multi-chunk splitting
```

### 4. Start the Full-Stack Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser and verify server health anytime via:
```bash
curl http://localhost:3000/api/health
```

---

## Android Build Instructions

```bash
# 1. Build production web + PWA assets
npm run build

# 2. Sync assets to Capacitor Android project
npx cap sync android

# 3A. Build Debug APK (.apk) for ADB sideloading
cd android && ./gradlew assembleDebug
adb install android/app/build/outputs/apk/debug/app-debug.apk

# 3B. Build signed Release App Bundle (.aab) (requires KEYSTORE_PATH, STORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD)
cd android && ./gradlew bundleRelease
```

---

## Backend API Reference (Express 5 + `@google/genai` v3.3.0)

All AI keys stay strictly server-side behind Express 5 `/api/*` endpoints (`15` registered routes in `src/utils/studioHealth.ts`):

| Route | Method | Engine / Model | Purpose |
| :--- | :---: | :--- | :--- |
| `/api/health` | `GET` | `studioHealth` | Live server health, `v2.4.0` capabilities, Gemini status, Epoch 2060 check |
| `/api/epoch/verify-time-integrity` | `GET` | IEEE 754 Validator | Y2038 / Y2060 64-bit time integrity audit |
| `/api/architecture/06-11-2026` | `GET` | `2026.11.06-stable` | Hardware accelerator catalog & architecture baseline |
| `/api/magic-captions` | `POST` | `gemini-4-hydrogen` | Multimodal meme image analysis returning 5 structured comedy captions |
| `/api/generate-meme-image` | `POST` | `gemini-4-hydrogen` | Custom sanitized SVG meme background scene synthesis with local fallback |
| `/api/audio/tts` | `POST` | `gemini-3.8-flash-lite-tts` | Playable WAV voiceover narration synthesis (`v1beta` audio response) |
| `/api/chat-director` | `POST` | `gemini-4-hydrogen` | Comedy co-director chat (`ThinkingLevel.HIGH` optional) |
| `/api/expand-prompt` | `POST` | `gemini-3.1-flash-lite` | Low-latency cinematic prompt enhancement |
| `/api/leo/vlm-recaption` | `POST` | `gemini-3.1-flash-lite` | Dense VLM optics & lighting re-captioning for LEO video studio |
| `/api/youtube/generate-metadata` | `POST` | `gemini-4-hydrogen` | High-CTR YouTube titles, descriptions, tags & virality analysis |
| `/api/youtube/upload` | `POST` | YouTube Data API v3 | Resumable upload with client Bearer OAuth token |
| `/api/magic-hour/generate` | `POST` | Magic Hour / Sora Compat | 2026 cluster video dispatch (`MAGIC_HOUR_API_KEY` optional) |
| `/api/quantum/generate` | `POST` | `q-dit-2060-ultra` | Quantum-temporal DiT render simulation & spacetime token telemetry |
| `/api/director/dialogue` | `POST` | `gemini-4-hydrogen` | 4-agent virtual production crew dialogue with 3D viewport actions |
| `/api/animation/storyboard` | `POST` | `gemini-4-hydrogen` | Text-to-Animation multi-scene storyboard generation with local fallback |

---

## Project Directory Structure

```text
├── .github/workflows/build.yml        # CI matrix (Node 20.x & 22.x): lint, lint:rules, 113 tests, build, bundle budget
├── AUDIT_REPORT.md                    # Full 7-dimension repository audit report with verified before/after metrics
├── android/                           # Hardened Capacitor native Android Gradle project (v2.4.0)
├── eslint.config.mjs                  # ESLint security-rules config for firestore.rules
├── firebase-applet-config.json        # Provisioned Firebase web SDK & Firestore database config
├── firebase-blueprint.json            # Firestore data schema & collection structure blueprint
├── firestore.rules                    # Deployed Eight Pillars Firestore security rules
├── public/                            # PWA icons, manifest.webmanifest & Chronicles lore asset
├── scripts/                           # Hardened APK/AAB build script, bundle budget check & PWA icon generator
├── tests/
│   ├── firestore-rules-spec.test.ts   # Firestore rules invariants & cloudSyncUtils unit tests
│   ├── meme-logic.test.ts             # Word wrap, mood filter & Web3/UPI wallet tests
│   └── server-api.test.ts             # Live Express 5 HTTP integration, security header, URL & rate-limit tests
├── src/
│   ├── components/                    # Modular studio tabs (lazy-loaded), sidebar, CloudProjectsDrawer, OfflineIndicator & ErrorBoundary
│   │   ├── StudioSidebar.tsx          # Collapsible 248px studio navigation rail
│   │   ├── CloudProjectsDrawer.tsx    # Google Sign-In, cloud projects/drafts sync & Delete My Data
│   │   ├── OfflineIndicator.tsx       # Live offline status banner
│   │   ├── ErrorBoundary.tsx          # Resilient React error boundary with recovery controls
│   │   ├── MemeAudioLayerPanel.tsx    # Synth SFX + live Gemini 3.8 TTS voiceover generator
│   │   ├── YouTubePublishTab.tsx      # YouTube Data API v3 publisher, Gemini 4 Hydrogen SEO & Cloud Drafts
│   │   └── ...                        # TextToAnimationTab, CinemaVfxEditorTab, QuantumEngineHubTab, etc.
│   ├── contexts/
│   │   └── FirebaseContext.tsx        # Firebase Auth (Google) + Firestore CRUD & Delete My Data provider
│   ├── data/                          # Templates, emoji catalog, unified timeline & 100-species codex + tests
│   ├── hooks/
│   │   ├── useOnlineStatus.ts         # Browser online/offline status listener
│   │   └── usePWAInstall.ts           # BeforeInstallPrompt & standalone install state hook
│   ├── lib/
│   │   └── firebase.ts                # Firebase App, Auth, Firestore initialization & structured error helper
│   ├── server/
│   │   └── securityMiddleware.ts      # Security headers, URL/SVG/year validators & sliding-window rate limiter
│   ├── types/                         # TypeScript models (meme, subscription, cinemaEngine, future2060, b2bEnterprise, etc.)
│   ├── utils/                         # Renderers, ODE math, audio PCM, cloudSyncUtils, studioHealth & unit tests
│   ├── App.tsx                        # Sidebar + top-bar shell with React.lazy code-splitting across 13 workspaces
│   └── main.tsx                       # React 19 root mount wrapped in ErrorBoundary & FirebaseProvider
├── server.ts                          # Express 5 app factory (createStudioApp) proxying GenAI SDK & Vite 8 middleware
├── vite.config.ts                     # Vite 8 + React + Tailwind v4 + Rollup manualChunks + VitePWA configuration
└── package.json                       # v2.4.0 dependencies & scripts (lint, lint:rules, test, build, check:bundle, validate)
```

---

## Security, Legal & Licensing

- **[Full Audit Report (AUDIT_REPORT.md)](AUDIT_REPORT.md)** · **[Security Policy (SECURITY.md)](SECURITY.md)** · **[Privacy Policy (PRIVACY.md)](PRIVACY.md)** · **[Terms of Service (TERMS.md)](TERMS.md)** · **[Apache License 2.0 (LICENSE)](LICENSE)**

Licensed under **Apache License, Version 2.0**.
