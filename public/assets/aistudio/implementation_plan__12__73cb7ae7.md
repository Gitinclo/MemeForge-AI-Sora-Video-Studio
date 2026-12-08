# PulseNet Cloud Control Plane, Spend Kill-Switch & India Billing Implementation

This plan delivers PulseNet's complete cloud control plane and billing-guardrail stack for **Google Cloud India (`asia-south1`) paired with Cloudflare Edge**: an Android multi-device sync and HMAC billing verification client, an in-app cloud sync and egress quota dashboard with 3-profile Indian GST readiness, a deployable Cloud Run backend API scaffold, a serverless GCP spend kill-switch function, and a step-by-step India billing & tax compliance runbook.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All three clarifying decisions from Phase 1 are locked into this plan below. Review the architecture and click **Proceed** to begin implementation, or request revisions before any code is modified.

- **Confirmed Decision 1 — All Three Indian Tax Profiles Supported**: Both the setup runbook and the in-app India Billing & GST Readiness panel cover all three tax identities: **(1) Unregistered Individual (B2C OIDAR)**, **(2) GST-Registered Indian Business (B2B 18% ITC)**, and **(3) GST-Registered SEZ Entity (0% Zero-Rated with LOA)**.
- **Confirmed Decision 2 — Google Cloud India + Cloudflare Edge Topology**: The lightweight control plane (Play Billing RTDN webhooks, receipt verification, and multi-device JSON metadata sync) targets **Google Cloud India (`asia-south1` Mumbai, Standard Network Tier)** in INR, while heavy download/upload speed-test payloads stay exclusively on **Cloudflare Edge** to avoid per-GB hyperscaler egress charges.
- **Confirmed Decision 3 — Full 5-Deliverable Implementation Scope**: We will build all five confirmed deliverables in one cohesive pass: (1) Android sync client & HMAC billing verifier, (2) serverless GCP spend kill-switch & budget guardrails, (3) Cloud Run control-plane backend API scaffold, (4) in-app Compose cloud sync & egress quota status UI, and (5) the click-by-click India billing, GST, and RBI 2026 e-mandate setup runbook.
- **Recommended Default — Zero Embedded Server Secrets in the APK**: Outbound Android sync requests are signed with the per-installation HMAC-SHA256 key already managed on-device, while Play Developer API credentials and webhook signing secrets live exclusively in server-side environment variables / GCP Secret Manager—keeping the Android APK safe to distribute without exposing backend keys.

---

## 1. Overview & Core Concept

- **What It Does**: Bridges PulseNet's existing on-device speed-test engine, Room telemetry history, and Google Play Billing 7.1.1 integration with a cost-bounded Google Cloud India control plane. Users and operators can synchronize privacy-redacted test history across devices, validate subscription purchases against an authoritative server webhook pipeline, monitor live egress budgets and per-device rate limits inside the app, and protect their GCP billing account with an automated Pub/Sub spend kill-switch.
- **Target Audience / Persona**: Independent Indian Android developers, GST-registered software startups, and SEZ engineering teams launching PulseNet into production who need predictable INR cloud billing, zero runaway bandwidth bills, and compliant GST/RBI e-mandate operations.
- **Key Value**: Separates low-bandwidth control-plane APIs from high-bandwidth speed-test traffic, mirrors client and server rate limits to prevent abuse, and gives operators both runtime visibility inside PulseNet and ready-to-deploy GCP infrastructure.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Zero-State Control Plane Setup (Settings Tab)**:
   - User opens PulseNet's **Settings** screen and sees the new **Cloud Control Plane & Egress Guardrails** panel directly alongside the existing Guardrail Status panel.
   - By default, PulseNet starts cleanly in **Local-Only** posture (no forced account wall) showing `Cloudflare Edge Active ($0 Origin Egress)` and a toggle to enable **Cloud Control-Plane Sync**.
   - When enabled, the user configures their HTTPS Cloud Run control-plane URL (validated immediately against unsafe/private targets), views their device's HMAC key fingerprint, and taps **Sync Now** or **Verify Entitlement** to trigger live sync/verification with immediate progress feedback and clear error recovery if the endpoint is offline or rate-limited.
2. **Egress Budget & Quota Monitoring**:
   - Inside the panel, two high-contrast progress bars display (a) **Control-Plane API Egress** against the GCP `asia-south1` 200 GiB Standard Tier free allowance and (b) **Daily Sync & Verification Quota** showing remaining per-device requests before throttling.
   - An explicit routing badge confirms that multi-stream speed-test payloads remain routed through Cloudflare Edge rather than origin compute.
3. **Interactive India Billing & GST Readiness Switcher**:
   - Users can switch among three segmented pills—**Individual (B2C)**, **GST Business (B2B)**, and **SEZ (0%)**—and adjust a lightweight monthly active device / egress slider.
   - The card dynamically computes estimated monthly INR cost, applicable GST treatment (18% OIDAR non-creditable vs. 9% CGST + 9% SGST / 18% IGST with ITC vs. 0% zero-rated SEZ with LOA), and highlights an **RBI ₹15,000 E-Mandate Threshold** indicator (green under ₹15,000 AFA-free; amber above ₹15,000 requiring monthly OTP/NetBanking or invoiced billing).

### Visual Identity & Theme
- **Aesthetic Direction**: High-precision dark network telemetry console—restrained, technical, and cohesive with PulseNet's existing Material 3 visual language.
- **Color Palette & Mood**: Uses PulseNet's centralized Material 3 dark scheme tokens—deep obsidian canvas (`ObsidianBg`), elevated slate surfaces (`CardElevated`, `SurfaceBase`), subtle hairline graphite borders (`GraphiteBorder`), electric cyan (`ElectricCyan`) for active telemetry & cloud links, signal emerald (`SignalEmerald`) for verified/safe budget states, amber pulse (`AmberPulse`) for RBI ₹15,000 or 70%+ quota caution states, and signal coral (`SignalCoral`) for rate-limited/kill-switch alert states.
- **Typography & Hierarchy**: Preserves PulseNet's locally bundled font triad—**Space Grotesk** for section titles and cards, **JetBrains Mono** with tabular numerals (`tnum`) for egress byte counters, INR estimates, HMAC fingerprints, and timestamps, and **Inter** for readable compliance notes and status descriptions.
- **Component Styling & Accessibility**: Rounded `18.dp` elevated container cards with `1.dp` tonal borders, minimum `48.dp` interactive touch targets (`minimumInteractiveComponentSize`), edge-to-edge safe insets (`WindowInsets.safeDrawing`), crisp ripple feedback, and smooth `AnimatedVisibility` section expansion under 300ms.

### Interactive Feedback & Motion
- Collapsible accordion transitions with animated chevron rotation.
- Deterministic loading states on **Sync Now** and **Verify Entitlement** actions, inline typed error banners (timeout, unreachable endpoint, rate-limited, invalid signature) with one-tap retry, and confirmation snackbars summarizing synced record counts or verified entitlement states.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Split Control Plane (GCP `asia-south1`) vs. Data Plane (Cloudflare Edge)**:
  - *Chosen Approach*: Keep all speed-test download/upload bulk traffic on Cloudflare Edge while hosting only lightweight JSON sync and Play Billing verification webhooks on Cloud Run in Mumbai (`asia-south1`, Standard Network Tier).
  - *Why*: Eliminates $0.085–$0.12/GB hyperscaler egress shock during high-volume speed tests while retaining INR billing, Indian GST invoices (18% ITC for B2B), UPI/NetBanking rails, and low latency for Indian users.
  - *Alternatives Considered*: Hosting bulk calibration payloads on GCP or Render was rejected due to $1,000+/month egress exposure at 10 TB scale.
- **Decision 2 — Portable Self-Hosted Cloud Run API Scaffold vs. Tightly Coupled Proprietary Client SDK**:
  - *Chosen Approach*: Build an Android REST sync/verification client using PulseNet's existing hardened OkHttp stack talking to a clean TypeScript Cloud Run service, while keeping Room v6 as the authoritative offline-first local store.
  - *Why*: Preserves offline-first reliability, enforces identical SSRF/redirect/TLS validation on the client, enables Google Play RTDN webhook ingestion on the server, and avoids forcing an invasive rewrite of PulseNet's existing Room v6 + Play Billing state machine.
  - *Alternatives Considered*: Direct client-to-database writes were passed over because Play Billing RTDN webhooks and authoritative purchase verification must run on trusted server infrastructure.
- **Decision 3 — Dry-Run-First GCP Spend Kill-Switch with Velocity Protection**:
  - *Chosen Approach*: Implement a Pub/Sub-triggered Cloud Run Function supporting both hard-cap (`costAmount >= budgetAmount`) and spend-avalanche velocity triggers (short ΔT between threshold alerts), defaulting to `DRY_RUN=true` until explicitly armed.
  - *Why*: Prevents accidental production outages during testing while giving sandbox/non-critical environments an automated circuit breaker against retry storms or DDoS loops.
  - *Alternatives Considered*: Email-only budget alerts were insufficient because passive notifications do not halt runaway billing during reporting lag.

---

## 4. Technical Architecture & Data Strategy

### Architecture & Component Diagram

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                     PulseNet Android App (Offline-First)                     │
│                                                                              │
│  ┌───────────────────────────┐       ┌────────────────────────────────────┐  │
│  │ Settings & Cloud Sync UI  │◄─────►│ CloudSyncViewModel (StateFlow)     │  │
│  │ • Sync / Verify Actions   │       │ • Control-Plane Status & Quotas    │  │
│  │ • Egress & Rate Meters    │       │ • 3-Profile India GST Calculator   │  │
│  │ • India GST / RBI Switch  │       └──────────────────┬─────────────────┘  │
│  └───────────────────────────┘                          │                    │
│                                      ┌──────────────────▼─────────────────┐  │
│  ┌───────────────────────────┐       │ CloudControlPlaneClient (OkHttp)   │  │
│  │ Room v6 + DataStore       │◄─────►│ • SafePublicEndpointDns/Redirects  │  │
│  │ • SpeedTestRecord (idx)   │       │ • HMAC-SHA256 Request Signing      │  │
│  │ • BillingAuditLedger      │       │ • Redacted Telemetry Batch Sync    │  │
│  │ • CloudSyncPreferences    │       │ • Play Token Server Verification   │  │
│  └───────────────────────────┘       └─────────┬──────────────┬───────────┘  │
└────────────────────────────────────────────────┼──────────────┼──────────────┘
                                                 │              │
                     Bulk Speed-Test Payloads    │              │ Lightweight JSON
                     ($0 Origin Egress)          │              │ (HMAC + TLS 1.2+)
                                                 ▼              ▼
                     ┌────────────────────────────────┐  ┌─────────────────────────────────────┐
                     │        Cloudflare Edge         │  │  Google Cloud India (asia-south1)   │
                     │ • Multi-Stream Download/Upload │  │  Cloud Run Control-Plane Service    │
                     │ • Anti-Cache / Identity Header │  │  • POST /v1/sync/telemetry          │
                     └────────────────────────────────┘  │  • GET  /v1/sync/telemetry          │
                                                         │  • POST /v1/billing/verify          │
                                                         │  • POST /v1/billing/rtdn (Pub/Sub)  │
                                                         │  • GET  /v1/quota/status            │
                                                         │  • Sliding-Window Rate Limiter      │
                                                         └──────────────────┬──────────────────┘
                                                                            │
                                                         ┌──────────────────▼──────────────────┐
                                                         │   GCP Spend Kill-Switch Pipeline    │
                                                         │  Cloud Billing Budget (50/80/100%)  │
                                                         │          │                          │
                                                         │          ▼                          │
                                                         │  Pub/Sub Topic ──► stopBilling Fn   │
                                                         │  • Hard Cap & Velocity ΔT Check     │
                                                         │  • Dry-Run / Armed Billing Unlink   │
                                                         └─────────────────────────────────────┘
```

### Data Model & State
- **Android Cloud Sync Preferences (DataStore)**: Persists `cloudSyncEnabled`, `controlPlaneBaseUrl`, `selectedIndiaTaxProfile` (`INDIVIDUAL_B2C_OIDAR`, `BUSINESS_B2B_GST_ITC`, `SEZ_ZERO_RATED`), `lastSyncTimestampMillis`, `lastSyncedRecordTimestampMillis` (monotonic watermark), `totalRecordsSynced`, `controlPlaneBytesSent`, `controlPlaneBytesReceived`, `dailySyncCallsUsed`, and `lastVerificationStatus`.
- **Signed Sync Batch & Verification Contracts**: Immutable Kotlin data models serialized via Moshi/Kotlinx Serialization carrying redacted telemetry records (hashed SSIDs, zero raw IPs/emails), device key fingerprint, UTC timestamp, nonce/idempotency key, and HMAC-SHA256 signature.
- **India Billing & GST Cost Estimator (Pure Domain Model)**: Deterministic calculator computing INR monthly spend for control-plane vs. edge routing, 18% GST split (CGST/SGST vs. IGST vs. 0% SEZ), ITC recoverability, and RBI ₹15,000 e-mandate AFA status.
- **Control-Plane Backend State**: In-memory/pluggable repository abstraction (ready to swap to Firestore or Cloud SQL Postgres) storing deduplicated device telemetry records, Play Billing RTDN event IDs, entitlement states, and per-device sliding-window rate-limit buckets.

### Interactive Component & State Mapping
- **Control-Plane Enable Toggle & Endpoint Input**: Validates URL format and blocks non-HTTPS or private/internal network targets before saving to DataStore; surfaces inline validation errors immediately.
- **Sync Now Button**: Reads unsynced Room records after the monotonic watermark, applies PII redaction, signs the batch with `TelemetryIntegritySigner`, posts via `CloudControlPlaneClient`, updates egress byte counters and watermark on success, or displays a typed retryable error state on failure.
- **Verify Entitlement Button**: Submits the current Play Billing purchase token/status snapshot to `/v1/billing/verify`, validates the response signature, feeds verified updates into `SubscriptionRepository`, and records an audit ledger entry.
- **India Tax Profile Switcher & Traffic Estimator**: Mutates selected tax profile in DataStore and recomputes INR total, GST breakdown, ITC eligibility, and RBI ₹15,000 e-mandate guidance instantaneously without network latency.
- **Backend & Kill-Switch Verification Suites**: Automated Kotlin JVM/Robolectric unit tests verify client signing, redaction, quota tracking, URL/redirect blocking, GST/RBI math, and Compose UI interactions; automated Node built-in test runner suites (`node --test`) verify backend HMAC auth, rate limiting, Play RTDN idempotency, and kill-switch hard-cap + velocity-avalanche triggers.

### Security & Cost Safeguards
- **Strict Secret Separation**: Backend verification keys, Play API credentials, and webhook tokens stay exclusively in server-side environment variables and GCP Secret Manager; no backend API keys or signing secrets are embedded into the Android APK.
- **Request Integrity, Replay & Input Protection**: All control-plane mutations verify constant-time HMAC-SHA256 signatures, enforce a ±5-minute timestamp replay window, apply per-device sliding-window rate limits and strict body-size caps, scrub sensitive fields before storage, and validate URLs to block private or internal network targets.
- **Safe Spend Circuit Breaker**: The GCP kill-switch function validates incoming Pub/Sub budget payloads, runs in non-destructive dry-run mode unless explicitly armed, and logs structured audit entries before unlinking billing on non-critical/sandbox projects.
