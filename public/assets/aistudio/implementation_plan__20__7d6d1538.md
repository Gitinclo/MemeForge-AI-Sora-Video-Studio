# Permanent Removal of Lifetime Pass from PulseNet Subscriptions

PulseNet will transition strictly to recurring subscription tiers (**Pro Monthly** and **Pro Annual**) alongside the permanently free core tier, eliminating the one-time **Lifetime Pass** across the Android app, Google Play Billing integration, Cloud Control Plane, API specification, and test suites. Any legacy stored lifetime records will safely reset to **Free**, and any incoming lifetime SKU or entitlement claim will be permanently rejected.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The decisions below were confirmed during clarification and govern the full-stack removal and hard-blocking behavior.

- **Confirmed Decision 1 — Legacy Records & Lifetime SKUs**: Any previously stored `LIFETIME_PASS` / `PRO_LIFETIME` entitlement record on-device or in the backend store will automatically reset to `FREE` (`NONE`), and all lifetime SKUs (`pulsenet_lifetime_pass`, `pulsenet_pro_lifetime`, or any SKU containing `lifetime`) will be strictly rejected at both the Android Billing layer and the Cloud Control Plane.
- **Confirmed Decision 2 — Full-Stack Scope**: Removal and blocking will span the Android app (domain models, state machine, Play Billing client, Paywall UI, debug preview controls, guardrails panel), the Node.js Cloud Control Plane (SKU allowlist, RTDN webhook, billing verification, Firestore/in-memory stores), the OpenAPI 3.1.0 specification, and both Android and Node automated test suites.

---

## 1. Overview & Core Concept

- **What It Does**: Removes `LIFETIME_PASS` / `PRO_LIFETIME` completely from PulseNet's monetization catalog, billing verification pipeline, and entitlement state machine so only recurring subscriptions (`PRO_MONTHLY` and `PRO_ANNUAL`) and the `FREE` tier can ever exist or be granted.
- **Target Audience / Persona**: PulseNet users evaluating upgrade options on the Paywall, as well as operators and Play Billing / Cloud Control Plane maintainers enforcing sustainable recurring unit economics.
- **Key Value**: Eliminates unfunded perpetual cloud/AI liability, simplifies Google Play Billing exclusively to `SUBS` (removing `INAPP` non-consumable product queries and purchase restore paths), removes special-case lifetime exemptions from the 72-hour offline verification window and expiration sweeper, and guarantees no lifetime entitlement can ever be activated, restored, simulated, or verified.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Paywall Plan Selection**: Users opening the Upgrade / Paywall screen see a cleaner, focused two-card recurring plan layout: **Pro Annual** (highlighted as *Best Value • Save 37%* and pre-selected by default) and **Pro Monthly** (*Cancel anytime*). No Lifetime Pass card, badge, or one-time purchase messaging appears anywhere.
  2. **Upgrade Proration Preview**: Active Pro Monthly subscribers selecting Pro Annual continue to see exact minor-unit proration credit estimates; all references to upgrading into a Lifetime Pass are removed.
  3. **Debug QA Controls (`BuildConfig.DEBUG` only)**: Local tier-override buttons show only **Free**, **Pro Monthly**, and **Pro Annual**, ensuring even debug builds cannot simulate a lifetime entitlement.
  4. **Guardrail & Offline Grace Status**: The Billing Guardrails panel enforces the uniform 72-hour offline verification window for all paid recurring plans without any "Lifetime Exempt" bypass branch.
  5. **Legacy Device Upgrade**: If a device upgrades with a previously persisted `LIFETIME_PASS` preference value, PulseNet cleanly resets the active entitlement snapshot to `FREE` (`NONE`) without crashing or granting Pro access.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Retains PulseNet's dark telemetry instrumentation aesthetic with crisp Material 3 surface contrast and high-signal accents.
  - *Color Palette & Mood*: Obsidian dark canvas (`--background`), elevated graphite cards (`--surface`), Electric Cyan primary action highlights (`--primary`), Signal Emerald verified-status accents (`--secondary`), and Amber Pulse reserved strictly for billing attention / best-value callouts.
  - *Typography & Hierarchy*: Clear tabular pricing readouts, uppercase badge chips, and uncluttered two-option comparison rhythm on the Paywall.
  - *Component Styling & Layout*: Material 3 rounded cards (`18.dp` radius), minimum `48.dp` touch targets (`minimumInteractiveComponentSize`), edge-to-edge safe insets (`WindowInsets.safeDrawing`), and smooth selection borders with ripple feedback.
- **Interactive Feedback & Motion**: Plan card selection animates border highlight and updates the sticky CTA copy immediately; attempting to verify or restore an unsupported lifetime SKU surfaces a clear rejection state and logs an audit entry rather than silently succeeding.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Hard Enum Removal vs. Soft Deprecation Flag**
  - *Chosen Approach*: Completely delete `LIFETIME_PASS` from the Android `SubscriptionTier` enum and remove `isOneTime` branching across the state machine, financial proration math, and Play Billing client.
  - *Why*: Removing the enum value makes it impossible at compile time for any Android screen, ViewModel, or debug override to construct or grant a lifetime tier.
  - *Alternatives Considered*: Keeping `LIFETIME_PASS` hidden behind a feature flag was rejected because the requirement is to *never allow* a lifetime pass.
- **Decision 2 — Fail-Closed Legacy & SKU Rejection**
  - *Chosen Approach*: Coerce any unrecognized/legacy `LIFETIME_PASS` or `PRO_LIFETIME` persisted value to `FREE` (`SubscriptionStatus.FREE`, `EntitlementSource.NONE`), remove `BillingClient.ProductType.INAPP` queries/restores, and explicitly reject any SKU containing `lifetime` or outside `{pulsenet_pro_monthly, pulsenet_pro_annual}` on both Android and Cloud Control Plane endpoints.
  - *Why*: Guarantees defense-in-depth—even tampered requests, replayed Play RTDN notifications, or old Firestore/DataStore records can never resurrect a lifetime entitlement.
  - *Alternatives Considered*: Grandfathering existing lifetime records or auto-migrating them to Pro Annual was passed over per the confirmed reset-to-Free policy.
- **Decision 3 — Uniform Recurring Billing Lifecycle**
  - *Chosen Approach*: Apply the 72-hour offline verification grace window, expiration sweeper, and double-subscription protection uniformly to all paid tiers (`PRO_MONTHLY` and `PRO_ANNUAL`).
  - *Why*: Simplifies state-machine invariants and removes dead exemption branches.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Android Client (PulseNet)                         │
│                                                                           │
│  ┌──────────────────────────┐        ┌─────────────────────────────────┐  │
│  │  Subscription Paywall UI │───────▶│      Subscription ViewModel     │  │
│  │  (Pro Annual / Monthly)  │        │  (Recurring Proration & Offers) │  │
│  └──────────────────────────┘        └────────────────┬────────────────┘  │
│                                                       │                   │
│  ┌──────────────────────────┐                         ▼                   │
│  │  Play Billing Client     │◀───────────────┐ ┌──────────────────────┐   │
│  │  (SUBS-Only Query/Buy;   │                └─┤ Subscription Repo &  │   │
│  │   INAPP Removed)         │                  │ 9-State Machine      │   │
│  └──────────────────────────┘                  │ (Legacy -> FREE)     │   │
│                                                └──────────┬───────────┘   │
└───────────────────────────────────────────────────────────┼───────────────┘
                                                            │ Signed HTTPS
                                                            ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    Cloud Control Plane (Node 20 / GCP)                    │
│                                                                           │
│  ┌──────────────────────────┐        ┌─────────────────────────────────┐  │
│  │  POST /v1/billing/rtdn   │───────▶│  Strict Recurring SKU Allowlist │  │
│  │  POST /v1/billing/verify │        │  {pro_monthly, pro_annual} ONLY │  │
│  └──────────────────────────┘        │  (Rejects *lifetime* -> 400)    │  │
│                                      └────────────────┬────────────────┘  │
│                                                       ▼                   │
│                                      ┌─────────────────────────────────┐  │
│                                      │  Control Plane Store (Memory &  │  │
│                                      │  Firestore REST)                │  │
│                                      │  Legacy PRO_LIFETIME -> FREE    │  │
│                                      └─────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Android Subscription Tiers**: Reduced strictly to `FREE`, `PRO_MONTHLY`, and `PRO_ANNUAL` (`paidTiers = [PRO_ANNUAL, PRO_MONTHLY]`). No one-time tier flag or exemption exists.
  - **On-Device Persistence**: Reading an unknown/legacy tier name (such as `LIFETIME_PASS`) from Preferences DataStore automatically normalizes the state to `EntitlementState(tier = FREE, status = FREE, source = NONE)`.
  - **Cloud Entitlements & OpenAPI Contract**: `ALLOWED_SUBSCRIPTION_IDS` contains only `pulsenet_pro_monthly` and `pulsenet_pro_annual`. `mapSubscriptionIdToTier` throws/rejects unknown or lifetime SKUs instead of defaulting or returning `PRO_LIFETIME`, and stored records with legacy `PRO_LIFETIME` are normalized to `FREE` (`REVOKED` / `FREE`) on read. OpenAPI `authoritativeTier` enum narrows to `[FREE, PRO_MONTHLY, PRO_ANNUAL]`.
- **Interactive Component & State Mapping**:
  - **Paywall Plan Cards**: Selecting `PRO_ANNUAL` or `PRO_MONTHLY` updates selected tier state, recomputes upgrade proration (strictly `PRO_MONTHLY -> PRO_ANNUAL`), and binds the Subscribe button to Google Play `SUBS` launch parameters.
  - **Play Billing Restore & Purchase Handler**: Queries only `BillingClient.ProductType.SUBS` products and active subscriptions; ignores/rejects any unrecognized or lifetime product IDs with a logged audit event.
  - **Cloud Sync Billing Verification**: Rejects any server response containing a non-recurring or unrecognized tier (such as `PRO_LIFETIME`) by resetting/ignoring entitlement grant rather than upgrading the user.
  - **Automated Verification Suites**: Update Android subscription, guardrail, and Compose UI tests plus Cloud Control Plane Node tests to assert that Lifetime Pass UI elements no longer exist, legacy stored `LIFETIME_PASS` resets to `FREE`, and lifetime SKUs are explicitly rejected across both client and server.
