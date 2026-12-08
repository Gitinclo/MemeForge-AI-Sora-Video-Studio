# CrestLend Fintech Documentation & Repository Governance Suite

Build a comprehensive, audit-ready fintech documentation suite, security and compliance library, and GitHub workflow system tailored specifically to the CrestLend Android digital lending application, while strictly excluding every unrelated game, lore, and cultivation document from the original template list.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> Your Phase 1 preferences are locked into this plan. Please review the scope, organization, and exclusion boundaries below before we generate the documentation suite and GitHub workflows.

- **Confirmed Scope (Curated Fintech Core + Full Non-Game Enterprise Coverage):** Every genuinely applicable lending, engineering, SRE, QA, security, compliance, and legal topic from your list will be authored with deep CrestLend-specific technical content—no thin boilerplate stubs and zero game/lore files.
- **Confirmed Organization (Root Core + Structured Documentation Pillars):** Standard repository entry points stay at the repository root for immediate GitHub discoverability, while deep domain guides are grouped cleanly by discipline (Architecture, Operations, QA, Security, Legal & Compliance, and Governance).
- **Confirmed GitHub & Compliance Inclusions:** Includes fintech security/compliance/legal documentation, GitHub issue and pull request templates (filtered to engineering and fintech workflows), and GitHub Actions CI/security workflows. Architecture Decision Records and RFC templates were intentionally omitted based on your selection.
- **Confirmed Exclusion Filter (Zero Game/Lore Artifacts):** All ~50 cultivation, worldbuilding, RPG combat, in-game economy, and lore issue/PR templates (such as cultivation paths, demonic vs. righteous paths, alchemy, qi economy, combat formulas, and lore inconsistency templates) are permanently excluded.

---

## 1. Overview & Core Concept

- **What It Does:** Transforms CrestLend from a single-file repository into an enterprise-grade fintech engineering knowledge base and automated governance workspace. Every document directly reflects CrestLend's live Android Kotlin/Jetpack Compose architecture, integer minor-unit financial math, 8-state loan lifecycle, deterministic underwriting rules, 4-step KYC onboarding, biometric session lock, and zero-trust Firebase Firestore security rules.
- **Target Audience / Personas:**
  - **Mobile & Backend Engineers:** Need accurate architecture maps, state transition contracts, concurrency rules, local build/emulator workflows, and onboarding guides.
  - **Security & Compliance Reviewers:** Need threat models, zero-trust Firestore access matrices, biometric/cryptography specifications, KYC data-retention policies, and incident forensics procedures.
  - **SRE & QA Teams:** Need deterministic financial math invariants, edge-case matrices, release checklists, rollback playbooks, and automated CI validation gates.
  - **Contributors & Maintainers:** Need structured GitHub issue forms, PR review checklists, and clear contribution/security disclosure channels.
- **Key Value:** Eliminates documentation drift and irrelevant game-template clutter while giving both human teams and AI coding agents a single, verified source of truth synchronized with the actual Android codebase.

---

## 2. Developer Experience & Documentation Design

- **Key Navigation & Discovery Flows:**
  1. **First-Time Developer Onboarding:** Lands on the root overview → jumps to Local Development & Contributing → runs Gradle tests and local Firestore emulator verification → explores the Architecture & Lending State Machine specs.
  2. **Security & Compliance Audit:** Starts at the root Security Policy → reviews the Threat Model, Zero-Trust Policy, Access Control & RBAC Matrix, Data Classification/Retention, and Privacy/GDPR/CCPA compliance guides.
  3. **Feature & Bug Contribution:** Opens a GitHub Issue using a fintech-tailored template (bug, feature, security vulnerability, incident, performance regression, or tech debt) → submits a Pull Request using a structured checklist (standard, architecture change, breaking change, or hotfix) → receives automated pass/fail feedback from GitHub Actions CI workflows.
  4. **Incident & Release Operations:** Follows structured severity definitions, runbooks, rollback procedures, and postmortem templates grounded in CrestLend's Firebase Firestore and Android Play release model.
- **Editorial Identity & Writing Standards:**
  - *Tone & Style:* Concise, utilitarian fintech engineering prose—evidence-backed, scannable, and free of placeholder text or generic marketing fluff.
  - *Visual Hierarchy:* Consistent metadata headers (effective date, owner, verification status), structured Markdown tables for state machines/SLOs/RBAC matrices, callout alerts for financial safety invariants, and clean ASCII sequence/architecture diagrams.
  - *Cross-Linking & Discoverability:* The root overview acts as a central documentation hub with categorized links into every pillar so no document is orphaned.
- **Interactive GitHub Templates & CI Feedback:**
  - Issue and PR templates include actionable fintech safety checkboxes (minor-unit currency compliance, state machine integrity, idempotency verification, zero hardcoded secrets, and Firestore rules emulator verification).
  - Automated CI workflows validate Kotlin compilation, JVM/Robolectric unit tests, Firestore security rules against the local emulator, and repository secret/dependency hygiene on every push and pull request.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Substantive Consolidation vs. Thin Boilerplate Files**
  - *Chosen Approach:* Cover every non-game fintech enterprise discipline comprehensively across six structured pillars, grouping tightly coupled micro-topics where appropriate while keeping all major standalone specifications (Architecture, State Machine, Domain Model, Threat Model, Runbooks, QA Strategy, Legal/Privacy/Compliance) as dedicated, richly authored documents.
  - *Why:* Honors both your "Curated fintech core" and "Full enterprise suite (all non-game docs)" preferences without generating dozens of repetitive 10-line stub files that dilute signal or drift out of sync.
  - *Alternatives Considered:* Generating ~100 shallow placeholder files (rejected because thin boilerplate harms audit credibility and agent accuracy) or limiting to 10 minimal docs (rejected because enterprise fintech operations require dedicated security, compliance, SRE, and QA coverage).
- **Decision 2: Strict Fintech Relevance Filtering (Purging Game/Lore Templates)**
  - *Chosen Approach:* Permanently exclude all cultivation, RPG mechanics, fantasy worldbuilding, in-game marketplace, modding/plugin, and lore issue/PR templates.
  - *Why:* Keeping unrelated game concepts in a regulated lending repository creates audit red flags, confuses contributors, and pollutes automated code-search context.
  - *Alternatives Considered:* Archiving game files in a legacy folder (rejected because the user explicitly requested removing unnecessary non-loan-app documents).
- **Decision 3: Grounding Every Spec in Live CrestLend Implementation Facts**
  - *Chosen Approach:* Every technical claim—Gradle/AGP/Kotlin/Compose/Firebase versions, 8-state loan transitions, integer minor-unit `Long`/`BigDecimal` math, `BiometricPrompt` lock behavior, 4-step KYC SHA-256 document verification, and Firestore per-user/admin rules—is sourced directly from the verified repository code.
  - *Why:* Prevents documentation hallucinations and guarantees that setup commands, CI scripts, and compliance statements pass real verification.
- **Decision 4: Respecting Protected Android Build & Signing Boundaries**
  - *Chosen Approach:* Documentation and GitHub CI workflows will never modify Android signing configurations, keystores, Firebase provisioning config, or app runtime behavior.
  - *Why:* Preserves full compatibility with the already-verified CrestLend APK build and deployed Firestore security rules.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Documentation & Governance System Architecture:**

```text
┌──────────────────────────────────────────────────────────────────────┐
│                     REPOSITORY ROOT ENTRY HUB                        │
│  Overview & Index · Architecture · Local Dev · Contributing          │
│  Security · Governance · Roadmap · Changelog · Support · Legal Base  │
└──────────────┬───────────────────────────┬───────────────────────────┘
               │                           │
               ▼                           ▼
┌──────────────────────────────┐  ┌────────────────────────────────────┐
│  STRUCTURED DOCS PILLARS     │  │  GITHUB GOVERNANCE & AUTOMATION    │
│                              │  │                                    │
│  ┌────────────────────────┐  │  │  ┌──────────────────────────────┐  │
│  │ Architecture & Lending │  │  │  │ Filtered Issue Templates     │  │
│  │ State Machine · Domain │  │  │  │ Bug · Feature · Security ·   │  │
│  │ Financial Math · Ledger│  │  │  │ Incident · Perf · Tech Debt  │  │
│  │ API/Data · Concurrency │  │  │  └──────────────────────────────┘  │
│  └────────────────────────┘  │  │                                    │
│  ┌────────────────────────┐  │  │  ┌──────────────────────────────┐  │
│  │ Security & Compliance  │  │  │  │ Filtered PR Checklists       │  │
│  │ Threat Model · Zero-   │  │  │  │ Standard · Architecture ·    │  │
│  │ Trust · RBAC · Auth &  │  │  │  │ Breaking Change · Hotfix     │  │
│  │ Biometrics · Crypto ·  │  │  │  └──────────────────────────────┘  │
│  │ Audit · KYC Retention  │  │  │                                    │
│  └────────────────────────┘  │  │  ┌──────────────────────────────┐  │
│  ┌────────────────────────┐  │  │  │ GitHub Actions CI & Security │  │
│  │ SRE, Ops & QA Suites   │  │  │  │ Android Build & Unit Tests · │  │
│  │ Runbooks · DR/Backups ·│  │  │  │ Firestore Rules Emulator CI ·│  │
│  │ SLOs · Incident/RCA ·  │  │  │  │ Secret & Dependency Audit    │  │
│  │ Test Strategy · Edge   │  │  │  └──────────────────────────────┘  │
│  │ Cases & Math Invariants│  │  └─────────────────┬──────────────────┘
│  └────────────────────────┘  │                    │
│  ┌────────────────────────┐  │                    │
│  │ Legal & Privacy Suite  │  │                    │
│  │ Privacy · Terms · EULA │  │                    │
│  │ GDPR/CCPA · Subproc ·  │  │                    │
│  │ Open Source Notices    │  │                    │
│  └────────────────────────┘  │                    │
└──────────────┬───────────────┘                    │
               │                                    │
               ▼                                    ▼
┌──────────────────────────────────────────────────────────────────────┐
│            LIVE CRESTLEND ANDROID & FIREBASE CODEBASE                │
│  Kotlin/Compose UI · Minor-Unit Math · 8-State Machine · Underwriting│
│  4-Step KYC · BiometricPrompt · Double-Entry Ledger · Firestore Rules│
└──────────────────────────────────────────────────────────────────────┘
```

- **Domain Coverage & Truth-Sync Mapping:**
  - **Core & Governance Pillar:** Product vision, engineering principles, coding standards, glossary of lending/fintech terms (APR, DTI, EMI, KFS, KYC, minor units, idempotency), onboarding guide, maintainers, release/deprecation/upgrading policies, and root legal/community standards.
  - **Architecture & Lending Pillar:** System design, Firestore domain model and data dictionary, schema evolution, 8-state loan lifecycle specification (`DRAFT` → `KYC_PENDING` → `UNDERWRITING` → `APPROVED` → `DISBURSED` → `ACTIVE` → `CLOSED` / `DEFAULTED`), event catalog, Android coroutine/Flow concurrency model, offline/caching strategy, dependency policy, performance benchmarks, and tech debt register.
  - **SRE, DevOps & Operational Discipline Pillar:** Operational runbooks and incident playbooks, disaster recovery and Firestore backup strategy, SLO/SLA/SLI and error budgets, alerting matrix, blameless postmortem and root-cause analysis templates, release/deployment validation, rollback procedures, observability/telemetry/log redaction, secrets management, key rotation, and capacity/cost guidance.
  - **Quality Assurance & Verification Pillar:** Multi-layer testing strategy (JVM financial unit tests, Robolectric Compose UI tests, Firestore security rules emulator tests), mathematical invariants and edge-case catalog (rounding, leap/short tenures, DTI boundaries, duplicate webhook replay), regression/smoke/UAT checklists, bug triage and severity definitions, Android API 24–36 compatibility matrix, and accessibility QA.
  - **Security, Cryptography & Compliance Pillar:** Threat model and attack surface analysis, trust boundaries and zero-trust posture, Google Sign-In + `BiometricPrompt` authentication flows, Firestore owner/admin RBAC matrix, SHA-256 KYC document hashing and PII masking cryptography spec, immutable audit logging, supply-chain security, vulnerability disclosure, data classification and retention, GDPR/CCPA borrower rights, and third-party subprocessor disclosures.
- **Verification Gate After Execution:**
  - Verify every cross-referenced link and path in the root documentation hub exists on disk.
  - Confirm zero game/lore/cultivation files exist anywhere in the repository.
  - Confirm all YAML workflows parse cleanly with valid Gradle and Firestore emulator commands.
  - Run a full Android compilation check to verify the application build remains completely clean and unaffected.
