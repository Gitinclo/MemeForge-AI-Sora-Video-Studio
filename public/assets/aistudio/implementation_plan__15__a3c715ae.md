# PulseNet High-Density Networking Upgrade & Socket Efficiency Lab

Apply the single-core, ultra-low-footprint networking principles from *"16 Million Web Servers on Just ONE CPU Core"* (IPv6 AnyIP, compact slab-allocated per-connection state, and `smoltcp`/`AF_XDP` kernel-bypass architecture) across PulseNet's existing Google Cloud India control plane, an optional standalone Rust speed-test edge prototype, a new interactive Android Diagnostics lab & concurrency benchmark, and a quantitative Cloud Run vs. bare-metal India cost blueprint.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The plan preserves your existing Google Cloud India (`asia-south1`) Cloud Run control plane, Firestore persistence, and Android navigation structure while adding all five deliverables you selected. Please review the scope and confirm to proceed.

- **Confirmed Decision 1 — Architecture Strategy**: Keep the existing Google Cloud India Cloud Run control plane and Cloudflare edge split-plane intact; optimize the Node.js runtime in-place and introduce the Rust high-density edge server as an **optional standalone payload module** rather than replacing Cloud Run.
- **Confirmed Decision 2 — All Five Deliverables Included**:
  1. Slab-allocated memory & concurrency optimization in the Node.js control plane.
  2. Optional Rust speed-test edge server prototype & kernel-bypass (`IPv6 AnyIP` + `smoltcp` / `AF_XDP`) blueprint.
  3. Interactive Android UI comparing kernel vs. userspace socket efficiency inside Diagnostics.
  4. Real-network Android multi-connection concurrency benchmark mode (`1`–`32` concurrent streams).
  5. India (`₹` / GST / RBI ₹15,000) Cloud Run vs. bare-metal edge cost & scaling analysis document.
- **Recommended Default — Rust Verification Scope**: Because the Android cloud build container does not bundle a live `rustc` / Linux `AF_XDP` NIC environment, the Rust edge module will be authored as a clean, idiomatic, standards-compliant Cargo crate with complete data-plane logic, zero-allocation payload slabs, unit tests, and Linux `IPv6 AnyIP` / `AF_XDP` setup scripts, while Android (Gradle + Robolectric) and Node.js (`node --test --experimental-test-coverage`) suites will be compiled and verified end-to-end in the workspace.

---

### 1. Overview & Core Concept

- **What It Does**: Bridges extreme low-level Linux networking theory with PulseNet's real-world telemetry stack across four layers:
  1. **Control-Plane Efficiency (Node.js)**: Eliminates per-request GC churn in rate limiting and response serialization using pre-allocated typed-array ring slabs, tuned HTTP keep-alive/socket limits, and live runtime memory-per-key telemetry.
  2. **High-Density Edge Prototype (Optional Rust Module)**: Demonstrates a single-core cooperative edge payload server featuring a compact 16-byte connection slot descriptor, pre-allocated high-entropy download/upload buffers, and a pluggable transport architecture bridging standard non-blocking sockets with `smoltcp` + `AF_XDP` + `IPv6 AnyIP`.
  3. **In-App Socket Efficiency & Concurrency Lab (Android)**: Adds two interactive telemetry cards inside PulseNet's **Diagnostics** screen — a visual simulator comparing memory footprints and port limits from `10K` to `16M` endpoints, plus a live multi-connection concurrency benchmark sweeping `1` to `32` parallel HTTP streams against PulseNet's validated public edge endpoint.
  4. **Economic & Scaling Blueprint**: Quantifies exact INR (`₹`) break-even points comparing GCP `asia-south1` Cloud Run + Cloudflare Edge against dedicated bare-metal IPv6 AnyIP / `AF_XDP` edge servers under Indian GST and RBI e-mandate limits.
- **Target Audience / Persona**: Network engineers, systems developers, and PulseNet power users who want to understand and benchmark how socket memory, concurrency, HTTP connection reuse, and kernel bypass affect throughput, latency, and cloud spend.
- **Key Value**: Cuts control-plane V8 heap overhead and tail-latency spikes under bursty mobile traffic today, gives engineers a concrete blueprint for bare-metal edge expansion at scale, and turns PulseNet's Diagnostics tab into a hands-on systems-networking lab.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Discovering the Lab**: Users open PulseNet's existing **Diagnostics** tab and scroll past the existing LAN/WAN, Dual-Stack/CGNAT, and Multi-Region cards to reach two new high-precision telemetry modules (accessible without blocking existing Pro diagnostics):
     - **Socket Architecture & Memory Lab** (interactive zero-network calculator).
     - **Multi-Connection Concurrency Benchmark** (real-network live probe).
  2. **Exploring Kernel vs. Userspace Efficiency**: Users drag the **Target Concurrent Connections** slider (`10K`, `100K`, `1M`, `4M`, `16M`) and select a **Server RAM Budget** (`2 GB`, `10 GB`, `32 GB`, `64 GB`). Spring-animated horizontal bars instantly compare required memory and maximum feasible single-core capacity across four architectures (Process-per-Connection, Linux `epoll` Socket, Node.js Slab Event Loop, and Rust `smoltcp` + `AF_XDP` + IPv6 AnyIP), highlighting the 65,535 IPv4 port ceiling vs. IPv6 AnyIP address-space expansion.
  3. **Running the Multi-Connection Concurrency Benchmark**: Users pick a concurrency preset (`4`, `8`, `16`, or `32` simultaneous streams) or a full escalation sweep (`1 → 4 → 8 → 16 → 32`) and tap **Run Sweep**. A live progress badge streams each concurrency tier's measured **Requests/sec**, **P50 / P95 / P99 Latency (ms)**, **Socket Reuse %**, and **JVM Heap Delta (KB)**, culminating in an optimal-concurrency verdict explaining where diminishing returns or router/ISP contention begin.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Precision dark network-telemetry cockpit — crisp tabular readouts, hairline borders, high-contrast status bands, and spring-damped comparison bars matching PulseNet's established visual language.
  - *Color Palette & Mood*: Strictly uses PulseNet's Material 3 dark scheme tokens (`ObsidianBg` deep obsidian canvas, `CardElevated` / `CardSubtle` layered containers, `GraphiteBorder` 1dp outlines, `ElectricCyan` active controls and primary data series, `SignalEmerald` optimal userspace/high-efficiency metrics, `AmberPulse` kernel/port-ceiling warnings, and `SignalCoral` OOM/overflow indicators).
  - *Typography & Hierarchy*: Uses existing `PulseNetTypography` with prominent numeric figures for RAM footprints, bytes-per-connection badges, and P99 latencies, paired with compact muted metadata labels (`SlateMuted`) for architectural explanations.
  - *Component Styling & Layout*: Centered responsive single-column cards (`widthIn(max = 680.dp)`) with minimum `48.dp` interactive touch targets (`minimumInteractiveComponentSize`), segmented filter chips for RAM/concurrency presets, and custom Canvas/bar visualizations with zero layout jumps.
- **Interactive Feedback & Motion**:
  - Spring-animated (`Spring.StiffnessLow`) memory-footprint and throughput scaling bars.
  - Real-time tier-by-tier streaming updates while the concurrency sweep runs, with immediate cancel support via the existing top-level **Cancel Diagnostics** button.
  - Typed error banners (`NetworkDiagnosticError`) for offline or SSRF-blocked endpoints and clear empty-state guidance prior to the first run.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Compact Typed-Array Slabs in Node.js Control Plane**:
  - *Chosen Approach*: Replace per-device JS arrays (`Array.filter` allocations on every request) inside `SlidingWindowRateLimiter` with a fixed-capacity ring-buffer slab backed by pre-allocated `Float64Array` timestamp rings and an O(1) head/count pointer per key, plus pre-serialized `Buffer` templates for hot responses and tuned Node HTTP server timeouts (`keepAliveTimeout`, `headersTimeout`, `maxRequestsPerSocket`).
  - *Why*: Mirrors the video's core lesson (eliminate per-connection heap allocations and pointer chasing) inside Node 20 with **zero external npm dependencies**, preserving 100% compatibility with existing Firestore, OIDC, and HMAC tests while shrinking steady-state memory per tracked device and eliminating GC pauses.
  - *Alternatives Considered*: Rewriting the control plane in Rust/C++ immediately (rejected per your preference to preserve the proven Cloud Run stack and keep operational complexity low).
- **Decision 2 — Real-Network Bounded Concurrency Sweep on Android**:
  - *Chosen Approach*: Execute real HTTPS probes through PulseNet's hardened OkHttp stack (`SafePublicEndpointDns`, `SafePublicEndpointInterceptor`, `followSslRedirects(false)`, `Cache-Control: no-store`, `Accept-Encoding: identity`) using structured Kotlin coroutines, monotonic `System.nanoTime()`, and strict per-tier caps (`1`, `4`, `8`, `16`, `32` streams, bounded timeout) so the benchmark yields genuine device/ISP concurrency data without triggering abuse filters or draining mobile data.
  - *Why*: Gives users authentic, repeatable telemetry on their actual phone and network rather than synthetic placeholder numbers, while respecting PulseNet's strict SSRF and data-cap guardrails.
  - *Alternatives Considered*: Opening thousands of raw local loopback sockets on Android (rejected due to Android SELinux/ulimit restrictions and potential ANR/battery impact on consumer handsets).
- **Decision 3 — Optional Rust Edge Crate Structured for Portability + Kernel Bypass**:
  - *Chosen Approach*: Design the optional Rust edge module with a clean separation between a 16-byte `#[repr(C)]` connection-slot state table, a zero-allocation rotating payload ring, a runnable standard non-blocking socket listener, and a feature-gated `smoltcp` + `AF_XDP` + `IPv6 AnyIP` data-plane adapter accompanied by Linux host configuration scripts.
  - *Why*: Lets engineers inspect, test, and run the core state machine on any Linux/macOS machine while keeping the exact kernel-bypass structures and `ip -6 route add local` setup ready for bare-metal NIC deployment.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                         Android Client (PulseNet)                          │
│                                                                            │
│  ┌────────────────────────────────────┐  ┌──────────────────────────────┐  │
│  │    DiagnosticsScreen (Compose)     │  │   DiagnosticsViewModel       │  │
│  │  • Socket Efficiency Lab Card      │◄─┤   (StateFlow UI State)       │  │
│  │    (10K–16M Slider + RAM Budget)   │  │   • Pure Efficiency Model    │  │
│  │  • Concurrency Benchmark Card      │─►│   • Cancellable Sweep Job    │  │
│  │    (1→32 Stream Sweep + P50/P99)   │  └──────────────┬───────────────┘  │
│  └────────────────────────────────────┘                 │                  │
│                                                         ▼                  │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │      NetworkDiagnosticsEngine + CustomEndpointValidator (SSRF)       │  │
│  │  • Bounded OkHttp Multi-Stream Sweep (monotonic System.nanoTime)     │  │
│  │  • Socket Reuse Tracking, P50/P95/P99 Percentiles, JVM Heap Delta    │  │
│  └──────────────────────────┬───────────────────────┬───────────────────┘  │
└─────────────────────────────┼───────────────────────┼──────────────────────┘
                              │ Signed Control Plane  │ Public Edge Payloads
                              ▼                       ▼
┌──────────────────────────────────────────┐  ┌──────────────────────────────┐
│  GCP India Cloud Run Control Plane       │  │  Edge Data Plane             │
│  (Node.js 20 — Optimized In-Place)       │  │                              │
│  • Slab-Allocated Float64 Ring Limiter   │  │  • Default: Cloudflare Edge  │
│  • Tuned HTTP Keep-Alive & Socket Caps   │  │  • Optional Module: Rust     │
│  • Pre-Allocated Static Response Buffers │  │    Single-Core Edge Server   │
│  • /healthz + /v1/runtime/footprint      │  │    - 16B ConnSlot State      │
│  • Firestore REST + Google OIDC + HMAC   │  │    - Zero-Alloc Payload Slab │
└──────────────────────────────────────────┘  │    - IPv6 AnyIP + AF_XDP     │
                                              │      / smoltcp Blueprint     │
                                              └──────────────────────────────┘
```

- **Data Model & State**:
  - **Socket Efficiency Model (Pure Domain Logic)**: Models four server architectures (`PROCESS_PER_CONN`, `LINUX_EPOLL_KERNEL`, `NODE_SLAB_EVENT_LOOP`, `RUST_SMOLTCP_AF_XDP`) with explicit bytes-per-connection constants (from `4 MB` down to `620 B` total / `16 B` guest state), computing required RAM, feasibility against the user's RAM budget, max single-core endpoints, and IPv4 16-bit port exhaustion vs. IPv6 AnyIP headroom.
  - **Concurrency Benchmark State**: Immutable `ConcurrencyBenchmarkResult` holding per-tier `ConcurrencyTierMetric` records (`concurrencyLevel`, `completedRequests`, `failedRequests`, `requestsPerSecond`, `p50Ms`, `p95Ms`, `p99Ms`, `reusedConnectionRatio`, `heapDeltaKb`), plus an `optimalConcurrency` and `scalingEfficiencyPercent` summary.
  - **Node.js Slab Rate Limiter & Runtime Footprint**: Pre-allocated typed-array ring pool tracking fixed window slots per device key with LRU eviction when capacity is reached, exposing non-PII memory metrics (`rssBytes`, `heapUsedBytes`, `trackedRateLimitKeys`, `estimatedBytesPerKey`, `activeConnections`, `keepAliveTimeoutMs`) for observability and tests.
- **Interactive Component & State Mapping**:
  - *Slider / RAM Chip Tap* → updates immutable `SocketLabConfig` in `DiagnosticsViewModel` → recomputes comparison rows synchronously via pure domain math → animates Compose comparison bars and port-limit callout.
  - *Concurrency Preset / Run Sweep Tap* → launches cancellable coroutine in `DiagnosticsViewModel` → invokes `NetworkDiagnosticsEngine.runConcurrencyBenchmark` → streams partial tier metrics into `DiagnosticsUiState` → renders live tier table, scaling bars, and bottleneck recommendation; tapping **Cancel** cancels the job and cleanly closes idle sockets.
  - *Control-Plane Requests* → pass through slab-backed `SlidingWindowRateLimiter` and tuned HTTP server limits → return pre-allocated buffers for fast-path health/error responses while preserving all HMAC, replay, Firestore, and OIDC guarantees.
- **Verification Plan**:
  - **Node.js Tests**: Extend existing cloud unit tests with slab ring-buffer wrap-around, eviction, memory-footprint verification, `/v1/runtime/footprint`, and burst concurrency checks (`node --test --experimental-test-coverage`).
  - **Android JVM & Robolectric Tests**: Add pure unit tests for the 16M socket memory/port calculator and percentile/scaling math, plus Compose UI tests exercising slider/chip interactions and concurrency benchmark state rendering (`gradle :app:testDebugUnitTest :app:lintDebug :app:minifyReleaseWithR8`).
  - **Documentation Sync**: Update architecture map and cost/scaling docs (`docs/HIGH_DENSITY_EDGE_AND_COST_BLUEPRINT.md`, `README.md`, `AGENTS.md`) and verify every referenced path exists on disk.
