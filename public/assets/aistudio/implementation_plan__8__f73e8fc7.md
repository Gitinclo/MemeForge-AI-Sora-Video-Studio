# PulseNet 2027 Pro — Next-Gen Measurement Truth & Root-Cause Diagnostics

Elevate PulseNet from a high-precision speed test into a 2027-grade network quality workbench for prosumers, gamers, remote workers, and network engineers—adding Layer-7 application readiness scoring (4K HDR, Cloud Gaming, VoIP/Video MOS), LAN-vs-WAN bottleneck isolation with live gateway pinging, IPv4/IPv6 dual-stack & CGNAT inspection, single-stream vs. multi-stream truth with percentile statistics, multi-region peering diagnostics, HTTP/1.1 vs. HTTP/2 comparison, `Gbps` units, and one-tap CSV export.

## User Review & Critical Decisions

> [!IMPORTANT]
> All six next-generation capability pillars and your preferred navigation layout from Phase 1 are incorporated below, along with our recommended engineering defaults for real device telemetry and backward-compatible storage.

- **Confirmed Decision 1 — Full 2027 Pro Feature Set**: Deliver all six requested upgrades end-to-end: (1) Application Readiness scores (4K/HDR Streaming, Cloud/Multiplayer Gaming, VoIP/Video MOS, Web Browsing), (2) LAN vs. WAN bottleneck isolation with router gateway ping, (3) IPv4 vs. IPv6 dual-stack & CGNAT detection, (4) Single-Stream vs. Multi-Stream truth with `p50`/`p95`/`p99`/peak stats, RFC 3550 jitter, and packet loss, (5) Multi-Region Path Latency comparison, and (6) HTTP/1.1 vs. HTTP/2 protocol toggle, `Gbps` unit support, and CSV export.
- **Confirmed Decision 2 — Hybrid Navigation & Visibility**: Add a dedicated **Diagnostics** tab to the main adaptive navigation bar/rail for interactive root-cause tools (LAN/WAN Gateway Ping, IPv4/IPv6 Dual-Stack & CGNAT Inspector, Multi-Region Path Comparison), while surfacing concise **App Readiness**, **Single vs. Multi-Stream**, **Percentile/RFC 3550**, and **Quick Jump to Diagnostics** summary cards directly on the Test Dashboard and enriched History items.
- **Recommended Default — 100% Real Network & OS Telemetry**: Execute real Android `LinkProperties` gateway discovery, real TCP/HTTP gateway and WAN probes, real `Inet4Address`/`Inet6Address` dual-stack socket probes, real RFC 6598 (`100.64.0.0/10`) & RFC 1918 CGNAT/NAT analysis, and real multi-region HTTP/2 probes—never fabricated mock numbers.
- **Recommended Default — Zero-Data-Loss Schema Upgrade**: Migrate the local Room database smoothly from v3 to v4 with additive nullable columns so all existing speed test and Wi-Fi health history remains intact, and keep PNG/JSON/CSV sharing strictly zero-permission via `FileProvider`.

---

## 1. Overview & Core Concept

- **What It Does**: Transforms raw bandwidth figures into verifiable engineering truth and plain-language root-cause answers: *Can my connection sustain 4K HDR and lag-free Zoom calls under load? Is my single-TCP flow healthy or hidden behind 8 parallel streams? Is slowness coming from my local Wi-Fi/router or my ISP's international peering? Am I behind CGNAT with working IPv6?*
- **Target Audience / Persona**: Prosumers, competitive gamers, remote workers diagnosing video-call jitter, and network engineers/self-hosters auditing ISP tiers, peering paths, and HTTP protocol efficiency.
- **Key Value**: Bridges the gap between shallow consumer speed tests (single peak Mbps) and unfriendly CLI tools (`iperf3` / `mtr`) in a fast, ad-free, privacy-first dark telemetry interface.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Precision Benchmark Flow (Test Dashboard)**:
   - User selects preferred unit (`Mbps` → `MB/s` → `Gbps` cycle chip), opens Quick Settings to optionally enable **Single-Stream Comparison** or choose **Protocol (`HTTP/2` vs. `HTTP/1.1`)**, and taps **Start**.
   - During the run, the circular speedometer, live dual-series chart, and phase stepper display real-time download/upload throughput, loaded latency, active protocol badge, and packet loss/RFC 3550 jitter.
   - Upon completion, the Dashboard reveals a crisp **2027 Pro Verdict Suite**:
     - **Application Readiness Grid**: 4 color-coded readiness tiles (**4K HDR Streaming**, **Cloud & Online Gaming**, **Video Calls & VoIP** with ITU-T G.107 MOS score `1.0–4.5`, and **Web Browsing**) with status badges (`Optimal`, `Good`, `Fair`, `Degraded`).
     - **Measurement Truth Strip**: Side-by-side **Single-Stream vs. Multi-Stream** comparison bar (plus scaling efficiency ratio), **Percentiles (`p50`, `p95`, `p99`, Peak)**, **RFC 3550 Jitter**, **Packet Loss %**, and **Negotiated Protocol**.
     - **One-Tap Actions**: Open the **Share & Export** sheet (now supporting **PNG Card**, **JSON v1.1**, and **CSV Spreadsheet**) or jump straight into the **Diagnostics** tab with the latest test context pre-loaded.
2. **Root-Cause Workbench Flow (Diagnostics Tab)**:
   - User taps the new **Diagnostics** tab (4-destination adaptive `NavigationBar` on phones, `NavigationRail` on tablets/foldables) and taps **Run Full Diagnostics** (or runs any individual module independently):
     - **LAN vs. WAN Bottleneck Analyzer**: Discovers the active router default gateway via Android `LinkProperties`, pings the local gateway vs. WAN edge, inspects Wi-Fi band (`2.4 / 5 / 6 GHz`), RSSI, and PHY link speed, and outputs an unmistakable verdict card (*Healthy Path*, *Local Wi-Fi / Router Bottleneck*, *Router Bufferbloat*, or *ISP / WAN Bottleneck*) with actionable remediation tips.
     - **IPv4 vs. IPv6 Dual-Stack & CGNAT Inspector**: Resolves and probes IPv4 and IPv6 reachability independently, reports Happy Eyeballs preferred family and RTT delta, inspects local interface vs. public WAN IP to classify **Direct Public**, **Standard NAT (RFC 1918)**, or **Carrier-Grade NAT (CGNAT `100.64.0.0/10`)**.
     - **Multi-Region Path & Peering Comparator**: Sequentially probes multiple global edge regions (`Auto Nearest`, `US East`, `Europe Central`, `Asia South`, `Asia Pacific`) and renders a clean horizontal latency bar chart highlighting the fastest PoP and regional transit penalty.
3. **Enriched History & CSV Export Flow (History & Settings)**:
   - History records display protocol tags, MOS/readiness indicators, and single-stream metrics when captured, plus a one-tap **Export All History to CSV** action alongside individual PNG/JSON/CSV report sharing.

### Visual Identity & Theme

- **Aesthetic Direction**: High-precision aerospace / network-analyzer dark telemetry—clean borders, subtle surface depth, razor-sharp tabular typography, and zero promotional clutter or ads.
- **Color Palette & Mood**: Strictly extends PulseNet's existing semantic theme tokens (`ObsidianBg` `#070B12` canvas, `SurfaceBase` `#0B1120`, `CardElevated` `#0F172A`, `CardSubtle` `#152036`, `GraphiteBorder` `#26334D`, `ElectricCyan` `#00E5FF` primary/download/HTTP2, `SignalEmerald` `#10B981` optimal/upload/IPv6, `AmberPulse` `#F59E0B` fair/jitter/CGNAT warning, `SignalCoral` `#EF4444` degraded/loss/bottleneck alert).
- **Typography & Hierarchy**: `JetBrainsMono` for all tabular numeric readouts (`p50/p95/p99`, MOS scores, gateway/WAN RTT deltas, IP addresses, protocol tags) paired with clean geometric sans-serif headings and high-contrast `SlateMuted` labels.
- **Component Styling & Layout**: Edge-to-edge `enableEdgeToEdge()` with `WindowInsets.safeDrawing`, 4-item M3 `NavigationBar` (`< 640.dp`) switching smoothly to `NavigationRail` (`>= 640.dp`), minimum `48.dp` touch targets on every button/chip/tab, and card-grouped visual rhythm on an `8.dp` spacing grid.
- **Interactive Feedback & Motion**: Spring-animated readiness score bars and multi-region latency bars, smooth `AnimatedVisibility` expansions for diagnostic breakdowns, Material ripples on all cards/actions, pulsing live probe indicators while diagnostics execute, and clear empty/offline/retry states.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Real On-Device Network Probing (Zero Simulated Values)**
  - *Chosen Approach*: Use Android `ConnectivityManager.getLinkProperties()` for real default gateway IP discovery, `LatencyTracker` TCP/HTTP probes for local gateway and multi-region WAN RTT, `InetAddress.getAllByName()` filtered by `Inet4Address`/`Inet6Address` for true dual-stack probing, and RFC 6598/RFC 1918 CIDR checks for CGNAT detection.
  - *Why*: Engineers and prosumers immediately distrust fake diagnostics; real probes work out of the box on Android without root or special permissions, gracefully reporting `"Unavailable"` when a carrier lacks IPv6 or a router blocks TCP/HTTP gateway probes.
  - *Alternatives Considered*: Raw ICMP `ping` subprocesses (unreliable across Android SELinux policies) or hardcoded mock values (violates measurement truth).

- **Decision 2 — Optional Single-Stream Comparison Phase**
  - *Chosen Approach*: Add a Quick Settings / Settings toggle (`Compare Single-Stream`, enabled by default in Thorough mode or toggleable anytime) that runs a fast, capped 4-second single-connection (`1 stream`) download probe alongside the multi-stream run to reveal TCP window/BDP bottlenecks without doubling test wait time.
  - *Why*: Exposes single-TCP-flow truth (e.g., `180 Mbps` single-stream vs. `480 Mbps` 6-stream = 38% single-flow ratio) while keeping Quick Mode snappy when disabled.
  - *Alternatives Considered*: Always running full-duration 15s single-stream download and upload (triples cellular data burn and duration).

- **Decision 3 — Standards-Backed Layer-7 Readiness & ITU-T G.107 E-Model MOS**
  - *Chosen Approach*: Implement a pure-Kotlin evaluator computing deterministic **Mean Opinion Score (MOS `1.0–4.5`)** from idle/loaded RTT, RFC 3550 jitter, and packet loss using the ITU-T G.107 E-Model R-factor formula, plus transparent threshold-based scoring for 4K HDR Streaming, Cloud/Multiplayer Gaming, Video Conferencing, and Web Browsing.
  - *Why*: Deterministic, explainable, auditable in unit tests, and directly grounded in measured transport metrics without requiring extra bandwidth-burning video downloads.
  - *Alternatives Considered*: Opaque black-box single percentage score (hides *why* a link fails gaming or Zoom).

- **Decision 4 — Protocol Toggle (`HTTP/2` vs. `HTTP/1.1`), `Gbps` Unit & Zero-Permission CSV Export**
  - *Chosen Approach*: Configure OkHttp protocol list per test (`HTTP/2 + HTTP/1.1` vs. forced `HTTP/1.1`) so power users can benchmark HTTP/2 multiplexing gains directly; extend `SpeedUnit` with `GBPS` (`Mbps / 1000.0`); extend the `FileProvider` exporter with RFC 4180-escaped single-report and full-history CSV export alongside PNG and JSON v1.1.
  - *Why*: Keeps APK lean (no heavy native Cronet `.so` bloat required), complies 100% with Google Play zero-storage-permission policy, and works seamlessly with spreadsheets and ISP escalation tickets.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Architecture & Component Diagram

```text
┌────────────────────────────────────────────────────────────────────────────────────┐
│                       ADAPTIVE APP SHELL (NavigationBar / Rail)                    │
│     [ Test Dashboard ]     [ Diagnostics ]     [ History ]     [ Settings ]        │
└────────────┬──────────────────────┬──────────────────┬────────────────┬────────────┘
             │                      │                  │                │
             ▼                      ▼                  ▼                ▼
┌─────────────────────┐  ┌─────────────────────┐ ┌──────────────┐ ┌──────────────────┐
│ SpeedTestViewModel  │  │DiagnosticsViewModel │ │HistoryView   │ │SettingsViewModel │
│ • Test Lifecycle    │  │ • LAN/WAN Verdict   │ │Model         │ │ • Protocol Mode  │
│ • Single+Multi Run  │  │ • Dual-Stack/CGNAT  │ │ • Filter/CSV │ │ • Single-Stream  │
│ • p50/p95/p99/Loss  │  │ • Multi-Region Mesh │ │ • Delete/Exp │ │ • Unit/Cap/Priv  │
└──────────┬──────────┘  └──────────┬──────────┘ └──────┬───────┘ └────────┬─────────┘
           │                        │                   │                  │
           ▼                        ▼                   │                  │
┌───────────────────────────────────────────────┐       │                  │
│         PURE DOMAIN EVALUATORS & MATH         │       │                  │
│ • SpeedMath: p50/p95/p99, Gbps, Bufferbloat   │       │                  │
│ • AppReadinessEvaluator: 4K, Gaming, MOS, Web │       │                  │
│ • BottleneckAnalyzer: LAN vs Router vs ISP    │       │                  │
└──────────────────────┬────────────────────────┘       │                  │
                       │                                │                  │
                       ▼                                ▼                  ▼
┌───────────────────────────────────────────────┐ ┌──────────────────────────────────┐
│           REAL NETWORK ENGINES                │ │     LOCAL STORAGE & EXPORTERS    │
│ • SpeedTestEngine (OkHttp HTTP/2 & HTTP/1.1)  │ │ • PulseNetDatabase (Room v4)     │
│   - Multi-Stream + Optional Single-Stream     │ │   - MIGRATION_3_4 (additive)     │
│   - Transfer percentiles + payload bytes      │ │ • SettingsRepository (DataStore) │
│ • LatencyTracker (RFC 3550 Jitter + Loss %)   │ │ • SpeedTestShareExporter         │
│ • NetworkDiagnosticsEngine                    │ │   - PNG 1080x1350 Card           │
│   - Gateway IP + Local RTT vs WAN RTT         │ │   - JSON v1.1 Payload            │
│   - IPv4 / IPv6 Socket Probes + CGNAT CIDR    │ │   - Single & Batch CSV Exporter  │
│   - Multi-Region Parallel/Sequential Probing  │ │   (Zero-Perm FileProvider)       │
└───────────────────────────────────────────────┘ └──────────────────────────────────┘
```

### Data Model & State Strategy

- **Expanded Speed Test Record (Room v4 via `MIGRATION_3_4`)**:
  - Preserves all v1–v3 columns and adds nullable v4 columns: `singleStreamDownloadMbps`, `p50DownloadMbps`, `p95DownloadMbps`, `p99DownloadMbps`, `peakDownloadMbps`, `rfc3550JitterMs`, `packetLossPercent`, `httpProtocol`, and `mosScore`.
- **Expanded User Settings (DataStore)**:
  - `speedUnit`: `MBPS`, `MB_PER_SEC`, `GBPS`.
  - `httpProtocolPreference`: `AUTO_HTTP2` (HTTP/2 with HTTP/1.1 fallback) or `FORCE_HTTP1_1` (for protocol comparison).
  - `singleStreamComparisonEnabled`: boolean toggle (controls whether the fast single-connection comparison probe runs during tests).
- **Diagnostics UI State (`DiagnosticsUiState`)**:
  - Tracks independent loading/completed/error states for each of the three diagnostic modules (`LanWanDiagnosticResult`, `DualStackNatResult`, `MultiRegionPathResult`) so running one probe never clears the results of the other two, and supports one-tap **Run All Diagnostics** with immediate cancellation support.

### Interactive Component & State Mapping

- **Dashboard Unit Chip**: Cycles `Mbps → MB/s → Gbps` cleanly across gauge, chart, history, and exports.
- **Quick Settings Dialog & Settings Screen**: Adds **Protocol Selector (`HTTP/2` / `HTTP/1.1`)** and **Single-Stream Truth Toggle** alongside Region, Mode, Data Cap, and Private One-Off controls—persisting immediately to DataStore.
- **Dashboard Summary Cards**: Automatically compute and render `AppReadinessCard` (4K HDR, Gaming, Video Calls MOS, Web) and `MeasurementTruthCard` (Single vs. Multi-Stream bar, `p50`/`p95`/`p99`, RFC 3550 jitter, packet loss %, protocol badge) whenever a completed record is shown, plus a **Diagnose Path** CTA button navigating straight to the Diagnostics tab.
- **Diagnostics Screen**: Houses interactive cards for **LAN vs. WAN Bottleneck Analyzer** (with live gateway vs. WAN RTT comparison and Wi-Fi band/RSSI context), **IPv4/IPv6 & CGNAT Inspector**, and **Multi-Region Latency Comparator** (with visual RTT bar comparison and fastest-region badge). Each card exposes a dedicated **Run** / **Re-run** button and gracefully surfaces offline or unreachable states.
- **Share & Export Bottom Sheet + History Toolbar**: Adds **Share CSV Report** next to **Share PNG Image** and **Share JSON Report**, plus **Export History CSV** on the History screen, all routed safely through `FileProvider`.

### Verification Strategy

- Pure JVM & Robolectric unit tests validating:
  - `SpeedMath` `p50`/`p95`/`p99` percentile math, `Gbps` conversion, and ITU-T G.107 E-Model MOS calculation.
  - `AppReadinessEvaluator` and `BottleneckAnalyzer` verdicts across fiber, degraded 2.4 GHz Wi-Fi, high-bufferbloat cable, and CGNAT scenarios.
  - `NetworkDiagnosticsEngine` CGNAT (`100.64.0.0/10`), RFC 1918 NAT, and IPv4/IPv6 classification logic.
  - `SpeedTestShareExporter` CSV RFC 4180 escaping and JSON v1.1 schema completeness.
  - Room `MIGRATION_3_4` schema integrity and Compose UI tests for the new Diagnostics tab, App Readiness card, and Quick Settings protocol/single-stream controls.
- Full `compile_applet` and `gradle :app:testDebugUnitTest` verification pass before completion.
