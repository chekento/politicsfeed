#!/usr/bin/env python3
"""Describe the exact APK and the embedded source-asset manifest; no timestamps."""
import argparse
import hashlib
import json
import re
import zipfile
from pathlib import Path


def build_version():
    config = (Path(__file__).resolve().parents[1] / 'android/build.gradle').read_text()
    match = re.search(r"versionName\s+'([0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?)'", config)
    if not match:
        raise ValueError('Missing Android versionName')
    return match.group(1)


def manifest(apk: Path, commit: str):
    if len(commit) != 40 or any(c not in '0123456789abcdef' for c in commit):
        raise ValueError('Expected exact source commit SHA')
    with zipfile.ZipFile(apk) as archive:
        assets = archive.read('assets/politicsfeed/snapshot-manifest.json')
        if not json.loads(assets).get('files'):
            raise ValueError('Missing asset provenance')
        if any(n.startswith('assets/politicsfeed/docs/screenshots/') for n in archive.namelist()):
            raise ValueError('Documentation screenshots were accidentally packaged')
    return {'schema': 1, 'version': build_version(), 'source_commit': commit,
            'apk': apk.name, 'apk_bytes': apk.stat().st_size,
            'apk_sha256': hashlib.sha256(apk.read_bytes()).hexdigest(),
            'asset_manifest_sha256': hashlib.sha256(assets).hexdigest(),
            'toolchain': {'jdk': '17', 'gradle': '8.10.2', 'agp': '8.7.3', 'compile_sdk': 35},
            'signing': 'debug; not a production release-signing identity',
            'sync': 'manual JSON import; optional foreground HTTPS endpoint; no default endpoint'}

if __name__ == '__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--apk',type=Path,required=True)
    parser.add_argument('--commit',required=True);parser.add_argument('--output',type=Path,required=True)
    args=parser.parse_args();args.output.write_text(json.dumps(manifest(args.apk,args.commit),indent=2)+'\n')



