#!/usr/bin/env python3
"""Import final BTW2025 kerg2 CSV. Local file input only; blanks stay unknown."""
import argparse
import csv
from datetime import date, datetime
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse/opendata/btw25/csv/kerg2.csv'
STATES = 'SH HH NI HB NW HE RP BW BY SL BE BB MV SN ST TH'.split()
LEVELS = {'Bund': 'country', 'Land': 'state', 'Wahlkreis': 'constituency'}


def number(value):
    if value == '':
        return None
    if not value.isascii() or not value.isdecimal():
        raise ValueError('Invalid non-negative integer')
    return int(value)


def validate(data):
    areas = data['areas']
    by_id = {a['id']: a for a in areas}
    if len(by_id) != 316 or len(areas) != 316:
        raise ValueError('Expected 316 unique areas')
    if {level: sum(a['level'] == level for a in areas) for level in LEVELS.values()} != {
        'country': 1, 'state': 16, 'constituency': 299
    }:
        raise ValueError('Incomplete territorial coverage')
    for area in areas:
        if area['level'] != 'country' and by_id.get(area['parent_id'], {}).get('level') != ('country' if area['level'] == 'state' else 'state'):
            raise ValueError('Invalid parent area')
        if len({p['name'] for p in area['groups']}) != len(area['groups']):
            raise ValueError('Duplicate voting group')
        for index in range(4):
            valid, invalid = area['valid'][index], area['invalid'][index]
            voters, eligible = area['voters'][index // 2], area['eligible'][index // 2]
            if any(type(n) is not int or n < 0 for n in (valid, invalid, voters, eligible)):
                raise ValueError('Invalid turnout counts')
            if valid + invalid != voters or voters > eligible:
                raise ValueError('Voting denominator mismatch')
            if sum(p['votes'][index] or 0 for p in area['groups']) != valid:
                raise ValueError('Group totals differ: ' + area['id'])
        children = [a for a in areas if a['parent_id'] == area['id']]
        if children:
            for key in ('eligible', 'voters', 'valid', 'invalid'):
                for index, expected in enumerate(area[key]):
                    if sum(c[key][index] for c in children) != expected:
                        raise ValueError('Territorial totals differ: ' + area['id'])
            for group in area['groups']:
                if group['type'] != 'Partei':
                    continue
                for index, expected in enumerate(group['votes']):
                    if expected is not None and sum(next((p['votes'][index] or 0 for p in c['groups'] if p['name'] == group['name']), 0) for c in children) != expected:
                        raise ValueError('Party territorial totals differ: ' + area['id'])
    return data


def convert(raw, retrieved_on):
    date.fromisoformat(retrieved_on)
    lines = raw.decode('utf-8-sig').splitlines()
    if len(lines) < 11 or 'Namensnennung' not in lines[1] or 'by-2-0' not in lines[1]:
        raise ValueError('Missing expected open-data licence')
    if lines[4].split(';')[1] != 'Endgültig':
        raise ValueError('Only final results supported')
    as_of = datetime.strptime(' '.join(lines[5].split(';')[1:3]), '%d.%m.%Y %H:%M')
    areas, seen = {}, set()
    for row in csv.DictReader(lines[9:], delimiter=';'):
        if row['Wahlart'] != 'BT' or row['Wahltag'] != '23.02.2025' or row['Gebietsart'] not in LEVELS:
            raise ValueError('Unexpected election or territorial level')
        level, code = LEVELS[row['Gebietsart']], row['Gebietsnummer']
        if level == 'country':
            if code != '99':
                raise ValueError('Unexpected country code')
            area_id, parent = 'DE', None
        elif level == 'state':
            if not code.isdigit() or not 1 <= int(code) <= 16:
                raise ValueError('Invalid state')
            area_id, parent = 'DE-' + STATES[int(code) - 1], 'DE'
        else:
            if not code.isdigit() or not 1 <= int(code) <= 299 or not row['UegGebietsnummer'].isdigit() or not 1 <= int(row['UegGebietsnummer']) <= 16:
                raise ValueError('Invalid constituency')
            area_id, parent = 'DE-WK-' + code.zfill(3), 'DE-' + STATES[int(row['UegGebietsnummer']) - 1]
        area = areas.setdefault(area_id, {'id': area_id, 'name': row['Gebietsname'], 'level': level,
            'code': code, 'parent_id': parent, 'eligible': [None] * 2, 'voters': [None] * 2,
            'valid': [None] * 4, 'invalid': [None] * 4, 'groups': {}})
        if area['name'] != row['Gebietsname'] or area['parent_id'] != parent:
            raise ValueError('Inconsistent area metadata')
        key = (area_id, row['Gruppenart'], row['Gruppenname'], row['Stimme'])
        if key in seen:
            raise ValueError('Duplicate result row')
        seen.add(key)
        current, previous = number(row['Anzahl']), number(row['VorpAnzahl'])
        name = row['Gruppenname']
        if row['Gruppenart'] == 'System-Gruppe' and name != 'Übrige':
            if name in ('Wahlberechtigte', 'Wählende') and row['Stimme'] == '':
                area['eligible' if name == 'Wahlberechtigte' else 'voters'] = [current, previous]
            elif name in ('Gültige', 'Ungültige') and row['Stimme'] in ('1', '2'):
                area['valid' if name == 'Gültige' else 'invalid'][int(row['Stimme']) - 1::2] = [current, previous]
            else:
                raise ValueError('Unknown system row')
        else:
            if row['Gruppenart'] not in ('Partei', 'Einzelbewerber/Wählergruppe', 'System-Gruppe') or row['Stimme'] not in ('1', '2'):
                raise ValueError('Unknown voting group')
            group = area['groups'].setdefault(name, {'name': name, 'type': row['Gruppenart'], 'votes': [None] * 4})
            group['votes'][int(row['Stimme']) - 1::2] = [current, previous]
    for area in areas.values():
        area['groups'] = list(area['groups'].values())
    data = {'schema': 1, 'id': 'DE-BT-2025', 'country': 'DE', 'title': 'Bundestagswahl 2025',
        'election_date': '2025-02-23', 'status': 'final', 'source_as_of': as_of.isoformat(timespec='minutes'),
        'source_timezone': 'Europe/Berlin', 'retrieved_on': retrieved_on,
        'source': {'name': 'Die Bundeswahlleiterin', 'url': SOURCE,
            'page_url': 'https://www.bundeswahlleiterin.de/bundestagswahlen/2025/ergebnisse.html',
            'licence': 'Datenlizenz Deutschland – Namensnennung – Version 2.0',
            'licence_url': 'https://www.govdata.de/dl-de/by-2-0', 'attribution': '© Die Bundeswahlleiterin, Wiesbaden 2025',
            'sha256': hashlib.sha256(raw).hexdigest()},
        'comparison_note': 'Vorperiode 2021 aus der amtlichen 2025-Datei, auf deren Gebietsstand vergleichbar gemacht. Kein eigenständiger Import historischer 2021-Wahlkreise.',
        'vote_columns': ['first', 'second', 'previous_first', 'previous_second'],
        'areas': sorted(areas.values(), key=lambda a: ({'country': 0, 'state': 1, 'constituency': 2}[a['level']], int(a['code'])))}
    return validate(data)


if __name__ == '__main__':
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('csv', type=Path)
    p.add_argument('--retrieved-on', required=True)
    p.add_argument('--output', type=Path, default=ROOT / 'data/elections/btw2025.json')
    args = p.parse_args()
    result = convert(args.csv.read_bytes(), args.retrieved_on)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(result, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
    print(f"Validated {len(result['areas'])} areas; source SHA-256 {result['source']['sha256']}")
