# PulseNet Full-Stack Protocol, Diagnostics, Privacy, Adaptive Power & Cloud Caching Suite

This plan upgrades PulseNet across all six selected areas—DNS/HTTP/3 protocol analysis, burst packet-loss & wireless quality diagnostics, VPN/proxy/Private DNS posture detection, battery-aware background execution, interactive Compose telemetry visualizers, and cloud control-plane caching & compression—complete with automated Android and backend tests plus an architecture benchmark guide.

## User Review & Critical Decisions

> [!IMPORTANT]
> All core scope and depth choices below reflect your confirmed selections. Review the architecture and defaults, then approve to begin implementation.

- **Confirmed Scope (All 6 Topics):** Protocol & DNS/HTTP/3 optimization probes, burst packet-loss & wireless signal diagnostics, VPN/proxy/Private DNS detection, battery/Power-Saver/Data-Saver background guardrails, high-craft Compose telemetry visualizers, and cloud control-plane response caching & compression.
- **Confirmed Surface Area:** Android app UI, speed-test & diagnostics engine, background workers, Node.js cloud control plane, OpenAPI specification, and architecture/benchmark documentation.
- **Confirmed Implementation Depth:** Full production implementation with automated Android JVM/Robolectric, Compose UI, and Node.js test coverage.
- **Default Permission & Compatibility Posture (Recommended):** Zero new dangerous Android permissions (relying solely on standard `ConnectivityManager`, `LinkProperties`, `PowerManager`, and `BatteryManager` APIs), strict public-endpoint validation for all probes, and backward-compatible conditional caching (`ETag` / `304`) plus opt-in `gzip` on the cloud control plane.

---

## 1. Overview & Core Concept

- **What It Does:** Adds an end-to-end **Protocol, Burst Quality, Privacy & Power Intelligence Suite** to PulseNet. On Android, users gain a live visual breakdown of DNS vs. DNS-over-HTTPS resolution, TCP/TLS/TTFB handshake timing, HTTP/3 (`Alt-Svc` / QUIC) edge readiness, 12-probe burst packet loss and p50/p95/p99 micro-jitter, VPN/proxy/Private DNS posture, and real-time battery/Data Saver health. Behind the scenes, background speed checks automatically defer under Power Saver, Data Saver, or low unplugged battery, while the Node.js control plane adds bounded LRU `ETag` caching (`304 Not Modified`), `gzip` compression, and an edge-profile diagnostics endpoint to cut Cloud Run CPU and egress costs.
- **Target Audience / Persona:** Power users, network engineers, mobile gamers, and remote workers troubleshooting sluggish connections, hidden VPN/DNS overhead, packet-loss micro-stutters, or background battery drain—plus backend operators scaling PulseNet's control plane on a lean Cloud Run budget.
- **Key Value:** Exposes *why* a fast Mbps link still feels sluggish (slow system DNS, missing HTTP/3, micro-burst loss, proxy/VPN detour, or weak Wi-Fi RSSI) while protecting device battery and shrinking cloud control-plane bandwidth.

---

## 2. User Experience & Visual Design

- **Key User Flows:**
  1. **Zero-State Discovery:** Opening the **Diagnostics** tab displays the new **Protocol, Burst & Privacy Suite** card alongside existing modules, with target selector chips (`Cloudflare Edge`, `Google Edge`, `Control Plane`) and an idle explainer summarizing what the scan measures.
  2. **Live Scan & Real-Time Feedback:** Tapping **Run Probe** (or **Run All Diagnostics**) smoothly transitions the card into an active telemetry state showing step-by-step progress (DNS & DoH -> Handshake & HTTP/3 -> 12-probe Burst Loss -> Privacy & Power Audit) with full cancellation support.
  3. **Visual Telemetry Inspection:** Once complete, the card reveals four crisp visual bands:
     - **Animated Protocol Waterfall Bar:** Spring-animated horizontal segmented bar (`DNS` / `TCP` / `TLS` / `TTFB`) paired with negotiated protocol (`HTTP/2`), `HTTP/3 Alt-Svc` readiness pill, and System DNS vs. DoH latency comparison.
     - **12-Slot Burst Packet-Loss Strip:** Compact color-coded telemetry strip rendering each probe's outcome (emerald for clean RTT, amber for jitter spike, coral for timeout/loss) above `Packet Loss %`, `p50 / p95 / p99`, and `Jitter` tiles.
     - **Privacy & Path Posture Banner:** Clear verdict badge indicating VPN tunnel status, HTTP proxy presence (redacted), and Android Private DNS (DoT) protection, with one-tap expandable tuning advice.
     - **Battery & Background Efficiency Strip:** Live status pills for battery level/charging, Android Power Saver, Data Saver restriction status, and whether scheduled background monitoring is cleared to run or automatically deferred.
  4. **Zero-Effort Background Protection:** When scheduled background monitoring executes while Power Saver is on, Data Saver restricts background network, or unplugged battery is below 20%, the worker cleanly defers and logs a clear status reason in Settings without draining battery.

- **Visual Identity & Theme:**
  - *Aesthetic Direction:* Precision dark network-telemetry cockpit — crisp tabular numerals, dark recessed metric wells, high-contrast status pills, and restrained spring motion without decorative clutter.
  - *Color Palette & Mood:* Strictly aligned with PulseNet's existing Material 3 dark tokens: `ObsidianBg` (`#070B12`) canvas, `CardElevated` (`#121B2B`) card shells, `GraphiteBorder` (`#1E293B`) hairline framing, `ElectricCyan` (`#00E5FF`) primary action & DNS/TCP accent, `SignalEmerald` (`#10B981`) optimal/HTTP/3/DoT state, `AmberPulse` (`#F59E0B`) moderate jitter/Power-Save/proxy advisory, and `SignalCoral` (`#EF4444`) packet loss or degraded path alerts.
  - *Typography & Hierarchy:* Bundled `Space Grotesk` for section titles and verdicts, `JetBrains Mono` with tabular numerals (`tnum`) for all millisecond, percentage, and dBm readouts so numbers never jitter horizontally during updates, and `Inter` for concise guidance copy.
  - *Component Styling & Layout:* Rounded `18.dp` elevated cards with `10.dp` recessed `ObsidianBg` metric tiles, `widthIn(max = 680.dp)` centered adaptive column for phones and tablets, 48dp minimum touch targets (`minimumInteractiveComponentSize`), Material ripple feedback on all interactive chips/toggles, and edge-to-edge safe inset handling.

- **Interactive Feedback & Motion:**
  - Spring-driven bar and gauge fills (`Spring.StiffnessLow` / `<300ms` transitions), `AnimatedVisibility` for expandable diagnostics recommendations, dedicated loading/empty/error states with one-tap retry, and deterministic Compose `testTag` hooks on every primary control and status banner.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Real OkHttp Event-Level Timing + `Alt-Svc` Inspection vs. Adding Heavy Native Cronet/QUIC Binaries**
  - *Chosen Approach:* Instrument OkHttp `EventListener` to capture exact nanosecond-resolution DNS, TCP connect, TLS handshake, and TTFB timings alongside real `Alt-Svc` header parsing for HTTP/3 (`h3`) advertisement and a real HTTPS DoH latency probe.
  - *Why:* Keeps APK size lean, avoids native Cronet binary bloat and build fragility, preserves PulseNet's existing hybrid TLS 1.3 and public-endpoint DNS pinning guardrails, and runs deterministically in Robolectric unit tests.
  - *Alternatives Considered:* Bundling Cronet/Chromium QUIC (`+8–12 MB` APK overhead and complex native test mocking) — deferred to optional future edge client builds and documented in the architecture guide.

- **Decision 2 — Zero-Permission Privacy & Power Inspection**
  - *Chosen Approach:* Read VPN, Private DNS, HTTP proxy metadata, battery level, Power Saver, and Data Saver status strictly from standard non-dangerous Android system APIs (`ConnectivityManager`, `LinkProperties`, `PowerManager`, `BatteryManager`).
  - *Why:* Fully complies with Google Play permission minimization rules, works immediately without nagging runtime permission dialogs, and keeps cellular/Wi-Fi telemetry privacy-safe.
  - *Alternatives Considered:* Requesting `READ_PHONE_STATE` for granular carrier cell-IDs — rejected because standard transport/bandwidth/Wi-Fi metrics deliver actionable diagnostics without sensitive telephony permissions.

- **Decision 3 — Bounded In-Memory LRU ETag Cache + Conditional Compression on Control Plane**
  - *Chosen Approach:* Add a fixed-capacity, byte-bounded LRU response cache (supporting `ETag`, `If-None-Match` -> `304 Not Modified`, `Cache-Control`, and `Vary: Accept-Encoding`) plus opt-in `gzip`/`deflate` compression on read-only metadata/posture/edge-profile routes and conditional `ETag` support on `GET /v1/sync/telemetry`.
  - *Why:* Eliminates repeated serialization and egress on Cloud Run while keeping heap usage strictly bounded (consistent with PulseNet's low-memory single-core optimization architecture) and avoiding compression side-channel risks on sensitive encrypted responses.
  - *Alternatives Considered:* Adding an external Redis tier — rejected to preserve PulseNet's zero-idle-cost Cloud Run architecture.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                         PULSENET ANDROID APPLICATION                         │
│                                                                              │
│  ┌────────────────────────────────────┐   ┌───────────────────────────────┐  │
│  │        Diagnostics Screen          │   │     Background Workers        │  │
│  │  • Protocol Waterfall Visualizer   │   │  • ScheduledSpeedWorker       │  │
│  │  • 12-Slot Burst Packet-Loss Strip │   │  • NetworkMonitorWorker       │  │
│  │  • VPN / Proxy / Private DNS Card  │   │  (Defers on Low Battery,      │  │
│  │  • Battery & Power Guardrail Pill  │   │   Power Saver, or Data Saver) │  │
│  └─────────────────┬──────────────────┘   └───────────────┬───────────────┘  │
│                    │ StateFlow (Immutable UI State)        │                  │
│  ┌─────────────────▼──────────────────┐   ┌───────────────▼───────────────┐  │
│  │       DiagnosticsViewModel         │   │  DevicePowerRuntimeInspector  │  │
│  │  • Target selection & cancellation │   │  • BatteryManager / PowerMgr  │  │
│  │  • Coordinated Run-All pipeline    │   │  • Connectivity Data Saver    │  │
│  └─────────────────┬──────────────────┘   └───────────────┬───────────────┘  │
│                    │                                      │                  │
│  ┌─────────────────▼──────────────────────────────────────▼───────────────┐  │
│  │                   NetworkDiagnosticsEngine                             │  │
│  │  ┌──────────────────────────────┐  ┌────────────────────────────────┐  │  │
│  │  │ ProtocolAndPacketLossProbe   │  │ NetworkPrivacyPostureInspector │  │  │
│  │  │ • System DNS vs. DoH RTT     │  │ • TRANSPORT_VPN & NOT_VPN      │  │  │
│  │  │ • EventListener DNS/TCP/TLS  │  │ • LinkProperties Private DNS   │  │  │
│  │  │ • Alt-Svc HTTP/3 detection   │  │ • Redacted HTTP Proxy check    │  │  │
│  │  │ • 12-probe burst loss/p95/99 │  │ • Leak / overhead verdict      │  │  │
│  │  └──────────────┬───────────────┘  └────────────────────────────────┘  │  │
│  └─────────────────┼──────────────────────────────────────────────────────┘  │
└────────────────────┼─────────────────────────────────────────────────────────┘
                     │ HTTPS (TLS 1.3 + Public-Endpoint Validator & Pinned DNS)
                     ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                   CLOUD CONTROL PLANE (Node.js / Cloud Run)                  │
│                                                                              │
│  ┌───────────────────────────────┐    ┌───────────────────────────────────┐  │
│  │ Bounded LRU ETag & Gzip Layer │───►│ Routes:                           │  │
│  │ • ETag / If-None-Match (304)  │    │ • GET /v1/diagnostics/edge-profile│  │
│  │ • Vary: Accept-Encoding       │    │ • GET /v1/security/crypto-posture │  │
│  │ • Safe gzip for read metadata │    │ • GET /v1/runtime/footprint       │  │
│  │ • Cache hit/miss & bytes stats│    │ • GET /v1/sync/telemetry (ETag)   │  │
│  └───────────────────────────────┘    └───────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State
- **Protocol & Burst Telemetry State:** Immutable result model holding DNS vs. DoH milliseconds, handshake breakdown (`dnsMs`, `tcpMs`, `tlsMs`, `ttfbMs`), negotiated HTTP version, `http3Advertised` + parsed `altSvcHeader`, 12 individual burst probe outcomes (RTT or lost), packet loss percentage, `p50 / p95 / p99` RTT, RFC 3550 jitter, and active link quality metrics.
- **Privacy & Path Posture State:** Immutable model capturing VPN active flag, Private DNS mode & redacted hostname, HTTP proxy detected flag & sanitized host-only summary (credentials stripped), and a computed privacy/overhead grade with actionable guidance.
- **Power & Background Runtime State:** Immutable snapshot of battery percent, charging state, Android Power Saver flag, Doze idle state, Data Saver restriction tier, and a deterministic `BackgroundExecutionDecision` (`ALLOWED` or `DEFERRED` with human-readable reason) shared by both the Diagnostics UI and background `WorkManager` workers.
- **Control-Plane Cache Metrics:** Bounded LRU cache tracking entry count, byte footprint, hit/miss ratio, `304 Not Modified` count, and compressed bytes saved, exposed cleanly via `/v1/runtime/footprint` and documented in OpenAPI `1.3.0`.

### Interactive Component & State Mapping
- **Target Selector Chips** (`Cloudflare Edge`, `Google Edge`, `Control Plane`) -> updates `selectedProtocolTarget` in `DiagnosticsViewModel` and re-labels the probe target without losing prior unrelated module states.
- **Run Probe / Cancel Button** -> launches/cancels an isolated coroutine job updating `DiagnosticModuleState` (`Idle` -> `Running(statusText)` -> `Ready(result)` / `Error(message)`), also wired into the top-level **Run All Diagnostics** and **Cancel All** controls.
- **Expandable Recommendations Toggle** -> reveals tailored remediation steps (e.g., enabling Private DNS, switching Wi-Fi band, investigating burst loss, or reviewing Data Saver rules) via `AnimatedVisibility`.
- **Background Workers (`ScheduledSpeedWorker` & `NetworkMonitorWorker`)** -> consult the shared power/runtime evaluator before opening network sockets; when deferred, persist a clear status note without failing or spinning retry loops.

### Verified Security & Privacy Safeguards
- **Public-Endpoint Validation on All Probes:** Every DNS, DoH, handshake, and burst-loss probe runs through PulseNet's strict public HTTPS validator and pinned public DNS resolver so local, private, or metadata addresses cannot be probed.
- **Zero Credential or PII Leakage in Privacy Reports:** Detected HTTP proxy URLs and DNS server names are stripped of embedded usernames, passwords, query strings, and raw local identifiers before reaching UI state, logs, or exports.
- **Safe Compression & Cache Isolation on the Cloud Control Plane:** Response caching is strictly bounded in memory and keyed to public read-only posture/edge routes, while authenticated per-device telemetry responses use private per-request `ETag` validation without cross-device cache sharing or compressing encrypted payloads.

### Verification Plan
- **Android JVM, Robolectric & Compose UI Tests:** Pure deterministic math tests (burst packet loss, p50/p95/p99 percentiles, jitter, `Alt-Svc` HTTP/3 parser, proxy redaction, and adaptive battery/Power-Saver/Data-Saver deferral rules) plus Robolectric Compose UI tests verifying the waterfall, burst strip, privacy badges, and power guardrails.
- **Node.js Control-Plane Tests:** Automated tests verifying `GET /v1/diagnostics/edge-profile`, `ETag` / `If-None-Match` `304 Not Modified` hits, `gzip` negotiation, LRU eviction bounds, private `ETag` behavior on `GET /v1/sync/telemetry`, and runtime footprint cache counters.
- **Build & Documentation Checks:** Full Android debug + release compilation (`compile_applet`, `compileDebugKotlin`, `compileReleaseKotlin`, `testDebugUnitTest`), full Node.js test suite, updated OpenAPI spec, and a new architecture & benchmark guide verifying all metrics and CLI commands.
