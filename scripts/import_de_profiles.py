"""Reproduce the DE regional data layer from a reviewed GV-ISys CSV export."""
import csv
import hashlib
import json
from decimal import Decimal
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
CSV_URL = 'https://github.com/aproeger/german-municipalities/blob/aa8c081ab5ce8e408d7e81d6357524d1fae7ee0e/german_municipalities.csv'
BLOB = '9a233e7413b1060493e68a9a515a027686751f62'
POPULATION = 83_467_117

def build(source):
    raw = source.read_bytes()
    if hashlib.sha1(f'blob {len(raw)}\0'.encode() + raw).hexdigest() != BLOB:
        raise ValueError('New data edition needs a new cross-check')
    directory = json.loads((ROOT / 'config/regions.json').read_text())
    municipalities = {n['ars']:n for n in directory['nodes'] if n['level']=='municipality'}
    districts = {n['official_code'] for n in directory['nodes'] if n['level']=='district'}
    values, totals = {}, {}
    seen = set()
    for row in csv.DictReader(raw.decode('utf-8-sig').splitlines()):
        ars = row['ars']
        ags = ars[:5]+ars[-3:]
        if ars in seen or (ags[:5] not in districts and ars not in {'070009999999','130009999998','130009999999'}) or len(ars)!=12 or not ars.isdigit():
            raise ValueError(ars)
        seen.add(ars)
        pop, area = int(row['population']), int(Decimal(row['area_km2'])*100)
        if area<=0 or pop<0:
            raise ValueError('Invalid data')
        if ars in municipalities:
            node = municipalities[ars]
            plz = row['postal_code']
            if (node['official_code']!=ags or node['name'].split(',')[0]!=row['name'].split(',')[0]
                    or len(plz)!=5 or not plz.isdigit() or ags in values):
                raise ValueError('Ambiguous administrative join '+ags)
            values[ags] = [pop, area, plz]
        elif row['type']!='Unincorporated area':
            raise ValueError('Unmatched municipality '+ars)
        # Include unincorporated areas in district/state totals only.
        for key in ['DE',ags[:2]] + ([ags[:5]] if ags[:5] in districts else []):
            entry = totals.setdefault(key,[0,0])
            entry[0] += pop
            entry[1] += area
    if len(values)!=len(municipalities) or totals['DE'][0]!=POPULATION or not districts.issubset(totals):
        raise ValueError('Incomplete edition')
    result = dict(schema=1, population_date='2025-12-31', region_date=directory['defaults']['territorial_date'],
                  source='Statistische Ämter des Bundes und der Länder · GV-ISys, CSV-Aufbereitung Axel Pröger',
                  url=CSV_URL, sha256=hashlib.sha256(raw).hexdigest(), columns=['population','area_ha','admin_postcode'],
                  values=totals | values)
    return result

if __name__ == '__main__':
    data=build(Path(sys.argv[1]))
    (ROOT/'data/de-profiles.json').write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
    print(len(data['values']),data['values']['DE'])
