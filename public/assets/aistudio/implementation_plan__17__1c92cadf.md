# YouTube Ingestion for Train My AI Studio

Add an end-to-end YouTube and YouTube Shorts ingestion workflow inside **Train My AI Studio** so users can paste any public YouTube link (including Shorts such as `https://youtube.com/shorts/urog0oiJ2H4`), extract structured knowledge and timestamped takeaways via Gemini multimodal analysis, encrypt and store the resulting source document in the local Room Vault, and immediately generate AI-as-a-Judge graded Q&A training pairs for live LEO chat adaptation and Unsloth QLoRA export.

## User Review & Critical Decisions

> [!IMPORTANT]
> The scope below reflects your confirmed choices from our clarification step, plus two recommended technical defaults for your review before implementation begins.

- **Confirmed Decision 1 — Feature Goal**: Add YouTube and YouTube Shorts ingestion directly into the **Train My AI** pipeline rather than building a standalone media viewer.
- **Confirmed Decision 2 — Capability Focus**: Deliver a complete AI knowledge-extraction and training workflow that turns YouTube videos into structured Room documents and curated Q&A pairs.
- **Confirmed Decision 3 — Placement**: Integrate seamlessly inside **Train My AI Studio** (Stage 1: *Ingest & Generate*) alongside the existing Raw Document Ingestion Vault and Local Ollama Prompt Flow Orchestrator.
- **Recommended Default 4 — Multimodal Video Extraction & Resilience**: Normalize all YouTube links (Shorts, `youtu.be`, and standard `watch?v=` URLs) into canonical YouTube watch URLs, enrich them with public title/author metadata when reachable, and send the video directly to Gemini (`gemini-4-hydrogen` with automatic failover to `gemini-3.5-flash-lite`) via Firebase AI Logic to extract structured summaries, transcripts/key points, and graded Q&A pairs. Include an optional **"Context / Transcript Notes"** input so private, unlisted, or region-restricted Shorts can still be ingested smoothly.
- **Recommended Default 5 — Ready-to-Test Entry**: Pre-populate a one-tap quick-fill chip with your shared Short (`youtube.com/shorts/urog0oiJ2H4`) or let you paste any YouTube URL directly from the clipboard.

---

## 1. Overview & Core Concept

- **What It Does**: Extends **Train My AI Studio** with a dedicated **YouTube & Shorts Ingestion Card** inside Stage 1 (*Ingest & Generate*). Users paste a YouTube or YouTube Shorts link, preview its parsed Video ID, video format badge (*Short* vs. *Video*), and optional focus instructions, and trigger either **Ingest Video into Room Vault** (extracting a structured Markdown study document stored encrypted at rest) or **Ingest & Generate Q&A Pairs** (creating both the encrypted Room document and AI-as-a-Judge graded training pairs in one step).
- **Target Audience / Persona**: Learners, engineers, researchers, and builders who discover dense ideas in YouTube Shorts or technical tutorials and want LEO AI—and their local Unsloth QLoRA student models—to internalize that knowledge cleanly.
- **Key Value**: Eliminates manual copy-pasting or third-party transcript websites. Every ingested YouTube video becomes a first-class, AES-256-GCM encrypted training source that flows automatically into LEO's live chat persona, Local Ollama prompt orchestration, and ChatML `.jsonl` / Alpaca `.json` exports.

---

## 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Entry & Link Validation**: Inside *Train My AI Studio → 1. Ingest & Generate*, the user sees a crisp **YouTube & Shorts Ingestion** card positioned directly above the Raw Document Ingestion Vault. As they paste or type a URL (or tap a quick-paste clipboard button), inline validation immediately recognizes standard videos, `youtu.be` links, and `/shorts/` links, surfacing a compact preview pill showing the detected format (*YouTube Short* or *YouTube Video*) and 11-character video ID.
  2. **Optional Focus & Context**: Users can optionally add a short focus note (e.g., *"Extract coding tips and step-by-step commands"* or paste custom notes if the video is private/unlisted) and choose whether to auto-generate Q&A pairs right after ingestion.
  3. **Live Extraction Progress**: Tapping **Ingest YouTube Video** activates a calm inline status indicator showing the current pipeline phase (*Validating link → Analyzing video with Gemini → Encrypting & saving to Room Vault → Grading Q&A pairs*).
  4. **Vault & Dataset Integration**: Once complete, the extracted knowledge document appears inside the existing **Ingested Room Documents** list with a clear `YOUTUBE` source badge, chunk count, character count, and `GENERATED` status. Any newly synthesized Q&A pairs immediately appear in the **AI-as-a-Judge Curation** list below, ready for live LEO chat, Ollama prompt flows, or `.jsonl` export.
  5. **Transparent Error Recovery**: If a video is private, unavailable, or times out after automatic model failover, an actionable inline banner explains the exact cause and invites the user to retry or add manual notes—never inserting fake placeholder text.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Strictly honors LEO AI's calm, warm organic editorial aesthetic—unhurried, tactile, and free of cluttered developer chrome.
  - *Color Palette & Mood*: Warm Ivory canvas (`#FDFBF7`), Tactile Stone cards (`#F4F1EA`) and elevated insets (`#EBE7DD`), Terracotta primary actions (`#C86A51`), Botanical Sage verified/source accents (`#7E947A`), Deep Pine primary ink (`#2D332C`), Muted Sage secondary ink (`#5C665A`), Warm Sand borders (`#E2DDD0`), and Soft Clay error states (`#B0463A`).
  - *Typography & Hierarchy*: Editorial Serif titles, crisp Sans-Serif body copy (`sp`-scaled for system font accessibility), uppercase tracked section eyebrows (`11sp`, `1.6sp` tracking), and Monospace pills for normalized Video IDs and canonical source paths.
  - *Component Styling & Layout*: Material 3 `Surface` cards with soft rounded corners (`14dp` cards, `8dp` inner inputs/chips), minimum `48dp` interactive touch targets, full edge-to-edge safe insets (`statusBarsPadding`, `navigationBarsPadding`, `imePadding`), and responsive `640dp` max-width centering for tablets and foldables.
- **Interactive Feedback & Motion**:
  - Smooth `AnimatedVisibility` reveals for the parsed YouTube metadata preview chip, optional focus notes drawer, and extraction progress banner (under 300ms).
  - Clear Material ripple feedback on all clickable chips and buttons, disabled guards while extraction is in flight, and dismissible status/error banners.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Native Gemini Multimodal Video Analysis vs. Unofficial HTML Scraping**
  - *Chosen Approach*: Pass the canonical public YouTube URL directly to Firebase AI Logic (`fileData` with `"video/mp4"`) using strict structured JSON output (`Schema.obj`), supplemented by lightweight public YouTube oEmbed metadata lookup for title/channel enrichment when available.
  - *Why*: Unofficial caption scrapers break frequently and miss visual content (slides, on-screen code, diagrams) that is especially critical in YouTube Shorts. Gemini natively understands both audio narration and visual frames in one pass, with zero external API keys required.
  - *Alternatives Considered*: Scraping YouTube caption XML endpoints directly (fragile, misses visual steps, and fails on Shorts without captions).

- **Decision 2 — Primary + Fallback Gemini Model Pairing with Thinking Config**
  - *Chosen Approach*: Configure `gemini-4-hydrogen` (`ThinkingLevel.LOW`, 25s timeout) with automatic failover to `gemini-3.5-flash-lite` (`ThinkingLevel.MINIMAL`, 35s timeout) via streaming structured JSON collection (`generateContentStream()`), reserving `maxOutputTokens = 8192` for multi-item Q&A responses.
  - *Why*: Eliminates slow default `HIGH` thinking stalls and automatically recovers from transient quota (429) or overload (503) spikes without failing on non-transient errors (400/403).
  - *Alternatives Considered*: Single unary `generateContent()` call on one model (higher timeout risk on multimodal video requests).

- **Decision 3 — Unified Encrypted Room Vault Schema (Zero Breaking Migration)**
  - *Chosen Approach*: Persist extracted YouTube knowledge inside the existing encrypted `ingested_documents` table (storing the normalized YouTube URL as `sourcePath`, a sanitized `.md` title as `fileName`, and structured takeaways/transcript as AES-256-GCM encrypted `rawContent`) and store generated Q&A pairs in `training_qa_pairs`.
  - *Why*: Reuses existing AES-256-GCM encryption at rest (with `profileId` AAD binding), 1,400-character sliding-window chunking, Local Ollama prompt flow orchestration, and live LEO chat injection with zero destructive database resets.
  - *Alternatives Considered*: Creating a separate `youtube_videos` table (duplicates chunking, encryption, and orchestration plumbing).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```
┌──────────────────────────────────────────────────────────────────────┐
│                   Train My AI Studio (Compose UI)                    │
│  ┌────────────────────────────────────────────────────────────────┐  │
│  │  YouTube & Shorts Ingestion Card                               │  │
│  │  • URL Input + Quick Paste + Format/ID Badge (Short / Video)   │  │
│  │  • Optional Focus / Transcript Notes + Auto-Generate Toggle    │  │
│  │  • Actions: [Ingest YouTube Video]  [Clear]                    │  │
│  └───────────────────────────────┬────────────────────────────────┘  │
└──────────────────────────────────┼───────────────────────────────────┘
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       LeoViewModel (StateFlow)                       │
│  • youtubeIngestionBusy, youtubeProgressStep, parsedYoutubePreview   │
│  • ingestedDocuments, trainingQaPairs, trainingStatusBanner / Error  │
└──────────────────────────────────┬───────────────────────────────────┘
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                            LeoRepository                             │
│  ┌──────────────────────────────┐  ┌──────────────────────────────┐  │
│  │ YouTubeUrlParser & Metadata  │  │ LeoTrainingEngine (Gemini)   │  │
│  │ • Strict HTTPS host allowlist│  │ • Primary: gemini-4-hydrogen │  │
│  │ • Shorts/youtu.be -> watch   │  │   (ThinkingLevel.LOW, 25s)   │  │
│  │ • Public oEmbed title/author │  │ • Fallback: 3.5-flash-lite   │  │
│  └──────────────┬───────────────┘  │   (ThinkingLevel.MINIMAL,35s)│  │
│                 └────────┬─────────┴──────────────┬───────────────┘  │
│                          ▼                        ▼                  │
│          ┌────────────────────────────────────────────────┐          │
│          │   DocumentIngestionChunker + AES-256-GCM Vault │          │
│          │   • Encrypts sourcePath & extracted Markdown   │          │
│          │   • Deduplicates & grades Q&A pairs (>= 8/10)  │          │
│          └───────────────────────┬────────────────────────┘          │
└──────────────────────────────────┼───────────────────────────────────┘
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│             Room Local Database (AES-256-GCM at Rest)                │
│   [ ingested_documents ]   ◄── profileId AAD ──►  [ training_qa_pairs]│
└──────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Parsed YouTube Descriptor**: Immutable model capturing `videoId` (validated 11-character identifier), `canonicalWatchUrl` (`https://www.youtube.com/watch?v=<id>`), `originalUrl`, `isShort` flag, and optional `title` / `channelName` metadata.
  - **YouTube Extraction Result**: Structured JSON output from Gemini containing `videoTitle`, `channelOrTopic`, `conciseSummary`, `structuredKnowledgeMarkdown` (key facts, steps, and takeaways formatted cleanly for chunking), and `qaPairs` (grounded questions, answers, `qualityScore` 1–10, and `judgeRationale`).
  - **Room Persistence**: Saved directly as an encrypted `IngestedDocument` (with `sourcePath = canonicalWatchUrl`, `status = "GENERATED"` or `"INGESTED"`) and deduplicated `TrainingQaPair` records linked to the active `TrainingProfile`.

- **Interactive Component & State Mapping**:
  - *URL Input & Clipboard Paste* → runs live pure-Kotlin `YouTubeUrlParser` validation to immediately display the detected Video ID and Short/Video badge, enabling the ingest button only for valid YouTube URLs.
  - *Auto-Generate Q&A Toggle* → controls whether ingestion stops after saving the structured knowledge document in Room (so users can feed it to Local Ollama later) or also immediately persists AI-graded Q&A pairs.
  - *Ingest Button* → transitions `trainingBusy` and `youtubeProgressStep` through validation, metadata lookup, streaming Gemini multimodal extraction (with split-timeout failover), AES-256-GCM Room persistence, and normalized hash deduplication, then refreshes reactive `ingestedDocuments` and `trainingQaPairs` flows.
  - *Document Vault Cards* → detect `https://www.youtube.com/` source paths to display a calm `YOUTUBE` badge alongside chunk/character metrics and delete controls.

- **Built-In Safeguards**:
  - **Strict YouTube URL Validation**: Only `https://` URLs targeting verified YouTube hosts (`youtube.com`, `www.youtube.com`, `m.youtube.com`, `youtu.be`) with strict 11-character alphanumeric Video IDs are accepted; arbitrary external URLs, non-HTTPS schemes, and local/private network addresses are rejected before any outbound request or AI call.
  - **Zero Client-Side API Keys**: All Gemini video analysis runs through Firebase AI Logic with Firebase App Check attestation—no API keys are hardcoded or stored in `.env` files.
  - **Encrypted Local Storage & Input Bounds**: All extracted video summaries, transcripts, and Q&A pairs pass through `MessageValidator` character guardrails and are encrypted at rest with Android Keystore AES-256-GCM bound to the active profile ID.
