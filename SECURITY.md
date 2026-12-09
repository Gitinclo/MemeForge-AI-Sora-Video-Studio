# Security Policy

## Supported Versions

We actively maintain and provide security updates for the following versions of **MemeForge AI, LEO Video & Cinema VFX Studio**:

| Version | Supported          | Security Status |
| :------ | :----------------- | :-------------- |
| 2.4.x   | :white_check_mark: | Current Release (Active Support) |
| 2.0.x – 2.3.x | :white_check_mark: | Maintenance & Backport Fixes |
| <= 1.2.x | :x:               | End of Support (Upgrade to 2.4.x) |

---

## Reporting a Vulnerability

The safety of our users, developers, and creators is paramount. If you discover a security vulnerability or potential threat within this project, **please do not disclose it publicly** via GitHub Issues, Discussions, or social media.

### Private Reporting Process

1. **Private Advisory**: Report vulnerabilities privately via GitHub Security Advisories on `Gitinclo/MemeForge-AI-Sora-Video-Studio` or contact:
   - **Security Contact**: `security@memeforge.studio`
   - **Subject Line**: `[SECURITY VULNERABILITY] MemeForge Studio - <Brief Description>`
2. **Include in Your Report**:
   - Detailed description of the vulnerability and potential attack vectors.
   - Step-by-step reproduction instructions or a minimal Proof of Concept (PoC).
   - Expected impact and severity assessment (e.g., CVSS score if available).
   - Suggested mitigations or patches (if known).
3. **Acknowledgment & Timelines**:
   - **Initial Response**: We will acknowledge receipt of your report within **24 hours**.
   - **Assessment & Triage**: We will investigate and validate the vulnerability within **48 to 72 hours**.
   - **Resolution & Release**: A hotfix or patch will be deployed promptly, followed by coordinated responsible disclosure.

---

## Security Policies & Best Practices

### 1. API Keys & Secrets Safeguarding
- Never commit private `.env` files, keystores, or raw API keys to version control.
- All Gemini and third-party API calls are proxied server-side via modular Express routes (`/api/*`). The client interface never exposes private secret keys to browser DOM inspectors.
- Use `.env.example` as a template; never put production secrets into example configurations.

### 2. Authentication, Credits & Billing Integrity
- AI generation routes verify Firebase Google Sign-In RS256 ID tokens natively on the server (`REQUIRE_AUTH_FOR_AI=true` recommended in production) and enforce server-tracked credit budgets with automatic 5xx refunds.
- Firestore security rules lock user profiles to `activePlan == 'free'` on creation and prevent clients from self-modifying subscription fields on update.
- Payment top-ups and plan changes are accepted strictly through `POST /api/billing/webhook` using constant-time HMAC-SHA256 verification over exact raw request bytes (`BILLING_WEBHOOK_SECRET`) with `eventId` replay protection.
- API rate limiting derives client addresses strictly via Express's proxy-aware `req.ip` (`TRUST_PROXY` defaults to `false`).

### 3. Input Validation, Output Safety & Privacy
- Base64 image and video uploads validate real binary file signatures under route-scoped JSON body caps (`2mb` default, `15mb` image routes, `50mb` video upload).
- Generated SVGs pass through an explicit safe element/attribute allowlist tokenizer, outbound URLs are DNS-verified against private/internal IP ranges, and responses include a Content Security Policy header.
- In-app **Delete My Data** controls paginate directly through Firestore subcollections (`projects`, `youtubeDrafts`) with retries and preserve user profiles on partial failures.

### 4. Android Keystore & Publishing Policy
- **Direct Store Auto-Publish Disabled**: Automated publishing directly to the Google Play Store is disabled across all studio tiers to prevent developer credential theft, keystore exposure, and account hijacking.
- **Offline Signing**: All APK and AAB packages are compiled strictly for offline testing and local keystore signing via environment variables (`KEYSTORE_PATH`, `STORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`).
