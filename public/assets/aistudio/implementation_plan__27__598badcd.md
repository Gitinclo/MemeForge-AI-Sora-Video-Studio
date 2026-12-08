# VibePitch Studio — Triage Cleanup, Play Vitals Hardening, Delete My Data & Knowledge Base Completion

Purge all 58 uploaded temporary attachments (removing unrelated third-party projects and sensitive personal files), while extracting and integrating the relevant engineering upgrades into VibePitch Studio: Google Play Feb 2027 RAM & ROM Vitals compliance, in-app granular data deletion for local and cloud storage, synchronized project documentation, and completion of the 1,000+ Markdown knowledge base.

## User Review & Critical Decisions

> [!IMPORTANT]
> All core scope and hygiene decisions were confirmed during interactive review. Proceeding will execute the workspace purge and apply all four VibePitch Studio upgrades without altering the app's identity, signing setup, or Firebase backend.

- **Confirmed Decision 1 — Attachment Hygiene**: Permanently purge all 58 uploaded files from the temporary attachments area, discarding unrelated apps (speed-test utilities, lending platforms, video tools, 3D terrain demos, fiction/catalogues) and sensitive personal records (recovery codes and personal financial statements) without reading or retaining any personal data.
- **Confirmed Decision 2 — Scope of Upgrades**: Implement all four selected enhancements for VibePitch Studio:
  1. Google Play Feb 2027 RAM & ROM Vitals runtime monitoring, cache hygiene, 16 KB native library packaging, and release log stripping.
  2. In-app **Data Safety & Delete My Data** experience covering encrypted Local Guest Storage and signed-in Cloud Firestore user data.
  3. Complete synchronization of the project README, architecture guide, and changelog with verified live behavior and test results.
  4. Completion of the 1,000+ VibePitch-focused Markdown documentation library across all nine domain tracks.
- **Confirmed Decision 3 — Identity & Build Preservation**: Keep VibePitch Studio's existing package identity, Firebase project configuration, signing setup, and all current pitch/CRM/encryption/hardware-governor workflows fully intact.

---

## 1. Overview & Core Concept

- **What It Does**: Elevates VibePitch Studio to Google Play policy readiness while restoring a spotless, single-project repository. Users gain transparent memory and storage health diagnostics tuned to Google Play's February 2027 Android Vitals thresholds inside the existing Hardware Telemetry HUD, plus self-service control to inspect what data is stored and permanently erase their local guest data and/or cloud-synced account records directly from the Compliance Hub.
- **Target Audience / Persona**: Independent freelancers, agency founders, and mobile sales consultants pitching local businesses on mid-range Android devices (including 4 GB–8 GB RAM hardware like the Realme 8 5G) who require trustworthy offline/cloud privacy controls and responsive, low-memory performance.
- **Key Value**: Removes privacy and repository clutter risks in one pass, protects the app from Play Store Excessive Memory / Storage Vitals penalties, fulfills Google Play Data Safety deletion expectations directly in-app, and ensures developers and stakeholders have accurate, comprehensive VibePitch documentation.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Live Play Vitals Inspection & One-Tap Cache Hygiene**
   - From the top workspace bar, the user opens the **Hardware Governor & Telemetry HUD** modal.
   - Alongside the existing Dimensity 700 performance profile selector (`90Hz` / `Adaptive` / `60Hz` thermal fallback) and frame-budget telemetry, a new **Play Feb 2027 RAM & ROM Vitals** panel displays the device's RAM tier (`4 GB`, `6 GB`, or `8 GB+`), live foreground heap/PSS pressure, retained background bitmap status, local app storage footprint, and a color-coded compliance badge (`Compliant`, `Watch`, or `Action Required`).
   - Tapping **Optimize & Trim Cache** safely clears non-essential temporary cache files off the main thread and refreshes the storage and memory readout immediately.

2. **In-App Data Safety & Delete My Data Flow**
   - From the top workspace bar, the user opens the **Compliance & Security Hub** modal.
   - Below the live AES-256-GCM Encryption Inspector and regulatory standards overview, a dedicated **Data Safety & Delete My Data** section explains clearly what is stored locally (AES-256-GCM encrypted guest preferences) versus in Cloud Firestore (authenticated owner-scoped business profile, prospects, leads, and playbook items).
   - Tapping **Delete My Data** opens a guarded confirmation dialog with granular checkboxes:
     - **Delete Local Encrypted Guest Storage** (always available; wipes local guest drafts and resets guest defaults).
     - **Delete Cloud Account Data** (enabled when signed in with Google; permanently deletes all cloud-synced prospects, leads, playbook items, and business profile records).
     - **Sign Out After Cloud Deletion** (optional toggle when cloud deletion is checked).
   - Confirming displays an inline progress state while each selected target is erased, followed by a clear completion summary banner (or actionable offline/error notice if cloud deletion cannot reach Firestore, without faking success).

### Visual Identity & Theme

- **Aesthetic Direction**: Refined Executive Command Center—clean, high-contrast, utilitarian Material 3 surfaces engineered for rapid scanning during client pitches and compliance reviews.
- **Color Palette & Mood**: Preserves VibePitch Studio's established adaptive Material 3 color system:
  - *Dark Mode*: Obsidian Slate background, Deep Slate surfaces, Elevated Slate cards, Electric Indigo Light primary actions, Emerald Mint Light for verified/compliant statuses, Amber Highlight for thermal/memory warnings, and Coral Error for destructive deletion actions.
  - *Light Mode*: Warm Ivory background, Pure White surfaces, Soft Slate card variants, Electric Indigo primary actions, Emerald Conversion verified badges, Amber caution indicators, and Coral Error destructive confirmations.
- **Typography & Hierarchy**: Pairs **Space Grotesk** (bold geometric display and section headers for telemetry numbers and dialog titles) with **Plus Jakarta Sans** (crisp UI labels, legal copy, and dense metadata badges), keeping tabular clarity for memory/storage readouts and minimum 48 dp touch targets across all checkboxes and action buttons.
- **Component Styling & Layout**: Uses rounded Material 3 cards (`16 dp`–`22 dp` corners), subtle tonal status pills, responsive width constraints for tablet/landscape layouts, and scrollable dialog interiors so long compliance and telemetry sections never clip on compact viewports.

### Interactive Feedback & Motion

- **Throttled Live Readouts**: Memory and storage metrics update smoothly alongside the existing 500 ms throttled telemetry cadence to avoid frame drops or recomposition churn.
- **Guarded Destructive States**: The **Confirm Permanent Deletion** button stays disabled until at least one deletion target is checked, shifts to an in-progress loading state during execution, and transitions cleanly back to either an empty workspace state or signed-out state with a clear status confirmation.
- **Honest Offline & Failure Recovery**: If a user requests cloud deletion while offline or unauthenticated, the UI reports the exact partial or failed state and preserves retry capability without silently ignoring the error.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Strict VibePitch Boundary During Triage**
  - *Chosen Approach*: Extract only generic Android best practices (Play Feb 2027 RAM/ROM thresholds, 16 KB page alignment, release log stripping, and granular in-app Data Safety deletion) and adapt them natively to VibePitch Studio, then delete all 58 uploaded attachment files completely.
  - *Why*: Eliminates cross-project contamination and immediately removes sensitive personal files from the workspace.
  - *Alternatives Considered*: Retaining a partial archive of uploaded PDFs/Markdown drafts—rejected because it leaves unrelated projects and sensitive personal artifacts in the repository.

- **Decision 2 — Granular Local vs. Cloud Deletion Using Existing Owner-Only Rules**
  - *Chosen Approach*: Let users choose whether to wipe Local Encrypted Guest Storage, Cloud Firestore records, or both, using authenticated owner-scoped batch/document deletes across the four user subcollections.
  - *Why*: Aligns directly with existing zero-trust Firestore security rules (which already allow authenticated owners to delete their own records) without weakening security or requiring backend admin privileges, while letting guest users erase local data without signing in.
  - *Alternatives Considered*: Single all-or-nothing reset button—rejected because signed-in users often want to clear cached guest drafts without destroying their cloud CRM pipeline, or wipe cloud data while inspecting the result.

- **Decision 3 — Pure Kotlin Play Vitals Evaluator Integrated into Hardware Governor**
  - *Chosen Approach*: Separate the Google Play Feb 2027 threshold rules (4 GB / 6 GB / 8 GB RAM tier budgets, background bitmap retention checks, and local storage budgets) into a pure, deterministic evaluator consumed by the existing Hardware Governor and Telemetry HUD.
  - *Why*: Makes every threshold boundary fast and 100% unit-testable on the JVM without requiring physical devices, while surfacing live actionable diagnostics to users.
  - *Alternatives Considered*: Embedding Android memory calculations directly inside Compose UI—rejected because it couples policy thresholds to view lifecycles and hurts testability.

- **Decision 4 — Safe, Non-Breaking Release Polish Only**
  - *Chosen Approach*: Enable modern 16 KB uncompressed native library packaging and release-only debug/verbose log stripping while keeping all existing signing configurations, package identifiers, Firebase bindings, and libraries unchanged.
  - *Why*: Delivers immediate Play Store compatibility and runtime cleanliness without risking signing mismatches or unexpected R8 reflection regressions.
  - *Alternatives Considered*: Aggressive R8 Full Mode and dependency pruning—passed over per confirmed preference to keep VibePitch Studio's build and feature set intact.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                           VibePitch Studio UI                              │
│  ┌──────────────────────────────────┐  ┌────────────────────────────────┐  │
│  │  Hardware Telemetry HUD Modal    │  │   Compliance & Security Hub    │  │
│  │  • Dimensity 700 Profiles        │  │   • AES-256-GCM Live Inspector │  │
│  │  • 90Hz / 60Hz Thermal Fallback  │  │   • Data Safety Inventory      │  │
│  │  • Play Feb 2027 RAM/ROM Card    │  │   • Delete My Data Modal       │  │
│  │  • [Optimize & Trim Cache]       │  │     (Local / Cloud / Sign Out) │  │
│  └────────────────┬─────────────────┘  └───────────────┬────────────────┘  │
└───────────────────┼────────────────────────────────────┼───────────────────┘
                    ▼                                    ▼
┌────────────────────────────────────┐  ┌────────────────────────────────────┐
│   Hardware Governor & Vitals Core  │  │      VibePitch ViewModel           │
│  • 500ms Throttled Telemetry Flow  │  │  • Unified State & Deletion Flow   │
│  • Play Memory/ROM Policy Evaluator│  │  • Progress, Error & Reset States  │
│  • Background Cache Compaction     │  └──────────┬─────────────┬───────────┘
└────────────────────────────────────┘             │             │
                                                   ▼             ▼
                                     ┌───────────────────┐ ┌──────────────────┐
                                     │ Local Guest Store │ │ Cloud Repository │
                                     │ • AES-256-GCM AAD │ │ • Firestore CRUD │
                                     │ • Full Local Wipe │ │ • Owner-Scoped   │
                                     └───────────────────┘ │   4-Collection   │
                                                           │   Full Deletion  │
                                                           └────────┬─────────┘
                                                                    ▼
                                                           ┌──────────────────┐
                                                           │ Firebase Auth +  │
                                                           │ Cloud Firestore  │
                                                           │ (Zero-Trust Rules│
                                                           └──────────────────┘
```

### Data Model & State

- **Play Memory & ROM Vitals Snapshot**: Immutable telemetry model capturing device RAM tier (`4 GB`, `6 GB`, `8 GB+`), current JVM/native memory usage in MB, retained background bitmap count/MB, local cache and app-data footprint in KB/MB, overall compliance status (`Compliant`, `Watch`, `Action Required`), and human-readable remediation tips.
- **User Data Deletion State**: Immutable UI state tracking dialog visibility, selected targets (`deleteLocal`, `deleteCloud`, `signOutAfterCloudDelete`), in-flight progress flag, and a structured completion report (`localCleared`, `cloudDocumentsDeleted`, `signedOut`, plus optional error message for honest failure reporting).
- **Knowledge Base & Root Documentation**: Over 1,000 structured VibePitch-scoped Markdown reference guides organized cleanly across nine domain pillars (engineering guardrails, target local verticals, pitch scripts, compliance jurisdictions, AES-256-GCM security architecture, Realme 8 / Dimensity 700 optimization, CRM playbooks, architecture decision records, and objection handling), backed by an up-to-date root README, architecture guide, and changelog.

### Interactive Component & State Mapping

- **Hardware Telemetry HUD → Hardware Governor**:
  - Opening the HUD observes the existing 500 ms throttled telemetry stream enriched with the evaluated Play Vitals snapshot.
  - Clicking **Optimize & Trim Cache** triggers background cache cleanup, clears transient buffers, and emits an updated Vitals snapshot showing reclaimed space.
- **Compliance Hub → Delete My Data Modal → ViewModel → Local & Cloud Stores**:
  - Clicking **Delete My Data** opens the confirmation sheet with default-safe unchecked/pre-scoped options (Cloud option disabled with explanatory copy when in Guest Mode).
  - Toggling checkboxes updates local modal state and enables **Permanently Delete Selected Data** only when at least one scope is chosen.
  - Confirming invokes the ViewModel deletion coroutine:
    - If Local is selected: clears encrypted guest storage and resets in-memory guest profile/prospects/leads/playbook state.
    - If Cloud is selected (authenticated user): queries and deletes all owner-scoped documents across Business Profile, Prospects, Leads, and Playbook via authenticated Firestore operations, reporting exact deleted document counts or surfacing any network/permission error cleanly.
    - If Sign Out is selected and cloud deletion succeeds: signs the user out cleanly and transitions back to the unauthenticated/guest entry state.

### Security, Privacy & Verification Strategy

- **Zero-Trust Owner Isolation**: Cloud deletion strictly targets the authenticated user's own namespace using existing owner-verified Firestore security rules, with zero rule relaxation and zero hardcoded credentials.
- **Safe Attachment Purge & Hygiene**: All 58 uploaded files—including personal recovery codes and financial documents—are removed directly from disk without being read, logged, or embedded into documentation or code.
- **Automated Verification Gate**: After implementation, all changes are validated via full Android compilation, local Firestore security rules verification, and automated JVM/Robolectric unit tests covering Play Vitals threshold math, local + cloud data deletion flows, and UI deletion controls.
