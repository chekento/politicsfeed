#!/usr/bin/env python3
"""Stage a replacement from a reviewed public AU or CA election-authority register."""
import argparse
from datetime import date, datetime
import hashlib
import json
from pathlib import Path
import re
from zoneinfo import ZoneInfo

AU_SOURCE = 'https://www.aec.gov.au/Parties_and_Representatives/Party_Registration/Registered_parties/'
AU_TERMS = 'https://www.aec.gov.au/footer/copyright.htm'
CA_SOURCE = 'https://www.elections.ca/content.aspx?section=pol&dir=par&document=index&lang=e'
CA_TERMS = 'https://www.elections.ca/content.aspx?document=index&lang=e&section=pri'


def clean(value):
    return ' '.join((value or '').split())


def australia(raw):
    data = json.loads(raw.decode('utf-8-sig'))
    info = data['Info']
    if info['Title'].casefold() != 'register of political parties':
        raise ValueError('Unexpected AEC register title')
    epoch = re.fullmatch(r'/Date\((\d{13})\)/', info['GeneratedOn'])
    if epoch is None:
        raise ValueError('Missing AEC document date')
    edition = datetime.fromtimestamp(int(epoch[1]) / 1000, tz=ZoneInfo('Australia/Sydney')).date()

    def entry(row, parent=None):
        identifier = row['id']
        if type(identifier) is not int or identifier < 1:
            raise ValueError('Invalid AEC record ID')
        return {'id': f'au:{identifier}', 'name': clean(row['nameOfParty']),
                'short_name': clean(row.get('abbreviation')) or None,
                'registered_on': datetime.strptime(clean(row['partyRegisterDate']), '%d %B %Y').date().isoformat(),
                'parent_id': parent}

    entries = []
    for group in data['Details']:
        party = entry(group)
        entries.append(party)
        entries.extend(entry(branch, party['id']) for branch in group.get('branches', []))
    return 'federal_with_branches', 'Australian Electoral Commission', AU_SOURCE, AU_TERMS, edition, entries


def canada(raw):
    from lxml import html

    document = html.fromstring(raw)
    index = document.xpath('//h2[a/@href="#a1"]/following-sibling::ul[1]/li/a')
    sections = document.xpath('//h2[@id="a1" or @id="a2"]')
    if len(sections) != 2 or [node.get('id') for node in sections] != ['a1', 'a2']:
        raise ValueError('Missing distinct Elections Canada registered and deregistered sections')
    headings = {}
    for node in sections[0].itersiblings():
        if node is sections[1]:
            break
        for heading in node.xpath('.//h3[@id]'):
            if heading.get('id') in headings:
                raise ValueError('Duplicate party anchor')
            headings[heading.get('id')] = heading
    anchors = [link.get('href', '').removeprefix('#') for link in index]
    if not headings or len(anchors) != len(set(anchors)) or set(anchors) != headings.keys():
        raise ValueError('Elections Canada contents and registered details differ')
    entries = []
    for link, anchor in zip(index, anchors, strict=True):
        heading = headings[anchor]
        name = clean(heading.text_content())
        if name != clean(link.text_content()) or not re.fullmatch(r'[a-zA-Z0-9-]+', anchor):
            raise ValueError('Elections Canada party label or anchor mismatch')
        fields = {}
        for paragraph in heading.getparent().xpath('.//p[span]'):
            label = clean(paragraph.find('span').text_content()).rstrip(':')
            if label in ('Registered', 'Short-form Name'):
                fields[label] = clean(clean(paragraph.text_content())[len(label):].lstrip(':'))
        entries.append({'id': 'ca:' + anchor.lower(), 'name': name,
                        'short_name': fields.get('Short-form Name') or None,
                        'registered_on': date.fromisoformat(fields['Registered']).isoformat(), 'parent_id': None})
    return 'federal', 'Elections Canada', CA_SOURCE, CA_TERMS, None, entries


def stage(country, source_file, checked_on, previously):
    if source_file.stat().st_size > 20 * 1024 * 1024:
        raise ValueError('Source file too large')
    raw = source_file.read_bytes()
    adapter = {'AU': australia, 'CA': canada}[country]
    scope, authority, url, terms_url, edition, entries = adapter(raw)
    if not entries or any(not row['name'] or row['registered_on'] > (edition or checked_on).isoformat() for row in entries):
        raise ValueError('Invalid registrations or source chronology')
    if edition and edition > checked_on:
        raise ValueError('Source edition is newer than the check date')
    if len({row['id'] for row in entries}) != len(entries):
        raise ValueError('Duplicate source record ID')
    registers = previously.get('registers', [])
    previous = next((row for row in registers if row['country'] == country), None)
    edition_on = edition.isoformat() if edition else None
    if previous and (previous['checked_on'] > checked_on.isoformat() or
                     (previous['source']['edition_on'] or '') > (edition_on or '')):
        raise ValueError('Refusing to stage an older register')
    register = {'country': country, 'scope': scope, 'checked_on': checked_on.isoformat(),
                'source': {'authority': authority, 'url': url, 'terms_url': terms_url,
                           'edition_on': edition_on, 'sha256': hashlib.sha256(raw).hexdigest()},
                'entries': entries}
    registers = sorted([row for row in registers if row['country'] != country] + [register], key=lambda row: row['country'])
    return {'schema': 1, 'checked_on': max(row['checked_on'] for row in registers), 'registers': registers}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('country', choices=['AU', 'CA'])
    parser.add_argument('source', type=Path)
    parser.add_argument('--checked-on', type=date.fromisoformat, required=True)
    parser.add_argument('--previous', type=Path)
    args = parser.parse_args()
    previous = json.loads(args.previous.read_text()) if args.previous else {}
    print(json.dumps(stage(args.country, args.source, args.checked_on, previous), ensure_ascii=False, indent=2))
