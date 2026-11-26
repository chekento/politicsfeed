#!/usr/bin/env python3
"""PWA must be genuinely packaged, not merely loaded from an online GitHub Pages URL."""
from pathlib import Path
import json
from tempfile import TemporaryDirectory
from unittest.mock import patch
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from package_android_assets import package, REQUIRED

with TemporaryDirectory() as directory:
    output = package(Path(directory) / "www")
    second = package(Path(directory) / "www-second")
    assert (output / "snapshot-manifest.json").read_bytes() == (second / "snapshot-manifest.json").read_bytes(), "Asset manifest must be deterministic"
    assert 'design.css' in json.loads((output / "snapshot-manifest.json").read_text())['files']
    for file in REQUIRED:
        assert (output / file).is_file(), file
    index = (output / "index.html").read_text()
    assert 'src="app.js"' in index
    assert 'src="snapshot-sync.js"' in index
    assert 'src="governments.js"' in index
    assert 'src="news-filter.js"' in index
    assert 'href="styles.css"' in index
    assert (output / 'design.css').exists()
    assert (output / 'design.js').exists()
    assert (output / 'regions.js').exists()
    assert (output / 'profiles.js').exists()
    assert (output / "docs/GOVERNMENTS.md").exists()
    assert not (output / ".github").exists()
    assert not (output / "tests").exists()
    assert not (output / "data/staging").exists(), "Unreviewed staged data must not ship in APK"
    assert not (output / "data/elections/history").exists(), "Historical source snapshots must remain separate from APK"
    assert not (output / "docs/repository").exists()
    assert not (output / "docs/screenshots").exists(), "Documentation screenshots must not inflate the APK"

for protected in [ROOT, ROOT.parent, ROOT / "data", ROOT / "assets", ROOT / "android", ROOT / "tests"]:
    with patch("package_android_assets.shutil.rmtree", side_effect=AssertionError("Unsafe delete attempted")):
        try:
            package(protected)
            raise AssertionError("Source path must never be deleted by packaging")
        except ValueError:
            pass

manifest = (ROOT / "android/src/main/AndroidManifest.xml").read_text()
activity = (ROOT / "android/src/main/java/cloud/kosch/politicsfeed/MainActivity.java").read_text()
assert 'android.permission.INTERNET' in manifest
assert 'setInstanceFollowRedirects(false)' in activity
assert 'SnapshotValidator.validate(bytes)' in activity
assert 'SnapshotValidator.isNewer(candidate' in activity
assert 'checkAutoSyncDue()' in activity
assert 'snapshot-opt-out' in activity
assert 'FOREGROUND_REFRESH_MS' in activity
assert 'AtomicFile' in activity
assert 'request.hasGesture()' in activity
assert 'android.permission.ACCESS_FINE_LOCATION' not in manifest
assert 'android.permission.ACCESS_COARSE_LOCATION' in manifest
assert 'onGeolocationPermissionsShowPrompt' in activity
assert 'requestPermissions(new String[]{Manifest.permission.ACCESS_COARSE_LOCATION}' in activity
assert 'android:allowBackup="false"' in manifest
assert 'WebViewAssetLoader' in activity
assert 'WebView.setWebContentsDebuggingEnabled' in activity
assert 'ACTION_VIEW' in activity
assert 'setAllowFileAccess(false)' in activity
print("Android offline asset packaging, manifest constraints and source-link handoff passed.")

