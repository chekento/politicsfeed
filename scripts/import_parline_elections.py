#!/usr/bin/env python3
"""Build a dated lower/sole chamber archive from complete Parline API pages."""
import argparse
from datetime import date
import json
from pathlib import Path
import re
from urllib.parse import urlencode
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
LICENCE = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
ELECTION_ID = re.compile(r'([A-Z]{2})-LC[0-9]{2}-E[0-9]{8}')


def collection(kind, key, cache):
    records = {}
    page, total, received = 1, None, 0
    while total is None or received < total:
        path = cache / f'{kind}-{page}.json'
        if path.exists():
            data = json.loads(path.read_bytes())
        else:
            query = urlencode({'page[size]': 500, 'page[number]': page})
            with urlopen(f'https://api.data.ipu.org/v1/{kind}/?{query}', timeout=60) as response:
                raw = response.read()
            data = json.loads(raw)
            path.write_bytes(raw)
        meta = data['meta']
        if LICENCE not in meta['licence']['en'] or meta['publisher']['en'] != 'Inter-Parliamentary Union':
            raise ValueError(f'Unexpected source terms in {path}')
        if total is not None and total != meta['total']:
            raise ValueError(f'Source changed during pagination: {path}')
        total = meta['total']
        if not data['data'] or len(data['data']) != meta['row_count']:
            raise ValueError(f'Incomplete page: {path}')
        for row in data['data']:
            if row[key] in records and (kind != 'political_parties' or records[row[key]] != row):
                raise ValueError(f'Duplicate source identifier: {row[key]}')
            records[row[key]] = row
        received += len(data['data'])
        if bool(data.get('links', {}).get('next')) != (received < total) or received > total:
            raise ValueError(f'Incomplete collection: {path}')
        page += 1
    return records


def value(record, key):
    return record['attributes'].get(key, {}).get('value')


def build(elections, parties, countries, as_of):
    latest = {}
    for key, record in elections.items():
        match = ELECTION_ID.fullmatch(key)
        if not match or match[1] not in countries:
            continue
        period = value(record, 'election_date') or {}
        if not period.get('from'):
            continue
        start = date.fromisoformat(period['from'][:10])
        end = date.fromisoformat((period.get('to') or period['from'])[:10])
        if end < start:
            raise ValueError(f'Inverted date range: {key}')
        if end > as_of:
            continue
        country = match[1]
        if country not in latest or (start, end, key) > latest[country][:3]:
            latest[country] = (start, end, key, record)

    output = []
    for country, (start, end, key, record) in sorted(latest.items()):
        rows = []
        for result in value(record, 'seats_per_parties') or []:
            party = parties[result['party']]
            if party['political_party_country'] != country:
                raise ValueError(f'Cross-country party reference in {key}')
            name = ' '.join(party['party_name']['en'].split())
            seats = result.get('total_number_of_seats')
            if seats is not None:
                if not re.fullmatch(r'[0-9]{1,5}', str(seats)):
                    raise ValueError(f'Unexpected seat count in {key}')
                seats = int(seats)
            rows.append({'name': name, 'seats': seats})
        note = (value(record, 'elected_note') or {}).get('en') or ''
        row = {'country': country, 'id': key, 'start': start.isoformat(), 'end': end.isoformat(),
               'rows': rows, 'provisional': bool(re.match(r'\s*(?:Unofficial|(?:Official )?provisional|Preliminary) results\b', note, re.I))}
        output.append(row)
    return {'schema': 1, 'checked_on': as_of.isoformat(), 'publisher': 'Inter-Parliamentary Union',
            'licence': LICENCE, 'records': output}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True, help='New directory per source edition')
    parser.add_argument('--as-of', type=date.fromisoformat, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    countries = json.loads((ROOT / 'config/countries.json').read_text())['codes']
    archive = build(collection('elections', 'id', args.cache),
                    collection('political_parties', 'political_party_code', args.cache), countries, args.as_of)
    raw = json.dumps(archive, ensure_ascii=False, indent=2) + '\n'
    args.output.write_text(raw, encoding='utf-8')
    print(f"{len(archive['records'])} country reports, {sum(any(r['seats'] is not None for r in e['rows']) for e in archive['records'])} with seat numbers")


if __name__ == '__main__':
    main()
