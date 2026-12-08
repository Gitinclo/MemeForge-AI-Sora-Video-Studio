# VibePitch Studio — Deep Pass-2 Repository Audit & Remediation Plan

This plan builds on the baseline seven-pillar audit by closing the remaining engineering, accessibility, CI/CD automation, resource hygiene, testing, and documentation governance gaps across **VibePitch Studio** (`com.gitinclo.vibepitch`), and updating `AUDIT_REPORT.md` with fresh before-and-after verification evidence.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All three scoping decisions were confirmed during interactive clarification and are locked into this plan:

- **Confirmed Decision 1 (Audit Depth)**: Perform a **deep second-pass audit and directly fix remaining verified gaps** rather than producing a read-only report.
- **Confirmed Decision 2 (Priority Workstreams)**: Execute all five prioritized workstreams in full:
  1. Add a hardened GitHub Actions CI workflow for Android Lint, release Kotlin compilation, Firestore security rules, and full Robolectric/Compose tests.
  2. Clean remaining string and resource lint warnings while preserving branded launcher/photo assets and tested dependency locks.
  3. Audit and remediate Compose UI accessibility (`48dp` minimum touch targets, semantic labels) and migrate hardcoded hex colors into centralized Material 3 theme tokens.
  4. Audit all **1,077 Markdown documents** (1,065 knowledge base guides + 12 root governance docs) for broken links, empty files, and stale symbol references (including fixing the stale auth reference found in `ACCOUNT.md`).
  5. Expand automated unit and Compose UI tests to cover end-to-end ViewModel quote/booking/CRM/Brand Studio flows and accessibility touch-target regressions.
- **Confirmed Decision 3 (Report Destination)**: Update **`AUDIT_REPORT.md`** in the repository root with the Pass-2 scorecard, exact command outputs, and complete remediation log.

---

## 1. Overview & Core Concept

- **What It Does**: Elevates VibePitch Studio from a locally verified Android project to a continuously verified, accessibility-hardened, fully themed, and governance-synchronized repository ready for team collaboration and Play Store release workflows.
- **Target Audience / Persona**: Mobile engineers, QA reviewers, and Play Store release managers auditing or shipping VibePitch Studio.
- **Key Value**: Eliminates silent regressions via automated CI checks on every push/pull request, removes remaining UI/accessibility/resource debt without altering user-facing features or signing setup, and guarantees that every root governance document and knowledge base guide matches live code.

---

## 2. User Experience & Visual Design

- **Key User Flows Audited & Protected**:
  - **Authentication & Guest Onboarding**: Sign-in screen, 30-day Guest Mode lifecycle, Day-20 prompt, and Day-30 upgrade lock maintain crisp contrast and accessible button hit zones.
  - **Top Bar Telemetry & Sync Controls**: Hardware governor badge, offline/cloud sync status indicator, Compliance Hub shield button, and Business Account pill all enforce minimum `48dp` interactive touch targets and descriptive screen-reader semantics without crowding the Material 3 top bar.
  - **Live Demo, Brand Studio, CRM & Playbook**: Service selection cards, color swatch pickers, and QA/playbook checklist rows provide clear ripple feedback, generous tap targets, and consistent Material 3 surface contrast.
- **Visual Identity & Theme Unification**:
  - *Aesthetic Direction*: Retains VibePitch Studio's high-contrast executive dark/slate & emerald conversion aesthetic without introducing visual regressions.
  - *Color Palette & Mood*: Consolidates the 17 hardcoded hex `Color(0x...)` literals found outside the theme layer (dark slate gradient stops, muted slate captions, soft coral error text, sky-blue guest indicator, amber accent) into named semantic color tokens inside the centralized theme package so light/dark styling stays maintainable.
  - *Typography & Layout*: Keeps existing Material 3 typography hierarchy (`sp`-scaled), edge-to-edge `WindowInsets.safeDrawing` insets, and adaptive `NavigationBar` (< `600dp`) / `NavigationRail` (>= `600dp`) responsiveness.
- **Interactive Feedback & Localization Hygiene**:
  - Wires genuinely user-facing strings from string resources into corresponding UI labels where appropriate and removes orphaned unused entries so resource lint warnings drop to zero.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Least-Privilege GitHub Actions CI Pipeline**
  - *Chosen Approach*: Add a portable workflow running on Ubuntu with read-only repository permissions (`contents: read`), cached Gradle builds, Firebase CLI emulator execution for Firestore rules + unit/Robolectric tests, Android Lint, and release Kotlin compilation—requiring zero repository secrets for PR verification.
  - *Why*: Every contributor and PR immediately gets automated regression protection across rules, encryption, ViewModel logic, and UI without exposing upload keystores or production credentials.
  - *Alternatives Considered*: Including signed release APK upload in the default CI workflow was passed over because release keystores belong in protected release environments, not PR checks.
- **Decision 2: Centralized Theme Tokens Over Inline Hex Literals**
  - *Chosen Approach*: Extract all 17 non-theme `Color(0x...)` literals into semantic tokens in the theme layer while keeping the exact rendered visual palette unchanged.
  - *Why*: Eliminates theme drift and satisfies strict Material 3 styling guidelines with zero visual breakage.
- **Decision 3: Preserve Tested Version Matrix & Branded Assets**
  - *Chosen Approach*: Keep `gradle/libs.versions.toml` versions, signing configs, `applicationId`, `namespace`, and existing visual drawables intact; document version-lock and static-asset lint notices transparently in `AUDIT_REPORT.md`.
  - *Why*: Protects build stability, app identity, and tested SDK compatibility (`compileSdk = 36`, `minSdk = 24`).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Verification & Hardening Pipeline Diagram

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                 GitHub Actions CI (permissions: contents: read)           │
│  Push / PR Trigger -> JDK + Gradle Cache -> Parallel/Sequential Gates     │
└───────────────┬──────────────────────────┬────────────────────────────────┘
                │                          │
                ▼                          ▼
┌─────────────────────────────────┐  ┌──────────────────────────────────────┐
│   Static & Resource Hygiene     │  │  Firebase Emulator + JVM Test Gate   │
│  • Android Lint (0 errors,      │  │  • Tier 1: Firestore Rules (6 tests) │
│    0 unused string resources)   │  │  • Tier 2: Encryption, Auth, Vitals, │
│  • Kotlin Debug + Release       │  │    Hardware, Repository, AND New     │
│    Compile (0 warnings)         │  │    End-to-End ViewModel & UI Suite   │
└───────────────┬─────────────────┘  └──────────────────┬───────────────────┘
                │                                       │
                ▼                                       ▼
┌─────────────────────────────────┐  ┌──────────────────────────────────────┐
│  Compose UI & Theme Hardening   │  │  Documentation & Governance Audit    │
│  • 17 inline hex colors moved   │  │  • 1,077 Markdown files checked      │
│    to centralized Theme tokens  │  │    (0 broken links, 0 empty docs)    │
│  • 48dp minimum touch targets   │  │  • Stale class references fixed      │
│    on all interactive controls  │  │  • AUDIT_REPORT.md updated           │
└─────────────────────────────────┘  └──────────────────────────────────────┘
```

### Security & Integrity Safeguards
- **Least-Privilege Automation**: The CI workflow declares minimal `contents: read` permissions, never echoes environment secrets, and runs Firebase security rule verification strictly against local emulators.
- **Zero-Regression Data Protection**: All existing AES-256-GCM AEAD boundaries, PII-redacted Firestore error logging, `allowBackup="false"` extraction exclusions, and owner-scoped Firestore rules remain intact and verified on every test run.
- **Deterministic Documentation Integrity**: Automated verification ensures zero broken relative Markdown links, zero empty guides, and accurate alignment between governance docs and live implementation classes.

### Interactive Component & Test Coverage Expansion
- **End-to-End ViewModel & Compose Flow Suite**:
  - Verifies **Live Demo** quote calculation updates (service package switch, quantity change, add-on toggles) through booking intake submission and lead receipt confirmation.
  - Verifies **Brand Studio** niche preset switching, custom brand draft updates, and saving a prospect directly into the CRM pipeline.
  - Verifies **CRM** stage advancement (`AUDITED` -> `DEMO_READY` -> `LOOM_SENT`) and lead/prospect deletion state synchronization.
  - Verifies **Accessibility & Touch Targets** on key top-bar badges and interactive controls (`minimumInteractiveComponentSize` / `>= 48dp` bounds and semantics).
