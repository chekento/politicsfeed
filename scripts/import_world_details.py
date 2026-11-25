"""Generate missing project country shapes from the Natural Earth 1:10m archive."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_0_countries.zip'
EDITION = '5.1.1'
SHA256 = 'ce1ac7036499a0edd641fbc093cd209a98f96a49d2eca8480aaacad35138a7f6'


def build(archive):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != SHA256:
        raise ValueError('Archive differs from the reviewed Natural Earth edition')
    with zipfile.ZipFile(archive) as package:
        if package.read('ne_10m_admin_0_countries.VERSION.txt').decode().strip() != EDITION:
            raise ValueError('Unexpected map edition')
    countries = json.loads((ROOT / 'config/countries.json').read_text())['codes']
    base = json.loads((ROOT / 'data/geo/world-110m.geojson').read_text())
    missing = set(countries) - {f['properties']['iso_a2'] for f in base['features']}
    query = 'ISO_A2 IN (' + ','.join(repr(s) for s in sorted(missing)) + ')'
    raw = subprocess.check_output([
        'ogr2ogr', '-f', 'GeoJSON', '-where', query, '-select', 'ISO_A2,NAME',
        '-simplify', '0.0005', '-lco', 'COORDINATE_PRECISION=5',
        '/vsistdout/', '/vsizip/' + str(archive.resolve()), 'ne_10m_admin_0_countries'
    ])
    features = []
    for f in json.loads(raw)['features']:
        code = f['properties']['ISO_A2']
        if f['geometry']['type'] not in ('Polygon', 'MultiPolygon') or not f['geometry']['coordinates']:
            raise ValueError(f'Missing polygon for {code}')
        features.append({'type': 'Feature', 'properties': {'iso_a2': code, 'name': f['properties']['NAME'],
                                                           'detail_scale': '10m'}, 'geometry': f['geometry']})
    if {f['properties']['iso_a2'] for f in features} != missing or len(features) != len(missing):
        raise ValueError('Expected exactly one feature per missing country')
    return {'type': 'FeatureCollection', 'source': SOURCE, 'edition': EDITION,
            'features': sorted(features, key=lambda f: f['properties']['iso_a2'])}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--output', type=Path, default=ROOT / 'data/geo/world-details.geojson')
    args = parser.parse_args()
    args.output.write_text(json.dumps(build(args.archive), ensure_ascii=False, separators=(',', ':'))+'\n')
