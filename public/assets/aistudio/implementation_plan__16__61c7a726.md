# PulseNet Post-Quantum Encryption & Harvest-Now-Decrypt-Later Hardening

Upgrade **PulseNet** across both the Android app and cloud services to defend against **"Harvest Now, Decrypt Later" (HNDL)** threats with a live TLS & Post-Quantum Readiness Scanner, hardware-backed Android Keystore key management with rotation, AES-256-GCM application-layer telemetry encryption, hybrid TLS 1.3 PQC cloud configuration, and an actionable PQC migration audit guide.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The plan below incorporates all three decisions you confirmed during discovery. Please review and approve before I begin implementation.

- **Confirmed Decision 1 — Full-Stack Scope:** Apply encryption hardening across the Android client, Node.js control plane, cloud infrastructure definitions, optional edge module, and add interactive PQC diagnostics in the app.
- **Confirmed Decision 2 — Five Core Deliverables:**
  1. Live TLS & Post-Quantum Readiness Scanner in the Diagnostics tab.
  2. AES-256-GCM payload envelope encryption for cloud telemetry sync.
  3. Android Keystore hardware-backed key storage, transparent migration, and rotation controls.
  4. TLS 1.3 and hybrid post-quantum key-exchange configuration across Android transport, Node.js control plane, Terraform edge policy, and Rust edge guidance.
  5. Harvest-Now-Decrypt-Later risk audit and post-quantum migration guide.
- **Confirmed Decision 3 — Compatibility Mode:** **Hybrid TLS 1.3 PQC with safe fallback**—preferring TLS 1.3, 256-bit quantum-resilient ciphers, hybrid `X25519MLKEM768` key exchange, and AES-256-GCM sync envelopes while preserving safe fallback to TLS 1.2 and legacy sync payloads during rollout.

---

## 1. Overview & Core Concept

- **What It Does:** Protects PulseNet telemetry in transit and at rest against future quantum decryption while giving users real-time visibility into whether the network endpoints they test (Cloudflare Edge, their PulseNet Control Plane, or custom servers) already negotiate hybrid post-quantum key exchange (`X25519MLKEM768`) and 256-bit quantum-resilient symmetric encryption.
- **Target Audience / Persona:** Privacy-conscious Android users, network engineers, and security-minded developers who rely on PulseNet both to benchmark internet quality and to verify the cryptographic posture of their network path.
- **Key Value:**
  - Eliminates plaintext storage of per-device signing keys on Android by moving them under hardware-backed Android Keystore encryption with one-tap key rotation.
  - Adds defense-in-depth AES-256-GCM payload encryption on top of TLS so harvested telemetry traffic remains protected even if classical TLS key exchange is broken in the future.
  - Turns abstract post-quantum security warnings into a live, measurable diagnostic score directly inside the Diagnostics tab.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Live TLS & Post-Quantum Readiness Scan (Diagnostics Tab — Module 6):**
   - **Zero State:** Displays a concise cryptographic shield header, endpoint selector chips (**Cloudflare Edge**, **Control Plane**, and **Custom Server**), a plain-language note explaining Harvest-Now-Decrypt-Later protection, and a primary **Scan TLS & PQC** action button.
   - **Running State:** Shows an animated scan progress banner while performing a live HTTPS handshake inspection and Cloudflare/control-plane key-exchange capability probe.
   - **Ready State:** Reveals a color-coded **Quantum Readiness Gauge & Grade** (`QUANTUM-READY`, `HYBRID-TRANSITION`, or `LEGACY-AT-RISK` with a `0–100` score), four structured telemetry pills (**TLS Protocol**, **Key Exchange / PQC**, **Cipher Strength**, and **Certificate Key**), a **Harvest-Now-Decrypt-Later Risk Verdict**, and an expandable breakdown of remediation steps.
   - **Error State:** Displays a clear, actionable reason when an endpoint is unreachable, blocked by public-endpoint safety checks, or rejects HTTPS, with a one-tap **Retry** button.

2. **Hardware Key Vault & Payload Encryption Controls (Settings → Cloud Control Plane Panel):**
   - Shows the current **Hardware Key Protection Tier** badge (`StrongBox Hardware`, `TEE Hardware`, or `Software Fallback`), key generation/epoch counter, fingerprint, and last rotation timestamp.
   - Provides a **Payload Envelope Encryption (AES-256-GCM)** toggle (enabled by default in Hybrid mode) so users can encrypt synced telemetry records end-to-end with their per-device key.
   - Provides a **Rotate Device Key** action with an inline confirmation dialog warning that rotating the key generates a fresh 256-bit hardware-wrapped key requiring re-registration on strict control planes, followed by instant confirmation feedback.

### Visual Identity & Theme

- **Aesthetic Direction:** High-precision dark network telemetry instrument—consistent with PulseNet's existing industrial-cyber visual language rather than generic consumer cards.
- **Color Palette & Mood:** Built strictly on PulseNet's centralized Material 3 dark semantic color scheme:
  - Deep obsidian canvas (`ObsidianBg` / `SurfaceBase`) with subtly elevated charcoal cards (`CardElevated`, `CardSubtle`) and crisp graphite borders (`GraphiteBorder`).
  - Sharp functional accents: **Electric Cyan** (`primary`) for active scan controls and selected endpoint chips, **Signal Emerald** (`secondary`) for `QUANTUM-READY` / `X25519MLKEM768` / hardware-backed badges, **Amber Pulse** (`tertiary`) for `HYBRID-TRANSITION` / classical-KEX advisories, and **Signal Coral** (`error`) for `LEGACY-AT-RISK` / downgrade alerts.
- **Typography & Hierarchy:** Preserves PulseNet's bundled custom font pairing—**Space Grotesk** for card headings and verdict titles, **JetBrains Mono** (with tabular numerals `tnum`) for TLS versions, cipher suites, key sizes, fingerprints, and readiness scores, and **Inter** for readable explanations and controls.
- **Component Styling & Layout:** Follows existing Diagnostics module framing (`RoundedCornerShape`, minimum `48dp` interactive touch targets, responsive width constraints on tablets/foldables, edge-to-edge safe insets) with a custom Canvas readiness arc/meter and concise metric chips so technical details scan cleanly at a glance.
- **Interactive Feedback & Motion:** Smooth `AnimatedVisibility` transitions under 300ms for scan results and risk breakdowns, animated score progression on scan completion, Material ripples on all chips/buttons, and non-blocking inline status banners for key rotation and encrypted sync outcomes.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Domain-Separated HKDF-SHA256 Subkey Derivation for Payload Encryption**
  - *Chosen Approach:* Derive a dedicated 256-bit AES-GCM encryption key from the device's 32-byte master secret via `HKDF-SHA256` (`info = "pulsenet-telemetry-aead-v1"`, `salt = keyId`) rather than reusing the raw HMAC signing key directly.
  - *Why:* Strict cryptographic domain separation prevents cross-protocol attacks between request authentication (HMAC-SHA256) and payload confidentiality (AES-256-GCM), while requiring zero extra secrets to provision on the server.
  - *Alternatives Considered:* Provisioning a second separate encryption key per device (adds friction to registration and rotation without security gain over HKDF-SHA256).

- **Decision 2 — Real Hybrid PQC Key-Exchange Detection Without Faking Metrics**
  - *Chosen Approach:* Combine actual JVM/Android `Handshake` + `X509Certificate` inspection (TLS version, cipher suite, certificate key algorithm/bits, local SSL provider named-group support) with real live edge negotiation metadata (Cloudflare's `/cdn-cgi/trace` `kex=` field and PulseNet Control Plane's `/v1/security/crypto-posture` endpoint).
  - *Why:* Standard Java `SSLSession` does not expose the negotiated TLS 1.3 key-share group directly on all Android versions; pairing real handshake inspection with live edge negotiation metadata yields authentic, verifiable `X25519MLKEM768` detection instead of guesswork.
  - *Alternatives Considered:* Bundling a heavy native BoringSSL/OpenSSL binary into the APK (bloats APK size significantly and risks compatibility issues across ABIs).

- **Decision 3 — Hardware-Backed Android Keystore Wrapping with Graceful Fallback**
  - *Chosen Approach:* Generate a non-exportable 256-bit AES-GCM master wrapping key inside `AndroidKeyStore` (requesting StrongBox on Android 9+ with automatic fallback to TEE and, on JVM test runners without Keystore, a clearly labeled software fallback) to wrap the 32-byte per-device secret stored in private preferences, transparently migrating existing plaintext keys on first read.
  - *Why:* The raw 32-byte device key must remain usable for HKDF derivation and HMAC signing across Android API 26–36 and compatible with server-side verification, while hardware wrapping ensures key material is never stored in plaintext on disk.
  - *Alternatives Considered:* Replacing the device key with an asymmetric Android Keystore ECDSA key (would break existing HMAC device registration and fail to provide symmetric AES-256-GCM quantum resilience).

- **Decision 4 — Hybrid Sync & TLS Rollout Mode**
  - *Chosen Approach:* Android OkHttp prefers TLS 1.3 with 256-bit AEAD suites and safely falls back to modern TLS 1.2 ECDHE-GCM; the control plane accepts both AES-256-GCM encrypted envelopes and standard signed JSON batches unless an operator explicitly enables strict envelope-only enforcement via environment configuration.
  - *Why:* Prevents breaking existing custom servers, older Android devices, or staged deployments while still providing full post-quantum symmetric protection by default.
  - *Alternatives Considered:* Hard-failing on TLS 1.2 or unencrypted batches immediately (would break interoperability with user-supplied custom speed-test servers).

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Architecture & Component Diagram

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                           PulseNet Android App                             │
│                                                                            │
│  ┌────────────────────────────────┐   ┌─────────────────────────────────┐  │
│  │ Diagnostics Screen (Module 6)  │   │ Settings: Cloud Control Panel   │  │
│  │ • Endpoint Chips + Scan Button │   │ • Key Vault Tier & Epoch Badge  │  │
│  │ • Quantum Readiness Score Card │   │ • AES-256-GCM Sync Toggle       │  │
│  │ • TLS / PQC KEX / Cipher Pills │   │ • Rotate Device Key Action      │  │
│  └───────────────┬────────────────┘   └────────────────┬────────────────┘  │
│                  │ StateFlow                           │ StateFlow         │
│                  ▼                                     ▼                   │
│  ┌────────────────────────────────┐   ┌─────────────────────────────────┐  │
│  │ Diagnostics ViewModel          │   │ Cloud Sync ViewModel            │  │
│  └───────────────┬────────────────┘   └────────────────┬────────────────┘  │
│                  ▼                                     ▼                   │
│  ┌────────────────────────────────┐   ┌─────────────────────────────────┐  │
│  │ TLS & PQC Readiness Inspector  │   │ Cloud Control Plane Client      │  │
│  │ • Public HTTPS Endpoint Check  │   │ • Hybrid TLS 1.3 ConnectionSpec │  │
│  │ • Handshake + X509 Cert Audit  │   │ • AES-256-GCM Envelope Encrypt  │  │
│  │ • Live KEX Probe (ML-KEM-768)  │   │ • HMAC-SHA256 Signed Headers    │  │
│  └────────────────────────────────┘   └────────────────┬────────────────┘  │
│                                                        │                   │
│                                       ┌────────────────▼────────────────┐  │
│                                       │ Hardware-Backed Key Vault       │  │
│                                       │ • AndroidKeyStore AES-256-GCM   │  │
│                                       │ • HKDF-SHA256 Subkey Derivation │  │
│                                       │ • Transparent Migration + Rotate│  │
│                                       └─────────────────────────────────┘  │
└────────────────────────────────────────────────────────┼───────────────────┘
                                                         │ HTTPS (TLS 1.3 +
                                                         │ Hybrid PQC KEX +
                                                         │ AES-256-GCM Body)
                                                         ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                   Google Cloud Edge & Control Plane                        │
│                                                                            │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ GCP Edge / Terraform SSL Policy (TLS 1.3 + Google Frontend PQC KEX)  │  │
│  └──────────────────────────────────┬───────────────────────────────────┘  │
│                                     ▼                                      │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ Node.js Control Plane                                                │  │
│  │ • GET  /v1/security/crypto-posture  (TLS, PQC groups, AEAD policy)   │  │
│  │ • POST /v1/sync/telemetry           (Hybrid: AEAD envelope or JSON)  │  │
│  │ • GET  /v1/sync/telemetry           (Optional AEAD encrypted reply)  │  │
│  │ • Optional Native TLS 1.3 Server Mode (X25519MLKEM768:X25519:P-256)  │  │
│  └──────────────────────────────────┬───────────────────────────────────┘  │
│                                     ▼                                      │
│  ┌──────────────────────────────────────────────────────────────────────┐  │
│  │ HKDF-SHA256 + AES-256-GCM Envelope Codec  <──>  Firestore / In-Memory│  │
│  │ (Binds AAD to keyId, timestamp, nonce, method, path; validates tags) │  │
│  └──────────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State

- **TLS & PQC Inspection State (`TlsPqcAuditResult`):** Immutable snapshot capturing target host, negotiated TLS protocol, cipher suite, symmetric post-Grover bit strength, detected key exchange (`X25519MLKEM768` vs classical `X25519`/`ECDHE`), certificate public-key type and bit length, days until expiry, server crypto posture banner, computed HNDL readiness score (`0–100`), readiness tier, and prioritized hardening tips.
- **Hardware Key Vault Metadata (`DeviceKeyVaultMetadata`):** Tracks current key fingerprint (`keyId`), protection backing (`STRONGBOX`, `TEE_HARDWARE`, `SOFTWARE_FALLBACK`), key epoch counter, last rotation timestamp, and whether legacy plaintext migration completed.
- **Encrypted Telemetry Envelope (`EncryptedPayloadEnvelope`):** Structured JSON envelope containing `version` (`aes-256-gcm-hkdf-v1`), `ivBase64` (96-bit CSPRNG nonce), `ciphertextBase64`, and `authTagBase64` (128-bit GCM tag), authenticated with AAD bound to `keyId|timestamp|nonce|method|path`.
- **Cloud Sync Preference Extension:** Adds `payloadEncryptionEnabled` (defaults to `true` in hybrid mode) persisted alongside existing cloud sync DataStore preferences.

### Interactive Component & State Mapping

- **Endpoint Target Chips (`Cloudflare Edge` / `Control Plane` / `Custom Server`)** → Updates selected scan target in `DiagnosticsViewModel`; tapping **Scan TLS & PQC** transitions module state `Idle → Running → Ready/Error` using real network inspection and public-endpoint validation.
- **AES-256-GCM Payload Encryption Switch** → Persists toggle in `CloudSyncPreferencesRepository`; subsequent `POST /v1/sync/telemetry` and `GET /v1/sync/telemetry` requests encrypt/decrypt batches transparently with HKDF-derived keys and show encryption status in the sync banner.
- **Rotate Device Key Button + Confirmation Dialog** → Invokes `DeviceKeyVault.rotateKey()`, securely generates and hardware-wraps a fresh 256-bit key, increments key epoch, updates the displayed fingerprint in `CloudSyncUiState`, and prompts the operator to register the new `keyId` if strict server registration is enabled.

### Security Safeguards

- **Public-Endpoint Protection:** The live TLS & PQC scanner enforces the same HTTPS-only, private-network-blocking DNS and URL validation rules used by the speed-test engine so local/internal addresses cannot be probed.
- **Authenticated Encryption & Replay Binding:** Every AES-256-GCM sync envelope uses a fresh 96-bit random IV and authenticates the request key ID, timestamp, nonce, HTTP method, and path as Associated Data, ensuring tampered, cross-device, or replayed ciphertexts fail closed before parsing.
- **Zero Hardcoded Secrets & Fail-Closed Production Checks:** No encryption keys are embedded in app or server code; server-side optional TLS certificates and strict envelope enforcement flags are configured purely via environment variables and documented in `.env.example`, OpenAPI, and the PQC migration guide.

### Verification Plan

- **Android Unit & Robolectric Tests:** Verify HKDF-SHA256 + AES-256-GCM round-trip and tamper rejection, hardware-vault migration and key rotation, TLS/PQC readiness scoring matrix (TLS 1.3 + `X25519MLKEM768` + AES-256 vs TLS 1.2 + RSA-2048), OkHttp hybrid TLS 1.3 `ConnectionSpec`, and Compose UI rendering/interactions for the new Diagnostics Module 6 and Settings vault controls.
- **Node.js Control-Plane Tests:** Verify cross-platform HKDF-SHA256 + AES-256-GCM envelope decryption/encryption, AAD mismatch & auth-tag tamper rejection (`400`/`401`), hybrid fallback vs `PULSENET_REQUIRE_PAYLOAD_ENCRYPTION=true` enforcement, and `GET /v1/security/crypto-posture`.
- **Full Build Gate:** Confirm `compile_applet`, Android debug/release Kotlin compilation + full JVM/Robolectric unit test suite, and Node.js syntax check + full test suite all exit `0`.
