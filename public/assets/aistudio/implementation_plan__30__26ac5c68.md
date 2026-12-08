# GitHub Repository Sync & CI Modernization Plan

Connect, align, and prepare the **MemeForge 2060** (`v2.3.0`) workspace—including all local upgrades, the **Emoji Palette**, and recent storage cleanup—for a clean push back to `https://github.com/Gitinclo/MemeForge-AI-Sora-Video-Studio` while updating package metadata, clone instructions, and GitHub Actions workflows.

## User Review & Critical Decisions

> [!IMPORTANT]
> Your Phase 1 choices are locked into this plan. Because pushing to a private or protected GitHub remote requires local GitHub authentication tokens outside this sandbox, the workspace will be initialized, linked, committed cleanly on top of the remote history (or prepared on a sync branch), and ready for push—either directly if credentials are present or via one final authenticated `git push` command.

- **Confirmed Decision 1 — Git Remote & Commit Preparation**: Initialize Git locally, attach `origin` to `Gitinclo/MemeForge-AI-Sora-Video-Studio`, fetch remote `main` refs without touching working files, align parent history non-destructively so local `v2.3.0` work sits cleanly atop upstream `main`, and create a clean release commit.
- **Confirmed Decision 2 — Documentation & Package Metadata**: Replace placeholder clone instructions in the overview documentation with the live GitHub repository URL and directory name, and populate canonical `repository`, `homepage`, and `bugs` fields in the npm package manifest.
- **Confirmed Decision 3 — CI/CD & Dependabot Modernization**: Upgrade GitHub Actions workflow steps (`checkout`, `setup-node`, `upload-artifact`) from `v4` to `v7` to match upstream Dependabot targets, enable npm dependency caching (`npm ci`), and verify Dependabot configuration hygiene.
- **Confirmed Decision 4 — Full Preservation of Local Work**: Keep 100% of existing `v2.3.0` upgrades, the **Text-to-Animation** studio, **Chronicles**, the **Emoji Palette**, and the cleaned repository footprint intact.

---

## 1. Overview & Core Concept

- **What It Does**: Bridges the gap between this standalone AI Studio build workspace (which currently has no `.git` metadata) and the live GitHub repository so local enhancements can be pushed back cleanly without losing commit history or triggering outdated CI/Dependabot alerts.
- **Target Audience / Persona**: Repository owner (`Gitinclo`) and automated CI runners on GitHub Actions.
- **Key Value**: Produces a push-ready local Git history anchored to `origin/main`, eliminates placeholder URLs in developer setup docs, resolves pending GitHub Actions v4 -> v7 upgrade PRs directly in the workflow definition, and re-verifies all 102 tests and production builds prior to push.

---

## 2. User Experience & Developer Setup Impact

- **Zero-Friction Onboarding**: Anyone reading the main project overview can copy-paste a real, working `git clone` command targeting `https://github.com/Gitinclo/MemeForge-AI-Sora-Video-Studio.git` instead of editing `<repository-url>` placeholders.
- **Accurate Package Discovery**: Package registries and GitHub dependency graphs receive structured `repository`, `bugs`, and `homepage` links pointing directly to the repository and its issue tracker.
- **Modern CI Pipeline**: Pull requests and pushes to `main` run on Node 20.x / 22.x using `v7` GitHub Actions (`actions/checkout`, `actions/setup-node`, `actions/upload-artifact`) with npm lockfile caching and deterministic `npm ci` installs before running lint, tests, and the Vite production bundle.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Soft-Reset / Mixed-Parent Alignment vs. Unrelated Histories**
  - *Chosen Approach*: Fetch `origin/main` first, record its tip as the commit parent using non-destructive Git index alignment (without modifying any file in the working tree), and stage our clean workspace snapshot on top.
  - *Why*: Pushing an orphan `git init` root commit causes GitHub to reject pushes with `non-fast-forward` or unrelated history errors; anchoring onto `origin/main` keeps the remote commit graph continuous while preserving 100% of our local code and cleanups.
  - *Alternatives Considered*: Force-pushing an orphan commit (rejected because it erases upstream history) or pulling remote files over local files (rejected because upstream lags behind our `v2.3.0` upgrades and cleanup).

- **Decision 2 — Upgrading Workflow Actions to `v7` Directly vs. Leaving `v4`**
  - *Chosen Approach*: Update all three core actions in the CI workflow directly to `@v7`, matching the open Dependabot pull requests currently targeting the repository, and keep Dependabot weekly schedules focused on npm & GitHub Actions.
  - *Why*: Pushing `@v7` immediately brings CI up to the 2026 baseline and automatically supersedes the stale `@v4 -> @v7` Dependabot branches once merged.
  - *Alternatives Considered*: Keeping `@v4` (rejected because Node/Actions runners deprecate older action runtimes and leave open dependency PRs).

- **Decision 3 — Secret & Environment Safety Pre-Commit Audit**
  - *Chosen Approach*: Inspect ignored environment rules and staged files before committing to guarantee no `.env`, API keys, keystores, or build/cache artifacts enter Git history.
  - *Why*: Prevents secret leaks on public GitHub pushes.
  - *Alternatives Considered*: Blind `git add .` without staging verification (rejected for security).

---

## 4. Technical Architecture & Sync Workflow *(Technical Reference)*

```
+-----------------------------------------------------------------------+
|                   GITHUB REPOSITORY SYNC ARCHITECTURE                 |
+-----------------------------------+-----------------------------------+
|      LOCAL WORKSPACE (v2.3.0)     |    UPSTREAM GITHUB REPOSITORY     |
|                                   |  Gitinclo/MemeForge-AI-Sora...    |
|  1. Manifests & Docs              |                                   |
|     +- Canonical repo/bugs URLs   |  Upstream Branch: main            |
|     +- Updated git clone guide    |  Open PRs: Actions v4 -> v7,      |
|                                   |            npm package bumps      |
|  2. CI & Automation               |               ^                   |
|     +- Actions v7 (checkout,      |               |                   |
|        setup-node, artifact)      |     Non-Destructive Sync          |
|     +- npm ci + npm cache         |     (Fetch origin/main ->         |
|     +- Dependabot weekly config   |      Anchor parent commit ->      |
|                                   |      Stage clean local tree ->    |
|  3. Validation Gate               |      Verify status & commit)      |
|     +- tsc --noEmit (0 errors)    |               |                   |
|     +- 102 / 102 Unit Tests       |               v                   |
|     +- Vite 8 Production Build    |  Push-Ready Local `main` Branch   |
+-----------------------------------+-----------------------------------+
```

- **Metadata Synchronization**: Updates the npm manifest with canonical `repository`, `homepage`, and `bugs` URLs, updates the setup instructions in the primary README, and updates the CI workflow to `@v7` actions plus `npm ci` caching.
- **Git Alignment & Verification Sequence**:
  1. Apply manifest, README, and workflow updates while preserving all `v2.3.0` app code, **Emoji Palette**, and **Chronicles** assets.
  2. Run `npm run validate`, `compile_applet`, and `lint_applet` to confirm zero lint/type/test/build issues.
  3. Initialize Git on `main`, configure `origin` to `https://github.com/Gitinclo/MemeForge-AI-Sora-Video-Studio.git`, fetch `origin/main` without touching the working directory, attach `origin/main` as the soft parent, verify `git status` contains zero secrets or ignored files, and commit cleanly (and attempt/report push status honestly depending on sandbox GitHub credentials).
