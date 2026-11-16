#!/usr/bin/env python3
"""Describe the exact APK and the embedded source-asset manifest; no timestamps."""
import argparse
import hashlib
import json
import re
import subprocess
import zipfile
from pathlib import Path


def build_version():
    config = (Path(__file__).resolve().parents[1] / 'android/build.gradle').read_text()
    match = re.search(r"versionName\s+'([0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?)'", config)
    if not match:
        raise ValueError('Missing Android versionName')
    return match.group(1)


def build_identity(variant='alpha'):
    version=build_version()
    config=(Path(__file__).resolve().parents[1]/'android/build.gradle').read_text()
    code=int(re.search(r'versionCode\s+(\d+)',config).group(1))
    application_id='cloud.kosch.politicsfeed'
    if variant=='preview':
        return {'version':version+'-preview','version_code':code,'application_id':application_id+'.preview'}
    if variant=='lab':
        lab_version=re.search(r"if \(labBuild\) versionName '([^']+)'",config)
        lab_code=re.search(r'if \(labBuild\) versionCode (\d+)',config)
        if not lab_version or not lab_code:raise ValueError('Missing Lab build identity')
        return {'version':lab_version.group(1),'version_code':int(lab_code.group(1)),'application_id':application_id+'.lab'}
    if variant!='alpha':raise ValueError('Unknown build variant')
    return {'version':version,'version_code':code,'application_id':application_id}


def manifest(apk: Path, commit: str, variant='alpha', aapt=None):
    if len(commit) != 40 or any(c not in '0123456789abcdef' for c in commit):
        raise ValueError('Expected exact source commit SHA')
    identity=build_identity(variant)
    if variant!='alpha' and not aapt:raise ValueError('Test variants require actual APK identity verification with aapt')
    if aapt:
        badging=subprocess.check_output([str(aapt),'dump','badging',str(apk)],text=True)
        package=re.search(r"^package: name='([^']+)' versionCode='(\d+)' versionName='([^']+)'",badging,re.M)
        if not package or (package[1],int(package[2]),package[3])!=(identity['application_id'],identity['version_code'],identity['version']):
            raise ValueError('APK identity differs from requested build variant')
    with zipfile.ZipFile(apk) as archive:
        assets = archive.read('assets/politicsfeed/snapshot-manifest.json')
        files = json.loads(assets).get('files')
        if not isinstance(files, dict) or not files:
            raise ValueError('Missing asset provenance')
        for name, expected in files.items():
            if not isinstance(name, str) or name.startswith('/') or '..' in name.split('/') or not isinstance(expected, str) or not re.fullmatch('[0-9a-f]{64}', expected):
                raise ValueError('Invalid asset manifest entry')
            try:
                actual = archive.read('assets/politicsfeed/' + name)
            except KeyError as exc:
                raise ValueError('Missing embedded asset: ' + name) from exc
            if hashlib.sha256(actual).hexdigest() != expected:
                raise ValueError('Embedded asset hash mismatch: ' + name)
        if any(n.startswith('assets/politicsfeed/docs/screenshots/') for n in archive.namelist()):
            raise ValueError('Documentation screenshots were accidentally packaged')
    return {'schema': 1, **identity, 'variant':variant, 'source_commit': commit,
            'apk': apk.name, 'apk_bytes': apk.stat().st_size,
            'apk_sha256': hashlib.sha256(apk.read_bytes()).hexdigest(),
            'asset_manifest_sha256': hashlib.sha256(assets).hexdigest(),
            'toolchain': {'jdk': '17', 'gradle': '8.10.2', 'agp': '8.7.3', 'compile_sdk': 35},
            'signing': 'debug; not a production release-signing identity',
            'sync': 'manual JSON import; optional foreground HTTPS endpoint; no default endpoint'}

if __name__ == '__main__':
    parser=argparse.ArgumentParser();parser.add_argument('--apk',type=Path,required=True)
    parser.add_argument('--commit',required=True);parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--variant',choices=('alpha','preview','lab'),default='alpha');parser.add_argument('--aapt',type=Path)
    args=parser.parse_args();args.output.write_text(json.dumps(manifest(args.apk,args.commit,args.variant,args.aapt),indent=2)+'\n')




