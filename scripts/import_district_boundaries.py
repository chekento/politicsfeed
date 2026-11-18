"""Build the offline district layer from the reviewed BKG VG2500 GeoPackage ZIP."""
import argparse
import datetime as dt
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://daten.gdz.bkg.bund.de/produkte/vg/vg2500/aktuell/vg2500_01-01-2026.utm32s.gpkg.zip'
DIGEST = '8c18868927523583d953140787b12a05bef27d40785fe637904aaebc49d42bac'


def convert(archive, registry, expected_hash, retrieved_on):
    digest = hashlib.sha256(archive.read_bytes()).hexdigest()
    if digest != expected_hash:
        raise ValueError('BKG archive checksum differs from the reviewed edition')
    with zipfile.ZipFile(archive) as package, tempfile.TemporaryDirectory() as folder:
        gpkg = Path(folder) / 'districts.gpkg'
        gpkg.write_bytes(package.read('vg2500/DE_VG2500.gpkg'))
        edition = dt.datetime.strptime(package.read('dokumentation/aktualitaet.txt').decode().strip(), '%d.%m.%Y').date()
        output = subprocess.check_output(['ogr2ogr', '-f', 'GeoJSON', '-t_srs', 'OGC:CRS84',
                                          '-lco', 'COORDINATE_PRECISION=4', '-select', 'AGS',
                                          '/vsistdout/', str(gpkg), 'vg2500_krs'])
    expected = {r['official_code'] for r in registry['nodes'] if r['level'] == 'district'}
    features = []
    for feature in json.loads(output)['features']:
        code = feature['properties']['AGS']
        if code not in expected or feature['geometry']['type'] not in ('Polygon', 'MultiPolygon'):
            raise ValueError(f'Unexpected or duplicate district geometry {code}')
        expected.remove(code)
        features.append({'type': 'Feature', 'properties': {'ags': code}, 'geometry': feature['geometry']})
    if expected:
        raise ValueError(f'Missing district boundaries {sorted(expected)}')
    return {'type': 'FeatureCollection', 'edition': edition.isoformat(), 'retrieved_on': retrieved_on.isoformat(),
            'source_sha256': digest, 'features': sorted(features, key=lambda f: f['properties']['ags'])}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__, epilog='Reviewed ZIP: ' + SOURCE)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--sha256', default=DIGEST)
    parser.add_argument('--retrieved-on', type=dt.date.fromisoformat, required=True)
    parser.add_argument('--output', type=Path, default=ROOT / 'data/geo/germany-districts.geojson')
    args = parser.parse_args()
    data = convert(args.archive, json.loads((ROOT/'config/regions.json').read_text()), args.sha256, args.retrieved_on)
    with tempfile.NamedTemporaryFile('w', dir=args.output.parent, delete=False, encoding='utf-8') as tmp:
        json.dump(data, tmp, ensure_ascii=False, separators=(',', ':'))
        tmp.write('\n')
    Path(tmp.name).replace(args.output)
    # The small companion file lets other screens boot without reading any polygons.
    meta = {k: data[k] for k in ('edition', 'retrieved_on', 'source_sha256')}
    meta_file = args.output.with_suffix('.meta.json')
    meta_file.write_text(json.dumps(meta, indent=2) + '\n', encoding='utf-8')
    print(f"{len(data['features'])} districts • {data['edition']}")
