#!/usr/bin/env python3
"""Build chamber profiles for a dated Parline edition, excluding former upper houses."""
import argparse
from datetime import date
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

from import_parline_elections import collection, LICENCE, ROOT


def observation(record, key, day):
    field = record['attributes'].get(key, [])
    rows = field if isinstance(field, list) else [field]
    matching = [r for r in rows if (r.get('date_from') or '') <= day and
                all(not r.get(end) or r[end] >= day for end in ('date_to', 'date_valid_until'))]
    if len(matching) > 1:
        raise ValueError(f'Ambiguous {key} interval for {record["id"]}')
    return matching[0] if matching else {}


def urls(record, field, day):
    found = []
    for link in observation(record, field, day).get('value') or []:
        url = (link.get('url') or '').strip()
        parsed = urlsplit(url)
        if (parsed.scheme == 'https' and parsed.hostname and not parsed.username and not parsed.password
                and parsed.port in (443, None) and not re.search(r'\s', url) and url not in found):
            found.append(url)
    return found


def build(parliaments, chambers, countries, day):
    profiles = {}
    for code, parliament in sorted(parliaments.items()):
        if code not in countries:
            continue
        structure = (observation(parliament, 'structure_of_parliament', day).get('value') or {}).get('term')
        suspended = observation(parliament, 'is_suspended_parliament', day).get('value')
        if structure not in ('unicameral', 'bicameral') or type(suspended) is not bool:
            raise ValueError(f'Unresolved parliamentary structure for {code}')
        profiles[code] = {'structure': structure, 'suspended': suspended, 'chambers': []}
    for key, chamber in sorted(chambers.items()):
        match = re.fullmatch(r'([A-Z]{2})-(LC|UC)[0-9]{2}', key)
        if not match or match[1] != observation(chamber, 'parliament', day).get('value'):
            raise ValueError(f'Unresolved chamber identity {key}')
        code, kind = match.groups()
        profile = profiles.get(code)
        if not profile or (kind == 'UC' and profile['structure'] == 'unicameral'):
            continue
        name = observation(chamber, 'chamber_name_full', day).get('value') or {}
        suspended = observation(chamber, 'is_suspended_chamber', day).get('value')
        size = observation(chamber, 'current_members_number', day)
        count = size.get('value')
        if not name.get('en') or type(suspended) is not bool or (count is not None and
                (type(count) is not int or count < 0)):
            raise ValueError(f'Invalid chamber profile {key}')
        item = {'id': key, 'name': {lang: name[lang] for lang in ('en', 'fr') if name.get(lang)},
                'suspended': suspended, 'members': count, 'members_from': size.get('date_from') or None,
                'websites': urls(chamber, 'parliamentary_website_url', day),
                'directories': urls(chamber, 'members_list_url', day)}
        profile['chambers'].append(item)
    for code, profile in profiles.items():
        expected = ['LC'] if profile['structure'] == 'unicameral' else ['LC', 'UC']
        if [c['id'][3:5] for c in profile['chambers']] != expected:
            raise ValueError(f'Chamber structure mismatch for {code}')
    return {'schema': 1, 'checked_on': day, 'publisher': 'Inter-Parliamentary Union',
            'licence': LICENCE, 'profiles': profiles}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache', type=Path, required=True)
    parser.add_argument('--as-of', type=date.fromisoformat, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    codes = json.loads((ROOT / 'config/countries.json').read_text())['codes']
    data = build(collection('parliaments', 'id', args.cache), collection('chambers', 'id', args.cache),
                 codes, args.as_of.isoformat())
    args.output.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
