# PulseNet RAM & ROM Optimization Plan (Exceeding Google Play Feb 2027 Vitals Policy)

## Goal & Target Benchmarks

Exceed every requirement in the attached Google Play February 2027 Memory & RAM Policy specification across both **RAM (Dynamic RSS + Swap & Background Bitmap Memory)** and **ROM (DEX Code Footprint, APK/AAB Size, Room DB, and Export Cache Storage)**, backed by a live on-device **RAM & ROM Vitals Monitor** and automated verification tests (without LeakCanary APK bloat).

| Policy Pillar | Google Play Feb 2027 Threshold | PulseNet Target (Exceeds Spec) |
| --- | --- | --- |
| **Dynamic RAM (4 GB / 6 GB / 8 GB FG)** | <= 2.0 GB / 2.25 GB / 2.25 GB | **< 90 MB steady-state FG (< 5% of 4 GB budget)** |
| **Dynamic RAM (Background)** | <= 1.0 GB / 1.25 GB / 1.5 GB | **< 45 MB BG via `ComponentCallbacks2` trim & pool eviction** |
| **Background Bitmap Memory** | <= 200 MB (BG) / <= 400 MB (Cached) | **0 MB retained BG Bitmaps** (strict `recycle()` + Canvas vectors) |
| **DEX Code Optimization (R8)** | >= 25% shrink/optimize/obfuscate (> 10 MB DEX) | **R8 Full Mode + Moshi/`kotlin-reflect` removal + log stripping (> 50% shrink & < 10 MB DEX)** |
| **ROM / Storage Footprint** | 16 KB native page alignment + lean APK/data | **Uncompressed 16 KB-aligned `.so`, `en` resource config, zero raster bloat, auto-pruned caches (<= 8 MB / 7 days), WAL checkpoint + DB compaction** |

---

## Architecture & Implementation Workstreams

### 1. Build, DEX & ROM Size Optimization (R8 Full Mode + Dependency Pruning)
- **`gradle.properties`**:
  - Enable `android.enableR8.fullMode=true` and `android.r8.optimizedResourceShrinking=true`.
- **Eliminate `moshi-kotlin` & `kotlin-reflect` (~2.5 MB+ DEX & reflection RAM win)**:
  - Migrate the single Moshi DTO (`CloudflareMetaDto` in `app/src/main/java/com/example/data/network/SpeedTestEngine.kt`) to `@Serializable` using `kotlinx.serialization.json.Json` (already bundled).
  - Comment out `libs.moshi.kotlin` and `libs.moshi.kotlin.codegen` in `app/build.gradle.kts` (preserving protected `signingConfigs` / `signingConfig` untouched).
- **16 KB Native Page Alignment & ROM Resource Shrinking (`app/build.gradle.kts` & `app/proguard-rules.pro`)**:
  - Add `packaging.jniLibs.useLegacyPackaging = false` (zero-copy 16 KB-aligned mmap without double-extracting `.so` files onto ROM) and `defaultConfig.resourceConfigurations += listOf("en")` to strip unused Play Services / Material locale strings from ROM.
  - Tighten `app/proguard-rules.pro`: remove obsolete Moshi rules, keep only necessary `@Serializable`/Room/WorkManager/Billing rules, and add `-assumenosideeffects` to strip `android.util.Log.v/d/i` calls in release builds.
- **Raster ROM & Bitmap RAM Elimination**:
  - Replace the 524 KB raster JPEG `app/src/main/res/drawable/img_empty_telemetry_1795936192295.jpg` (previously decoded into multi-MB ARGB_8888 Bitmap RAM on `HistoryScreen`) with a zero-bitmap Jetpack Compose `Canvas` telemetry radar empty-state graphic and delete the unused 524 KB JPEG file.

### 2. Runtime RAM Trimming, Streaming Guarantees & Zero-Leak Lifecycle
- **Centralized Memory Pressure Controller (`app/src/main/java/com/example/data/system/MemoryAndStorageOptimizer.kt`)**:
  - Tracks runtime memory trim events (`ComponentCallbacks2.TRIM_MEMORY_UI_HIDDEN`, `TRIM_MEMORY_RUNNING_LOW`, `TRIM_MEMORY_BACKGROUND`, `TRIM_MEMORY_COMPLETE`).
  - On background / memory trim:
    1. Evicts idle OkHttp sockets across `SpeedTestEngine` primary, HTTP/1.1, and isolated single-stream connection pools (`connectionPool.evictAll()`).
    2. Clears in-memory transient caches (e.g., `BitmapDownscaler` / AI Vision transient references & bounded sample buffers).
    3. Schedules non-blocking cache pruning and Room WAL checkpointing on `Dispatchers.IO`.
- **`PulseNetApplication.kt` & `MainActivity.kt`**:
  - Implement `onTrimMemory(level: Int)` and `onLowMemory()` delegating to `appContainer.memoryAndStorageOptimizer.onTrimMemory(level)`.
- **Strict Bitmap Recycling & Bounded Streaming**:
  - Audit `PulseNetGeminiRepository.kt` and `AiCopilotViewModel.kt` so every decoded vision `Bitmap` is deterministically recycled in a `try/finally` block immediately after the multimodal call completes (and cap `BitmapDownscaler` to `RGB_565` when no alpha channel is needed, halving pixel RAM from 4 bytes/px to 2 bytes/px!).
  - Audit `SpeedTestEngine.kt` and `SpeedTestViewModel.kt` to guarantee `onCleared()` cancels active speed-test coroutines/sockets cleanly, uses fixed 16 KB–64 KB streaming buffers inside `.use {}` blocks, never uses `GlobalScope`, and avoids any `Activity` context retention.

### 3. Automatic On-Device ROM Hygiene (Cache Pruning & Room DB Compaction)
- **Automated Export Cache Pruning (`SpeedTestShareExporter.kt` & `IspEvidencePdfExporter.kt`)**:
  - Enforce an automatic bounded cache policy on `cacheDir/shared_reports` (and PDF temp directory): prune files older than 7 days and cap total share cache to **8 MB / 15 most-recent files** automatically before new exports and during background maintenance.
- **Automated Room Database Maintenance (`PulseNetDatabase.kt` & `NetworkHealthDao.kt`)**:
  - Preserve **zero breaking schema changes** (stay on Room v7) and preserve append-only compliance for `billing_audit_ledger` and hash-chained `integration_audit_ledger`.
  - Add bounded retention pruning for high-frequency `network_health_logs` (retain latest 500 logs) and run `PRAGMA wal_checkpoint(TRUNCATE)` + `PRAGMA optimize` automatically on background sweeps and on-demand cleanup to reclaim SQLite WAL/ROM pages cleanly.
- **WorkManager Integration (`NetworkMonitorWorker.kt`)**:
  - Piggyback lightweight ROM hygiene (stale cache pruning + health-log retention + WAL checkpoint) onto existing periodic background maintenance without adding extra wakeups or battery drain.

### 4. Live Android Vitals RAM & ROM Compliance Monitor UI
- **Domain Telemetry Models (`app/src/main/java/com/example/domain/diagnostics/MemoryAndStorageModels.kt`)**:
  - Pure deterministic evaluator (`PlayMemoryPolicyEvaluator`) scoring live process memory (`ActivityManager.MemoryInfo`, `Debug.MemoryInfo` Total PSS / Private Dirty / Native Heap / Dalvik Heap, `Runtime` heap) and storage (`APK/ROM code size`, `Room DB + WAL bytes`, `DataStore bytes`, `Export cache bytes`) against Google Play Feb 2027 thresholds for 4 GB / 6 GB / 8 GB tiers.
  - Computes headroom percentages, pass/exceed status badges, last trim level/timestamp, and reclaimed bytes.
- **Diagnostics UI Card (`app/src/main/java/com/example/ui/components/MemoryAndStorageVitalsCard.kt`)**:
  - Dark obsidian telemetry card embedded in `DiagnosticsScreen` (wired cleanly through `DiagnosticsViewModel`) displaying:
    - Live **RAM Footprint** (FG/BG PSS, Java/Native Heap, 0 MB Bitmap status) vs. Play 4 GB / 6 GB / 8 GB limits with headroom bar.
    - Live **ROM Footprint** (Room DB + WAL, DataStore, Share Cache, R8 Full Mode / 16 KB Alignment badges).
    - Interactive **"Refresh Vitals"** and **"Trim RAM & Compact ROM Now"** buttons with `Modifier.testTag(...)` coverage and instant reclaimed-bytes feedback.

### 5. Automated RAM & ROM Verification Suite (Zero LeakCanary Bloat)
- **New Test Suite (`app/src/test/java/com/example/PulseNetMemoryAndStorageOptimizationTest.kt`)**:
  - Verifies `PlayMemoryPolicyEvaluator` compliance thresholds across 4 GB / 6 GB / 8 GB device tiers (FG, BG, Bitmap, and DEX > 25%).
  - Verifies `MemoryAndStorageOptimizer.onTrimMemory(TRIM_MEMORY_UI_HIDDEN)` evicts OkHttp connection pools and updates trim telemetry cleanly.
  - Verifies automatic share-cache LRU & age-based ROM pruning caps disk usage strictly under 8 MB / 15 files.
  - Verifies `BitmapDownscaler` caps max dimensions, uses compact `RGB_565` where opaque (50% RAM reduction), and recycles intermediate bitmaps cleanly.
  - Verifies Room `network_health_logs` retention pruning + WAL checkpoint execution without disturbing `billing_audit_ledger` or `integration_audit_ledger`.
  - Verifies `MemoryAndStorageVitalsCard` Compose UI renders telemetry and triggers manual trim/compact actions cleanly.
- **Full Release & R8 Verification**:
  - Verify `gradle :app:compileDebugKotlin :app:compileReleaseKotlin :app:minifyReleaseWithR8 :app:testDebugUnitTest --console=plain` passes with 0 errors and confirm zero `!!` force-unwraps and untouched `signingConfigs`.
