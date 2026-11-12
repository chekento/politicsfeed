#!/usr/bin/env bash
# Identical inputs to CI. Requires JDK 17, Gradle 8.10.2 and Android SDK 35.
set -euo pipefail
cd "$(dirname "$0")/.."
gradle --version | rg -q '^Gradle 8\.10\.2$' || { echo 'Gradle 8.10.2 required'; exit 1; }
python3 tests/test_android_packaging.py
python3 scripts/package_android_assets.py
gradle :android:testDebugUnitTest :android:assembleDebug --no-daemon --stacktrace "$@"
