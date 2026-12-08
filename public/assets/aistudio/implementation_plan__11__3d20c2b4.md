# PulseNet 7-Domain Engineering Audit & Hardening Plan

Execute a full seven-domain engineering audit and targeted remediation pass across PulseNet (architecture, code quality, security, testing, performance, deployment, and documentation), closing every discovered blocker and delivering verified `AUDIT_REPORT.md`, `AGENTS.md`, and refreshed `README.md` documentation.

## User Review & Critical Decisions

> [!IMPORTANT] All four scope and design decisions below were confirmed during clarification and will govern execution once you approve this plan.

- **Confirmed Decision 1 — Full Audit & Remediation**: Run a complete 7-domain audit, apply code and configuration fixes for all verified blockers and high-priority findings, and deliver a populated root `AUDIT_REPORT.md` with real command outputs and post-fix scores.
- **Confirmed Decision 2 — Room v6 Indexed Migration**: Bump the local telemetry database from version 5 to version 6 via a forward-only migration adding timestamp and network-type indices to history and health-log tables, export the v6 schema snapshot, and verify full `v1→v6` upgrade paths.
- **Confirmed Decision 3 — Strict Custom Server Redirect Policy**: Block HTTPS-to-HTTP scheme downgrades and cross-host redirects on all outgoing test/diagnostic requests, disable automatic SSL-downgrade redirects at the HTTP client level, and extend public-IP checks to raw dual-stack diagnostic sockets.
- **Confirmed Decision 4 — Root Audit & Contributor Docs**: Create root `AUDIT_REPORT.md` (with verified scores and command logs), create root `AGENTS.md` (coding invariants, migration rules, and commands), and refresh root `README.md` to reflect post-audit reality.

---

## 1. Overview & Core Concept

- **What It Does**: Audits every layer of PulseNet against production readiness criteria, resolves concrete findings across code safety, network security, database query indexing, and automated test coverage, and records honest, command-verified evidence in repository-root documentation.
- **Target Audience / Persona**: Android engineers, security reviewers, release managers, and AI coding agents maintaining or shipping PulseNet.
- **Key Value**: Moves PulseNet from an already strong feature implementation to a release-hardened, zero-warning, indexed, and continuously verifiable codebase where every claim in documentation is backed by executed test, lint, and R8 build gates.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  - *Custom Server Verification*: When a user configures a custom speed server that triggers an HTTPS downgrade or cross-host redirect, the verification banner immediately surfaces a clear, human-readable rejection reason instead of silently following the redirect.
  - *History & Diagnostics Smoothness*: Opening large speed-test or Wi-Fi health histories uses indexed timestamp ordering off the main thread, while live throughput charts and gauges stay free of null-pointer crashes or redundant redraws.
  - *Developer & Auditor Inspection*: Engineers opening the repository immediately find a truth-aligned `README.md`, an operational `AGENTS.md` contributor guide, and a fully populated `AUDIT_REPORT.md` scorecard.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Preserves PulseNet's existing precision dark telemetry Material Design 3 visual language (Obsidian surfaces, Electric Cyan download accent, Signal Emerald upload/healthy accent, Amber warning pulse, Signal Coral alerts) with Space Grotesk, Inter, and JetBrains Mono typography.
  - *Component Styling & Layout*: Zero visual regressions across adaptive phone (`NavigationBar`) and tablet/wide (`NavigationRail` + two-pane) layouts; touch-scrubbing interactions on live throughput charts are hardened against null state races.
- **Interactive Feedback & Motion**:
  - Typed domain error models surface clean, actionable failure states for network diagnostics, custom endpoint rejections, and billing transitions without exposing raw stack traces or swallowed exceptions.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Strict Same-Host & No-Downgrade Redirects**:
  - *Chosen Approach*: Configure the shared HTTP client with `followSslRedirects(false)` and reject any HTTP 3xx redirect that downgrades HTTPS to HTTP or leaves the original target host (allowing same-host path redirects only when the destination resolves to a public IP).
  - *Why*: Prevents a compromised or misconfigured custom speed server from redirecting requests to an unencrypted endpoint or pivoting traffic to an unrelated third-party or internal host.
  - *Alternatives Considered*: Allowing cross-host redirects on public hosts (higher spoofing and open-redirect risk) or banning all redirects (would break legitimate same-host CDN path routing).
- **Decision 2 — Forward-Only Room v6 Index Migration**:
  - *Chosen Approach*: Add non-destructive `CREATE INDEX IF NOT EXISTS` statements in `MIGRATION_5_6` on speed-test and health-log timestamp columns (plus a composite network-type/timestamp index) rather than modifying earlier migrations.
  - *Why*: Eliminates full-table scans when filtering or sorting large local histories while guaranteeing zero data loss for existing installs upgrading from any earlier schema (`v1` through `v5`).
  - *Alternatives Considered*: Keeping version 5 without indices (degrades history query speed as 24/7 background records accumulate).
- **Decision 3 — Zero Force-Unwraps & Typed Domain Errors**:
  - *Chosen Approach*: Eliminate all `!!` force-unwraps and compiler warnings across production code, and introduce typed sealed error hierarchies (`NetworkDiagnosticError`, `BillingEntitlementError`) plus centralized `MeasurementConfig` constants.
  - *Why*: Eliminates preventable runtime `NullPointerException` crashes on edge-case network snapshots (e.g., VPN transitions, partial DNS results, or chart touch scrubbing) and makes failures testable and predictable.
  - *Alternatives Considered*: Keeping inline string errors and nullable assertions (harder to test and prone to silent regressions).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System Audit & Hardening Architecture

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         UI Layer (Jetpack Compose)                        │
│  Dashboard │ Diagnostics │ History │ Settings │ Pro Paywall & Guardrails  │
│  (Immutable StateFlow, null-safe chart scrubbing, DEBUG-only QA preview)  │
└────────────────────────────────────┬──────────────────────────────────────┘
                                     │ Unidirectional State & Intents
┌────────────────────────────────────▼──────────────────────────────────────┐
│                      Domain Layer & Security Guards                       │
│  • Typed Error Models (NetworkDiagnosticError, BillingEntitlementError)   │
│  • Centralized MeasurementConfig & SpeedMath (decimal Mbps, nanoTime)     │
│  • CustomEndpointValidator (public-only IP, no HTTPS downgrade/cross-host)│
│  • SubscriptionStateMachine (9-state monotonic lifecycle) & PiiRedactor   │
└───────────────┬───────────────────────────────────────────┬───────────────┘
                │                                           │
┌───────────────▼────────────────────┐      ┌───────────────▼───────────────┐
│     Network & Diagnostics Layer    │      │   Local Persistence & Export  │
│  • OkHttp (followSslRedirects=false│      │  • Room v6 (indexed v1→v6     │
│    + SafePublicEndpointDns/Interc.)│      │    forward migrations + JSON) │
│  • RotatingPayloadPool & isolated  │      │  • DataStore preferences      │
│    1-stream connection pool        │      │  • Redacted PNG/JSON/CSV/PDF  │
│  • Dual-stack sockets guarded by   │      │    via FileProvider           │
│    public-IP restriction check     │      │  • WorkManager guarded jobs   │
└────────────────────────────────────┴──────┴───────────────────────────────┘
                                     │
┌────────────────────────────────────▼──────────────────────────────────────┐
│                Verification & Documentation Deliverables                  │
│  • Deterministic JVM & Robolectric Suite (v1→v6 migrations, redirect/DNS  │
│    guards, state machine, redaction, zero-jank UI)                        │
│  • Android Lint + Kotlin Release Compile + R8 Minification Gate           │
│  • Root AUDIT_REPORT.md, AGENTS.md, and refreshed README.md               │
└───────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State
- **Indexed Local Telemetry (`v6`)**: Speed-test history records are indexed by timestamp and `(networkType, timestampMillis)`; Wi-Fi health logs are indexed by timestamp; the append-only billing audit ledger retains its timestamp and idempotency-key indices.
- **Security Safeguards Verified & Tightened**:
  - Outbound HTTP requests and raw dual-stack diagnostic sockets verify that target hosts resolve only to public IP addresses and reject private networks, loopback, link-local metadata, HTTPS downgrades, and cross-host redirects.
  - Shared PNG, JSON, CSV, and signed ISP PDF reports redact Wi-Fi SSIDs and scrub IP/email identifiers by default, while local entitlement simulation remains isolated to debug builds only.
  - Release builds enforce R8 code shrinking, resource shrinking, disabled backups, and strict network security transport rules without storing any live credentials in the repository.

### Interactive Component & State Mapping
- **Custom Server Input & Verification**: Entering or verifying a custom endpoint validates URL scheme, public-only host/IP rules, and live reachability; any rejected private address, scheme downgrade, or cross-host redirect maps to a typed error message displayed inline in Settings.
- **Diagnostics Probes (LAN/WAN, Dual-Stack, Multi-Region)**: Structured coroutine jobs cancel cleanly on navigation or user cancel, validate resolved remote addresses before opening dual-stack TCP probes, and expose typed failure states cleanly when offline or blocked.
- **History & Paywall Flows**: History filters read indexed Room queries reactively via `StateFlow`, while the Paywall observes immutable entitlement and audit-ledger flows with all mutations routed strictly through the ViewModel and repository layer.
