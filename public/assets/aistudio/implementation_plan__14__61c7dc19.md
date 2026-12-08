# PulseNet Production-Hardening & Audit Remediation Plan

This plan addresses every open **P0** and **P1** finding identified in the December 5, 2026 repository audit verification across the Google Cloud India (`asia-south1`) control plane, the GCP spend kill-switch, Android build hygiene, CI/CD automation, infrastructure-as-code, API documentation, and operational governance.

---

## User Review & Critical Decisions

This plan follows your three confirmed choices:

1. **Full P0 & P1 Remediation Scope:** Implement all P0 control-plane durability, authentication, fail-closed secret, and IAM separation fixes alongside P1 container hardening, Terraform IaC, Cloud CD, OpenAPI 3.1 specification, expanded tests, and governance documentation.
2. **Android Application Identity Preserved for AI Studio Compatibility:** Keep the current `namespace` and `applicationId` untouched so AI Studio preview installs and Room schema history remain unbroken, and document a step-by-step pre-Play-Console rename runbook.
3. **Complete Persistence, Infrastructure & API Artifact Suite:** Deliver the zero-dependency Firestore REST control-plane store, container hardening, declarative Terraform IaC, a backend Cloud CD GitHub Actions workflow, and a formal OpenAPI 3.1 specification.

---

## 1. Overview & Gap Reconciliation

Direct inspection of the live workspace resolved every item marked unverified in the external audit report:
- **Verified Present:** Both Node.js services already declare `engines.node >= 20.0.0`, and the Android build already enables R8 minification and resource shrinking.
- **Confirmed Gaps to Remediate:**
  1. Control-plane device keys, telemetry, replay nonces, rate-limit buckets, and billing entitlements currently reside only in process memory (`ControlPlaneStore` / in-memory Maps).
  2. The billing signing secret currently falls back to a per-process random hex key when unset instead of failing closed in production.
  3. RTDN webhook ingestion currently authenticates via a static bearer token without Google Pub/Sub OIDC JWT verification or Play package/product allowlist validation.
  4. The control plane lacks structured Cloud Logging, deterministic stream error teardown, and per-record payload size caps.
  5. The Android Robolectric offline fallback references a hardcoded `/home/appuser` path, and release assembly tasks lack an early preflight check for missing signing environment variables.
  6. The control-plane container lacks `.dockerignore` and an explicit `/healthz` `HEALTHCHECK`; dedicated least-privilege service accounts, Terraform IaC, backend Cloud CD, OpenAPI documentation, and governance runbooks (`CHANGELOG.md`, `SECURITY.md`, incident response) are absent.

---

## 2. Target Operational & Security Flows

### 2.1 Multi-Replica Durable Control-Plane Sync & Replay Protection

```
┌───────────────────────────┐    Signed POST / GET Request    ┌──────────────────────────────────┐
│   PulseNet Android App    │ ──────────────────────────────▶ │  Cloud Run Replica A or B        │
│ (HMAC + Nonce + Ts + SHA) │                                 │  (Stateless Node 20 Runtime)     │
└───────────────────────────┘                                 └───────────────┬──────────────────┘
                                                                              │
                                                                 GCP Metadata OAuth Token
                                                                              ▼
┌────────────────────────────────────────────────────────────────────────────────────────────────┐
│                          Firestore REST v1 Shared Control-Plane Store                          │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐  ┌───────────────┐  │
│  │  device_keys        │  │  replay_nonces      │  │  telemetry_records  │  │ entitlements  │  │
│  │  (32B key per id)   │  │  (create-if-absent) │  │  (redacted batches) │  │ & rtdn_events │  │
│  └─────────────────────┘  └─────────────────────┘  └─────────────────────┘  └───────────────┘  │
└────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Google Play RTDN Ingestion with OIDC JWT & Claim Validation

```
┌───────────────────────────┐  Push + Google OIDC RS256 JWT   ┌──────────────────────────────────┐
│  Google Play -> Pub/Sub   │ ──────────────────────────────▶ │  POST /v1/billing/rtdn           │
│  (asia-south1 Push Sub)   │                                 └───────────────┬──────────────────┘
└───────────────────────────┘                                                 │
                                  ┌───────────────────────────────────────────┴──────────────────┐
                                  ▼                                                              ▼
                  ┌───────────────────────────────┐                              ┌───────────────────────────────┐
                  │  1. Verify OIDC RS256 JWT     │                              │  2. Validate RTDN Claims      │
                  │  - Cached Google JWKS keys    │ ── Valid Signature & Aud ──▶ │  - packageName allowlist      │
                  │  - iss, aud, exp, email check │                              │  - subscriptionId allowlist   │
                  │  (or configured bearer auth)  │                              │  - messageId deduplication    │
                  └───────────────────────────────┘                              └──────────────┬────────────────┘
                                                                                                │
                                                                                                ▼
                                                                                 ┌───────────────────────────────┐
                                                                                 │  Persist Authoritative State  │
                                                                                 │  (Firestore / Memory Store)   │
                                                                                 └───────────────────────────────┘
```

### 2.3 Least-Privilege IAM & Staging-to-Production Cloud CD Pipeline

```
┌─────────────────────────┐     ┌─────────────────────────┐     ┌──────────────────────────────┐
│  GitHub Actions Cloud   │ ──▶ │  Docker Build & Smoke   │ ──▶ │  Staging (asia-south1)       │
│  CD (Node Tests + Cov)  │     │  (/healthz + Non-Root)  │     │  Manual Approval -> Prod     │
└─────────────────────────┘     └─────────────────────────┘     └──────────────┬───────────────┘
                                                                               │
                              ┌────────────────────────────────────────────────┴────────────────┐
                              ▼                                                                 ▼
              ┌───────────────────────────────────┐                             ┌───────────────────────────────────┐
              │  Control Plane Service Account    │                             │  Kill-Switch Service Account      │
              │  - Firestore Read/Write ONLY      │                             │  - Firestore Velocity State       │
              │  - Secret Manager Accessor ONLY   │                             │  - Billing Unlink (Armed Only)    │
              │  - ZERO Billing Permissions       │                             │  - Isolated from Public Traffic   │
              └───────────────────────────────────┘                             └───────────────────────────────────┘
```

---

## 3. Key Trade-Offs & Engineering Decisions

1. **Zero-Dependency Firestore REST Store for Control Plane vs. Third-Party SDK / Cloud SQL:**
   - *Choice:* Extend the zero-dependency Firestore REST v1 pattern (using native Node 20 `fetch` and GCP Metadata OAuth tokens) to the control plane, with atomic `exists=false` document creation preconditions for replay-nonce and RTDN message deduplication.
   - *Rationale:* Preserves zero npm supply-chain dependencies, keeps Cloud Run cold starts fast, scales to zero inside India's ₹15,000 monthly budget target, and supports deterministic multi-replica offline testing via an injected transport.
2. **Fail-Closed Startup in Production vs. Test Ergonomics:**
   - *Choice:* Enforce fail-closed validation on startup whenever `NODE_ENV === "production"` (or explicit `strictStartupConfig = true`), aborting immediately if `PULSENET_BILLING_SIGNING_SECRET`, `PULSENET_DEVICE_PROVISION_TOKEN`, or RTDN auth configuration is missing, while allowing explicit test injection in unit tests.
   - *Rationale:* Eliminates split-brain per-replica billing signatures in Cloud Run without breaking deterministic local test harnesses.
3. **Pure Node `crypto` RS256 OIDC JWT Verification:**
   - *Choice:* Verify Google Pub/Sub push OIDC tokens using Node's native `crypto.createPublicKey({ key: jwk, format: 'jwk' })` and `crypto.verify("RSA-SHA256", ...)` with cached JWKS fetching and injectable key resolvers for offline unit tests.
   - *Rationale:* Delivers cryptographic Google Pub/Sub trust verification with zero external JWT libraries.
4. **Release Signing Preflight Without Modifying Protected `signingConfigs`:**
   - *Choice:* Add an independent Gradle preflight verification task attached strictly to `assembleRelease` and `bundleRelease` (leaving `signingConfigs` untouched and `minifyReleaseWithR8` runnable unsigned in CI), and replace the hardcoded `/home/appuser` literal with `System.getProperty("user.home")`.
   - *Rationale:* Fixes build portability and catches missing release signing secrets early while honoring AI Studio's protected signing configuration rules.

---

## 4. Technical Architecture & Verification Plan

### 4.1 Component Architecture Map

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                       PulseNet Production-Hardened Full-Stack System                            │
├───────────────────────────────────────────────┬─────────────────────────────────────────────────┤
│        Cloud Control Plane (Node 20)          │       Infrastructure, CI/CD & Governance        │
│                                               │                                                 │
│  ┌─────────────────────────────────────────┐  │  ┌───────────────────────────────────────────┐  │
│  │ HTTP Server & Structured Logger         │  │  │ Hardened Container & Terraform IaC        │  │
│  │ - Fail-closed production secret checks  │  │  │ - Non-root Dockerfile + /healthz check    │  │
│  │ - Safe stream body limit & record caps  │  │  │ - .dockerignore + dedicated SAs           │  │
│  │ - PII-scrubbed structured JSON logging  │  │  │ - Staging/Prod Cloud Run + Secret Manager │  │
│  └────────────────────┬────────────────────┘  │  └───────────────────────────────────────────┘  │
│                       │                       │                                                 │
│  ┌────────────────────▼────────────────────┐  │  ┌───────────────────────────────────────────┐  │
│  │ Auth, OIDC & Async Storage Layer        │  │  │ GitHub Actions CI & Cloud CD              │  │
│  │ - Registered-key HMAC + Nonce Replay    │  │  │ - Node 20 tests + built-in coverage gate  │  │
│  │ - Google Pub/Sub RS256 OIDC Verifier    │  │  │ - Docker build, /healthz smoke & scan     │  │
│  │ - RTDN packageName + SKU allowlist      │  │  │ - Android tests, Lint, R8 & !! gate       │  │
│  │ - In-Memory & Firestore REST Backends   │  │  └───────────────────────────────────────────┘  │
│  └─────────────────────────────────────────┘  │                                                 │
│                                               │  ┌───────────────────────────────────────────┐  │
│        Android Build & Client Hygiene         │  │ API Spec & Operational Docs               │
│  - Portable user.home Robolectric fallback    │  │ - OpenAPI 3.1 contract (all 6 routes)     │  │
│  - Release signing env preflight task         │  │ - CHANGELOG, SECURITY & Incident Runbook  │  │
│  - Preserved AI Studio IDs + rename runbook   │  │ - Reconciled AUDIT_REPORT, README, AGENTS │  │
│                                               │  └───────────────────────────────────────────┘  │
└───────────────────────────────────────────────┴─────────────────────────────────────────────────┘
```

### 4.2 Security Safeguards Built Into This Remediation
- **Durable Multi-Replica Auth & Fail-Closed Secrets:** Device HMAC keys, replay nonces, and authoritative Play entitlements persist in shared Firestore REST storage with create-if-absent atomic preconditions, and production startup fails closed if signing or provisioning secrets are unset.
- **Cryptographic Pub/Sub Trust & Strict Claim Checks:** RTDN webhooks validate Google-signed RS256 OIDC JWTs (issuer, audience, expiration, and optional service-account email) alongside strict Android package-name and subscription SKU allowlists before mutating entitlements.
- **Least-Privilege Runtime Separation & Hardened I/O:** The public Cloud Run control-plane service account holds zero Cloud Billing permissions, request streams abort cleanly on oversized/errored inputs with per-record field limits, and structured error logs strip secrets and PII automatically.

### 4.3 Verification Matrix
All changes will be validated end-to-end before completion:
1. **Node.js Syntax, Coverage & Concurrency Suite:** Run `node --check` across all cloud modules and `node --test --experimental-test-coverage` covering multi-replica Firestore persistence, atomic cross-replica replay blocking, fail-closed startup, RS256 OIDC JWT verification (valid/expired/wrong-audience/tampered), RTDN package & SKU validation, duplicate RTDN delivery, concurrent rate-limit window boundaries, replay-window expiry, per-record size caps, and Firestore outage handling.
2. **Android Build, Preflight, Tests, Lint & R8:** Verify zero `!!` force-unwraps, zero hardcoded secrets, clean Debug & Release Kotlin compilation, 80+ passing Android JVM/Robolectric tests, `lintDebug`, `minifyReleaseWithR8`, and `compile_applet`.
3. **Artifact & Path Verification:** Verify all Terraform HCL syntax structure, OpenAPI YAML route parity against the server routes, and 100% file-path/version/command parity across `README.md`, `AGENTS.md`, `AUDIT_REPORT.md`, `CHANGELOG.md`, `SECURITY.md`, and the post-remediation walkthrough.
