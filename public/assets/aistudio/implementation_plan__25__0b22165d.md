# PulseNet Audit Remediation & Verification Reconciliation Plan (Revised)

Fix every concrete build, CI, and test defect verified in the independent audit—unbreaking GitHub CI debug builds, making Firestore security rules executable in CI, adding direct Room v6-to-v7 migration coverage and schema checks, enabling Dependabot, and reconciling all core documentation against freshly executed test and coverage runs.

## User Review & Critical Decisions

> [!IMPORTANT]
> This revised plan incorporates the verified findings (**N1–N7**) from your independent audit alongside your earlier preferences. One finding in the audit (**N5**, claiming the Rust edge module has zero unit tests) was verified as **false** on disk—the crate already contains 5 unit tests covering the 16-byte connection slot, slab reuse, IPv6 AnyIP addressing, rotating payload slabs, and HTTP route parsing.

- **Confirmed Decision 1 — Reconcile Core Docs with Live Metrics**: Update the repository README, engineering audit report, contributor handbook, and pre-launch runbook using freshly executed Android, Node, lint, and R8 runs from this checkout (replacing stale counts, the outdated "6 routes" OpenAPI claim, the 24-vs-16-char provision token mismatch, and removed Lifetime SKU references).
- **Confirmed Decision 2 — Keep AI Studio IDs & Expand Pre-Play Checklist**: Keep the current AI Studio application ID, Kotlin namespace, and protected signing configuration intact, while expanding the pre-Play checklist with exact steps for per-variant debug/release Firebase projects, dedicated release `google-services.json`, and failing release builds when Firebase config is missing.
- **Confirmed Decision 3 — Keep Docs Library & Label Evidence Honestly**: Keep the existing documentation library intact, explicitly separating **Verified in This Checkout** from **External Operational Prerequisites** (physical device profiling, live GCP/Play sandbox verification, and Rust `cargo test` where Cargo is absent).
- **New Scope Added From Independent Audit (N1–N3, N7)**:
  - Unbreak CI debug builds via an automatic `keytool` fallback when no base64 debug keystore is checked in (**N1**).
  - Make Firestore security rules tests installable and executable via a dedicated CI emulator job (**N2**).
  - Add an explicit direct Room `v6→v7` migration test, clean up legacy test helper naming, and add a CI Room schema presence check (**N3**).
  - Add automated dependency updates via Dependabot (**N7**).

---

## 1. Overview & Core Concept

- **What It Does**: Closes the gap between PulseNet's strong underlying engineering and its CI/verification reliability by eliminating the GitHub Actions debug-keystore failure, wiring automated Firestore rules and Room schema verification into CI, adding missing incremental Room migration coverage, and eliminating every factual discrepancy across top-level documentation.
- **Target Audience / Persona**: Maintainers, external technical auditors, and automated CI runners validating clean repository checkouts.
- **Key Value**: Transforms the repository from self-reported audit claims into an independently reproducible, green-by-default CI pipeline paired with 100% accurate, evidence-backed documentation.

---

## 2. Reader & Reviewer Experience

- **Green Clean-Checkout CI**: Any contributor or auditor cloning the repository on GitHub Actions can run debug builds, unit/Robolectric tests, Node coverage tests, Room schema checks, and Firestore emulator rules tests without hidden local files failing the build.
- **Three-Tier Verification Legend**: Every status table clearly separates:
  - **Verified in Checkout** — Directly compiled, linted, or tested in this environment with recorded exit codes.
  - **Offline-Tested Only** — Verified through JVM/Robolectric/Node unit & integration tests, awaiting live cloud or Play sandbox confirmation.
  - **External Prerequisite** — Physical device benchmarks (`90/120 Hz`, `4 GB` RAM soak, `tc netem`/`iperf3`), live GCP Terraform/Secret Manager provisioning, Play Console RTDN/App Check enforcement, and final Play Store package rename.
- **Zero-Drift Metrics**: Every document reports identical live-verified figures—Room v8 with exported `7.json` & `8.json` schemas, exact Android & Node test counts and coverage percentages (including low-coverage callouts like the spend kill-switch entrypoint), 18 OpenAPI paths, and 5 Rust edge unit tests.

---

## 3. Key Technical Decisions & Trade-Offs

- **Decision 1 — Automatic CI Debug Keystore Fallback (Fixes N1)**
  - *Chosen Approach*: Keep decoding the base64 debug keystore when present, and add an `elif` fallback in CI workflows that runs `keytool` to generate a standard Android debug keystore (`androiddebugkey` / `android`) when absent—without modifying protected Android signing configurations.
  - *Why*: Unblocks `assembleDebug` and the 16 KB page-alignment check on clean GitHub checkouts while staying 100% compatible with AI Studio's keystore handling.
  - *Alternatives Considered*: Committing binary keystores or altering Gradle signing configs (rejected to avoid binary clutter and preserve protected AI Studio signing rules).

- **Decision 2 — Isolated Firestore Rules Test Manifest & CI Emulator Job (Fixes N2)**
  - *Chosen Approach*: Place the minimal Node test manifest for `@firebase/rules-unit-testing` inside a dedicated subdirectory (rather than repo root) and add a Firestore Emulator CI job that installs the dev dependency and runs the existing security rules test suite against the local emulator.
  - *Why*: Keeps the Android repository root clean so Android build/IDE detectors never mistake the project for a Node web app, while making the Firestore security boundary genuinely testable in CI.
  - *Alternatives Considered*: Adding a root `package.json` (rejected to avoid polluting the Android root project structure).

- **Decision 3 — Direct Room `v6→v7` Migration Test & Schema Gate (Fixes N3)**
  - *Chosen Approach*: Add a dedicated incremental `v6→v7` (and `v6→v8`) fixture testing legacy table preservation and `integration_audit_ledger` creation + indices, rename the misnamed `openMigratedV5Database` helper to reflect v8, and add a CI verification step checking that the exported schema snapshot matches the `@Database(version = ...)` declaration.
  - *Why*: Guarantees every incremental Room migration step (`1→2` through `7→8`) is explicitly exercised and prevents future schema commits from being forgotten.
  - *Alternatives Considered*: Relying solely on transitive `v5→v8` execution (rejected because a subtle v6-only schema defect could hide behind chained migrations).

- **Decision 4 — Align Provision Token Length & Honest Coverage Reporting (Fixes N4, N6, N7)**
  - *Chosen Approach*: Align control-plane documentation to match the enforced `>= 16`-character provision token check, report exact live Node line/branch/function coverage including per-module gaps, add Dependabot monitoring for Gradle/GitHub Actions/Docker, and run an automated script verifying every documented path exists on disk before finalizing.
  - *Why*: Eliminates subtle spec-vs-code contradictions and ensures automated dependency security alerts stay active.
  - *Alternatives Considered*: Leaving historical Dec 5 numbers or unverified "100% path check" claims in place (rejected because independent audits caught those exact discrepancies).

---

## 4. Technical Architecture & Verification Pipeline *(Technical Reference)*

### End-to-End CI & Reconciliation Architecture

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                    Hardened Automated CI & Local Gates                    │
├─────────────────────────────────┬─────────────────────────────────────────┤
│   Android & Room Gates          │   Cloud, Rules & Supply-Chain Gates     │
│  • Debug keystore keytool       │  • Node syntax & 24-test coverage run   │
│    fallback (unblocks N1)       │  • Isolated Firestore emulator rules    │
│  • Zero Kotlin !! gate          │    test job (fixes N2)                  │
│  • Debug/Release compile + R8   │  • Secret & credential hygiene scan     │
│  • Full JVM/Robolectric suite   │  • Dependabot alerts (Gradle, Actions,  │
│    incl. direct v6→v7 (N3)      │    Docker) (addresses N7)               │
│  • Room v8 schema match check   │  • Disk-path verification script        │
└────────────────┬────────────────┴────────────────────┬────────────────────┘
                 │         Live Verified Outputs       │
                 ▼                                     ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                Synchronized Repository Governance Docs                    │
├──────────────────┬────────────────────┬────────────────┬──────────────────┤
│  Project README  │   Audit Report     │  Agent Guide   │  Launch Runbook  │
│ • Live test &    │ • Rebuilt from     │ • Room v8 &    │ • Pre-Play       │
│   coverage stats │   fresh runs       │   21 suites    │   rename steps   │
│ • Accurate 7/8   │ • 18 OpenAPI paths │ • Accurate CLI │ • Per-variant    │
│   schema list    │ • 16-char token    │   & CI gates   │   Firebase &     │
│ • Verified vs    │ • Honest scope &   │ • Rust 5-test  │   release FAIL   │
│   External table │   N5 clarification │   note         │   guardrail (N6) │
└──────────────────┴────────────────────┴────────────────┴──────────────────┘
```

### Security & Verification Guardrails

- **No Secrets or Keystore Leakage**: Debug CI fallback generates an ephemeral standard Android debug keystore on the runner only; release builds remain hard-blocked without CI-managed signing secrets.
- **Verified Rules & Schema Integrity**: Firestore rules remain default-deny with owner-only access and immutable audit fields, now paired with an executable emulator test job; Room keeps forward-only migrations (`v1`–`v8`) with direct incremental verification and automated schema-version checking.
- **Automated Truth Check Before Completion**: Before concluding implementation, execute the full local Android compile/test/lint/R8 suite, Node coverage suite, force-unwrap/secret hygiene checks, and an automated disk-path audit confirming every referenced path and schema snapshot exists.
