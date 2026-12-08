# PulseNet High-Security & Monetizable Integrations Engine

Build a full-stack, high-security software integrations and monetization layer inside PulseNet—combining signed outbound webhooks, tenant-isolated short-lived scoped API keys, envelope-encrypted credential storage, tamper-evident audit logging, and tier-gated monthly metered event quotas across both the Android app and the Cloud Control Plane.

## User Review & Critical Decisions

> [!IMPORTANT]
> Your Phase 1 choices are locked in below. Please confirm the recurring Enterprise tier option before implementation begins.

- **Confirmed Decision 1 (Unified Security Engine):** Build all core security capabilities together—HMAC-SHA256 signed outbound webhooks with replay protection, short-lived scoped API keys with strict tenant isolation, envelope-encrypted secret storage, and an immutable compliance audit log.
- **Confirmed Decision 2 (Monetization Model):** Enforce **tier-gated access** (Starter / Pro / Enterprise) combined with **monthly metered event quotas** and 80% / 100% threshold guardrails.
- **Confirmed Decision 3 (Delivery Scope):** Implement full stack across the Android Jetpack Compose app, local Room persistence, Google Play Billing, the Cloud Control Plane APIs, and the OpenAPI specification.
- **Open Choice (Enterprise Recurring Tier — Recommended Default):** Add a strictly recurring **Enterprise Monthly** subscription tier alongside existing **Free (Starter)** and **Pro (Monthly / Annual)** plans (preserving the permanent ban on Lifetime Pass) so users and teams can unlock Enterprise quotas, CMEK metadata, and residency controls directly via Google Play Billing and Cloud Control Plane verification.

---

## 1. Overview & Core Concept

- **What It Does:** Transforms PulseNet from a standalone network speed & diagnostics tool into a secure, monetizable telemetry integration platform. Users and engineering teams can stream verified speed-test completions, ISP SLA breaches, and diagnostic events to external systems via signed HTTPS webhooks, issue short-lived scoped API keys for programmatic access, monitor monthly metered event consumption, and inspect a tamper-evident compliance audit trail.
- **Target Audience / Persona:** Power users, IT/MSP network operators, and B2B engineering teams who want to connect PulseNet telemetry into Slack, incident management tools, BI pipelines, or ticketing systems without sacrificing security or predictable billing.
- **Key Value:** Eliminates static credentials and unverified webhooks while providing transparent, deterministic monetization guardrails (tier feature gates + monthly metered usage allowances) that work seamlessly across mobile and cloud.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Entering the Integrations & Monetization Hub:**
   - From **Settings**, users tap the new **Integrations & API Hub** card showing their active tier badge (`STARTER`, `PRO`, or `ENTERPRISE`), current monthly metered usage (e.g., `142 / 250 events`), and active webhook/key counts.
   - Navigating opens a dedicated full-screen **Integrations Console** with four segmented sections: **Overview**, **Webhooks**, **API Keys**, and **Audit Log**.
2. **Viewing Tier Quotas & Upgrading:**
   - In **Overview**, a precision telemetry meter displays monthly event consumption against the plan's allowance with visual warning markers at `80%` (soft alert) and `100%` (quota reached).
   - A tier comparison strip highlights Starter vs. Pro vs. Enterprise limits (max webhooks, max scoped keys, max key TTL, monthly event allowance, and compliance controls). Tapping **Upgrade Plan** routes directly to the Paywall.
3. **Creating & Testing a Signed Webhook:**
   - In **Webhooks**, tapping **Add Webhook** opens a structured sheet with an HTTPS endpoint URL field (with real-time public-endpoint validation), event type selector (`Speed Test Completed`, `SLA Breach`, `Diagnostics Finished`, `Quota Alert`), and automatic PII redaction toggle (default on).
   - Saving generates a unique signing secret encrypted at rest, displays the secret once for copy-paste into the receiving service, and adds the webhook card with a pause/resume switch and a **Send Signed Test** button that signs, dispatches/verifies the delivery, logs the result, and increments the monthly meter.
4. **Issuing & Revoking Short-Lived Scoped API Keys:**
   - In **API Keys**, tapping **Issue Scoped Key** lets the user name the key, pick least-privilege scopes (`telemetry:read`, `telemetry:write`, `webhooks:manage`, `audit:read`), and select a short TTL bounded by their tier (`1h`, `24h`, `7d`, `30d`).
   - The newly minted key is revealed once in a highlighted security banner with a one-tap copy button; afterward only the key prefix, scopes, expiry countdown, and a **Revoke** button appear.
5. **Inspecting the Immutable Audit Trail:**
   - In **Audit Log**, users browse a chronological, filterable ledger of integration events (key issued/revoked, webhook created/delivered/blocked, quota threshold reached) with cryptographic hash-chain integrity badges (`CHAIN VERIFIED`) and one-tap compliance summary export.

### Visual Identity & Theme

- **Aesthetic Direction:** High-precision dark network telemetry console—matching PulseNet's existing industrial-minimal dark aesthetic rather than generic SaaS forms.
- **Color Palette & Mood:** Built on existing semantic theme tokens: deep obsidian background (`background` / `#0A0E17`), elevated graphite surfaces (`surfaceVariant` / `#141B29`), crisp electric cyan (`primary` / `#00E5FF`) for active controls and primary telemetry bars, signal emerald (`secondary` / `#00E676`) for verified signatures and healthy quotas, amber pulse (`tertiary` / `#FFB300`) for 80% quota warnings and short-lived expiry badges, and signal coral (`error` / `#FF5252`) for revoked keys, blocked requests, and quota limits.
- **Typography & Hierarchy:** Bold geometric section headers paired with clean sans-serif descriptions and tabular monospace readouts for event meters, key prefixes, timestamps, and cryptographic hash digests.
- **Component Styling & Layout:** Material 3 surfaces with subtle 1dp graphite borders, generous card breathing room, minimum 48dp touch targets on all interactive chips and switches, adaptive `widthIn(max = 640.dp)` centering on wide displays, and edge-to-edge safe-area inset handling.

### Interactive Feedback & Motion

- Smooth spring-animated progress fill on the monthly event meter bar and animated section transitions (`AnimatedVisibility` under 250ms).
- Explicit zero-states with clear illustrations/icons and single-tap creation CTAs for empty webhook lists, empty API key lists, and empty audit histories.
- Clear inline error states for invalid webhook URLs, expired or insufficient tier entitlements, and exhausted monthly quotas—never silent failures.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Dedicated Integrations Console vs. Inline Settings Cards**
  - *Chosen Approach:* Add a dedicated full-screen Integrations & Monetization Console launched from a summary card in Settings.
  - *Why:* PulseNet's bottom navigation already carries 5 primary tabs; a dedicated console avoids bottom-bar crowding while giving webhooks, scoped API keys, usage meters, and audit logs spacious, scannable layouts.
  - *Alternatives Considered:* Adding a 6th bottom navigation tab (causes cramped icons on compact phones) or embedding everything inside Settings (makes Settings excessively long).

- **Decision 2: Strict Tier-Gated Quotas with Recurring Plans Only**
  - *Chosen Approach:* Map monetization to three strictly recurring tiers—**Free (Starter)** (`1` webhook, `1` read-only key up to 24h, `250` events/month), **Pro (Monthly / Annual)** (`10` webhooks, `5` scoped keys up to 30d, `10,000` events/month), and **Enterprise (Monthly)** (`50` webhooks, `25` scoped keys up to 90d, `100,000` events/month, CMEK & data residency settings). Lifetime Pass remains permanently disabled and rejected everywhere.
  - *Why:* Aligns directly with the attached monetization model (Good / Better / Best + metered allowances) while staying 100% compliant with Google Play Billing recurring subscription policies and existing PulseNet guardrails.
  - *Alternatives Considered:* Allowing third-party external checkout links inside Android (violates Play Billing policies for digital app capabilities).

- **Decision 3: Envelope Encryption & Hashed Keys Without External Dependencies**
  - *Chosen Approach:* Reuse PulseNet's existing AES-256-GCM + HKDF envelope encryption pattern on both Android (Keystore-backed) and the Node 20 Cloud Control Plane (zero third-party npm packages), storing API keys strictly as SHA-256 hashes + prefixes and webhook secrets as encrypted envelopes bound to tenant identity.
  - *Why:* Guarantees zero plaintext secrets at rest, prevents cross-tenant data leakage, and preserves the Cloud Control Plane's zero-dependency footprint and fast cold starts.
  - *Alternatives Considered:* Adding external vault client SDKs (bloats container images and introduces unavailable runtime dependencies).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                        ANDROID APP (JETPACK COMPOSE)                    │
│                                                                         │
│  Settings Entry Card ──► Integrations Console (Overview / Webhooks /    │
│                          API Keys / Audit)                              │
│                                 │                                       │
│                                 ▼                                       │
│                    IntegrationsViewModel (StateFlow)                    │
│        ┌────────────────────────┼────────────────────────┐              │
│        ▼                        ▼                        ▼              │
│  Entitlement &           Integration Security      Local Persistence    │
│  Metering Policy         Engine                    (Room v7 + Vault)    │
│  • Starter/Pro/Ent       • Public HTTPS Validator  • Hash-chained       │
│  • Monthly Quota Cap     • HMAC-SHA256 Signer        Audit Ledger       │
│  • Minor-Unit Overage    • Replay Nonce & Window   • Encrypted Secrets  │
│  • Play Billing (SUBS)   • PII Redactor (On)       • Monthly Usage Map  │
└─────────────────────────────────┬───────────────────────────────────────┘
                                  │ HTTPS + Signed Headers / Scoped Key
                                  ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                CLOUD CONTROL PLANE (NODE 20 / CLOUD RUN)                │
│                                                                         │
│  Auth & Tenant Guard (Device HMAC Auth OR Short-Lived Scoped API Key)   │
│        │                                                                │
│        ├──► /v1/integrations/keys       (Issue, List, Revoke — Hashed)  │
│        ├──► /v1/integrations/webhooks   (CRUD, Test-Fire, Verify HMAC)  │
│        ├──► /v1/integrations/usage      (Tenant Monthly Quota Meter)    │
│        └──► /v1/integrations/audit      (Tenant Hash-Chained Ledger)    │
│                                 │                                       │
│                                 ▼                                       │
│   Tenant-Isolated Store (Firestore REST / In-Memory) + Envelope Vault   │
└─────────────────────────────────────────────────────────────────────────┘
```

### Core Security Safeguards

- **Zero Plaintext Credentials & Strict Tenant Isolation:** Scoped API keys are shown once at creation and stored solely as one-way SHA-256 hashes with short prefixes; webhook signing secrets are protected with per-tenant envelope encryption so one tenant can never decrypt or access another tenant's credentials or queues.
- **Verified Webhooks & Replay Defense:** Every outbound webhook payload is scrubbed for personal network identifiers by default, validated against public-HTTPS-only rules before dispatch, and signed with HMAC-SHA256 over a timestamped canonical envelope with unique idempotency keys that block replayed or expired deliveries.
- **Tamper-Evident Audit Logging & Least-Privilege Access:** Every protected route verifies caller identity, tenant ownership, required scope, and active subscription quota on the server, writing an append-only hash-chained audit record for key lifecycle changes, webhook deliveries, and blocked requests.

### Data Model & State

- **Tier Policy & Metering Model:** Maps `FREE`, `PRO_MONTHLY`, `PRO_ANNUAL`, and `ENTERPRISE_MONTHLY` to explicit capability limits (max webhooks, max scoped keys, max TTL hours, monthly event allowance, overage unit price in minor currency units, and enterprise compliance flags) plus monthly usage counters keyed by `YYYY-MM` with automatic rollover.
- **Scoped API Key Record:** Stores `keyId`, `tenantId`, `label`, `keyPrefix`, `keyHashSha256`, `scopes`, `createdAtMillis`, `expiresAtMillis`, `lastUsedAtMillis`, and `revokedAtMillis`.
- **Webhook Endpoint & Delivery Record:** Stores `webhookId`, `tenantId`, `name`, `targetUrl`, `subscribedEvents`, `encryptedSecretEnvelope`, `redactPii`, `enabled`, `lastDeliveryStatus`, and `lastDeliveryAtMillis`.
- **Tamper-Evident Audit Entry (Room v7 & Cloud Store):** Append-only record containing `id`, `tenantId`, `action`, `actor`, `resourceId`, `verdict`, `redactedDetail`, `timestampMillis`, `prevEntryHash`, and `entryHash` (SHA-256 chain), introduced via a forward-only Room `MIGRATION_6_7` with exported schema snapshot.

### Interactive Component & State Mapping

- **Overview & Metered Quota Panel:** Observes entitlement tier + monthly usage counters; computes usage ratio, soft/hard alert banners, and minor-unit overage preview; triggers Paywall navigation or quick test-event dispatch.
- **Webhook Manager & Creator Sheet:** Validates endpoint URLs live before enabling Save; persists encrypted webhook config locally and syncs to Cloud Control Plane when cloud sync is enabled; handles toggle, delete, and **Send Signed Test** (generating canonical signature headers, verifying signature + replay freshness, recording an audit entry, and incrementing metered usage).
- **Scoped API Key Manager & Issuer Dialog:** Enforces tier max-key and max-TTL bounds in both UI controls and repository/server validation; emits a transient one-time secret reveal banner cleared immediately upon dismissal; handles instant revocation with audit logging.
- **Compliance & Audit Timeline:** Streams reactive Flow updates from Room v7 (and synced Cloud Control Plane audit records), supports verdict filtering (`All`, `Allowed`, `Blocked`, `Revoked`), verifies the SHA-256 chain on load, and allows toggling Enterprise data residency region and CMEK key reference.
