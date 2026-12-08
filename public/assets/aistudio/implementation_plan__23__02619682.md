# PulseNet Documentation Suite, Repository Cleanup & Automation Plan

This plan delivers the complete 525-file **PulseNet High-Accuracy Internet Speed Test** engineering documentation suite, GitHub governance templates, automated quality workflows, and repository cleanup tooling—while keeping the existing 25-domain documentation library intact and grounding every specification in PulseNet's verified Android and Cloud architecture.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core scope and formatting decisions were confirmed during Phase 1 clarification. Please review the summary below and click **Proceed** to execute.

- **Confirmed Decision 1 — Coexisting Documentation Suites:** Preserve the existing 25-domain documentation collection while adding all 12 new PulseNet specification domains side by side, unified under an updated master documentation index.
- **Confirmed Decision 2 — Full Supporting Automation Package:** Create all 5 GitHub Issue templates, 2 Pull Request templates, 9 new GitHub Actions CI/CD workflows, the idempotent cleanup-and-scaffolding Bash script, and updated master index and root README documentation.
- **Confirmed Decision 3 — Code-Grounded Specification Depth:** Generate tailored, domain-specific specifications anchored to PulseNet's real algorithms, thresholds, Room v7 schema, R8 Full Mode 7.0 MB DEX budget, and security invariants rather than generic empty TODO placeholders.
- **Cleanup Scope Note:** A pre-plan workspace inspection confirmed zero RPG/cultivation files currently exist on disk in this workspace. The cleanup pass will sweep for any residual or stray unnecessary files (without touching active Android, Cloud, Firebase, or signing assets) and ship the reusable cleanup script so any branch or clone of the repository can prune all 47 RPG/cultivation artifacts automatically.

---

## 1. Overview & Core Concept

- **What It Does:** Establishes a production-grade, searchable knowledge base and automated repository guardrail system for PulseNet covering measurement physics, latency/bufferbloat, transport protocols, global Anycast infrastructure, Android Compose client architecture, RAM/ROM/Play Vitals compliance, radio/ISP diagnostics, open telemetry, UI/UX accessibility, calibration QA, security/Play compliance, ADRs, and incident runbooks.
- **Target Audience / Persona:** Android systems engineers, network measurement researchers, SRE/DevOps operators, QA calibration engineers, and AI coding assistants collaborating on PulseNet.
- **Key Value:** Eliminates stale documentation drift, aligns every architectural spec with real verified code (including the recent RAM/ROM optimization and High-Security Integrations Engine), enforces automated DEX/16 KB/link/SBOM checks in CI, and provides one-command cleanup for external branches carrying legacy RPG template files.

---

## 2. Information Architecture & Developer Experience

- **Unified Documentation Navigation:**
  - **Root Entry Point:** Updated root README clearly distinguishes implemented features from external operational blueprints, displays verified Room v7, R8 Full Mode (7.0 MB single DEX), Moshi-free `kotlinx.serialization`, and test-suite counts, and links directly into the master documentation hub.
  - **Master Documentation Hub:** Organizes both the new 12-domain PulseNet specification library (509 Markdown specs) and the preserved 25-domain reference collection under clear, scannable tables so engineers can jump straight to measurement math, RAM/ROM Vitals budgets, ADRs, or incident runbooks.
- **Standardized Yet Tailored Specification Anatomy:**
  - Every generated specification shares a predictable metadata header (Status, Component, Owner, PulseNet Implementation Status, Target Release Alignment) followed by domain-specific sections: **Purpose & Scope**, **Technical Specification & PulseNet Invariants** (real constants, formulas, thresholds, and architectural boundaries), **Codebase & Subsystem Mapping**, and **Verification & Telemetry** (linked test suites, netem profiles, and Android Vitals / Cloud observability metrics).
  - Architecture Decision Records (ADRs 0002–0010) follow a structured Context → Decision → Consequences → Verification format documenting actual PulseNet decisions (OkHttp default, `kotlinx.serialization` over Moshi, Canvas gauge over raster/Lottie, Room WAL truncation, adaptive multi-stream scaling, loaded-ping bufferbloat, Happy Eyeballs racing, append-only billing ledger, and zero LeakCanary in release APKs).
  - Incident Runbooks (Runbooks 01–15) follow Symptoms → Rapid Triage → Root Cause Isolation → Mitigation & Rollback → Prevention Gates.
- **Contributor & CI Ergonomics:**
  - GitHub Issue templates capture reproducible network/device telemetry (Android API level, RAM tier, transport type, server PoP, bufferbloat grade, DEX/PSS numbers).
  - Pull Request templates enforce mandatory checklists for measurement-math invariants, SSRF safety, zero force-unwraps, and R8/DEX regression checks.
  - All 9 new GitHub Actions workflows use least-privilege permissions, pinned action versions, zero hardcoded credentials, and non-conflicting triggers alongside existing Android CI and Cloud CD pipelines.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Tailored Domain-Grounded Content via Deterministic Generator vs. Hand-Typing Empty Stubs**
  - *Chosen Approach:* Build rich, domain-aware specification content for every one of the 509 Markdown specs—injecting exact PulseNet metrics (decimal `1,000,000` bps Mbps, `System.nanoTime()`, warm-up trimming, Room v7 4-table schema, 7.0 MB release DEX, 90 MB foreground / 45 MB background RAM targets, 16 KB ELF alignment, recurring-only Play Billing 7.1.1, and `asia-south1` zero-dependency Cloud Run)—while preserving exact titles and paths from the user's manifest.
  - *Why:* Ensures every single document immediately provides accurate, actionable engineering value to humans and AI agents without 500 identical "TODO" boilerplate files or broken factual claims.
  - *Alternatives Considered:* Bare 15-line `TODO` scaffolds (rejected by user in favor of code-grounded specs).

- **Decision 2 — Non-Destructive Cleanup & Guarded Script Execution**
  - *Chosen Approach:* Never delete active Android source, Gradle build/signing configurations, Firebase configuration, or the preserved 25-folder docs library. Verify zero RPG/cultivation files remain in the workspace, prune only genuinely redundant/obsolete leftovers if any exist, and ship an idempotent Bash script containing the full 47-file RPG removal list plus safe manifest-driven scaffolding.
  - *Why:* Protects build integrity, signing compatibility, and Firebase/Play Billing functionality while fulfilling the full cleanup specification for any repository branch.
  - *Alternatives Considered:* Aggressively deleting the 25 existing doc folders or root config files (explicitly rejected to honor user preference and preserve working integrations).

- **Decision 3 — APK Size Neutrality**
  - *Chosen Approach:* Keep all new documentation, templates, workflows, and scripts strictly outside Android resource and asset packaging directories.
  - *Why:* Guarantees zero bytes added to the compiled APK/AAB or the verified 7.0 MB release DEX footprint.

---

## 4. Technical Architecture & Verification Strategy *(Technical Reference)*

### Documentation, Governance & Automation Architecture

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        PulseNet Repository Root                         │
│   ┌───────────────────────┐        ┌────────────────────────────────┐   │
│   │   Updated Root README │───────▶│    Master Documentation Hub    │   │
│   │  (Synced Room v7, R8  │        │  (Unified Index & Navigation)  │   │
│   │   7.0 MB, 121 Tests)  │        └───────────────┬────────────────┘   │
│   └───────────────────────┘                        │                    │
│                                    ┌───────────────┴────────────────┐   │
│                                    ▼                                ▼   │
│                  ┌──────────────────────────────────┐  ┌─────────────┐  │
│                  │   New 12-Domain PulseNet Suite   │  │  Preserved  │  │
│                  │      (509 Tailored Specs)        │  │  25-Domain  │  │
│                  │  • 01 Measurement Physics (50)   │  │  Reference  │  │
│                  │  • 02 Latency & Bloat (45)       │  │   Library   │  │
│                  │  • 03 Protocols & Transport (45) │  │ (500 Specs) │  │
│                  │  • 04 Server & Anycast (45)      │  └─────────────┘  │
│                  │  • 05 Android Compose Arch (45)  │                   │
│                  │  • 06 RAM/ROM & Play Vitals (45) │                   │
│                  │  • 07 Radio & ISP Diag (45)      │                   │
│                  │  • 08 Telemetry & Open Data (40) │                   │
│                  │  • 09 UI/UX & Visualization (40) │                   │
│                  │  • 10 Calibration & QA Lab (45)  │                   │
│                  │  • 11 Security & Play Policy (40)│                   │
│                  │  • 12 ADRs & Runbooks (24)       │                   │
│                  └──────────────────────────────────┘                   │
│                                                                         │
│   ┌───────────────────────────┐    ┌────────────────────────────────┐   │
│   │  GitHub Governance Layer  │    │  Cleanup & Scaffolding Script  │   │
│   │  • 5 Issue Templates      │    │  • Idempotent 47-RPG Pruner    │   │
│   │  • 2 PR Checklists        │    │  • Manifest-Backed Scaffolder  │   │
│   │  • 9 Automated CI Gates   │    │  • Safe Dry-Run / Strict Mode  │   │
│   └───────────────────────────┘    └────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Verification & Quality Gates
1. **Zero RPG / Unnecessary File Audit:** Confirm all 47 RPG/cultivation filenames are absent from the repository and no stray unused artifacts pollute tracked directories.
2. **Manifest Completeness Check:** Programmatically verify that all **525 target deliverables** (509 Markdown specs across the 12 domain folders + 5 Issue templates + 2 PR templates + 9 GitHub Actions workflows) plus the cleanup script and manifest exist on disk with non-empty, tailored content.
3. **Script & Workflow Syntax Validation:** Validate the cleanup Bash script with `bash -n` and verify YAML structural integrity across all 9 new workflows (no syntax errors, no hardcoded secrets, valid triggers).
4. **Cross-Reference & Build Integrity Check:** Confirm all links in the root README and master documentation index resolve to real files on disk, and verify Android compilation remains green with zero impact on app runtime or APK/DEX size.
