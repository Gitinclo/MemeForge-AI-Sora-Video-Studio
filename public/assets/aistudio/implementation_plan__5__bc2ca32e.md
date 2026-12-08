# CrestLend — Android Digital Lending & Credit Lifecycle App

CrestLend is a native Android fintech loan application built with Kotlin, Jetpack Compose, and Firebase Firestore that delivers an end-to-end digital lending workflow: borrower onboarding and KYC consent tracking, a multi-product exact-math loan calculator with Key Fact Statement (KFS) / APR disclosures, deterministic underwriting decisioning, an enforced 8-state loan lifecycle, and an idempotent double-entry repayment ledger with borrower and underwriter/admin views.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The plan below incorporates your confirmed answers from Phase 1. Because you selected options spanning multiple regions, loan products, and visual styles, the design defaults to the recommended flagship configuration while providing clean built-in switchers so every selected option is available in-app.

- **Confirmed — Cloud Persistence & Auth**: Firebase Firestore (cloud-synced, durable storage) gated behind Google Sign-In via Android Jetpack Credential Manager. Firebase provisioning will request your confirmation during implementation before writing cloud resources.
- **Confirmed — Multi-Region Currency & Compliance**: Defaults to **India (INR `₹`, integer paise)** with RBI Key Fact Statement (KFS) and cooling-off period disclosures, with an instant currency/compliance switcher for **United States (USD `$`, integer cents)** with TILA APR disclosures and **Global Multi-Currency (EUR/GBP)**. All monetary math strictly uses integer minor units (`Long`) and fixed-point `BigDecimal` arithmetic.
- **Confirmed — Multi-Product Loan Catalog**: Supports **Personal Unsecured Loans** (salaried & self-employed), **Instant Micro-Credit Lines**, **Auto Loans**, and **Business Loans**, each with product-specific limits, APR bands, and underwriting rules.
- **Confirmed — Visual Style**: Launches with the flagship **Executive Emerald & Warm Slate** Material 3 theme (with dark mode support) and includes in-app theme presets for **Modern Midnight Navy & Teal** and **Minimalist White & Royal Cobalt** in Profile & Settings.
- **Recommended Default — Admin / Underwriter View Access**: Your signed-in account will automatically have access to switch between the **Borrower View** and the **Underwriter & Operations Console** (so you can review applications, approve/reject underwriting, trigger disbursements, and test idempotent payment webhooks end-to-end), while keeping borrower data strictly isolated by user ID in Firestore security rules.

---

## 1. Overview & Core Concept

- **What It Does**: CrestLend guides borrowers through verified onboarding, transparent multi-product loan simulation with full amortization schedules, instant deterministic underwriting with clear reason codes, auditable fund disbursement, and ongoing EMI repayment tracking backed by a double-entry ledger.
- **Target Audience / Persona**:
  - **Borrowers** applying for personal, micro-credit, auto, or business financing who need crystal-clear APR/KFS terms, instant eligibility feedback, and transparent repayment schedules.
  - **Underwriters & Fintech Operators** auditing credit decisions, inspecting state transitions, disbursing approved loans, and verifying idempotent repayment/webhook ledger postings.
- **Key Value**: Eliminates opaque lending terms and fragile currency arithmetic by combining strict minor-unit financial precision, an immutable state machine, idempotent payment processing, and real-time cloud sync in a polished native Android experience.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Authentication & Welcome Gate**:
   - Launches directly into a clean branded sign-in screen featuring CrestLend's trust emblem, regulatory privacy promise (zero SMS/contacts/storage scraping), and a primary **Sign in with Google** button powered by Jetpack Credential Manager (plus silent auto-sign-in for returning sessions).
2. **Borrower Dashboard (Home)**:
   - Displays an executive portfolio hero card summarizing active principal balance, next EMI due date, available credit eligibility, and current KYC badge.
   - Provides quick-action pills to **Explore Loan Calculator**, **Complete KYC**, **Pay EMI**, or toggle to the **Admin Console** (for authorized operators).
   - Lists active and historical loan applications with color-coded lifecycle status chips (`DRAFT` through `ACTIVE`/`CLOSED`/`DEFAULTED`).
3. **Borrower Onboarding & KYC Flow**:
   - Stepwise profile intake: identity & contact verification (with interactive OTP/email verification checkpoint), employment type (Salaried / Self-Employed / Business), verified monthly income and existing monthly obligations (for DTI calculation), ID reference validation, and timestamped digital consent checkboxes (Credit Bureau Pull, KFS Acceptance, Data Privacy Notice).
   - Tracks live KYC progression (`NOT_STARTED` → `SUBMITTED` → `VERIFIED`).
4. **Loan Calculator & Application Flow**:
   - Product selector ribbon (**Personal**, **Micro-Credit**, **Auto**, **Business**) plus region/currency pill (`INR / RBI KFS` | `USD / TILA` | `EUR`).
   - Interactive sliders and direct numeric inputs for **Principal** and **Tenure**, updating exact **Monthly EMI**, **Effective APR**, **Processing Fee**, **Total Interest**, and **Total Payable** in real time.
   - Expandable **Key Fact Statement (KFS) / APR Disclosure** card (including cooling-off exit window) and scrollable **Month-by-Month Amortization Schedule** showing opening balance, principal component, interest component, and closing balance.
   - Submitting creates a loan application protected by a client-generated UUID **Idempotency Key** to prevent duplicate submissions on double-tap or network retry.
5. **Underwriting & Decisioning**:
   - Runs a transparent deterministic underwriting engine checking KYC status, Debt-to-Income (DTI) ratio, minimum income floor, tenure eligibility, and product exposure cap.
   - Displays a decision scorecard with **Credit Grade (A–D)**, **Approved Principal**, **Offered APR**, and itemized **Reason Codes** (e.g., `DTI_WITHIN_LIMIT`, `KYC_VERIFIED`, `INCOME_VERIFIED`, or `CAP_ADJUSTED_DTI`), transitioning cleanly through `UNDERWRITING` → `APPROVED` (or returning actionable decline reasons).
6. **Disbursement, Repayment & Auditable Ledger**:
   - **Loan Detail & Schedule View**: Shows the 8-state lifecycle stepper, full EMI installment table (`PENDING`, `PAID`, `OVERDUE`), one-tap **Record EMI Repayment** action with unique idempotency key, and cooling-off cancellation action when inside the exit window.
   - **Double-Entry Ledger View**: Displays balanced debit/credit journal entries (`LOAN_RECEIVABLE`, `DISBURSEMENT_CLEARING`, `FEE_REVENUE`, `INTEREST_INCOME`, `BORROWER_REPAYMENT_CASH`) with reference IDs, timestamps, and debit/credit balance check indicator.
   - **Admin / Operations & Webhook Tester**: Allows authorized operators to advance underwriting decisions, disburse approved loans (creating balanced disbursement ledger postings), inspect all state transitions, and replay a payment webhook with the **same idempotency key** to visibly prove duplicate-delivery rejection without double-crediting the ledger.

### Visual Identity & Theme

- **Aesthetic Direction**: Refined institutional fintech — crisp geometric hierarchy, generous negative space, high-contrast tabular numbers, subtle tonal surface layering, and restrained emerald/gold trust cues without cluttered gradients or generic card walls.
- **Color Palette & Mood** (Material 3 semantic color tokens in Light & Dark modes):
  - *Flagship Executive Emerald & Warm Slate*: Deep Forest Emerald primary (`#0B6E4F` light / `#4FD1A5` dark), Muted Sage secondary (`#3E5C53`), Warm Slate neutral canvas (`#F7F8F6` light / `#0E1412` dark), Pure Elevated Card surfaces (`#FFFFFF` light / `#161F1C` dark), Burnished Amber accent for pending/warning states (`#C57B14`), and Crisp Crimson for overdue/default states (`#B91C1C`).
  - *Selectable Presets in Settings*: **Midnight Navy & Electric Teal** (`#0F2942` + `#0D9488`) and **Minimalist White & Royal Cobalt** (`#1D4ED8` + `#0F172A`).
- **Typography & Hierarchy** (locally bundled Google Fonts):
  - **Display & Headings**: `Space Grotesk` (crisp geometric authority for section headers and onboarding titles).
  - **Body & Controls**: `Plus Jakarta Sans` (high legibility for disclosures, KFS text, and form labels).
  - **Monetary Figures, APRs & Ledger Codes**: `JetBrains Mono` with tabular numerals (`tnum`) so EMI figures, paise/cents decimals, and debit/credit columns align cleanly to the pixel.
- **Component Styling & Adaptive Layout**:
  - Full edge-to-edge rendering with safe status-bar and navigation-bar insets.
  - Compact screens use a clean Material 3 `NavigationBar` with 4 primary destinations (**Dashboard**, **Apply**, **Loans & Ledger**, **Profile & Ops**).
  - Expanded screens (tablets/foldables) automatically switch to a `NavigationRail` and constrain form/ledger columns (`widthIn(max = 720.dp)`) or pair list and detail views cleanly.
  - Custom adaptive Android launcher icon replacing the default template icon.

### Interactive Feedback & Motion

- Smooth spring-animated progress indicators on the loan calculator sliders and lifecycle stepper.
- Animated transitions when switching products, expanding the amortization schedule, or posting ledger entries.
- Clear empty states (guided first-loan CTA), skeleton/loading indicators during cloud sync, inline validation messages on forms, snackbar confirmations with idempotency reference IDs, and graceful offline/error retry cards.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Exact Minor-Unit Currency Engine (`Long` + `BigDecimal`)**
  - *Chosen Approach*: Store every monetary amount as a `Long` in minor units (paise for INR, cents for USD/EUR) and perform EMI/APR amortization math with `BigDecimal` (`MathContext.DECIMAL128`, `RoundingMode.HALF_EVEN`) with final-installment penny/paise reconciliation so total principal repaid equals principal disbursed down to the exact minor unit.
  - *Why*: Floating-point (`Double`/`Float`) math causes rounding drift in amortization schedules and unbalanced double-entry ledgers.
  - *Alternatives Considered*: `Double` arithmetic (rejected for precision loss and regulatory compliance risk).

- **Decision 2 — Explicit Enforced 8-State Loan State Machine**
  - *Chosen Approach*: Model loan status as a strict enum (`DRAFT`, `KYC_PENDING`, `UNDERWRITING`, `APPROVED`, `DISBURSED`, `ACTIVE`, `CLOSED`, `DEFAULTED`) governed by a central `LoanStateMachine` validator that rejects illegal jumps (e.g., `DRAFT` → `DISBURSED` or mutating a `CLOSED` loan).
  - *Why*: Guarantees auditability, prevents financial race conditions, and aligns with automated unit tests and Firestore rules.
  - *Alternatives Considered*: Free-form string status updates in UI ViewModels (rejected as error-prone and non-auditable).

- **Decision 3 — Firebase Firestore + Credential Manager Google Sign-In**
  - *Chosen Approach*: Persist borrower profiles, KYC consents, loan applications, installment schedules, double-entry ledger journals, and idempotency keys in Firebase Firestore (using the named database ID), with Google Sign-In via Jetpack Credential Manager gating all reads/writes.
  - *Why*: Matches your confirmed persistence choice, gives durable cloud backup across reinstalls/devices, and enforces server-side zero-trust security rules verified against the local Firestore emulator.
  - *Alternatives Considered*: Local-only Room SQLite database (passed over in favor of durable cloud sync).

- **Decision 4 — Play Policy & Privacy-by-Design Compliance**
  - *Chosen Approach*: Request zero invasive permissions (no SMS, call logs, contacts, or broad storage access). KYC verification uses structured user input and standard privacy-safe flows.
  - *Why*: Directly satisfies Google Play personal-loan privacy rules and RBI Digital Lending data-minimization guidelines.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                          Android Presentation Layer                       │
│                        (Jetpack Compose + Material 3)                     │
│                                                                           │
│  ┌──────────────┐   ┌──────────────────────────────────────────────────┐  │
│  │  Auth Gate   │──▶│  Adaptive Shell (NavigationBar / NavigationRail) │  │
│  │ (Credential  │   ├──────────┬──────────┬───────────────┬────────────┤  │
│  │   Manager)   │   │Dashboard │Calculator│ Loans, EMI &  │ KYC, Rules │  │
│  └──────────────┘   │ Overview │& KFS App │ Double Ledger │ & Ops View │  │
│                     └────┬─────┴────┬─────┴───────┬───────┴─────┬──────┘  │
└──────────────────────────┼──────────┼─────────────┼─────────────┼─────────┘
                           ▼          ▼             ▼             ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    MVVM State & Fintech Domain Engine                     │
│                                                                           │
│  ┌─────────────────────┐  ┌──────────────────────┐  ┌──────────────────┐  │
│  │ LoanAppViewModel    │  │  FinancialMathEngine │  │ Underwriting     │  │
│  │ (StateFlow UI State │  │  (Minor-Unit Long +  │  │ ScoringEngine    │  │
│  │  & Event Handlers)  │  │  BigDecimal EMI/APR) │  │ (Deterministic)  │  │
│  └──────────┬──────────┘  └──────────────────────┘  └──────────────────┘  │
│             │             ┌──────────────────────┐  ┌──────────────────┐  │
│             │             │   LoanStateMachine   │  │ DoubleEntry      │  │
│             │             │ (8-State Transitions)│  │ LedgerEngine     │  │
│             │             └──────────────────────┘  └──────────────────┘  │
└─────────────┼─────────────────────────────────────────────────────────────┘
              ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    Cloud Data & Security Layer (Firebase)                 │
│                                                                           │
│  ┌──────────────────────────────┐     ┌────────────────────────────────┐  │
│  │  FirestoreLoanRepository     │────▶│ Firebase Firestore (Named DB)  │  │
│  │  • Scoped Snapshot Listeners │     │ • borrower_profiles/{uid}      │  │
│  │  • Atomic Batches / Txns     │     │ • loan_applications/{loanId}   │  │
│  │  • Idempotency Key Guards    │     │ • ledger_entries/{entryId}     │  │
│  │  • Structured Error Handler  │     │ • idempotency_keys/{key}       │  │
│  └──────────────────────────────┘     └───────────────┬────────────────┘  │
│                                                       │                   │
│  ┌──────────────────────────────┐                     ▼                   │
│  │  Verified Security & Tests   │     ┌────────────────────────────────┐  │
│  │  • Firestore Emulator Rules  │────▶│ Zero-Trust firestore.rules     │  │
│  │  • JVM & Robolectric Suite   │     │ (Owner UID + Admin + Schema)   │  │
│  └──────────────────────────────┘     └────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **Borrower Profile & KYC (`borrower_profiles/{userId}`)**: Stores full name, email verification flag, employment category, monthly income (minor units), monthly obligations (minor units), masked government ID reference, KYC status (`NOT_STARTED`, `SUBMITTED`, `VERIFIED`), preferred currency/region, theme preset, and timestamped consent records.
- **Loan Application (`loan_applications/{loanId}`)**: Stores `userId`, `productType`, `currencyCode`, `principalMinor`, `approvedPrincipalMinor`, `tenureMonths`, `annualRateBps` (basis points, e.g., `1250` = 12.50%), `aprBps`, `processingFeeMinor`, `emiMinor`, `totalInterestMinor`, `totalPayableMinor`, `status` (one of the 8 strict states), `underwritingScore`, `creditGrade`, `reasonCodes`, `installments` (embedded schedule items with due date, principal, interest, paid status), `idempotencyKey`, `coolingOffEndsAt`, and server timestamps.
- **Double-Entry Ledger (`ledger_entries/{entryId}`)**: Immutable audit entries containing `userId`, `loanId`, `transactionGroupId`, `idempotencyKey`, `entryType` (`DISBURSEMENT`, `PROCESSING_FEE`, `REPAYMENT`, `COOLING_OFF_REVERSAL`), `debitAccount`, `creditAccount`, `amountMinor`, `currencyCode`, `note`, and server timestamp. Every transaction posts a strictly balanced debit/credit pair.
- **Idempotency Registry (`idempotency_keys/{userId}_{key}`)**: Stores processed operation keys (`APPLICATION`, `DISBURSEMENT`, `REPAYMENT`, `WEBHOOK`) with resulting entity ID and timestamp so retries or duplicate payment webhooks return the original outcome cleanly without double-posting.

### Interactive Component & State Mapping

- **Auth Screen**: Google Sign-In button invokes `CredentialManager` with `GetSignInWithGoogleOption`, handles cancellation cleanly (resets loading state without crashing), and mounts the authenticated app tree scoped via `key(uid)`.
- **Calculator & Application Controls**: Selecting product, region/currency, principal, or tenure immediately recomputes EMI, APR, KFS breakdown, and amortization rows via `FinancialMathEngine`. Tapping **Submit Application** validates KYC/consent readiness, attaches a fresh UUID `idempotencyKey`, and atomically writes the application and idempotency record to Firestore.
- **KYC Form**: Validates non-empty legal name, positive income, valid ID format, simulated OTP verification check, and mandatory consent toggles before saving to `borrower_profiles/{uid}` and unlocking underwriting.
- **Underwriting & Lifecycle Actions**: Clicking **Run Underwriting** evaluates deterministic rules, transitions `DRAFT`/`KYC_PENDING` → `UNDERWRITING` → `APPROVED` (or captures decline reason codes). Clicking **Disburse Funds** validates `APPROVED` → `DISBURSED` → `ACTIVE`, records balanced double-entry disbursement + fee ledger entries, and activates the EMI schedule.
- **Repayment & Webhook Replay**: Tapping **Pay Next EMI** (or submitting a simulated payment webhook payload in Ops Console) checks `idempotency_keys`, rejects replays with an explicit idempotent-duplicate banner, marks the installment paid, appends a balanced repayment ledger entry, and automatically transitions `ACTIVE` → `CLOSED` once remaining principal reaches `0`.

### Security & Verification Safeguards

- **Zero-Trust Cloud Access**: All Firestore reads and writes require verified Google Sign-In authentication, enforce strict per-user ownership and schema validation in `firestore.rules`, and are verified locally against the Firestore emulator (`firestore.test.js`) before deploying.
- **Safe Input & Financial Integrity**: All monetary inputs, state transitions, and idempotency keys are validated both in the domain engine and in Firestore rules so invalid amounts, illegal state jumps, or duplicate payment webhooks cannot corrupt the ledger.
- **Automated Verification & Documentation**: Includes a JVM & Robolectric test suite covering exact minor-unit EMI/APR amortization math, 8-state transition guards, deterministic underwriting rules, and webhook/repayment idempotency, followed by a clean Gradle build and a fully verified `README.md` reflecting exact workspace paths, dependency versions, and commands.
