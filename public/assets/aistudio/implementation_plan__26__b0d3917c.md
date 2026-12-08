# PulseNet — Google Play Store Launch & Pre-Release Polish Plan

Prepare **PulseNet** for Google Play Store submission and production launch with end-to-end policy compliance, consumer UX polish, user-initiated cloud/local data deletion, hardened CI release gates, and a ready-to-submit Play Console Data Safety and rollout package—while preserving the current AI Studio package identifiers and verified Android toolchain.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core scope decisions from Phase 1 are locked in below. Review the plan and click **Proceed** to begin full-stack implementation and verification.

- **Confirmed Goal:** Prepare Google Play Store launch readiness and pre-release polish across the entire stack.
- **Confirmed Scope:** Android app & Jetpack Compose UI, Cloud Control Plane & Spend Kill-Switch, Firebase / Firestore Rules / AI Logic, GitHub Actions CI/CD & Terraform infrastructure, and README / repository documentation.
- **Confirmed Package & Toolchain Strategy:** Preserve the current AI Studio package identifiers (`com.aistudio.pulsenet.kxwrmq` / `com.example`) and the verified Android/Gradle dependency toolchain so preview builds, signing configs, and Room `v1→v8` history remain untouched.
- **Recommended Default — Developer Debug Controls on Consumer Paywall:** Gate both the Local Entitlement Studio and the developer simulation actions (`Test Stale Event`, `Test Duplicate`, `Run Sweeper`) strictly behind debug builds so Play Store reviewers and production subscribers see a clean, compliant Google Play Billing paywall with clear auto-renewal terms and a native "Manage Subscription in Google Play" link.

---

## 1. Overview & Core Concept

- **What It Does:** Elevates PulseNet from a verified engineering prototype to a Google Play policy-compliant consumer release across five layers:
  1. **Consumer Privacy, Data Safety & Account Deletion UX:** Adds a unified **Privacy, Data Safety & Account Controls** experience inside Settings with one-tap local telemetry purge, signed-in Firebase Cloud Vault purge, authenticated Cloud Control Plane data deletion, and clear Play Data Safety disclosures.
  2. **Play Billing & Permission Policy Compliance:** Adds mandatory recurring-subscription auto-renewal disclosures, a native Google Play subscription-management deep link, debug-only isolation for developer simulation buttons on the paywall, a prominent in-app pre-permission rationale dialog before requesting Wi-Fi SSID location access, and a transparent Generative AI advisory notice on AI screens.
  3. **Cloud Control Plane Data Deletion & Security Headers:** Adds an authenticated device data-deletion endpoint across all storage adapters (in-memory, Firestore REST, and parameterized PostgreSQL) plus strict HTTP response security headers and automated test coverage.
  4. **CI Play Policy Gate & Terraform Launch Polish:** Adds an automated Google Play policy static gate to CI (blocking prohibited broad permissions, verifying backup/minification/16 KB flags, and enforcing metadata limits) plus a remote Terraform state configuration template for team deployments.
  5. **Play Console Submission Pack & Docs Reconciliation:** Delivers a turnkey Play Console launch guide (Data Safety table, permissions justifications, store listing copy, testing track checklist) and reconciles all core repository docs against fresh verified test and build results.
- **Target Audience / Persona:** End-user Android subscribers evaluating PulseNet via Google Play, Google Play App Review evaluators inspecting permissions/billing/AI disclosures, and engineering operators preparing the Play Console internal/closed/production rollout.
- **Key Value:** Eliminates the most common Google Play Console rejection triggers (missing in-app data deletion, missing subscription renewal/cancel disclosures, unprompted location permission requests, debug controls visible on release paywalls, and incomplete Data Safety forms) without destabilizing PulseNet's verified measurement engine or Room `v8` database.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Prominent Wi-Fi Location Disclosure Flow:**
   - User taps **"Reveal Wi-Fi Name"** on the Dashboard when location permission is not yet granted.
   - Instead of firing the raw Android system prompt immediately, a crisp Material 3 confirmation sheet explains *why* Android requires location solely to read the active Wi-Fi SSID, confirms speed tests work fully without it, and notes SSIDs are redacted by default on exports and AI requests.
   - User chooses **"Continue to Permission"** (launches runtime request) or **"Keep Hidden"** (dismisses cleanly with zero degradation).
2. **Play-Compliant Subscription Paywall Flow:**
   - User opens **PulseNet Pro** from Settings or an upgrade prompt.
   - Consumer release builds display clean recurring plan cards, a clear auto-renewal and Google Play cancellation notice, an interactive **"Manage in Google Play"** button (opening Play Subscriptions), and a **"Restore Purchases"** control.
   - Debug simulation tools (`Local Entitlement Testing` and guardrail replay simulators) remain completely stripped from release builds.
3. **Privacy, Data Safety & Data Deletion Flow:**
   - User scrolls to **Privacy, Data Safety & Account Controls** in Settings.
   - User sees an at-a-glance **Data Safety Summary** (On-device Room telemetry, optional Google Sign-In PDF Vault, optional signed Cloud Sync, zero third-party ad/analytics SDKs) plus an **App Info & Legal** section (version name/code, privacy policy summary, AI disclosure).
   - User taps **"Delete My Data"** to open a two-step destructive confirmation dialog with granular checkboxes:
     - Clear on-device speed tests, uptime logs, and decision scores (Room + DataStore cache).
     - Delete all synced PDF reports from Firebase Cloud Vault (when signed in with Google) and optionally sign out.
     - Request deletion of synced telemetry, decisions, and device registration from the Cloud Control Plane (when Cloud Sync is configured).
   - Live progress feedback and an explicit completion/partial-error summary snackbar confirm every selected deletion step.
4. **AI Advisory Disclosure Flow:**
   - On the **AI Network Copilot** screen and **Sort, Score & Decide** verdict cards, a subtle, unobtrusive **"AI Advisory • PII Redacted"** badge clarifies that Gemini suggestions are informational diagnostics that never alter router or system settings automatically, paired with a quick **"Report / Reset Output"** action for Play Generative AI compliance.

### Visual Identity & Theme
- **Aesthetic Direction:** High-precision dark telemetry instrument panel—restrained, trustworthy, and razor-sharp for consumer launch (zero clutter, zero debug chrome in production).
- **Color Palette & Mood (Material 3 Semantic Tokens):**
  - Background / Canvas: `ObsidianBg` (`surface` / `background`)
  - Elevated Cards & Dialogs: `CardElevated` (`surfaceContainerHigh`) and `CardSubtle` (`surfaceContainer`) with 1dp `GraphiteBorder` (`outlineVariant`)
  - Primary Telemetry Accent: `ElectricCyan` (`primary`) with `CyanDeep` (`onPrimary`)
  - Verified / Safe / Active State: `SignalEmerald` (`secondary`)
  - Warning / Rationale Accent: `AmberPulse` (`tertiary`)
  - Destructive Deletion Action: `SignalCoral` (`error`)
  - High-Contrast Typography: `InkPrimary` (`onSurface`) and `SlateMuted` (`onSurfaceVariant`)
- **Typography & Hierarchy:** Preserve PulseNet's existing Material 3 typography scale (`headlineMedium` section titles, `titleMedium` card headers, `bodyMedium` disclosures, `labelSmall` policy pills) using accessible `sp` scaling and generous vertical breathing room (`16.dp` card padding, `14.dp` section spacing).
- **Component Styling & Layout:** Full `enableEdgeToEdge()` safe-area compliance across dialogs and bottom sheets, `widthIn(max = 640.dp)` centered adaptive columns for foldables/tablets, and enforced `48.dp` minimum touch targets (`minimumInteractiveComponentSize()`) on every toggle, checkbox, and button.
- **Interactive Feedback & Motion:** Smooth `AnimatedVisibility` reveals for expandable Data Safety details, ripple feedback on all interactive rows, inline `CircularProgressIndicator` during asynchronous cloud/Firestore deletion, and explicit error recovery messaging if a user is offline during cloud deletion.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Granular Multi-Target In-App Data Deletion (Local + Firebase Vault + Control Plane)**
  - *Chosen Approach:* Let users delete local Room/cache data, Firebase Firestore PDF Vault records, and Cloud Control Plane device records from one unified dialog inside Settings, reporting per-target results honestly.
  - *Why:* Google Play's Account & Data Deletion policy requires apps offering cloud accounts or cloud sync to provide an easy, discoverable in-app deletion path without forcing users to email support.
  - *Alternatives Considered:* Local-only "Clear History" (insufficient for Play review because synced Firestore PDF reports and Control Plane telemetry would remain orphaned).
- **Decision 2 — Debug-Only Stripping of Paywall Simulation Controls**
  - *Chosen Approach:* Keep all billing state-machine simulators (`Test Stale Event`, `Test Duplicate`, `Run Sweeper`, and tier switcher) visible in `BuildConfig.DEBUG` while presenting a clean, policy-compliant recurring subscription flow with Play auto-renewal disclosures and a Play Subscriptions deep link in release builds.
  - *Why:* Prevents Google Play reviewers from mistaking internal testing buttons for deceptive or broken billing flows while keeping full QA observability in debug builds.
  - *Alternatives Considered:* Leaving developer guardrail buttons visible in production (high Play review rejection risk and confusing to end users).
- **Decision 3 — Prominent Pre-Permission Location Rationale Instead of Removing SSID Feature**
  - *Chosen Approach:* Retain optional Wi-Fi SSID display (valuable for home/office network tracking) while inserting a clear pre-permission disclosure dialog explaining that location is optional, never leaves the device unredacted, and is not required for speed tests.
  - *Why:* Satisfies Google Play's Prominent Disclosure & Consent requirement for location permissions without regressing existing functionality or breaking tests.
  - *Alternatives Considered:* Dropping `ACCESS_FINE_LOCATION` completely (breaks the "Reveal Wi-Fi Name" user feature and existing permission tests).
- **Decision 4 — Zero Breaking Changes to Room v8 Schema & Verified Toolchain**
  - *Chosen Approach:* Reuse existing Room `v8` DAOs and Firestore `allow delete` owner rules (performing authenticated batch deletion of user-owned documents) rather than bumping Room to `v9` or widening Firestore rules.
  - *Why:* Preserves zero-risk migration stability and strict default-deny Firestore security while delivering complete pre-release compliance.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Architecture & Pre-Release Compliance Flow

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                        PulseNet Android App (Compose M3)                     │
│                                                                              │
│  ┌────────────────────┐  ┌──────────────────────────┐  ┌──────────────────┐  │
│  │  Test Dashboard    │  │   Subscription Paywall   │  │   AI Copilot     │  │
│  │  • Prominent SSID  │  │   • Recurring Terms &    │  │   • AI Advisory  │  │
│  │    Rationale Modal │  │     Play Manage Link     │  │     Badge +      │  │
│  │                    │  │   • Debug-Only Guardrail │  │     Reset/Report │  │
│  │                    │  │     Simulator Controls   │  │     Affordance   │  │
│  └─────────┬──────────┘  └────────────┬─────────────┘  └────────┬─────────┘  │
│            │                          │                         │            │
│            └──────────────┬───────────┴─────────────────────────┘            │
│                           ▼                                                  │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │              Settings: Privacy, Data Safety & Deletion Hub             │  │
│  │   • Data Safety Matrix  • App Version & Legal  • Delete My Data Modal  │  │
│  └───────┬──────────────────────────┬─────────────────────────┬───────────┘  │
└──────────┼──────────────────────────┼─────────────────────────┼──────────────┘
           │                          │                         │
           ▼                          ▼                         ▼
┌─────────────────────┐   ┌───────────────────────┐   ┌────────────────────────┐
│ Local Room v8 +     │   │ Firebase Firestore    │   │ Cloud Control Plane    │
│ DataStore + Cache   │   │ (users/{uid}/         │   │ (Node 20 • Cloud Run)  │
│ • Clear speed tests │   │  pdf_reports/*)       │   │ • DELETE /v1/devices/  │
│ • Clear uptime logs │   │ • Owner-only batch    │   │   data (HMAC signed)   │
│ • Clear decisions   │   │   delete + optional   │   │ • Strict HTTP security │
│ • Prune share cache │   │   Google sign-out     │   │   headers on all APIs  │
└─────────────────────┘   └───────────────────────┘   └───────────┬────────────┘
                                                                  │
                                                                  ▼
                                                      ┌────────────────────────┐
                                                      │ Storage Adapters       │
                                                      │ • Memory • Firestore   │
                                                      │ • Parameterized PG SQL │
                                                      └────────────────────────┘
                                                                  ▲
┌─────────────────────────────────────────────────────────────────┴────────────┐
│            CI/CD & Infrastructure Launch Gates (.github + Terraform)         │
│  • Play Policy Preflight Gate (perms, backup, 16 KB, R8, metadata <= 30ch)   │
│  • Terraform validate/fmt gate + GCS remote state template                   │
│  • 100% SHA-pinned workflows + full Android/Node/Firestore test verification │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State
- **Data Deletion Request & Result State:** An immutable UI state model tracking user-selected deletion targets (`deleteLocalData`, `deleteFirebaseVault`, `deleteCloudControlPlane`, `signOutAfterDelete`), in-flight loading state, and per-target completion/error summaries so partial offline failures never silently claim full deletion.
- **Control Plane Deletion Contract:** `DELETE /v1/devices/data` authenticated with PulseNet's existing HMAC-SHA256 device signature + monotonic timestamp + replay nonce headers (`X-PulseNet-Key-Id`, `X-PulseNet-Timestamp`, `X-PulseNet-Nonce`, `X-PulseNet-Signature`). On valid verification, the server atomically removes the device's synced telemetry records, decision evaluations, and registered device key across the active storage adapter (in-memory, Firestore REST, or parameterized `$1..$N` PostgreSQL queries) and returns a structured deletion receipt.
- **Firebase PDF Vault Cleanup:** Queries `users/{uid}/pdf_reports` strictly under the authenticated user's UID and deletes owned documents sequentially/batched via existing owner-only `allow delete` rules—keeping `firestore.rules` default-deny with zero privilege expansion.

### Interactive Component & State Mapping
- **Dashboard Location Rationale Modal:** Intercepts "Reveal Wi-Fi Name" taps when permission is absent; confirming triggers the existing `RequestMultiplePermissions` launcher, while cancelling leaves SSID safely hidden.
- **Paywall Consumer Controls:** "Manage in Google Play" dispatches an `ACTION_VIEW` intent to Google Play's official subscription center (`https://play.google.com/store/account/subscriptions`) with graceful activity-not-found fallback; debug simulators render only when `isLocalPreviewEnabled` (`BuildConfig.DEBUG`) is true.
- **Settings Privacy & Deletion Hub:** Wires into existing `SettingsViewModel`, `HistoryRepository`, `NetworkHealthRepository`, `TestDecisionRepository`, `MemoryAndStorageOptimizer`, `FirestorePdfVaultRepository`, and `CloudControlPlaneClient` to execute each selected purge cleanly on background coroutines with cancellation safety and user-visible status updates.
- **AI Copilot Advisory Controls:** Displays an explicit advisory banner noting PII scrubbing and non-autonomous diagnostics, plus a one-tap output feedback/reset action.

### Security & Verification Safeguards
- **Authenticated Cloud Deletion:** Device data deletion requires a valid registered device HMAC signature and anti-replay nonce so no caller can erase another device's telemetry, and every SQL delete uses parameterized placeholders.
- **Strict API Security Headers:** Every control-plane response emits defensive headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Cache-Control: no-store`) to prevent MIME sniffing, framing, and unintended caching.
- **Automated Play Policy CI Gate:** CI verifies manifest permissions (zero prohibited storage/background-location/install permissions), `allowBackup="false"`, `app_name` length (`<= 30` chars, no buzzwords/emojis), `useLegacyPackaging = false`, and release R8 shrinking on every pull request.
- **Full Validation Before Completion:** After implementation, run the entire verification sweep (new and existing Android JVM/Robolectric/Compose tests, expanded Node.js control-plane & kill-switch coverage tests, Android lint, R8 DEX check, secret hygiene & zero force-unwrap scans, Play policy preflight check, disk-path doc audit, and `compile_applet`).
