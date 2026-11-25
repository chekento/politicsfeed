"""Generate missing project country shapes from reviewed Natural Earth and geoBoundaries editions."""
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


VATICAN_SOURCE = 'https://media.githubusercontent.com/media/wmgeolab/geoBoundaries/9469f09/releaseData/gbOpen/VAT/ADM0/geoBoundaries-VAT-ADM0.geojson'
VATICAN_SHA256 = '7deb521dbc378d5bce40dda500caca3addc1adcaea0d56658f4121a13bad7def'


def vatican_outline(path):
    raw = path.read_bytes()
    if hashlib.sha256(raw).hexdigest() != VATICAN_SHA256:
        raise ValueError('Unexpected geoBoundaries Vatican edition')
    feature, = json.loads(raw)['features']
    geometry = feature['geometry']
    if feature['properties']['shapeISO'] != 'VAT' or geometry['type'] != 'Polygon':
        raise ValueError('Expected the Vatican City boundary')
    rings = [[[round(lon, 5), round(lat, 5)] for lon, lat in ring] for ring in geometry['coordinates']]
    return {'type': 'Polygon', 'coordinates': rings}


def build(archive, vatican):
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
    for f in features:
        if f['properties']['iso_a2'] == 'VA':
            f['geometry'] = vatican_outline(vatican)
            f['properties'].update(detail_scale='ADM0', source=VATICAN_SOURCE, source_year=2017,
                                   attribution='geoBoundaries gbOpen / Wikimedia Commons')
    if {f['properties']['iso_a2'] for f in features} != missing or len(features) != len(missing):
        raise ValueError('Expected exactly one feature per missing country')
    return {'type': 'FeatureCollection', 'source': SOURCE, 'edition': EDITION,
            'features': sorted(features, key=lambda f: f['properties']['iso_a2'])}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    parser.add_argument('--vatican', type=Path, required=True, help='Pinned geoBoundaries VAT ADM0 GeoJSON')
    parser.add_argument('--output', type=Path, default=ROOT / 'data/geo/world-details.geojson')
    args = parser.parse_args()
    args.output.write_text(json.dumps(build(args.archive, args.vatican), ensure_ascii=False, separators=(',', ':'))+'\n')
