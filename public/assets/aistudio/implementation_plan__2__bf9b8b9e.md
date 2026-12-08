# LEO — Train My AI Studio & Fine-Tuning Workbench

An end-to-end **Train My AI Studio** built into LEO that uses Gemini (`gemini-3.8-flash` via Firebase AI Logic) as a Teacher and Judge AI to convert raw documents or domain notes into graded synthetic Q&A datasets (`.jsonl` / ChatML), generate hardware-tailored Unsloth QLoRA fine-tuning scripts for PC/Mac, evaluate Base vs. Trained behavior side-by-side, and apply your custom training examples directly to LEO's live conversational brain.

## User Review & Critical Decisions

> [!IMPORTANT]
> The following product and architecture decisions reflect your confirmed choices from Phase 1:

- **Confirmed Application Scope**: **Both in-app LEO customization and Unsloth export** — Your generated Q&A pairs and custom domain instructions immediately shape LEO's live chat responses inside the app (via few-shot context injection and custom system instructions) and can also be exported as standard `.jsonl` / ChatML datasets and ready-to-run Unsloth QLoRA Python scripts for local training on PC or Mac.
- **Confirmed Studio Toolset**:
  1. **Synthetic Q&A Dataset Generator & JSONL Export**: Converts raw text, notes, or domain topics into structured Question-and-Answer pairs using `gemini-3.8-flash` with strict JSON schema output (`Schema.obj`).
  2. **AI-as-a-Judge Quality Grading & Filtering**: Audits every generated Q&A pair for factual grounding, clarity, and non-duplication (1–10 score + rationale) with one-tap pruning of low-scoring entries.
  3. **Hardware-Matched QLoRA Script & Unsloth Config Generator**: Takes your GPU/VRAM or Apple Silicon unified memory specs and domain profile to recommend the optimal student base model (e.g., Llama 3.2 3B, Qwen 2.5 7B/8B, Gemma 2 9B), learning rate, LoRA rank (`r`, `lora_alpha`), batch size, and complete Python QLoRA training code.
  4. **Side-by-Side Base vs. Trained Evaluator**: Runs any test prompt against both the unmodified Base LEO persona and your Trained Custom Profile simultaneously, then uses an AI-as-a-Judge rubric to score which response followed your training data better.
- **Confirmed Persistence Strategy**: **Encrypted Room Database Storage with JSONL/Script Export** — All custom training profiles and synthetic Q&A datasets are encrypted at rest using Android Keystore **AES-256-GCM** (`Aes256GcmCrypto`) in the local Room database and can be copied or shared as `.jsonl` (Alpaca / ShareGPT / ChatML) or Python scripts.

---

## 1. Overview & Core Concept

- **What It Does**: Transforms the complex 4-stage local LLM fine-tuning workflow (Data Generation -> AI-as-a-Judge Curation -> Hardware-Aware QLoRA Configuration -> Side-by-Side Evaluation) into a guided, tactile studio inside LEO.
- **Target Audience / Persona**: Creators, developers, and domain experts who want to teach an AI their specific documents, coding style, or support workflows—both immediately inside the mobile app and for local open-weight models via Unsloth, Ollama, or LM Studio.
- **Key Value**: Eliminates manual dataset authoring and hyperparameter guesswork by using a frontier Teacher AI (`gemini-3.8-flash`) with enforced structured JSON schemas to build, grade, configure, and benchmark training pipelines automatically.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Entry from Welcome & Top Navigation**:
   - A dedicated **"Train My AI"** action button in the Welcome screen header and Settings screen opens the **Train My AI Studio** (`TrainAiScreen`), alongside an active badge indicating when a custom trained persona is currently powering LEO.
2. **Stage 1 — Dataset Lab (Teacher AI + AI-as-a-Judge)**:
   - Enter or paste source material (e.g., product docs, coding conventions, FAQ notes, or domain description), choose a target style, and tap **Generate Q&A Dataset**.
   - Gemini (`gemini-3.8-flash`) generates structured Q&A pairs with an automatic **AI-as-a-Judge** quality score (`1–10`) and critique badge on each card.
   - Tap **Run AI Judge Audit** to re-grade or **Prune Low-Quality (< 8/10)** to filter out weak pairs, add custom pairs manually, or copy/export the dataset in **ChatML JSONL** or **Alpaca JSON** format.
3. **Stage 2 — QLoRA & Hardware Configurator**:
   - Select your computer's hardware profile (e.g., *NVIDIA RTX 8GB VRAM*, *RTX 12–16GB VRAM*, *RTX 24GB+ VRAM*, *Apple M-Series 16GB Unified*, *Apple M-Series 32GB+ Unified*) and training goal.
   - Tap **Generate Unsloth QLoRA Pipeline** to receive an AI-tailored student model recommendation (e.g., `unsloth/Llama-3.2-3B-Instruct-bnb-4bit` or `unsloth/Qwen2.5-7B-Instruct-bnb-4bit`), tuned hyperparameters (`learning_rate`, `r`, `lora_alpha`, `per_device_train_batch_size`, `gradient_accumulation_steps`), and a complete, copyable Unsloth Python training script + `Modelfile` for Ollama.
4. **Stage 3 — Side-by-Side AI Evaluator**:
   - Enter a challenging test prompt and tap **Compare Base vs. Trained**.
   - View the **Base Model Reply** and **Trained Profile Reply** side-by-side, followed by an **AI-as-a-Judge Scorecard** rating instruction adherence, domain accuracy, and tone (with a winner badge and explanation).
5. **Activate In-App Brain**:
   - Toggle **Apply Trained Profile to LEO Chat** at the top of the studio so every subsequent conversation in `ChatScreen` uses your active training profile's system prompt and top-graded Q&A pairs as live few-shot memory.

### Visual Identity & Theme
- **Aesthetic Direction**: Warm botanical editorial minimalism matching LEO's signature parchment-and-forest palette (`LeoColors`).
- **Color Palette & Mood**:
  - Background (`#FDFBF7` warm alabaster), Elevated Surface (`#F4F0EA`), Primary Forest Accent (`#2E4A36`), Secondary Sage (`#6B7D6E`), Border (`#E4DFD5`), and Judge Score badges (`#2E4A36` for 8–10 High Quality, `#8A6D3B` for 5–7 Needs Review, `#A63A3A` for <5 Low Quality).
- **Typography & Hierarchy**:
  - Editorial Serif (`FontFamily.Serif`) for studio headers, stage titles, and scorecard verdicts; clean Sans-Serif for Q&A cards and controls; Monospace (`FontFamily.Monospace`) for `.jsonl` dataset previews and Unsloth Python QLoRA scripts.
- **Interactive Feedback & Motion**:
  - Segmented 3-stage studio switcher (*1. Dataset & Judge*, *2. Unsloth QLoRA Code*, *3. Side-by-Side Eval*), live progress indicators during Teacher/Judge inference, clipboard export confirmation banners, and smooth `Crossfade` transitions.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Structured JSON Schema (`Schema.obj`) for Teacher & Judge AI Calls**
  - *Chosen Approach*: Configure dedicated `Firebase.ai.generativeModel("gemini-3.8-flash")` instances with `responseMimeType = "application/json"` and strict `Schema.obj(...)` schemas for Q&A generation, AI-as-a-Judge grading, QLoRA hyperparameter/script synthesis, and side-by-side evaluation.
  - *Why*: Guarantees valid, parseable JSON without markdown code-fence stripping failures or malformed Q&A records.
  - *Alternatives Considered*: Free-form text prompting with regex parsing, which is brittle and prone to formatting errors on mobile.
- **Decision 2: Hybrid In-App Few-Shot Adaptation + Local Unsloth Export**
  - *Chosen Approach*: Apply the user's highest-rated Q&A pairs and custom domain instructions directly to `LeoCompanionEngine` in real time while also generating downloadable/copyable ChatML `.jsonl` files and Unsloth Python scripts.
  - *Why*: Gives users instant gratification inside the Android app while providing production-ready artifacts for local GPU/Mac QLoRA fine-tuning.
- **Decision 3: AES-256-GCM Encrypted Persistence for Training Datasets**
  - *Chosen Approach*: Store training profiles and Q&A pairs in Room (`training_profiles` and `training_qa_pairs` tables) with content encrypted at rest via `Aes256GcmCrypto` bound to the profile ID as AAD.
  - *Why*: Protects proprietary user documents and domain knowledge with the same hardware-backed encryption standard used for chat history.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram
```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Compose UI Layer (M3)                             │
│  ┌─────────────────┐   ┌───────────────────────────────────────────────┐  │
│  │  WelcomeScreen  │──▶│           TrainAiScreen (3-Stage)             │  │
│  │  & ChatScreen   │   │ ┌─────────────┬──────────────┬──────────────┐ │  │
│  │ (Active Persona │   │ │ 1. Dataset  │ 2. QLoRA &   │ 3. Side-by-  │ │  │
│  │  Badge & Chat)  │   │ │ & AI Judge  │ Hardware Gen │ Side Judge   │ │  │
│  └────────┬────────┘   │ └──────┬──────┴──────┬───────┴──────┬───────┘ │  │
│           │            └────────┼─────────────┼──────────────┼─────────┘  │
└───────────┼─────────────────────┼─────────────┼──────────────┼────────────┘
            ▼                     ▼             ▼              ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    LeoViewModel (MVVM StateFlows)                         │
│  • trainingProfiles / activeProfile / currentQaPairs                      │
│  • teacherGenerationState / qloraConfigState / sideBySideEvalState        │
└───────────────────┬───────────────────────────────────┬───────────────────┘
                    │                                   │
                    ▼                                   ▼
┌───────────────────────────────────────┐ ┌─────────────────────────────────┐
│     LeoRepository & Room Database     │ │   LeoTrainingEngine & Companion │
│  • TrainingDao (v3 Schema)            │ │   (Firebase.ai gemini-3.8-flash)│
│  • TrainingProfileEntity (AES-GCM)    │ │  • Schema.obj Q&A Generator     │
│  • TrainingQaPairEntity (AES-GCM)     │ │  • Schema.obj AI-as-a-Judge     │
│  • JSONL / ChatML / Python Exporter   │ │  • Schema.obj QLoRA Config Gen  │
└───────────────────────────────────────┘ └─────────────────────────────────┘
```

### Data Model & State
- **`TrainingProfile` / `TrainingProfileEntity`**:
  - `id`, `name`, `domainDescription`, `hardwareTarget` (e.g., `RTX_16GB`, `MAC_M_SERIES_16GB`), `recommendedBaseModel`, `systemPrompt`, `qloraScript`, `isActive` (boolean indicating whether LEO's live chat uses this profile), and `updatedAt`.
  - Sensitive fields (`domainDescription`, `systemPrompt`, `qloraScript`) are encrypted at rest with `Aes256GcmCrypto` bound to `id`.
- **`TrainingQaPair` / `TrainingQaPairEntity`**:
  - `id`, `profileId`, `question`, `answer`, `qualityScore` (`1..10`), `judgeRationale`, and `createdAt`.
  - `question`, `answer`, and `judgeRationale` are encrypted at rest with `Aes256GcmCrypto` bound to `profileId`.
- **`SideBySideEvaluation`**:
  - `testPrompt`, `baseReply`, `trainedReply`, `baseScore`, `trainedScore`, `winner` (`"trained"` | `"base"` | `"tie"`), and `judgeSummary`.

### Interactive Component & State Mapping
- **Dataset Generation & Judge Audit**: Submitting raw notes or domain topics validates input via `MessageValidator`, invokes `LeoTrainingEngine.generateSyntheticDataset(...)` with `withTimeout(60_000L)`, persists the resulting AES-256-GCM encrypted Q&A pairs in Room, and updates `currentQaPairs` reactively.
- **Quality Filtering & Manual Curation**: Tapping **Prune Low-Quality** deletes pairs below the score threshold (`< 8`) via `TrainingDao`; users can also add custom Q&A pairs or delete individual cards.
- **Hardware-Aware QLoRA Script Synthesis**: Selecting a hardware preset and tapping **Generate Unsloth QLoRA Pipeline** calls `LeoTrainingEngine.generateQloraConfig(...)` using structured JSON output to populate recommended base model, VRAM budget, LoRA parameters, and complete Unsloth Python + Ollama `Modelfile` code.
- **In-App Live Customization**: Activating a profile marks `isActive = true` in Room and injects the profile's `systemPrompt` and top-scored Q&A pairs into `LeoCompanionEngine` so `ChatScreen` immediately responds with the user's trained knowledge and style.
