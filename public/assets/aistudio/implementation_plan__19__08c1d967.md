# PulseNet AI Network Copilot (Gemini API)

PulseNet gains a built-in **AI Network Copilot** powered by Gemini through Firebase AI Logic and App Check. Users can turn raw speed tests, latency/bufferbloat diagnostics, and router photos into clear root-cause verdicts, interactive troubleshooting guidance, and ready-to-send ISP escalation tickets—while automatically redacting private SSIDs and IP addresses before any telemetry leaves the device.

## User Review & Critical Decisions

> [!IMPORTANT]
> Your Phase 1 choices are locked in below, and Firebase AI Logic provisioning for PulseNet is already complete. Review the product design and technical blueprint, then choose **Proceed** to begin implementation or share any adjustments.

- **Confirmed AI Capabilities**: All four Gemini features will be built in full: (1) AI Network Diagnostics & Speed Test Advisor, (2) Interactive AI Troubleshooting Chat, (3) AI ISP Support Ticket & SLA Complaint Drafter, and (4) Photo & Screenshot Analyzer for router LEDs and speed-test screenshots.
- **Confirmed Entry Points**: Users can reach the assistant from a dedicated **AI Copilot** 5th navigation tab, a quick **AI Copilot** entry card in Diagnostics, a **Test Summary AI** action on the Test Dashboard, and inline **AI Analyze** actions across Test, Diagnostics, and History records.
- **Confirmed Privacy Posture**: All Wi-Fi SSIDs, local and public IPv4/IPv6 addresses, local hostnames, proxy credentials, and email patterns are automatically scrubbed on-device before any telemetry payload is sent to Gemini.
- **Recommended Defaults**: Advisor verdicts stream structured JSON for crisp verdict cards rather than raw markdown walls; vision uploads use the zero-permission Android Photo Picker with automatic client-side downscaling to keep bandwidth low and stay well within multimodal payload limits.

---

## 1. Overview & Core Concept

- **What It Does**: Transforms PulseNet from a passive telemetry meter into an actionable network engineer in your pocket. Users can tap any speed test or diagnostic snapshot to receive a structured health grade and prioritized fix plan, ask follow-up troubleshooting questions in a live streaming chat, generate formal ISP support tickets backed by measured SLA breaches, or upload a photo of router status lights or a speed-test screenshot for multimodal visual diagnosis.
- **Target Audience / Persona**: Home power users, remote workers, gamers diagnosing bufferbloat or Wi-Fi congestion, and network enthusiasts who want instant interpretation of throughput, jitter, protocol, and packet-loss telemetry—plus copy-ready evidence when contacting an ISP.
- **Key Value**: Eliminates the guesswork between seeing a bad number (like high loaded ping or burst packet loss) and knowing exactly what hardware setting, channel change, cable check, or ISP escalation will fix it.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Zero-State & Dedicated Copilot Tab**: Opening the new **Copilot** tab displays a privacy badge confirming automatic SSID/IP redaction, a live telemetry context pill showing the latest redacted speed test or diagnostic run, and a 4-mode segmented selector (**Advisor**, **Chat**, **ISP Ticket**, **Vision**).
  2. **Inline Cross-Screen Handoff**: Tapping **AI Analyze** on a completed Test Dashboard result, the Diagnostics AI card, or any History record automatically packages that run's redacted metrics into the Copilot context and switches directly into the Copilot tab with an immediate analysis trigger.
  3. **AI Network Advisor (Structured Verdict)**: Tapping **Analyze Network** streams a structured diagnosis displaying an overall health grade badge, headline summary, primary bottleneck category (Wi-Fi interference, bufferbloat, WAN congestion, DNS/protocol overhead, or healthy), and numbered step-by-step fixes with expected impact.
  4. **Interactive Troubleshooting Chat**: Multi-turn streaming conversation pre-grounded in the user's latest redacted network metrics, paired with one-tap starter prompts (e.g., *"Why is my ping spiking while downloading?"*, *"Best router QoS setup for gaming"*), live streaming responses, and a **Reset Conversation** action.
  5. **ISP Support Ticket & SLA Drafter**: Lets users pick a tone/goal (Standard Support, SLA Breach Escalation, Technical Tier-2 Handoff), streams a crisp complaint grounded in measured download/upload/latency metrics against the user's configured promised plan speed, and offers one-tap **Copy to Clipboard** and Android **Share Sheet** export.
  6. **Router & Screenshot Vision Analyzer**: Launches the zero-permission Android Photo Picker, previews the selected router LED or screenshot image with a quick prompt selector (*"Inspect router LED lights"*, *"Audit this speed screenshot"*, or custom question), and streams visual observations alongside actionable next steps.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Precision dark-mode network instrumentation—consistent with PulseNet's existing telemetry cockpit, avoiding generic light-mode chatbot templates.
  - *Color Palette & Mood*: Anchored on deep obsidian surfaces (`ObsidianBg` / `SurfaceBase`), subtle slate elevation cards (`CardSubtle`), sharp `ElectricCyan` highlights for active AI actions and streaming focus, `Emerald` for healthy network verdicts and verified privacy redaction chips, `Amber` for latency/SLA warnings, and `Rose` for critical faults or recoverable errors.
  - *Typography & Hierarchy*: Uses PulseNet's existing display, body, and tabular-numeric font hierarchy so speeds, latencies, and health scores align cleanly in cards, while chat bubbles and ticket drafts maintain comfortable line-height and scannable spacing.
  - *Component Styling & Layout*: Adapts smoothly across phones (`NavigationBar` with 5 balanced tabs: Test, Diagnostics, Copilot, History, Settings) and tablets/foldables (`NavigationRail`). All interactive controls maintain `48dp` minimum touch targets, edge-to-edge `WindowInsets.safeDrawing` insets, and explicit `testTag` hooks for automated UI verification.

- **Interactive Feedback & Motion**:
  - Smooth spring transitions between the 4 Copilot modes and subtle animated loading pulses while Gemini thinks before the first visible token arrives.
  - Live incremental token streaming in Chat, ISP Ticket, and Vision responses so users see progress immediately rather than waiting on a frozen spinner.
  - Clear inline privacy indicator showing exactly how many sensitive items (e.g., SSID, IPs) were redacted from the outgoing prompt.
  - Transparent error cards with exact failure context and a one-tap **Retry** button—never silently faking answers or leaving dead buttons.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Serverless Firebase AI Logic + App Check vs. Embedded API Keys**
  - *Chosen Approach*: Route all Gemini inference through the official Firebase AI Logic SDK protected by Firebase App Check (debug token provider in debug builds, Play Integrity / reCAPTCHA Enterprise in release builds).
  - *Why*: Keeps credentials completely out of the APK, requires no extra backend server to maintain for AI requests, and protects project quota against unauthorized abuse.
  - *Alternatives Considered*: Calling raw REST endpoints with a client-side API key—rejected because keys embedded in mobile apps are trivial to extract and violate secure-by-default architecture.

- **Decision 2: Primary/Fallback Model Routing with Split Timeouts**
  - *Chosen Approach*: Use `gemini-4-hydrogen` (with low thinking depth) under a 25-second timeout as the primary model, automatically falling back to `gemini-3.5-flash-lite` (minimal thinking depth) under a 35-second timeout strictly on transient timeouts, quota spikes, or temporary server errors.
  - *Why*: Balances deep diagnostic reasoning on complex network anomalies with resilient responsiveness when primary capacity spikes—while surfacing permanent errors (such as bad input or authorization failures) transparently instead of masking them.
  - *Alternatives Considered*: Single-model execution with long blocking timeouts—rejected because mobile users on degraded networks (PulseNet's exact audience) need predictable latency and graceful failover.

- **Decision 3: On-Device Mandatory Privacy Redaction Before Prompt Assembly**
  - *Chosen Approach*: Run every telemetry snapshot, user note, and diagnostic summary through a deterministic redaction pipeline that strips Wi-Fi SSIDs, IPv4/IPv6 addresses, private hostnames, proxy credentials, and email patterns before constructing any Gemini prompt, and show a redaction summary chip in the UI.
  - *Why*: Matches your confirmed privacy rule while preserving all technical signal Gemini actually needs (throughput Mbps, idle/loaded latency ms, jitter, packet loss %, protocol, TLS posture, and ISP SLA delta).
  - *Alternatives Considered*: Optional toggle defaulting to unredacted prompts—rejected because accidental leakage of home SSIDs or public IPs is avoidable with zero loss in diagnostic accuracy.

- **Decision 4: Zero-Permission Android Photo Picker with Client-Side Downscaling**
  - *Chosen Approach*: Use Android's system `PickVisualMedia` photo picker for router photos and speed screenshots, scaling selected bitmaps to a clean maximum edge dimension before transmission.
  - *Why*: Requires zero broad storage permissions (strictly compliant with Google Play policies), protects user photo libraries, and ensures fast multimodal uploads well below payload ceilings.
  - *Alternatives Considered*: Requesting `READ_MEDIA_IMAGES` and building a custom gallery—rejected for unnecessary permission friction and Play policy overhead.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                      PulseNet Adaptive UI Shell                         │
│   [Test Tab]    [Diagnostics Tab]    [Copilot Tab]    [History Tab]     │
│       │                 │                  ▲                 │          │
│       └──── Inline AI Analyze / Summary ───┴─────────────────┘          │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ Pre-seeded Context & Actions
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        AI Copilot ViewModel                             │
│   • Mode State (Advisor | Chat | ISP Ticket | Vision)                   │
│   • Active Redacted Telemetry Context + Redaction Audit Counter         │
│   • Streaming Text Buffers, Structured Verdict State, Error/Retry       │
└───────────────┬─────────────────────────────────────┬───────────────────┘
                │                                     │
                ▼                                     ▼
┌───────────────────────────────┐     ┌───────────────────────────────────┐
│     Telemetry AI Redactor     │     │    Image Downscaler & Picker      │
│ • Strips SSID, IPv4/IPv6,     │     │ • Zero-permission PickVisualMedia │
│   local hostnames, emails,    │     │ • Max-edge resize (< 20 MB cap)   │
│   and embedded credentials    │     │ • Safe bitmap decode on IO thread │
└───────────────┬───────────────┘     └──────────────────┬────────────────┘
                │ Redacted Context Prompt                │ Scaled Bitmap
                └────────────────────┬───────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     PulseNet Gemini Repository                          │
│  • Lazy Firebase.ai GenerativeModel instances (Advisor JSON, Chat,      │
│    ISP Ticket, Vision)                                                  │
│  • Primary: gemini-4-hydrogen (ThinkingLevel.LOW, 25s timeout)          │
│  • Transient Failover: gemini-3.5-flash-lite (MINIMAL, 35s timeout)     │
│  • Streaming output & strict Schema.obj JSON parsing                    │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │ Verified via App Check
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│               Firebase App Check & Firebase AI Logic                    │
│  • Configured first in Activity startup (debug token commit /           │
│    reCAPTCHA site key in release)                                       │
│  • Cloud Gemini inference with zero API keys stored in the APK          │
└─────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Redacted Telemetry Context**: Immutable snapshot summarizing download/upload Mbps, idle and loaded ping, jitter, bufferbloat grade, packet loss, protocol/security audit highlights, ISP promised plan delta, network transport type (Wi-Fi/Cellular/Ethernet without raw SSID or IP), and count of scrubbed sensitive fields.
  - **Structured Advisor Verdict**: Typed model parsed directly from Gemini's schema-enforced JSON response containing `healthGrade` (A–F), `headline`, `primaryBottleneck`, `summary`, `estimatedImpact`, and ordered `actionSteps` (title, detail, priority).
  - **Chat & Draft State**: List of immutable chat turns (user/model roles, streaming flag, timestamp), ISP ticket tone selection + streamed draft body, and Vision analysis state (selected photo preview URI, chosen inspection prompt, and streamed diagnosis).
  - **App Check Bootstrap**: Early initialization hook executed immediately on Activity creation before any ViewModel or Firebase call, persisting injected debug tokens synchronously in debug builds and reading the configured reCAPTCHA site key in release builds.

- **Interactive Component & State Mapping**:
  - **Inline AI Triggers (Test / Diagnostics / History)**: Clicking **AI Analyze** captures the relevant test or diagnostic snapshot, passes it through the redactor, updates the shared Copilot context in `AiCopilotViewModel`, and navigates smoothly to the **Copilot** tab with Advisor mode selected.
  - **Mode Switcher & Prompts**: Switching between **Advisor**, **Chat**, **ISP Ticket**, and **Vision** preserves active telemetry context and previously generated outputs so users can move from a structured verdict straight into follow-up chat or an ISP complaint without re-running analysis.
  - **Streaming & Cancellation**: Starting a new request cancels any in-flight stream cleanly; UI stays in loading state until the first visible text token arrives (handling internal model thinking chunks gracefully), then updates live on each streamed chunk and transitions cleanly to `Success` or `Error` with retry.
  - **Export & Share Actions**: ISP ticket output wires directly to Android clipboard copy (with Snackbar confirmation) and `ACTION_SEND` share sheet; Vision mode wires directly to `PickVisualMedia(ImageOnly)` with clear empty/error handling if the user cancels or selects an unreadable image.

- **Key Sequences, Privacy & Verification**:
  - **No Raw Credentials or Sensitive Leaks**: All Firebase AI calls rely exclusively on App Check attestation—no API key is shipped in the app—and outgoing telemetry is deterministically scrubbed of SSIDs, IP addresses, emails, and proxy secrets before leaving the device.
  - **Strict Error Transparency & Lifecycle Safety**: Transient timeouts or capacity spikes transparently fail over from the primary model to the lightweight fallback; user cancellations and non-transient errors are surfaced cleanly rather than masked with fake responses.
  - **Automated Verification Plan**: Add unit and Compose UI tests verifying telemetry redaction edge cases (IPv4, IPv6, SSIDs, credentials), structured Advisor JSON parsing, failover classification, App Check debug token persistence, and full Copilot tab navigation and interactive mode rendering, followed by clean Debug and Release builds.
