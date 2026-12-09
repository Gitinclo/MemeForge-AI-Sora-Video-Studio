#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# MemeForge AI & LEO Video Studio - Android Build Automation (APK & AAB)
# ==============================================================================

echo "======================================================================"
echo "Building MemeForge AI Studio - Android APK & AAB Packages"
echo "======================================================================"

# 1. Build Web Assets
echo "[1/4] Compiling Vite production web bundle..."
npm run build
npm run check:bundle

# 2. Verify Capacitor Android project and sync assets
if [ ! -d "android" ]; then
  echo "Error: android/ directory is missing. Run 'npx cap add android' first." >&2
  exit 1
fi

if command -v npx >/dev/null 2>&1 && [ -f "capacitor.config.json" ]; then
  echo "[2/4] Syncing web assets to native Android project..."
  npx cap sync android
fi

# Resolve Gradle executable strictly without swallowing failures
GRADLE_CMD=""
if [ -x "android/gradlew" ]; then
  GRADLE_CMD="./gradlew"
elif [ "${REQUIRE_GRADLE_WRAPPER:-false}" = "true" ]; then
  echo "Error: android/gradlew is required when REQUIRE_GRADLE_WRAPPER=true." >&2
  echo "Run 'cd android && gradle wrapper --gradle-version 8.11.1' and commit android/gradlew + android/gradle/wrapper/." >&2
  exit 1
elif command -v gradle >/dev/null 2>&1; then
  echo "Warning: android/gradlew not found; falling back to system 'gradle' ($(gradle --version | grep -m1 '^Gradle ' || echo 'unknown version'))." >&2
  echo "For reproducible CI builds, commit android/gradlew or set REQUIRE_GRADLE_WRAPPER=true." >&2
  GRADLE_CMD="gradle"
else
  echo "Error: Neither android/gradlew nor system 'gradle' was found." >&2
  exit 1
fi

# 3. Build Debug & Release APKs
echo "[3/4] Compiling Android APKs..."
(
  cd android
  "$GRADLE_CMD" assembleDebug
  "$GRADLE_CMD" assembleRelease
)

# 4. Build Android App Bundle (.aab)
echo "[4/4] Compiling Android App Bundle (.aab)..."
(
  cd android
  "$GRADLE_CMD" bundleRelease
)

echo "======================================================================"
echo "Android build completed cleanly:"
[ -f "android/app/build/outputs/apk/debug/app-debug.apk" ] && echo "  - Debug APK:   android/app/build/outputs/apk/debug/app-debug.apk"
[ -f "android/app/build/outputs/apk/release/app-release.apk" ] && echo "  - Signed APK:  android/app/build/outputs/apk/release/app-release.apk"
[ -f "android/app/build/outputs/apk/release/app-release-unsigned.apk" ] && echo "  - Unsigned APK: android/app/build/outputs/apk/release/app-release-unsigned.apk"
[ -f "android/app/build/outputs/bundle/release/app-release.aab" ] && echo "  - Release AAB: android/app/build/outputs/bundle/release/app-release.aab"
echo "======================================================================"
