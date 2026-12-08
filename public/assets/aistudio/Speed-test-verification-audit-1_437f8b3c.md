# PulseNet (`Gitinclo/Speed-test-`) — Independent Verification of the Pinned Audit

**Commit audited:** `fe0ba1da021f553e1fd9bfb7f396f0856c56a900` (main, 2026-12-07 14:09 +0530)
**Method:** fresh `git clone --depth 1` into an empty workspace, static inspection of every file the audit cites, plus executed test runs in a clean Linux sandbox (Node v22.19.0).
**Date:** 2026-12-07

## Bottom line

The pasted audit is directionally right about risk *shape*: it correctly flags that operational claims are unverifiable from the repo, that `AUDIT_REPORT.md` self-reports success, that Firebase config is incomplete, that Firestore rules are narrow, and that the package ID mismatch exists.

But three of its load-bearing factual claims do not survive inspection, and it misses five concrete defects that are cheaper to fix than several of the ones it does flag. **My score: 7/10** — but for different reasons than the pinned report: the dominant risks are **doc/code drift** and **one CI-breaking build defect**, not unverified production claims.

## Claim-by-claim verdict

| Pasted-audit claim | Verdict | Evidence |
|---|---|---|
| README lists 121 Android tests; tree shows 19 test classes | **Incorrect as stated** | The JVM suite is **132 `@Test` methods across 21 suites** — 133 annotations including the single instrumented test in `androidTest`, which `testDebugUnitTest` never runs. README:79 (`19 JVM & Robolectric test suites (121 tests)`) is stale in both directions. |
| Room migrations v1–v7 need verification | **Stale premise** | `PulseNetDatabase.kt:18` → `version = 8`; migrations `MIGRATION_1_2`…`MIGRATION_7_8` (7 forward migrations). README:20 and the pasted audit both still say v7. |
| Exported Room schemas should be checked | **Confirmed, and worse** | `exportSchema = true` + `ksp { arg("room.schemaLocation", "$projectDir/schemas") }`, but **`app/schemas/` is absent from the repo**. README:20 claims `6.json`/`7.json` are committed — they are not. |
| `google-services.json` absent | **Confirmed, with nuance** | Not tracked, not on disk. But `missingGoogleServicesStrategy = WARN` (build.gradle.kts:118) **and** `googleServices.missing.passthrough=true` (gradle.properties) mean builds *succeed*; Firebase Auth/Firestore/App Check fail at runtime. |
| Release signing can block or weaken builds | **Partially confirmed** | `verifyReleaseSigningEnv` (build.gradle.kts:171-203) genuinely blocks `assembleRelease`/`bundleRelease` without `KEYSTORE_PATH`+`STORE_PASSWORD`+`KEY_PASSWORD`. **However the debug keystore path is broken — see N1.** |
| Control-plane auth needs end-to-end review | **Mostly confirmed as implemented** | Fail-closed startup (`server.mjs:74-99`), registered-key enforcement default-on (`server.mjs:140`), atomic Firestore nonce replay blocking, RS256 OIDC (`lib/oidc.mjs`). The audit report says the provision token needs ≥24 chars; **code enforces ≥16** (`server.mjs:88`). |
| Firestore rules only permit `users/{userId}/pdf_reports/{reportId}` | **Confirmed exactly** | `firestore.rules:5-6` default-deny; only path granted at `:52-63`. |
| CI should pin action SHAs | **Confirmed** | All 11 workflows use mutable tags: `actions/checkout@v4` ×13, `setup-java@v4` ×8, `setup-gradle@v4` ×8, `setup-node@v4` ×5, `upload-artifact@v4` ×4, `gcloud` ×2, `trivy-action@0.28.0`. No SHA pinning anywhere. |
| Production deploys need manual approval | **Confirmed with caveat** | `cloud-cd.yml:136` uses `environment: production` and prod promotion requires `workflow_dispatch` + `inputs.deploy_environment == 'prod'` + `needs: deploy-staging`. Approval actually depends on repo-side environment protection (external, as the repo's own report notes). |
| Docs excessively duplicated | **Confirmed, worse than stated** | **1,323 Markdown files vs 131 Kotlin files** (~10:1); `docs/` alone is 1,308 files / 48 dirs / 7.3 MB; `public/assets/aistudio/` holds **28 AI-Studio prompt-export artifacts (413 KB)** tracked in-repo. |

## New findings the pinned audit missed

### N1 — HIGH: CI debug build cannot succeed (blocking)
`android-ci.yml:57-59` and `16kb_page_alignment_check.yml:39-40` both do `if [ ! -f debug.keystore ] && [ -f debug.keystore.base64 ]; then base64 -d debug.keystore.base64 > debug.keystore; fi` — but **`debug.keystore.base64` is not tracked in git and is not on disk** (it is not even gitignored, so it was never excluded — it was simply never committed). The step silently no-ops, and `build.gradle.kts:46-52` hard-wires the debug build type to `storeFile = file("${rootDir}/debug.keystore")`, which does not exist. Result: `assembleDebug` in CI (android-ci.yml:64, and the 16 KB alignment job) fails with a keystore-not-found error. The `AUDIT_REPORT.md` verification table never ran `assembleDebug`, so it never hit this.
Fix: commit `debug.keystore.base64` (debug keys are not secrets) or generate one in CI with `keytool`.

### N2 — HIGH: the Firestore rules test never runs, and cannot run as written
`firestore.test.js` is a solid emulator test (deny unauthenticated read/write, owner-only CRUD, immutable-field preservation on update). But: no workflow references the emulator at all (`grep -rn emulator .github/workflows/` → nothing), and the file requires `@firebase/rules-unit-testing` which is **not declared anywhere** — the repo root has no `package.json`, so `node --test firestore.test.js` fails at import. The rules are the repo's only live security boundary for Firestore, and they are effectively untested in CI.

### N3 — MEDIUM-HIGH: exported Room schemas are missing
`exportSchema = true` and `room.schemaLocation` point at `app/schemas/`, but the directory does not exist in the checkout. Room's schema-diff safety net therefore cannot run, and README:135 instructs contributors to commit schemas that are absent from history. Commit `1.json`…`8.json` and make the schema dir required in CI.

### N4 — MEDIUM: `AUDIT_REPORT.md` is materially stale against its own code
| Claim in AUDIT_REPORT.md | Actual |
|---|---|
| 93 tests (80 Android + 13 Node) | Node suite is **24 tests**; Android JVM suite has **132 `@Test`** across 21 suites (+1 instrumented) |
| 87.89% line / 81.29% function coverage | Actual run: **89.95% line / 64.50% branch / 85.00% funcs** |
| OpenAPI documents "all 6 routes" | `docs/openapi.yaml` documents **18 paths**, and it matches `server.mjs` well |
| Provision token ≥ 24 chars | Code enforces **≥ 16** chars |
| Room `v1→v6` migrations | Code is at **v8** |
| `compile_applet` build succeeded | Repo contains no mini-app source; `metadata.json` is the only trace |

### N5 — WITHDRAWN: the Rust edge module does have unit tests
My earlier grep was malformed (an escaping bug in the search command), so it reported zero matches. Re-verified: `cloud/edge-rust/src/lib.rs:274-320` holds **5 `#[test]`** functions in a `#[cfg(test)]` module — 16-byte `ConnSlot` size, slab slot reuse, IPv6 AnyIP port mapping, rotating-payload entropy/wrap, and HTTP route parsing. The finding was wrong and is withdrawn. What remains true: `cargo test` cannot be executed in this sandbox (no Cargo installed), and `AUDIT_REPORT.md` lists it as an external prerequisite without ever recording a result.

### N6 — MEDIUM: Firebase is wired to a single leftover AI-Studio project
`firebase.json` pins `database: ai-studio-android-f9dce171-4aba-45a6-b71f-890538b7a8c4`. There is no per-variant configuration and no `google-services.json` at all, so one Firebase project currently serves debug and release — the pasted audit's item 3 is right, and this is the concrete pointer.

### N7 — LOW-MEDIUM: the audit's own "100% of documented paths verified against disk" claim is false
`AUDIT_REPORT.md` (DOC-01) claims a disk-path verification script passed 100%, yet the same report and README reference `app/schemas/6.json` and `7.json`, which do not exist. The verification script evidently did not cover these paths.

## Independently reproduced results

```
$ node --test --experimental-test-coverage cloud/control-plane/test/*.test.mjs cloud/spend-killswitch/test/*.test.mjs
# tests 24
# pass 24
# fail 0
# duration_ms 983
# all files | 89.95% line | 64.50% branch | 85.00% funcs
```

Per-file line coverage highlights: `security.mjs` 72.56%, `logger.mjs` 75.00%, `spend-killswitch/index.mjs` **43.12% line / 25% funcs**, `firestoreStore.mjs` 87.99%, `postgresStore.mjs` 94.02%.

Other checks I ran and confirmed green: the CI force-unwrap gate (`grep -rn '!!' app/src/main/java` → 0 hits), an independent secret-hygiene scan across `app/ cloud/ infra/ .github/ scripts/` (no API keys, tokens, or private keys), `android:allowBackup="false"` + `cleartextTrafficPermitted="false"` + non-exported FileProvider (`AndroidManifest.xml:14,19,35-38`), `validateStartupSecrets` fail-closed startup, and WIF-only GCP auth with no JSON key in `cloud-cd.yml`.

## Not verifiable in this environment (and why)

- **Android compile / unit tests / lint / R8** — no JDK, no Android SDK, no `ANDROID_HOME` in the sandbox; Gradle 9.3.1 would also need to download AGP/KSP/Robolectric artifacts. Not attempted.
- **Firestore emulator rules test** — needs a JDK plus the undeclared `@firebase/rules-unit-testing` dependency.
- **Rust module** — `cargo` is not installed.
- **Live GCP / Play Console / device benchmarks** — genuinely external, as the repo's own report concedes.

## Corrected pre-release checklist (ordered by leverage)

1. **Unbreak CI first:** commit `debug.keystore.base64` or generate the debug keystore in-workflow (N1). Nothing else matters while `assembleDebug` fails.
2. **Make the Firestore rules test executable:** add a root `package.json` with `@firebase/rules-unit-testing` as a devDependency and a CI job that boots the emulator and runs `firestore.test.js` (N2).
3. **Commit `app/schemas/1.json`…`8.json`** and add a CI check that the schema dir matches the Room version (N3).
4. **Regenerate `AUDIT_REPORT.md` numbers from a real run** or delete the numbers — 93/13/87.89%/81.29%/"6 routes"/"24 chars"/"v1→v6" are all wrong (N4).
5. **Fix the v7→v8 drift** across README.md:3,20,79,135 and the audit report; add an explicit v6→v7 legacy fixture (today v5→v6→v7 is only exercised transitively, and `MIGRATION_6_7` appears solely inside an `addMigrations(...)` list).
6. **Add `.github/dependabot.yml`** and pin actions to commit SHAs.
7. **Per-variant Firebase:** separate debug/release projects, per-variant `google-services.json`, and switch `missingGoogleServicesStrategy` to `FAIL` for release builds.
8. **Decide the package ID before Play submission** — the rename checklist already exists in `docs/INCIDENT_RESPONSE_RUNBOOK.md`; keep the application ID, drop `namespace = "com.example"`.
9. **Add Rust unit tests** or mark `cloud/edge-rust` experimental so `cargo test` means something (N5).
10. **Prune:** strip `public/assets/aistudio/` and run the repo's own `scripts/organize_speedtest_docs.sh` against the 1,308-file docs tree.

## Appendix — commands executed

```bash
git clone --depth 1 https://github.com/Gitinclo/Speed-test- repo-speedtest
node --test --experimental-test-coverage cloud/control-plane/test/*.test.mjs cloud/spend-killswitch/test/*.test.mjs
grep -rho '@Test' app/src/test | wc -l                    # 132 (JVM) + 1 instrumented
grep -rn '#\[test\]' cloud/edge-rust/src/ | wc -l   # 5 (Rust unit tests — my earlier N5 was a false negative)
grep -n 'version = 8\|exportSchema' app/src/main/java/com/example/data/local/PulseNetDatabase.kt
git ls-files | grep -iE 'keystore|jks|base64'                      # only a docs .md
grep -rn 'firestore\|emulator' .github/workflows/                   # no matches
grep -rhoE 'uses: [^ ]+' .github/workflows | sort -u                 # tags only, no SHAs
grep -rn '!!' app/src/main/java                                      # 0 hits
```

---

## Addendum — re-verification after `f3a117e` (2026-12-07 19:45)

**Commit:** `f3a117e2c3a3301f71c867c860978c8d7a2d7503` — *"ci: add Room schema validation to Android CI"* (10 files, +441/−200). Verified in a fresh worktree at `origin/main`.

| Finding | Status | Evidence |
|---|---|---|
| N1 debug keystore | **FIXED** | `keytool` fallback added to `android-ci.yml:60-69` and `16kb_page_alignment_check.yml:40-49`, producing `debug.keystore` at the repo root with alias `androiddebugkey` / password `android` — exactly matching `build.gradle.kts:46-52`. `assembleDebug` can now succeed on a clean checkout. |
| N2 Firestore rules in CI | **FIXED** | New `firestore-rules` job (`android-ci.yml:105-134`): JDK 21 + Node 20, `npm install` in `tests/firestore-rules`, then `firebase emulators:exec --project demo-pulsenet-firestore-test --only firestore "NODE_PATH=./tests/firestore-rules/node_modules node --test firestore.test.js"`. The test file stays at the repo root so `readFileSync('firestore.rules')` still resolves; `firebase.json` declares the same rules path and port 8085 the test dials. |
| N3 direct `v6→v7` coverage | **FIXED** | New test `room migrates v6 database via MIGRATION_6_7 preserving records and creating indexed integration_audit_ledger`: real v6 legacy fixture, `MIGRATION_1_2`…`MIGRATION_5_6` applied, row inserted, then asserts record preservation, an `integration_audit_ledger` append with hash-chain fields, and three index names. Helper renamed `openMigratedV5Database` → `openMigratedV8Database` at every call site. |
| N4 stale documentation | **FIXED** | README / AUDIT_REPORT / AGENTS.md / runbook now state Room `v8`, `133` Android JVM tests across `21` suites, `24` Node tests at `89.95%` line / `85.00%` funcs, `18` OpenAPI paths, `>= 16`-char provision token, and a three-tier Verified / Offline-Tested / External legend. I re-counted on `origin/main`: **133** `@Test` in `app/src/test` (+1 instrumented) — the numbers are correct. |
| Dependabot | **ADDED** | `.github/dependabot.yml`: gradle, github-actions, docker (`/cloud/control-plane`), npm (`/tests/firestore-rules`). |

### New issues introduced by `f3a117e`

**R1 — HIGH: the new Room schema CI gate is unsatisfiable on a clean checkout, so `android-ci.yml` now fails before Gradle runs.**
The gate (`android-ci.yml:72-80`) requires `app/schemas/com.example.data.local.PulseNetDatabase/8.json` to exist, but (a) `app/schemas/` is **not in the git tree** — `git ls-tree -r HEAD | grep app/schemas` returns nothing, it is not gitignored, and it is absent on disk; and (b) the step sits at line 72, *before* the first Gradle invocation at line 83, so KSP has not yet generated the snapshot. On every fresh clone the `verify` job exits at line 77 with `::error::Missing exported Room schema snapshot`. The fix introduced a new red CI to close an old one.
Fix: commit `app/schemas/com.example.data.local.PulseNetDatabase/{7,8}.json` (generate locally, then commit), and move the gate *after* `:app:testDebugUnitTest` so the snapshot can also be regenerated-and-compared.

**R2 — MEDIUM-HIGH: the documentation now asserts artifacts that are not in the repository.**
`README.md:27` states "Exported snapshots committed: `7.json`, `8.json`"; `README.md:69-72` draws `7.json`/`8.json` in the tree; `AGENTS.md:23` lists them; `AUDIT_REPORT.md:23` says the docs were "reconciled … to list the real committed snapshots"; and `AUDIT_REPORT.md:49` records the schema check as exit code `0` with "`7.json` & `8.json` present on disk". None of those files exist in the repository. This is the same self-reported-success pattern the report was written to eliminate.

**R3 — MEDIUM: the repository commits a stale copy of this audit, including a finding I withdrew.**
`public/assets/aistudio/Speed-test-verification-audit_945c60fb.md` is the pre-correction version of this report: it still asserts "the Rust edge module has zero tests" (false — `cloud/edge-rust/src/lib.rs:274-320` has 5 `#[test]` functions) and the older "133 `@Test`" phrasing. It should be replaced with the corrected copy, or dropped — it also lands in the AI-Studio asset bucket flagged for removal.

### Re-run results at `origin/main`

```
$ node --test --experimental-test-coverage cloud/control-plane/test/*.test.mjs cloud/spend-killswitch/test/*.test.mjs
# tests 24   # pass 24   # fail 0
# all files | 89.95% line | 64.50% branch | 85.00% funcs

$ python3 -c 'import yaml; [yaml.safe_load(open(f)) for f in workflows]'
OK  .github/workflows/android-ci.yml
OK  .github/workflows/16kb_page_alignment_check.yml
OK  .github/dependabot.yml
```

Two small deltas vs the docs: branch coverage measures **64.50%** here (docs say `64.45%` — likely Node 20 vs 22 accounting), and the new rules job runs `npm install` with **no lockfile**, so emulator-test dependencies are not reproducible.

### Still open after `f3a117e`

- Workflow actions remain tag-pinned (`actions/checkout@v4` etc.) — Dependabot bumps versions but nothing pins SHAs.
- Per-variant Firebase and a release-time `missingGoogleServicesStrategy = FAIL` remain pre-Play checklist items, not code.
- The ~1,300-file docs tree and the AI-Studio asset folder are retained — now with one more artifact in it.
- The Android compile/test/lint/R8 leg still cannot be executed in this sandbox (no JDK 21 / SDK 36.1); the `133/133` claim is documented but unverified by me.

**Net:** the remediation is real and the two high-severity defects (N1, N2) plus the `v6→v7` coverage gap and the documentation drift are genuinely closed. R1 is the one blocking item — commit the Room schema snapshots and reorder the gate.
