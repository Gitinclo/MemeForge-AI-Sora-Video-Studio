# Loom + Demo Outreach Script Generator & AI Web App Go-Live Checklist

Upgrade VibePitch Studio's **Pitch & Playbook** tab with two tightly integrated, offline-first agency tools: (1) a **Business URL + Micro-Problem Outreach Script Generator** tailored around the high-converting **Loom + Demo** value-first strategy, and (2) a comprehensive, persistent **AI-Generated Web App Go-Live Checklist** covering data privacy, input sanitization, environment-variable API key isolation, and non-plaintext customer data verification.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> All core scope and behavior choices from Phase 1 are locked in below. Review and approve to begin implementation inside VibePitch Studio without altering existing app identity, Firebase rules, or release signing configurations.

- **Confirmed Decision 1 — Placement**: Integrate both tools directly inside the existing **Pitch & Playbook** tab so users can move seamlessly from configuring a prospect's URL and micro-problem to recording a 90-second Loom and completing the Go-Live security audit before handoff.
- **Confirmed Decision 2 — Script Generation Engine**: Build an **instant offline Loom + Demo script engine** that parses the business URL and micro-problem deterministically with zero network latency, zero external API keys, and reliable offline operation.
- **Confirmed Decision 3 — Go-Live Checklist Capabilities**: Include all four selected capabilities — **expandable step-by-step verification guides**, **encrypted local persistence across app restarts**, **category filtering**, and **1-tap Copy & Share Markdown Go-Live audit report export**.
- **Recommended Default — Persistence & Privacy Hygiene**: Persist checklist completion states inside VibePitch Studio's existing AES-256-GCM encrypted local session store (non-blocking background I/O) so progress survives restarts in both Guest Mode and Permanent Business Account mode, and resets cleanly whenever the user runs **Delete My Data**.

---

## 1. Overview & Core Concept

- **What It Does**:
  1. **Loom + Demo Outreach Generator**: Accepts a prospect's **Business URL** (normalized and validated safely) and **Specific Micro-Problem** (with quick-fill friction chips) to generate three ready-to-send, outcome-focused assets: a **Loom + Demo Outreach Opener**, a **Timed 90-Second Loom Walkthrough Teleprompter**, and a **48-Hour Value Follow-Up**. Every line emphasizes customer convenience, saved hours, and captured revenue—explicitly avoiding code jargon, framework names, or AI implementation talk.
  2. **AI-Generated Web App Go-Live Checklist**: Replaces the compact 6-item pre-ship card with a structured **16-gate pre-launch security & privacy auditor** across five domains (**Data Privacy**, **Input Sanitization**, **API Keys & Env Vars**, **No Plaintext Customer Data**, and **Access & Launch Readiness**). Each gate expands into concrete inspection steps, test checks, and remediation guidance, persists across restarts, filters by category, and exports as a clean Markdown audit report.
- **Target Audience / Persona**: Independent builders, freelancers, and small productized agencies using VibePitch Studio to pitch custom micro-tools to local businesses and verify AI-generated client web apps before production handoff.
- **Key Value**: Connects the front-of-funnel pitch ("show a working custom tool solving their exact bottleneck in 90 seconds") with the back-of-funnel trust guarantee ("verify privacy, input safety, secret isolation, and encryption before going live").

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Generating a Business URL + Micro-Problem Outreach Script**:
   - User opens the **Pitch & Playbook** tab and sees the **Loom + Demo URL Outreach Studio** card at the top.
   - User enters a prospect's website (e.g., `apexclimatehvac.com` or `https://brightsmileclinic.com`) and describes the specific micro-problem (or taps a 1-tap micro-problem chip like *"Static Contact Us form with no instant price estimate"* or *"Hours lost answering pricing DMs"*).
   - As inputs change, the engine safely extracts the clean domain/brand name, shows subtle inline validation if an invalid or unsafe URL scheme is entered, and regenerates three tabbed scripts instantaneously (**Outreach Opener**, **90s Loom Script**, **48h Follow-Up**).
   - User taps **Copy Script**, **Copy Full Pack**, or **Share**, receiving immediate snackbar confirmation.
2. **Running & Exporting the AI Web App Go-Live Checklist**:
   - User scrolls to the **AI Web App Go-Live Security & Privacy Checklist** card.
   - Header displays the overall readiness gauge (e.g., `12 / 16 Gates Verified • 75%`), a color-coded status pill (`Blocked`, `In Review`, `Ready to Ship`), and a horizontal row of category filter chips (`All`, `Data Privacy`, `Input Sanitization`, `API Keys & Env`, `No Plaintext PII`, `Prod & Access`).
   - Tapping any check circle toggles completion and persists immediately across app restarts; tapping the disclosure chevron (or item body) smoothly expands (`AnimatedVisibility`) to reveal **What to Check**, **How to Verify**, and **Fix If Failing**.
   - At the bottom of the card, user taps **Copy Audit Report** or **Share Report** to export a formatted Markdown Go-Live summary (referencing the active business URL if provided, completion status per category, and remaining blockers), or **Reset** to start a fresh client audit.

### Visual Identity & Theme

- **Aesthetic Direction**: Utilitarian high-craft studio workbench aligned with VibePitch Studio's established dark/light Material 3 aesthetic—crisp card borders, high-contrast readiness badges, and clear hierarchy without decorative clutter.
- **Color Palette & Mood**: Uses VibePitch Studio's centralized Material 3 semantic tokens exclusively (`MaterialTheme.colorScheme.surface`, `surfaceVariant`, `onSurface`, `onSurfaceVariant`, plus `EmeraldConversion` for verified gates, `AmberHighlight` for in-progress review, `BrandSwatchRose` for critical blockers, and the prospect's active brand accent). Zero inline hex colors outside the theme package.
- **Typography & Hierarchy**: Bold section headers (`titleLarge`/`titleMedium`), crisp uppercase/semibold category badges (`labelMedium`/`labelSmall`), and comfortable readable script/verification copy (`bodyMedium`/`bodySmall`) using `sp` scaling.
- **Component Styling & Accessibility**:
  - Material 3 `Card`, `Surface`, `FilterChip`, `OutlinedTextField`, `LinearProgressIndicator`, `Button`, and `OutlinedButton`.
  - Every interactive row, check toggle, expand button, and filter chip enforces a minimum **48dp** touch target (`minimumInteractiveComponentSize()` / `heightIn(min = 48.dp)`) with descriptive accessibility labels and ripple feedback.
  - Smooth `AnimatedVisibility` transitions (< 300ms) for expandable verification guides and clear empty/validation states.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Deterministic Offline Outreach Engine vs. Cloud LLM**:
  - *Chosen Approach*: Pure Kotlin deterministic Loom + Demo template & domain-extraction engine with safe URL normalization and dynamic value framing.
  - *Why*: Matches the user's choice for instant offline speed, zero API cost/quota failures, 100% deterministic unit-testability, and consistent focus on client outcomes instead of code buzzwords.
  - *Alternatives Considered*: Calling Gemini via Firebase AI Logic (deferred per user preference).
- **Decision 2 — Encrypted Local Persistence for Go-Live Checklist**:
  - *Chosen Approach*: Store completed checklist item IDs inside the existing AES-256-GCM encrypted local preference store (serialized on the background UFS I/O dispatcher) and expose them via reactive `StateFlow` in the ViewModel.
  - *Why*: Works identically offline, in Guest Mode, and in signed-in Business Mode without requiring Firestore schema migrations or breaking existing zero-trust security rules, and integrates automatically with **Delete My Data**.
  - *Alternatives Considered*: Adding a new Firestore collection (unnecessary network coupling and rule surface for a client-side QA checklist) or keeping in-memory Compose state (violates restart persistence requirement).
- **Decision 3 — Modular Separation Within the 500-Line File Limit**:
  - *Chosen Approach*: Keep domain logic (URL validation + Loom/Demo script generation + 16-gate Go-Live catalog + Markdown report builder) decoupled from Compose UI cards so every source file remains clean, testable, and strictly `<= 500` lines.
  - *Why*: Preserves VibePitch Studio's Pass-2 modularity benchmark and enables fast JVM unit tests alongside Robolectric Compose UI tests.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                    Pitch & Playbook Tab (Compose UI)                    │
│                                                                         │
│  ┌────────────────────────────────┐  ┌───────────────────────────────┐  │
│  │ Loom + Demo URL Outreach Card  │  │ AI Web App Go-Live Checklist  │  │
│  │ • Business URL input + guard   │  │ • Readiness score + bar       │  │
│  │ • Micro-problem + quick chips  │  │ • 5 Category FilterChips      │  │
│  │ • 3 Tabs: Opener / 90s Loom /  │  │ • 16 Expandable Audit Rows    │  │
│  │   48h Follow-Up                │  │   (Verify steps + Fix guide)  │  │
│  │ • Copy / Copy Pack / Share     │  │ • Copy / Share MD Report /    │  │
│  └───────────────┬────────────────┘  │   Reset Checklist             │  │
│                  │                   └───────────────┬───────────────┘  │
└──────────────────┼───────────────────────────────────┼──────────────────┘
                   │ unidirectional events             │ state & actions
                   ▼                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       VibePitchViewModel (MVVM)                         │
│  • loomOutreachState: StateFlow<LoomOutreachState>                      │
│  • goLiveChecklistState: StateFlow<GoLiveChecklistState>                │
│  • Actions: updateUrl, updateMicroProblem, applyPreset, toggleGate,     │
│             selectCategory, resetChecklist, buildMarkdownReport         │
└──────────────────┬───────────────────────────────────┬──────────────────┘
                   │                                   │
                   ▼                                   ▼
┌────────────────────────────────────┐  ┌─────────────────────────────────┐
│   Offline Domain Engines           │  │ Encrypted Local Persistence     │
│ • LoomOutreachScriptEngine         │  │ • AES-256-GCM SharedPrefs store │
│   - Safe URL normalization/host    │  │ • Background UFS I/O serializer │
│   - Value-first Loom + Demo copy   │  │ • Auto-cleared on Delete My Data│
│ • GoLiveChecklistCatalog           │  └─────────────────────────────────┘
│   - 16 categorized security gates  │
│   - Markdown Audit Report builder  │
└────────────────────────────────────┘
```

### Data Model & State

- **Outreach State (`@Immutable`)**: Holds raw business URL input, validated/normalized URL + extracted display brand name, inline URL validation error (if unsafe/malformed), specific micro-problem text, optional contact name, active script tab (`OPENER`, `LOOM_90S`, `FOLLOW_UP`), and the generated script bundle.
- **Go-Live Checklist Gate (`@Immutable`)**: Each of the 16 gates defines an immutable ID, category (`DATA_PRIVACY`, `INPUT_SANITIZATION`, `API_KEYS_ENV`, `NO_PLAINTEXT_PII`, `ACCESS_AND_LAUNCH`), severity (`CRITICAL` or `RECOMMENDED`), title, concise summary, step-by-step verification procedure, and remediation note.
- **Go-Live Checklist State (`@Immutable`)**: Holds the selected category filter (`null` for All), the `Set<String>` of completed gate IDs (hydrated from encrypted local storage on startup), computed overall and critical readiness metrics, and export-ready Markdown report generation.

### Interactive Component & State Mapping

- **URL Input & Safety Guard**: Strips whitespace, rejects unsafe schemes (`javascript:`, `data:`, `file:`), prepends `https://` for bare domains (e.g., `acmeplumbing.com` -> `https://acmeplumbing.com`), extracts a clean human-readable company label for copy personalization, and surfaces inline validation if the host is malformed—never crashing or injecting raw markup.
- **Micro-Problem Input & Starter Chips**: Typing or tapping a starter micro-problem chip immediately updates ViewModel state and recomputes all three Loom + Demo scripts synchronously.
- **Checklist Toggle & Restart Persistence**: Toggling any check immediately updates `StateFlow` for zero-lag UI feedback and enqueues an AES-256-GCM encrypted write to local storage so checked states restore verbatim on next launch.
- **Category Filter & Expandable Verification Steps**: Selecting a category filters the rendered list while preserving overall readiness counts in the header; expanding any item reveals its verification steps and fix guidance without mutating checked state.
- **Report Copy/Share & Reset**: Tapping Copy writes the full Markdown audit report (including business URL context, gate status matrix, and remaining critical blockers) to `ClipboardManager` with a snackbar toast; tapping Share launches `Intent.ACTION_SEND`; tapping Reset clears all checked gates in both memory and encrypted storage.

### Verification Plan

- Add dedicated unit and Robolectric Compose UI tests verifying:
  1. URL normalization, unsafe-scheme rejection (`javascript:` / malformed hosts), and value-first Loom + Demo script generation (confirming business URL, micro-problem, Loom timing beats, and zero code/framework buzzwords).
  2. All 16 Go-Live checklist gates across all 5 categories, category filtering, expandable verification step rendering, 48dp touch-target enforcement, encrypted persistence across simulated app restarts, `Delete My Data` reset, and Markdown report generation.
- Run full Android Lint (`0` errors, `0` code/resource warnings), release Kotlin compilation (`0` warnings), debug APK assembly, and the complete Firebase Auth/Firestore Emulator + Robolectric/Compose test suite.
