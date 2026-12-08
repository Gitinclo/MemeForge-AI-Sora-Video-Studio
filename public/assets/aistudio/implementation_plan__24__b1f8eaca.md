# PulseNet Repository Documentation & Audit Reconciliation Plan

Reconcile PulseNet's core engineering documentation, audit report, contributor guide, and pre-Play launch runbook against live-executed verification metrics from this exact checkout, drawing a clear boundary between verified automated checks and external operational prerequisites.

## User Review & Critical Decisions

> [!IMPORTANT]
> The three scope decisions below were confirmed during clarification and govern this pass. Zero application code, build signing configurations, or database schemas will be altered.

- **Confirmed Decision 1 — Targeted Reconciliation Scope**: Update the repository README, engineering audit report, contributor handbook, and pre-Play rename checklist with real, freshly executed metrics from this checkout. Leave existing codebase files, CI workflows, and workspace assets untouched.
- **Confirmed Decision 2 — Package & Application Identity**: Preserve the active AI Studio application ID and Kotlin namespace for preview and Firebase compatibility, while keeping the step-by-step Google Play Console rename and Firebase per-variant setup instructions accurate for Room v8.
- **Confirmed Decision 3 — Documentation Footprint & Honesty Labels**: Retain the existing documentation library intact, and clearly label what is **Verified in This Checkout** (executed tests, compilation, shrinking, lint) versus **External Operational Prerequisites** (live GCP deployment, Play Console billing/RTDN sandbox, App Check enforcement, and physical device hardware benchmarks).

---

## 1. Overview & Core Concept

- **What It Does**: Eliminates stale counts, outdated schema references, and ambiguous readiness claims across PulseNet's authoritative root documents so any reviewer, auditor, or coding agent sees a single, consistent, evidence-backed picture of the repository.
- **Target Audience / Persona**: Project maintainers, external security/architecture auditors, and AI coding agents onboarding onto the PulseNet repository.
- **Key Value**: Replaces historical point-in-time claims (Room v6/v7, 80–121 Android tests, 13–14 Node tests, and an obsolete Lifetime Pass SKU mention) with reproducible command outputs from this exact checkout—132 Android tests across 21 suites, 24 Node cloud tests at 89.95% line coverage, Room v8 migrations, and verified R8 release shrinking—while openly flagging external release gates.

---

## 2. Reader Experience & Information Hierarchy

Even for documentation work, clarity and scannability determine whether reviewers trust a repository:

- **Immediate Evidence-First Header**: Every authoritative root document opens with a synchronized metadata banner listing the verified toolchain, Room v8 schema state, exact test totals, and an explicit link between verified local checks and external ops gates.
- **Three-Tier Status Taxonomy**: Replace vague "Implemented" labels with an unambiguous visual legend across status tables:
  - **Verified (Local Automated Gate)** — Compiled, linted, and executed in this checkout with passing exit codes.
  - **Implemented (Offline-Tested Only)** — Code, rules, and infrastructure definitions exist and pass mock/in-memory/Robolectric tests, pending live cloud or Play sandbox verification.
  - **External Prerequisite (Not Executed Here)** — Physical device profiling (`90/120 Hz` frame timing, `4 GB` RAM soak, `tc netem`/`iperf3` calibration), live GCP Secret Manager & Terraform apply, live Play Console RTDN/App Check enforcement, and final Play Store package rename.
- **Zero-Contradiction Metric Sync**: Test counts, Room version, exported schema snapshots, recurring-only Play Billing SKUs, and Android/Cloud capabilities (including the Sort/Score/Decide engine, PostgreSQL adapter, and Last Session dashboard widget) read identically across all four updated documents.
- **Actionable Pre-Launch Checklist**: Consolidate the remaining real-world release blockers into one clear checklist covering package/namespace rename, dedicated release Firebase configuration, Room schema archiving, live RTDN/App Check checks, and physical-device calibration.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Single Source of Truth Driven by Fresh Command Execution**
  - *Chosen Approach*: Re-execute the full offline verification suite (zero force-unwrap scan, secret hygiene scan, Android debug/release compilation, Android debug unit & Robolectric tests, Android lint, R8 release shrinking & DEX size check, release signing preflight guard, and Node.js coverage tests) right before writing final numbers into the documents.
  - *Why*: Eliminates any gap between written claims and actual checkout behavior—directly addressing the top audit criticism.
  - *Alternatives Considered*: Editing numbers manually from memory (rejected because minor drift would undermine audit credibility).

- **Decision 2 — Preserve AI Studio Build & Firebase Compatibility**
  - *Chosen Approach*: Keep the active application ID, namespace, and protected signing configuration untouched, and expand the pre-Play rename checklist to explicitly cover Room v8 schemas, recurring-only SKUs, and separate debug/release Firebase project configuration.
  - *Why*: Renaming inside AI Studio breaks the provisioned preview install and Firebase client binding, whereas a verified checklist makes the one-time release-branch rename predictable.
  - *Alternatives Considered*: Renaming Kotlin packages now (rejected per confirmed choice to preserve AI Studio compatibility).

- **Decision 3 — Honest Readiness Framing Over Optimistic Scoring**
  - *Chosen Approach*: Separate "In-Repo Engineering & Offline Verification" from "Live Production Readiness" in the audit report so external operational prerequisites are never mistaken for live-verified deployments, and remove the obsolete Lifetime Pass SKU reference from the external checklist.
  - *Why*: Aligns the report with third-party security and engineering review standards while accurately crediting the substantial verified protections already built.
  - *Alternatives Considered*: Keeping the previous Dec 5 self-assessed score unchanged (rejected because it predates Room v7/v8, the Decision Engine, Last Session widget, and Lifetime Pass removal).

---

## 4. Technical Architecture & Verification Strategy *(Technical Reference)*

### Reconciliation & Verification Flow

```text
┌──────────────────────────────────────────────────────────────────────────┐
│                     Live Checkout Verification Gate                      │
├──────────────────────────────┬───────────────────────────────────────────┤
│   Android Quality Gates      │         Cloud & Hygiene Gates             │
│  • Zero force-unwraps (!!)   │  • Secret & credential hygiene scan       │
│  • Debug & Release compile   │  • Node syntax check (control + killsw.)  │
│  • 132 JVM/Robolectric tests │  • 24 Node tests + live coverage metrics  │
│  • Android Lint (Debug)      │  • Disk-path & schema snapshot audit      │
│  • R8 Full Mode + DEX size   │  • Firestore rules vs client path check   │
│  • Release signing preflight │                                           │
└──────────────┬───────────────┴─────────────────────┬─────────────────────┘
               │        Verified Metrics &           │
               │        Exact Exit Codes             │
               ▼                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                Authoritative Documentation Reconciliation                │
├────────────────────┬────────────────────┬───────────────┬────────────────┤
│   Project README   │   Audit Report     │  Agent Guide  │  Launch Runbook│
│  • Exact versions  │  • Fresh execution │ • Room v8 &   │ • Pre-Play     │
│  • Verified vs     │    log & counts    │   new modules │   rename steps │
│    External matrix │  • Honest scope    │ • Updated CLI │ • Release      │
│  • Accurate paths  │    boundaries      │   gate counts │   Firebase     │
│  • Real schema     │  • Recurring-only  │ • Invariants  │   alignment    │
│    snapshots       │    SKU accuracy    │               │                │
└────────────────────┴────────────────────┴───────────────┴────────────────┘
                                     │
                                     ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                 Final Consistency & Link Verification                    │
│  • Confirm every referenced path, schema snapshot, and CLI task exists   │
│  • Confirm zero conflicting test counts, Room versions, or removed SKUs  │
└──────────────────────────────────────────────────────────────────────────┘
```

### Key Facts & Safeguards To Reflect Accurately

- **Data Persistence & Migrations**: Document Room **v8** (`MIGRATION_1_2` through `MIGRATION_7_8`, five tables including `integration_audit_ledger` and `test_decision_evaluations`) and accurately reflect the exported schema snapshots currently stored on disk (`7.json` and `8.json`), noting that historical `1.json`–`6.json` snapshots are not archived even though upgrade paths from v1 through v7 to v8 are exercised in automated migration tests.
- **Verified Security Boundaries**: Accurately describe existing protections—fail-closed production startup, bearer-protected device registration, HMAC request signing and replay blocking, Google OIDC validation on billing notifications, recurring-only subscription allowlists, private-network blocking on custom speed-test servers, default-on privacy redaction, and user-isolated Firestore PDF vault rules—while clearly noting what still requires live cloud verification (App Check enforcement, key rotation drills, Play sandbox billing, and cryptographic verification beyond structural Firestore rules).
- **Zero-Drift Post-Edit Verification**: After updating the documents, run an automated cross-check confirming that every mentioned path exists on disk, every version matches the Gradle version catalog, every CLI command matches an existing Gradle task or script, and zero outdated metrics remain.
