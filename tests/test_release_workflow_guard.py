"""Release workflow guard: test authorization, version consistency and quota safety.

This is a static contract test; it does not replace the Android build,
actual GitHub release signing/asset verification or a real-device trial.
"""
from pathlib import Path
import re

ROOT=Path(__file__).resolve().parents[1]
android=(ROOT/".github/workflows/android-debug.yml").read_text(encoding="utf-8")
research=(ROOT/".github/workflows/research-probe.yml").read_text(encoding="utf-8")
gradle=(ROOT/"android/build.gradle").read_text(encoding="utf-8")
release_tests=(ROOT/"tests/test_release_manifest.py").read_text(encoding="utf-8")
notes=(ROOT/"android/RELEASE-NOTES.md").read_text(encoding="utf-8")
version=re.search(r"versionName\s+'([0-9.]+-alpha)'",gradle)
code=re.search(r"versionCode\s+(\d+)",gradle)
assert version and code and code.group(1)=="26" and version.group(1)=="0.1.26-alpha"
name=version.group(1)
assert f"PoliticsFeed-{name}-debug.apk" in android
assert f'TAG="v{name}"' in android
assert f"'{name}'" in release_tests
assert "0.1.26 Alpha" in notes
assert "publish_release:" in android and "default: false" in android
assert "github.event_name == 'workflow_dispatch' && inputs.publish_release == true && github.ref == 'refs/heads/main'" in android
assert "needs: build" in android
build,release=android.split("\n  prerelease:",1)
assert "contents: read" in build and "contents: write" not in build
assert "contents: write" in release
assert "actions/upload-artifact@" not in android and "actions/download-artifact@" not in android
assert "gh release create" in release and "gh release upload" in release
assert "gh release download v0.1.18-alpha" in release
assert 'cmp "$RUNNER_TEMP/base-cert.txt" "$RUNNER_TEMP/new-cert.txt"' in release
assert 'gh api "repos/$GITHUB_REPOSITORY/git/ref/tags/$TAG"' in release
assert "python3 scripts/release_manifest.py" in release and "sha256sum" in release
assert "publish_gallery" not in android
assert "upload_evidence:" in research and "default: false" in research
assert "if: github.event_name == 'workflow_dispatch' && inputs.upload_evidence == true" in research
print("0.1.26 release guards verified: explicit main-only approval, signing baseline, no Actions artifact dependency.")
