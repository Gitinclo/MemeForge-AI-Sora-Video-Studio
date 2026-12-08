# PulseNet Pro — Value-for-Money Subscription & Monitoring Suite

PulseNet keeps core speed testing, bufferbloat grading, and basic readiness completely free while introducing a transparent **PulseNet Pro** subscription (Monthly, discounted Annual, and one-time Lifetime Pass) backed by Google Play Billing with built-in local entitlement testing. Upgrading unlocks continuous scheduled background monitoring with battery/Wi-Fi/data-cap guardrails, ISP SLA drop alerts with court-ready PDF evidence reports, unlimited local history, CSV exports, and full deep network diagnostics.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following decisions were confirmed during clarification and drive the entire architecture and paywall design below.

- **Confirmed Decision 1 — Billing & Entitlements**: Real **Google Play Billing** integration (`SUBS` for Monthly/Annual + `INAPP` for Lifetime Pass) paired with a clearly labeled **Local Entitlement Testing** mode so every tier, renewal state, and Pro unlock can be verified immediately on emulators or debug builds without requiring a live Play Console merchant account.
- **Confirmed Decision 2 — Plan Tiers**: **Free**, **Pro Monthly** ($3.99/mo), **Pro Annual** ($29.99/yr — Save 37%, highlighted as *Best Value*), and **Lifetime Pass** ($59.99 one-time unlock). Live localized prices from Google Play automatically replace fallback catalog labels whenever Play Store billing responds.
- **Confirmed Decision 3 — Pro Capabilities**:
  1. **Scheduled Background Monitoring** (`15m`, `1h`, `6h`, `24h` intervals) with Wi-Fi-only, battery-not-low/charging, and monthly MB data-cap guardrails.
  2. **ISP SLA Speed-Drop Alerts & PDF Evidence Reports** (custom promised-speed SLA threshold, drop notifications, time-of-day SLA compliance analytics, and multi-section native PDF reports ready for ISP support or IT helpdesks).
  3. **Unlimited History, CSV Export & Deep Diagnostics** (Free shows the 10 most recent records while preserving older runs safely on-device; Pro unlocks full archive, full-history CSV export, and full Dual-Stack/CGNAT + Multi-Region Path diagnostics).

> [!NOTE]
> **Recommended Default — Generous Free Core**: On-demand download, upload, ping, jitter, loaded latency/bufferbloat, basic Layer-7 readiness, PNG/JSON share, and basic LAN/WAN gateway checks stay 100% free with zero paywall friction so users trust PulseNet's accuracy before upgrading.

---

## 1. Overview & Core Concept

- **What It Does**: Adds a complete monetization, entitlement, and Pro feature layer to PulseNet without degrading the core speed-testing experience. Users can explore plan benefits through a dedicated **PulseNet Pro** paywall, manage or restore purchases, test every subscription lifecycle state locally, schedule automated background speed audits, track ISP SLA compliance over time, and generate formatted PDF proof reports.
- **Target Audience / Persona**:
  - **Remote Workers & Gamers**: Want automated background checks to catch evening congestion or bufferbloat spikes and receive immediate SLA breach alerts.
  - **Prosumers & Home-Lab Enthusiasts**: Want unlimited historical proof, CSV/PDF exports to hold ISPs accountable, deep Dual-Stack/CGNAT & multi-region diagnostics, and an optional one-time Lifetime Pass with no recurring charge.
- **Key Value**: Turns PulseNet from a point-in-time speed checker into a continuous ISP accountability and network telemetry suite—delivering unmistakable value worth subscribing for.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Discovery & Natural Value Prompting (Zero Annoying Pop-Ups)**:
   - Free users run unlimited speed tests undisturbed.
   - Contextual, dismissible upgrade cards appear only at high-intent moments:
     - On the **Dashboard** after a test detects poor bufferbloat (`D`/`F`), elevated packet loss, or slow speeds (*"Catch intermittent slowdowns automatically — Schedule Pro checks"*).
     - In **History** when more than 10 local records exist (*"Showing 10 of N tests — Unlock unlimited history & ISP PDF reports"*) or when tapping **Export CSV** / **ISP PDF Report**.
     - In **Diagnostics** when attempting to run Pro-gated deep probes (**IPv4/IPv6 & CGNAT** or **Multi-Region Edge Latency**) while **LAN vs. WAN Gateway Check** remains free to try.
     - In **Settings** via a compact **PulseNet Pro Status Card** at the top and when toggling Pro-only **Scheduled Monitoring** or **SLA Alerts**.
2. **PulseNet Pro Paywall Flow**:
   - Opens as a full-screen destination with a back button and `BackHandler` support.
   - Displays a hero header with active entitlement status, an interactive **Plan Selector** (**Pro Annual [Best Value]**, **Pro Monthly**, **Lifetime Pass**) with live or fallback pricing and billing period clarity, a crisp **Free vs. Pro Feature Matrix**, a primary **Continue / Subscribe** CTA, and **Restore Purchases** + **Manage Subscription** actions.
   - When Google Play Billing products are unavailable (e.g., emulator or sideloaded test build), the CTA seamlessly offers a clearly badged **Local Entitlement Preview** switcher so testers can activate any plan or simulate lifecycle states (`ACTIVE`, `GRACE_PERIOD`, `PAST_DUE`, `CANCELED`, `EXPIRED`, `FREE`).
3. **Scheduled Monitoring & ISP SLA Workflow (Pro)**:
   - Inside **Settings → Scheduled Monitoring & SLA Guardrails**, Pro users select `Off`, `15m`, `1h`, `6h`, or `24h` cadence, set their ISP's **Promised Download SLA (Mbps)**, toggle **Wi-Fi Only**, **Battery / Charging Guard**, and configure a **Monthly Background Data Cap (MB)** with a live monthly usage progress bar.
   - Background runs record results to Room, track estimated MB consumed against the monthly cap, and emit an **ISP SLA Breach Notification** when measured throughput drops below the configured SLA threshold.
4. **ISP Evidence & PDF Report Workflow (Pro)**:
   - Inside **History**, Pro users view an **ISP SLA Compliance & Time-of-Day Summary Card** (pass rate %, breach count, average vs. promised speed, morning/afternoon/evening/night averages) and tap **Export ISP PDF** (or choose **PDF Evidence Report** from any single test's Share sheet) to generate and share a crisp multi-section PDF document via Android's native share sheet.

### Visual Identity & Theme

- **Aesthetic Direction**: *Precision Dark Telemetry Luxury* — seamlessly extends PulseNet's existing dark hardware-instrument aesthetic rather than introducing a jarring generic paywall.
- **Color Palette & Mood**:
  - Anchored in PulseNet's `ObsidianBg` (`background`), `SurfaceBase` (`surface`), and `CardElevated` (`surfaceVariant`).
  - **ElectricCyan** (`primary`) highlights active telemetry and interactive Pro plan selection borders.
  - **AmberPulse** (`tertiary`) powers **PRO** and **BEST VALUE** badges, Lifetime Pass accents, and SLA warning states.
  - **SignalEmerald** (`secondary`) signals active Pro entitlement, SLA pass status, and verified checkmarks.
  - **SignalCoral** (`error`) signals SLA speed breaches, `PAST_DUE` / `EXPIRED` billing notices, and data-cap pauses.
- **Typography & Hierarchy**: Preserves `PulseNetTypography` with crisp tabular numerals for pricing, SLA percentages, and data-cap gauges (`sp`-scaled for system font accessibility).
- **Component Styling & Layout**:
  - Edge-to-edge layout (`enableEdgeToEdge()`, `WindowInsets.safeDrawing`) with adaptive `widthIn(max = 680.dp)` centering on tablets and foldables.
  - High-contrast selected plan cards with subtle radial/linear glow headers, clear 1.5dp accent strokes, and 48dp minimum touch targets on every chip, plan card, and action button.
- **Interactive Feedback & Motion**:
  - Spring-animated plan selection borders and `AnimatedVisibility` transitions when toggling between Billing Store and Local Preview controls or unlocking gated cards.
  - Clear snackbar confirmations for purchase activation, restore results, PDF/CSV generation, and local state switches.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Entitlement Source: Google Play Billing + Local Entitlement Testing**
  - *Chosen Approach*: Integrate the official Google Play Billing Client (`billing-ktx` with `PendingPurchasesParams`, `queryProductDetailsAsync`, `queryPurchasesAsync`, and `acknowledgePurchase`) wrapped behind a clean `BillingManager` + `SubscriptionRepository` layer, paired with an explicit Local Entitlement Testing controller persisted in DataStore.
  - *Why*: Ensures real production Play Store readiness (subscriptions + one-time lifetime SKU, restore purchases, acknowledgement) while remaining 100% testable and demonstrable in AI Studio's streaming emulator and Robolectric tests where Play Console SKUs are not provisioned.
  - *Alternatives Considered*: Hardcoding mock purchases (rejected — not real Play Billing) or requiring Play Store only (rejected — untestable without a published merchant listing).
- **Decision 2 — Deterministic Subscription State Machine & Idempotent Event Ledger**
  - *Chosen Approach*: Model entitlement lifecycle explicitly across `FREE`, `ACTIVE`, `GRACE_PERIOD`, `PAST_DUE`, `CANCELED`, and `EXPIRED` using a strict transition validator and an idempotency ledger keyed by billing event / purchase token ID.
  - *Why*: Guarantees duplicate billing callbacks, retries, or out-of-order events can never double-grant, duplicate-log, or accidentally revoke an active or grace-period entitlement. Both `ACTIVE` and `GRACE_PERIOD` retain Pro access (with a non-blocking billing notice banner during `GRACE_PERIOD`), whereas `PAST_DUE` and `EXPIRED` gracefully fall back to Free without deleting user history.
  - *Alternatives Considered*: Simple boolean `isPro` flag (rejected — cannot represent grace periods, cancellation-pending states, or idempotent replay protection).
- **Decision 3 — Native Android `PdfDocument` for ISP Proof Reports**
  - *Chosen Approach*: Render clean, vector-crisp multi-section ISP Evidence PDF reports directly using Android's built-in `android.graphics.pdf.PdfDocument` written to `cacheDir` and shared via `FileProvider`.
  - *Why*: Zero third-party PDF library bloat, zero storage permissions (strict Google Play compliance), fast offline generation, and reliable Robolectric testability.
  - *Alternatives Considered*: Adding heavy third-party PDF libraries or writing to external storage (rejected for APK size and Play Policy compliance).
- **Decision 4 — Background Monitoring Guardrails & Data-Cap Protection**
  - *Chosen Approach*: Extend `BackgroundMonitorScheduler` and `ScheduledSpeedWorker` to support `15m`, `1h`, `6h`, and `24h` periodic intervals (15m is WorkManager's minimum compliant periodic window), add `setRequiresBatteryNotLow(true)` / optional `setRequiresCharging(true)` constraints, enforce a configurable monthly background MB cap tracked in DataStore (auto-resetting each calendar month), and check active Pro entitlement before executing scheduled runs.
  - *Why*: Prevents subscribers from accidentally burning mobile data caps or draining battery while keeping scheduling strictly compliant with Android WorkManager and Google Play background execution policies.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```
┌────────────────────────────────────────────────────────────────────────────┐
│                         UI LAYER (Jetpack Compose)                         │
│                                                                            │
│  ┌──────────────────┐ ┌──────────────────┐ ┌──────────────┐ ┌────────────┐ │
│  │ TestDashboard    │ │ Diagnostics      │ │ History      │ │ Settings   │ │
│  │ + Smart Upgrade  │ │ + Free LAN/WAN   │ │ + 10-cap on  │ │ + Pro Card │ │
│  │   Banner (poor   │ │ + Pro Gate on    │ │   Free tier  │ │ + Schedule │ │
│  │   QoE/bloat)     │ │   Dual-Stack &   │ │ + SLA Proof  │ │   15m/1h/  │ │
│  │ + PDF Share opt  │ │   Multi-Region   │ │   & PDF/CSV  │ │   6h/24h   │ │
│  └────────┬─────────┘ └────────┬─────────┘ └──────┬───────┘ └─────┬──────┘ │
│           └────────────────────┴──────────────────┴───────────────┘        │
│                                       │ opens                              │
│                                       ▼                                    │
│                     ┌───────────────────────────────────┐                  │
│                     │  SubscriptionPaywallScreen (M3)   │                  │
│                     │  • Plan Cards (Annual/Mo/Life)    │                  │
│                     │  • Free vs Pro Feature Matrix     │                  │
│                     │  • Play Billing CTA + Restore     │                  │
│                     │  • Local Entitlement Tester Panel │                  │
│                     └─────────────────┬─────────────────┘                  │
└───────────────────────────────────────┼────────────────────────────────────┘
                                        │ observes StateFlow
                                        ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                   VIEWMODELS & SUBSCRIPTION ENGINE                         │
│                                                                            │
│  ┌───────────────────────────┐        ┌──────────────────────────────────┐ │
│  │ SubscriptionViewModel     │◄──────►│ SubscriptionRepository           │ │
│  │ • Catalog & Live Pricing  │        │ • Deterministic State Machine    │ │
│  │ • Purchase / Restore      │        │ • Idempotent Billing Event Guard │ │
│  │ • Local State Simulator   │        │ • Entitlement Gate Evaluator     │ │
│  └─────────────┬─────────────┘        └───────────┬──────────────────────┘ │
│                │                                  │                        │
│                ▼                                  ▼                        │
│  ┌───────────────────────────┐        ┌──────────────────────────────────┐ │
│  │ PlayBillingClientManager  │        │ DataStore + Room Persistence     │ │
│  │ • billing-ktx (SUBS/INAPP)│        │ • Active Tier, Status, Token     │ │
│  │ • PendingPurchasesParams  │        │ • Processed Idempotency Key Set  │ │
│  │ • Acknowledge & Restore   │        │ • Monthly Background MB Counter  │ │
│  └───────────────────────────┘        │ • SLA Promised Mbps & Guards     │ │
│                                       └───────────┬──────────────────────┘ │
└───────────────────────────────────────────────────┼────────────────────────┘
                                                    │ drives
                                                    ▼
┌────────────────────────────────────────────────────────────────────────────┐
│               PRO FEATURE EXECUTION & EVIDENCE LAYER                       │
│                                                                            │
│  ┌──────────────────────────────┐     ┌──────────────────────────────────┐ │
│  │ ScheduledSpeedWorker         │     │ IspEvidenceReportExporter        │ │
│  │ • WorkManager 15m/1h/6h/24h  │     │ • Native Android PdfDocument     │ │
│  │ • Wi-Fi + Battery/Charge     │     │ • Single-Run & Multi-Run ISP PDF │ │
│  │ • Pro Entitlement Check      │     │ • Time-of-Day SLA Breach Summary │ │
│  │ • Monthly MB Cap Guardrail   │     │ • Zero-Permission FileProvider   │ │
│  │ • ISP SLA Drop Notification  │     └──────────────────────────────────┘ │
│  └──────────────────────────────┘                                          │
└────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Subscription Tier & Catalog**:
  - `SubscriptionTier`: `FREE`, `PRO_MONTHLY`, `PRO_ANNUAL`, `LIFETIME_PASS`
  - `SubscriptionStatus`: `FREE`, `ACTIVE`, `GRACE_PERIOD`, `PAST_DUE`, `CANCELED`, `EXPIRED`
  - `EntitlementState`: Current `tier`, `status`, `hasProAccess` (`ACTIVE` or `GRACE_PERIOD`, or `CANCELED` before `expiresAtMillis`), `source` (`GOOGLE_PLAY` vs `LOCAL_PREVIEW`), `expiresAtMillis`, `lastEventIdempotencyKey`, and `lastUpdatedMillis`.
  - `ProFeature` gate enum: `SCHEDULED_MONITORING`, `UNLIMITED_HISTORY`, `CSV_EXPORT`, `PDF_EVIDENCE_REPORT`, `SLA_ALERTS`, `DEEP_DIAGNOSTICS_DUAL_STACK`, `DEEP_DIAGNOSTICS_MULTI_REGION`.
- **Subscription State Machine & Idempotency**:
  - Pure domain transition table (`SubscriptionStateMachine.applyEvent(...)`) validates transitions between `FREE`, `ACTIVE`, `GRACE_PERIOD`, `PAST_DUE`, `CANCELED`, and `EXPIRED`, rejecting invalid transitions and short-circuiting duplicate `idempotencyKey` events without mutating state.
- **Monitoring & ISP SLA Settings**:
  - Extends `UserSettings` (DataStore) with:
    - `monitorIntervalMinutes` (`0`, `15`, `60`, `360`, `1440` — cleanly migrated from existing `monitorIntervalHours`)
    - `requireChargingForBackground` (Boolean) & `requireBatteryNotLow` (Boolean, default `true`)
    - `monthlyBackgroundDataCapMb` (Int, default `500 MB`) + `monthlyBackgroundUsedMb` + `monthlyUsageMonthKey` (`YYYY-MM`)
    - `ispPromisedDownloadMbps` (Double, default `100.0`) & `slaAlertThresholdPercent` (Int, default `70%` of promised speed)
- **ISP SLA Analytics Model**:
  - Pure domain evaluator (`IspSlaAnalyzer`) calculates compliance percentage, total breaches, worst drop, average vs. promised throughput, and time-of-day buckets (*Morning 06–12*, *Afternoon 12–18*, *Evening Peak 18–24*, *Overnight 00–06*) from Room history records.

### Interactive Component & State Mapping

- **Dashboard (`TestDashboardScreen`)**: Displays a subtle **PRO** badge in the top bar (or **Upgrade** pill for Free users) opening the Paywall. When a completed test shows bufferbloat grade `D`/`F` or packet loss `> 1%` on the Free tier, surfaces a dismissible contextual card linking directly to the Paywall. Share sheet gains a 4th **ISP Evidence PDF** option (Pro-gated with instant paywall handoff when locked).
- **Diagnostics (`DiagnosticsScreen`)**: **LAN vs. WAN Gateway Check** stays free and runnable for everyone. **IPv4/IPv6 & CGNAT** and **Multi-Region Path Latency** show a crisp Pro lock overlay when not entitled (tapping unlocks via Paywall) and run immediately once Pro is active.
- **History (`HistoryScreen`)**: Free tier displays the 10 most recent tests cleanly and renders a non-destructive **"X older tests archived — Unlock with Pro"** card below them (never deleting stored data). Pro unlocks all records, shows the **ISP SLA Compliance & Time-of-Day Card**, and enables one-tap **Export ISP PDF** and **Export CSV** actions.
- **Settings (`SettingsScreen`)**: Top **PulseNet Pro Card** displays current tier, status badge (including `GRACE_PERIOD` / `PAST_DUE` alerts), and **Manage / Upgrade** CTA. **Scheduled Monitoring & ISP SLA** section exposes `Off / 15m / 1h / 6h / 24h` interval chips, Wi-Fi-only toggle, battery/charging guard toggle, monthly background MB cap slider + live usage meter, and promised ISP speed SLA input—gating activation behind Pro with clear one-tap Paywall routing.
- **Paywall (`SubscriptionPaywallScreen`)**: Interactive plan selection cards (Annual pre-selected), feature comparison matrix, real Play Billing launch (`launchBillingFlow`) with live localized prices when available, **Restore Purchases** button, and an expandable **Local Entitlement Testing** panel allowing instant switching across all tiers and lifecycle states (`ACTIVE`, `GRACE_PERIOD`, `PAST_DUE`, `CANCELED`, `EXPIRED`, `FREE`) with idempotent event logging.

### Security, Integrity & Google Play Compliance Safeguards

- **Idempotent Purchase & State Protection**: Every billing acknowledgement and entitlement transition is deduplicated by purchase token / event idempotency key and validated through a deterministic state machine, preventing duplicate grants or accidental entitlement loss on retries.
- **Zero-Permission Exports & Background Compliance**: Native `PdfDocument` and CSV reports are written strictly inside the app's private cache directory and shared via `FileProvider` with zero storage permissions; scheduled monitoring relies exclusively on Android `WorkManager` with explicit network and battery constraints (no invasive foreground services or restricted background permissions).
- **Clean Billing Hygiene**: Product IDs (`pulsenet_pro_monthly`, `pulsenet_pro_annual`, `pulsenet_lifetime_pass`) follow Google Play Billing Library `PendingPurchasesParams` and acknowledgement requirements; no secrets, payment credentials, or private keys are hardcoded in the APK.
