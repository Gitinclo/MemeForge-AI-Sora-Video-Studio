# PulseNet — Release Hardening, Engine Calibration & CI Readiness Plan

A four-track production hardening upgrade for PulseNet that locks down custom-server networking, backup/privacy defaults, and debug-only entitlement testing; eliminates measurement skew with rotating upload payloads, isolated single-stream pools, and device tuning presets; verifies all Room v1→v5 database migrations with R8 release shrinking; and adds honest root documentation, licensing, and GitHub Actions CI.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> This plan reflects your confirmed preferences from our clarification questions and keeps AI Studio's platform signing configuration intact so preview builds and updates continue working seamlessly.

- **Confirmed Scope (All 4 Tracks Enabled):**
  1. **Security, Custom Endpoint Protection, Backup & Privacy Redaction**
  2. **Engine Accuracy, Payload Rotation & Device Hardware Tuning**
  3. **Room Schema Export, v1→v5 Migration Tests & R8 Release Rules**
  4. **Root Documentation, Open-Source License & GitHub Actions CI**
- **Confirmed Local Preview Policy:** Local Entitlement Preview is strictly restricted to debug builds (`BuildConfig.DEBUG`) so release builds cannot activate simulated subscriptions.
- **Confirmed Custom Server Policy:** Strict public-only custom endpoint validation by default—blocking loopback, private LAN, link-local, multicast, non-HTTP(S) schemes, and redirects to private addresses.

---

## 1. Overview & Core Concept

PulseNet already delivers multi-stream speed testing, bufferbloat grading, Layer-7 app readiness, diagnostics, and a 9-state subscription guardrail engine. Before shipping to real users or benchmarking across devices ranging from 90 Hz mid-range 5G phones to 120 Hz Wi-Fi 7 flagships, four engineering gaps must be closed:
- **Network & Release Safety:** Custom test servers must never reach internal routers, loopback services, or private cloud metadata hosts; device backups must not leak billing or Wi-Fi telemetry; and Local Entitlement Preview must be unreachable in release builds.
- **Measurement Fidelity Across Hardware Tiers:** Upload streams must rotate non-compressible payloads without GC stalls, single-stream checks must run on an isolated connection pool rather than reusing multi-stream HTTP/2 sockets, and users should be able to match stream concurrency to their handset tier (mid-range 90 Hz vs. flagship Wi-Fi 7 120 Hz).
- **Schema & Build Durability:** Every database migration from version 1 through version 5 must be validated automatically with exported schemas, and release builds must shrink cleanly with R8.
- **Honest Repository Governance:** Contributors and users need a clear root overview separating implemented features from planned specs, a calibration & profiling guide, a license, and automated CI checks.

---

## 2. User Experience & Visual Design

### Visual Identity & Telemetry Cohesion
- Preserves PulseNet's dark-first obsidian telemetry theme (`ObsidianBg` canvas, elevated slate surfaces, `ElectricCyan` live telemetry accents, `SignalEmerald` verified healthy checks, `AmberPulse` caution notices, and `SignalCoral` blocked/warning indicators).
- All new toggles, preset chips, and warning banners adhere to Material 3 spacing, minimum 48dp touch targets, clear screen-reader content descriptions, and clean edge-to-edge scrolling.

### Key User-Facing Additions
1. **Privacy-by-Default Export Redaction (Settings → Privacy & Logging):**
   - Adds a clear **"Redact Sensitive Fields in Exports"** toggle (enabled by default). When ON, exported JSON, CSV, PNG summary cards, and ISP PDF reports mask Wi-Fi SSID and public IP details while keeping full throughput, latency, jitter, and SLA metrics intact.
2. **Strict Public Custom Server Validation & Warning (Settings → Server Backend):**
   - Inline validation immediately flags non-HTTP(S) schemes, loopback (`localhost`, `127.0.0.1`, `::1`), private LAN (`10.x`, `172.16.x`, `192.168.x`), and link-local addresses with a clear explanatory message before any socket opens, plus a concise reminder that custom tests transmit traffic to the third-party host you enter.
3. **Device Hardware Tuning Presets (Settings → Benchmark Engine):**
   - Adds a one-tap **Hardware Profile** selector (`Balanced Auto`, `Mid-Range / 90 Hz Eco`, and `Flagship / Wi-Fi 7 120 Hz`) that tunes parallel stream counts and upload buffer sizing while keeping the manual stream/duration sliders accessible for power users.
4. **Release-Safe Paywall Experience (Subscription Paywall):**
   - In debug builds, the Local Entitlement Testing studio remains available for emulator and QA verification. In release builds, local preview controls are automatically hidden and rejected at the repository boundary so only verified Google Play Billing purchases unlock Pro features.

---

## 3. Key Product Decisions & Trade-Offs

### Track 1 — Security, Endpoint Protection, Backup & Privacy
- **Public-Only Endpoint Guard (Pre-Flight + DNS + Redirect Interceptor):**
  - *Chosen Approach:* Validate custom URLs at input time AND enforce an OkHttp network interceptor + DNS address check that rejects loopback, private RFC 1918, IPv6 ULA (`fc00::/7`), link-local (`169.254/16`, `fe80::/10`), multicast, and unspecified addresses both on the initial request and across any HTTP redirect hops.
  - *Why:* Static string checks alone can be bypassed by DNS rebinding or a public URL redirecting to a private address.
- **Manifest Backup & Transport Hardening:**
  - *Chosen Approach:* Set `allowBackup="false"`, tighten backup/extraction rules to exclude billing/telemetry stores, and add a Network Security Config disabling cleartext HTTP traffic by default.
  - *Why:* Prevents unencrypted backups from copying local entitlement state or Wi-Fi/network history across devices.
- **Debug-Only Local Preview Boundary:**
  - *Chosen Approach:* Gate local preview activation behind `BuildConfig.DEBUG` (with an injectable boolean flag for deterministic unit tests covering both debug and release behavior).
  - *Why:* Ensures zero possibility of shipping a client-side subscription bypass in a production APK/AAB while keeping local emulator and automated testing frictionless.

### Track 2 — Measurement Accuracy & Hardware Fine-Tuning
- **Pre-Allocated Rotating Non-Compressible Upload Buffers:**
  - *Chosen Approach:* Replace static repeated upload byte arrays with a pre-allocated 256 KB high-entropy ring rotated with per-chunk deterministic offsets/XOR masks across iterations.
  - *Why:* Prevents ISP/proxy middleboxes from compressing or shortcutting repeated chunks while keeping heap allocations near zero so mid-range SoCs (e.g., Dimensity 700) avoid GC pauses during 90 Hz rendering.
- **Isolated Single-Stream Client Pool:**
  - *Chosen Approach:* Run the 1-Stream Truth Check on a dedicated OkHttp client with its own isolated connection pool and single-stream concurrency rather than sharing the multi-stream pool.
  - *Why:* Eliminates HTTP/2 socket reuse and warm-connection carry-over that can inflate single-flow speed readings.
- **Hardware Tuning Presets:**
  - *Chosen Approach:* Provide curated presets for mid-range 90 Hz phones (4 streams, lean buffers) vs. flagship Wi-Fi 7 120 Hz phones (8 streams, high-throughput buffers), while keeping 10 Hz immutable chart snapshots bounded so UI frame times stay comfortably under 8.33 ms (120 Hz) and 11.1 ms (90 Hz).

### Track 3 — Database Schema Durability & Release Shrinking
- **Room Schema Export & Automated v1→v5 Migration Suite:**
  - *Chosen Approach:* Enable `exportSchema = true` with KSP schema output configured and add a Robolectric JVM migration test suite verifying every upgrade path (`1→5`, `2→5`, `3→5`, `4→5`, and clean `5`) with seeded rows and strict column/index checks.
  - *Why:* Guarantees existing users never hit startup crashes or data loss when upgrading across database versions, and runs in seconds on JVM without requiring an emulator.
- **R8 Release Minification & ProGuard Keep Rules:**
  - *Chosen Approach:* Enable `isMinifyEnabled = true` and `isShrinkResources = true` on release builds with explicit keep rules for Kotlin Serialization, Moshi generated adapters, Room entities/DAOs, OkHttp, WorkManager, and Google Play Billing, while preserving AI Studio's existing signing configurations untouched.
  - *Why:* Cuts APK size, hardens release bytecode, and ensures reflection/serialization classes survive shrinking cleanly.

### Track 4 — Root Documentation, License & CI Automation
- **Honest Implementation Status & Calibration Playbook:**
  - *Chosen Approach:* Publish a crisp root overview separating **Implemented** Android functionality from **Planned** architecture docs, accompanied by exact verified Gradle commands, an `iperf3`/`netem` lab calibration & `adb` profiler checklist, an MIT license, and a GitHub Actions workflow covering unit/migration tests, Android Lint, and Debug/Release assembly.
  - *Why:* Gives engineers, reviewers, and future agents an accurate single source of truth without overclaiming unverified benchmarks or compliance certifications.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Architecture & Hardening Flow

```
┌────────────────────────────────────────────────────────────────────────────┐
│                   Settings, Dashboard & Paywall UI                         │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌────────────┐  │
│  │ Hardware Tuning Presets │  │ Export Privacy Toggle   │  │ Paywall UI │  │
│  │ (Eco 90Hz / Wi-Fi 7)    │  │ (Redact SSID/IP/ISP)    │  │ (Debug Lab)│  │
│  └────────────┬────────────┘  └────────────┬────────────┘  └─────┬──────┘  │
└───────────────┼────────────────────────────┼─────────────────────┼─────────┘
                ▼                            ▼                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                   Domain Validation, Privacy & Engine Core                 │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌────────────┐  │
│  │ Custom Endpoint Guard   │  │ Rotating Payload Ring   │  │ Release    │  │
│  │ (Scheme + IP/DNS +      │  │ + Isolated 1-Stream     │  │ Entitlement│  │
│  │  Redirect Interceptor)  │  │   OkHttp Connection Pool│  │ Gate       │  │
│  └────────────┬────────────┘  └────────────┬────────────┘  └─────┬──────┘  │
└───────────────┼────────────────────────────┼─────────────────────┼─────────┘
                ▼                            ▼                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│               Persistence, Export & Release Verification Layer             │
│  ┌─────────────────────────┐  ┌─────────────────────────┐  ┌────────────┐  │
│  │ Room DB v5              │  │ Redaction-Aware         │  │ R8 Rules + │  │
│  │ (exportSchema = true +  │  │ JSON / CSV / PNG / PDF  │  │ CI Pipeline│  │
│  │  v1→v5 Migration Tests) │  │ Signed Exporters        │  │ + README   │  │
│  └─────────────────────────┘  └─────────────────────────┘  └────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State
- **User Settings Extensions (DataStore):** Adds `redactSensitiveExports` (Boolean, default `true`) and `hardwareTuningProfile` (`BALANCED`, `MID_RANGE_ECO`, `FLAGSHIP_WIFI7`), seamlessly backward-compatible with all existing settings.
- **Custom Endpoint Validation Result:** Structured result (`Allowed(normalizedUri)` vs. `Rejected(reason)`) enforced both during live Settings URL entry and inside an OkHttp interceptor + custom DNS validator that checks every resolved IP and redirect destination.
- **Release Entitlement Gate:** `SubscriptionRepository` accepts `allowLocalPreview: Boolean = BuildConfig.DEBUG`, returning a clear rejection and recording an audit entry if local preview activation is invoked in release mode.
- **Room Database v5 Schema:** Preserves all existing tables and forward-only migrations (`1→2`, `2→3`, `3→4`, `4→5`) with `exportSchema = true` generating deterministic JSON schema snapshots.

### Interactive Component & State Mapping
- **Settings → Custom Server Input:** Typing a custom URL runs immediate public-endpoint validation, highlights blocked private/loopback/unsafe addresses inline, disables the "Verify Endpoints" button until valid, and surfaces a concise custom-host privacy reminder.
- **Settings → Privacy & Logging:** Toggling **"Redact Sensitive Fields in Exports"** updates `UserSettings.redactSensitiveExports`, immediately applying redaction across Dashboard and History exports (JSON, CSV, PNG summary cards, and signed ISP PDFs).
- **Settings → Benchmark Engine:** Selecting a **Hardware Profile** chip updates `hardwareTuningProfile` and sets matching parallel streams (`4` for Mid-Range 90 Hz Eco, `6` for Balanced, `8` for Flagship Wi-Fi 7 120 Hz) and upload buffer sizing without overriding manual fine-tuning if the user adjusts sliders later.
- **Paywall → Local Testing Studio:** Conditionally rendered only when `BuildConfig.DEBUG` is true; in release builds, checkout strictly flows through Google Play Billing.

### Key Safeguards & Integrity Guarantees
- **Public-Only Network Boundary & Transport Security:** Custom server requests validate schemes (`http`/`https`), resolved IP addresses, and every redirect hop to prevent access to local or private network ranges, backed by strict manifest backup exclusion (`allowBackup="false"`) and a default-HTTPS Network Security Config.
- **Release-Safe Billing & Privacy Defaults:** Local entitlement preview is strictly locked behind debug builds at both UI and repository layers, and sensitive Wi-Fi SSID/IP details are redacted by default in shared/exported reports unless explicitly enabled by the user.
- **Reproducible Builds & Verified Migrations:** All Room migrations (`v1 → v5`) are validated automatically via local JVM tests with exported schemas, and release artifacts use R8 shrinking with full keep rules while keeping signing keys out of source control.
