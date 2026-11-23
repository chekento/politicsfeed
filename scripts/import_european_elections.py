#!/usr/bin/env python3
"""Import constitutive-session seat figures from the European Parliament's official JSON."""
import argparse
from collections import Counter
from datetime import date
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.request import urlopen

BASE = 'https://results.elections.europa.eu'
DIRECTORY = BASE + '/en/tools/download-datasheets/'
PATH = re.compile(r'/data-sheets/json/(\d{4}-\d{4})/election-results/(groups|[a-z]{2})\.json')
LOCALES = ('de', 'en', 'es', 'fr')


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = set()

    def handle_starttag(self, tag, attrs):
        href = dict(attrs).get('href', '')
        if tag == 'a' and PATH.fullmatch(href):
            self.files.add(href)


def fetch(cache, name, url):
    path = cache / name
    if not path.exists():
        with urlopen(url, timeout=35) as response:
            data = response.read(5_000_001)
        if len(data) > 5_000_000:
            raise ValueError('Source exceeds import limit')
        path.write_bytes(data)
    return path.read_bytes()


def counts(rows):
    result = {}
    for row in rows:
        key, seats = row['id'], row['seatsTotal']
        if key in result or type(seats) is not int or seats < 0:
            raise ValueError(f'Invalid group result {row}')
        result[key] = seats
    return result


def edition(period, files):
    eu = files['eu']
    if eu['status'] != 'CONSTITUTIVE':
        raise ValueError(f'Expected constitutive session for {period}')
    totals = counts(eu['groupDistribution'])
    groups = []
    for group in files['groups']['groups']:
        gid = group['groupId']
        if gid not in totals:
            continue
        text = {r['languageId'].lower(): r for r in group['translations']}
        names = {lang: [text[lang]['groupAcronym'], text[lang]['groupLongName']] for lang in LOCALES}
        groups.append({'id': gid, 'seats': totals[gid], 'names': names})
    delegations = {}
    check = Counter()
    for key, country in files.items():
        if key in ('eu','groups') or country['parentDivision']:
            continue
        summary = country['groupSummary']
        if summary['status'] != 'CONSTITUTIVE':
            raise ValueError(f'Unexpected country edition: {key}')
        seats = counts(summary['groupDistribution'])
        if not seats.keys() <= totals.keys() or sum(seats.values()) != country['seatsTotal']:
            raise ValueError(f'Inconsistent delegation: {period}/{key}')
        iso = {'UK':'GB','EL':'GR'}.get(country['id'],country['id'])
        if iso in delegations:
            raise ValueError(f'Duplicate national result: {iso}')
        delegations[iso] = seats
        check.update(seats)
    if check != Counter(totals) or len(groups) != len(totals) or sum(totals.values()) != eu['seatsTotal']:
        raise ValueError(f'National totals or group labels differ from EU figures: {period}')
    return {'term': period, 'total': eu['seatsTotal'], 'groups': groups, 'countries': delegations}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', required=True, type=Path)
    parser.add_argument('--checked-on', required=True, type=date.fromisoformat)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    links = Links()
    links.feed(fetch(args.cache,'index.html',DIRECTORY).decode())
    grouped = {}
    for path in sorted(links.files):
        period, area = PATH.fullmatch(path).groups()
        raw = fetch(args.cache, f'{period}-{area}.json', BASE+path)
        grouped.setdefault(period,{})[area] = json.loads(raw)
    if not grouped:
        raise ValueError('No European election data found')
    editions = [edition(term, files) for term,files in sorted(grouped.items(), reverse=True)]
    output = {'schema':1,'checked_on':args.checked_on.isoformat(),'source':DIRECTORY,'editions':editions}
    args.output.write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print([(e['term'],len(e['countries']),e['total']) for e in editions])


if __name__ == '__main__':
    main()
