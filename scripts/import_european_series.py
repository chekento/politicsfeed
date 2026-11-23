#!/usr/bin/env python3
"""Build the European election turnout, representation and national list archive."""
import argparse
from datetime import date
import json
from pathlib import Path
from import_european_elections import BASE, DIRECTORY, Links, PATH, fetch


def iso(code):
    return {'UK': 'GB', 'EL': 'GR'}.get(code, code)


def percentage(value):
    if type(value) not in (float, int) or not 0 <= value <= 100:
        raise ValueError(f'Unexpected percentage: {value}')
    return value


def turnout(years):
    result, provisional = {}, {}
    for row in years:
        year = row['yearId']
        values = row['turnoutByYear']
        observations = {}
        for entry in values['turnoutByCountry']:
            code = iso(entry['countryId'])
            if code in observations or entry['status'] not in ('FINAL', 'PROVISIONAL'):
                raise ValueError(f'Unexpected country turnout for {year}/{code}')
            if entry['status'] == 'PROVISIONAL':
                provisional.setdefault(year, []).append(code)
            observations[code] = percentage(entry['percent'])
        eu = values['turnoutEU']
        if eu is not None:
            if eu['status'] not in ('FINAL', 'PROVISIONAL'):
                raise ValueError(f'Unexpected EU turnout for {year}')
            if eu['status'] == 'PROVISIONAL':
                provisional.setdefault(year, []).append('EU')
            observations['EU'] = percentage(eu['percent'])
        if year in result or not observations:
            raise ValueError(f'Duplicate or empty turnout year {year}')
        result[year] = observations
    return result, provisional


def representation(row):
    if row['status'] != 'CONSTITUTIVE':
        raise ValueError('Unexpected representation reference date')
    data = row['percent']
    parts = {key: None if data[key] is None else percentage(data[key]) for key in ('men', 'women', 'x')}
    if abs(sum(p or 0 for p in parts.values()) - 100) > 1:
        raise ValueError('Inconsistent representation percentages')
    return parts


def national_lists(country, candidates):
    summary = country['partySummary']
    if (summary['breakdownByPartyHeader']['status'] != 'CONSTITUTIVE'
            or summary['resultsByPartyHeader']['status'] not in ('FINAL', 'OFFICIAL')):
        raise ValueError(f'Unexpected national result status for {country["id"]}')
    labels = {c['candidateId']: c for c in candidates}
    rows = []
    for record in summary['seatsByParty']:
        label = labels[record['id']]
        seats = record['seatsTotal']
        if type(seats) is not int or seats < 0 or record['type'] != label['candidateType']:
            raise ValueError('Invalid national list')
        name = label['candidateLongName'] or label['candidateAcronym']
        if not name:
            raise ValueError('Missing list name')
        row = {'id': record['id'], 'label': label['candidateAcronym'] or name, 'seats': seats,
               'votes': None if record['votesPercent'] is None else percentage(record['votesPercent'])}
        if name != row['label']:
            row['name'] = name
        if record['type'] == 'COALITION':
            row['coalition'] = True
        rows.append(row)
    if len({r['id'] for r in rows}) != len(rows) or sum(r['seats'] for r in rows) != country['seatsTotal']:
        raise ValueError(f'National list seats differ from delegation for {country["id"]}')
    return rows


def build(cache, checked):
    links = Links()
    links.feed(fetch(cache, 'index.html', DIRECTORY).decode())
    by_term = {}
    for url in sorted(links.files):
        term, code = PATH.fullmatch(url).groups()
        if code not in ('groups', 'eu'):
            by_term.setdefault(term, []).append((code, url))
    if not by_term:
        raise ValueError('Missing election periods')
    def load(name, url):
        return json.loads(fetch(cache, name, BASE + url))
    years, provisional = turnout(load('turnout.json', '/data-sheets/json/turnout.json')['years'])
    terms = {}
    for term, countries in sorted(by_term.items()):
        def term_file(name):
            return load(f'{term}-{name}.json', f'/data-sheets/json/{term}/election-results/{name}.json')
        labels = {r['countryId']: r['candidates'] for r in term_file('parties')['countries']}
        balance = term_file('gender-balance')
        national = {}
        for code, url in countries:
            country = load(f'{term}-{code}.json', url)
            if country['parentDivision']:
                continue
            national[iso(country['id'])] = national_lists(country, labels[country['id']])
        ratios = {iso(row['countryId']): representation(row) for row in balance['genderBalanceByCountry']
                  if iso(row['countryId']) in national}
        ratios['EU'] = representation(balance['genderBalanceEU'])
        if set(ratios) != set(years[term[:4]]) or set(national) != set(ratios) - {'EU'}:
            raise ValueError(f'Country coverage mismatch in {term}')
        terms[term] = {'lists': national, 'representation': ratios}
    return {'schema': 1, 'checked_on': checked.isoformat(), 'source': DIRECTORY, 'turnout': years, 'provisional': provisional, 'terms': terms}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True)
    parser.add_argument('--checked-on', type=date.fromisoformat, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    data = build(args.cache, args.checked_on)
    args.output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8')
