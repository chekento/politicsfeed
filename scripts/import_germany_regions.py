#!/usr/bin/env python3
"""Import official administrative names/codes, never addresses or population.

Download the explicitly reusable Statistikportal address directory separately.
Only the CLI needs openpyxl. The pinned checksum prevents unnoticed edition drift.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://www.statistikportal.de/de/veroeffentlichungen/anschriftenverzeichnis'
DOWNLOAD = 'https://www.statistikportal.de/sites/default/files/2026-05/20260131_Anschriften_der_Gemeinde_und_Stadtverwaltungen.xlsx'
SHA256 = '0d8dbd9e033e50460be43e6976b8e88a80d7e56580063ed1d610220055598eb7'
STATES = 'SH HH NI HB NW HE RP BW BY SL BE BB MV SN ST TH'.split()
NAMES = ['Schleswig-Holstein', 'Hamburg', 'Niedersachsen', 'Bremen', 'Nordrhein-Westfalen', 'Hessen', 'Rheinland-Pfalz', 'Baden-Württemberg', 'Bayern', 'Saarland', 'Berlin', 'Brandenburg', 'Mecklenburg-Vorpommern', 'Sachsen', 'Sachsen-Anhalt', 'Thüringen']


def build(rows):
    groups = {10: {}, 40: {}, 60: {}}
    duplicates = excluded = 0
    for row in rows:
        if row[2] not in groups:
            continue
        kind, ars, ags, name = row[2], str(row[5] or ''), str(row[6] or ''), str(row[7] or '').strip()
        if kind == 60 and str(row[3]) in ('65', '66'):
            excluded += 1
            continue
        code = ags if kind == 60 else ars
        if not re.fullmatch(r'\d{' + str({10: 2, 40: 5, 60: 8}[kind]) + r'}', code) or not name:
            raise ValueError('Missing/invalid administrative code or name')
        record = (name, ars)
        if code in groups[kind]:
            if groups[kind][code] != record:
                raise ValueError('Conflicting duplicate administrative code: ' + code)
            duplicates += 1
        groups[kind][code] = record
    nodes = [dict(id='DE', parent_id=None, name='Deutschland', level='country', feed_region='DE')]
    for code, (name, ars) in sorted(groups[10].items()):
        state = STATES[int(code)-1]
        nodes.append(dict(id='DE-'+state, parent_id='DE', name=NAMES[int(code)-1], level='state', official_code=code, feed_region=state))
    for code, (name, ars) in sorted(groups[40].items()):
        if code[:2] not in groups[10]:
            raise ValueError('District without state')
        nodes.append(dict(id='DE-'+code, parent_id='DE-'+STATES[int(code[:2])-1], name=name, level='district', official_code=code, feed_region='STORMARN' if code == '01062' else 'DE-'+code))
    for code, (name, ars) in sorted(groups[60].items()):
        if code[:5] not in groups[40] or not re.fullmatch(r'\d{12}', ars) or ars[:5] != code[:5] or ars[-3:] != code[-3:]:
            raise ValueError('Municipality without district or invalid ARS')
        nodes.append(dict(id='DE-'+code, parent_id='DE-'+code[:5], name=name, level='municipality', official_code=code, ars=ars, feed_region='AHRENSBURG' if code == '01062001' else 'DE-'+code))
    # Previously reviewed institutional links remain independent of this import.
    institutional = {'DE-01062': 'https://www.kreis-stormarn.de/kreis/ausschuesse/index.html',
                     'DE-01062001': 'https://www.ahrensburg.de/Politik/Stadtvertretung/'}
    for node in nodes:
        if node['id'] in institutional:
            node['institution_url'] = institutional[node['id']]
    return dict(schema=2, scope_note='Amtliches Verzeichnis vom 31.01.2026; keine Zusicherung des heutigen Gebietsstands oder lokaler RSS-Abdeckung. Vereinfachte Kette Land → Bundesland → Kreis → Gemeinde; Zwischenverbände entfallen. Keine voreingestellte Wohnregion.',
                defaults=dict(country='DE', status='officially_confirmed', checked_on='2026-11-16', territorial_date='2026-01-31', source_url=SOURCE),
                provenance=dict(publisher='Statistische Ämter des Bundes und der Länder', dataset_date='2026-01-31', downloaded_on='2026-11-16', download_url=DOWNLOAD, sha256=SHA256, attribution='Quelle: Statistische Ämter des Bundes und der Länder, Anschriftenverzeichnis, Stand 31.01.2026.', reuse='Vervielfältigung und Verbreitung bei Quellenangabe gestattet.', duplicate_rows_merged=duplicates, non_municipal_rows_excluded=excluded), nodes=nodes)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', type=Path, required=True)
    parser.add_argument('--output', type=Path, default=ROOT/'config/regions.json')
    args = parser.parse_args()
    if hashlib.sha256(args.input.read_bytes()).hexdigest() != SHA256:
        raise SystemExit('Unexpected source checksum; review a new edition before importing')
    import openpyxl
    book = openpyxl.load_workbook(args.input, read_only=True, data_only=True)
    try:
        data = build(book['Anschriften_31_01_2026'].iter_rows(min_row=7, values_only=True))
    finally:
        book.close()
    counts = {level: sum(n['level'] == level for n in data['nodes']) for level in ('state', 'district', 'municipality')}
    if counts != dict(state=16, district=401, municipality=10747):
        raise SystemExit('Unexpected official edition counts: ' + str(counts))
    args.output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':'))+'\n', encoding='utf-8')
    print(counts)


if __name__ == '__main__':
    main()
