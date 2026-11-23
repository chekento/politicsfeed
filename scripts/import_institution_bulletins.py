#!/usr/bin/env python3
"""Replace one body's press-list snapshot from its official public index (lxml)."""
import argparse
from datetime import date, datetime
import json
from pathlib import Path
import tempfile
from urllib.parse import urljoin, urlsplit
from lxml import html

ROOT = Path(__file__).resolve().parents[1]
SOURCES = {
    'nato-pa': ('https://www.nato-pa.int/news', '//div[time and h2 and a]', 'h2','time','a/@href'),
    'pace': ('https://pace.coe.int/en/news', '//a[starts-with(@href,"/news/") and h5]', 'h5','p[@class="category"]','@href'),
}


def extract(body, source, edition):
    url, selector, title_selector, date_selector, link_selector = SOURCES[body]
    if len(source) > 2_000_000:
        raise ValueError('Press index exceeds size budget')
    rows = {}
    for node in html.fromstring(source).xpath(selector):
        title = ' '.join(node.xpath(title_selector)[0].text_content().split())
        raw_date = node.xpath(date_selector)[0].text_content().strip()
        if body == 'pace':
            published = datetime.strptime(raw_date[:10], '%d/%m/%Y').date()
        else:
            published = datetime.strptime(raw_date, '%d %B %Y').date()
        href = urljoin(url,node.xpath(link_selector)[0])
        parsed = urlsplit(href)
        if (parsed.scheme != 'https' or parsed.netloc != urlsplit(url).netloc
                or not parsed.path.startswith('/news/') or not (0 < len(title) <= 350) or published > edition):
            raise ValueError('Unexpected press index record')
        if body == 'pace':
            href = urljoin('https://pace.coe.int/en/',parsed.path.lstrip('/'))
        rows[href] = dict(body=body, date=published.isoformat(), title=title, url=href)
    if not 1 <= len(rows) <= 150:
        raise ValueError('Unexpected number of press releases')
    return list(rows.values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--body',required=True,choices=SOURCES)
    parser.add_argument('--html',required=True,type=Path,help='Downloaded official press index')
    parser.add_argument('--edition',type=date.fromisoformat,required=True)
    parser.add_argument('--directory',type=Path,default=ROOT/'data/elections/institutions.json')
    args = parser.parse_args()
    directory = json.loads(args.directory.read_bytes())
    if args.edition < date.fromisoformat(directory['checked_on']):
        raise ValueError('Older edition refused')
    news = extract(args.body,args.html.read_bytes(),args.edition)
    directory['bulletins'] = [r for r in directory['bulletins'] if r['body']!=args.body]+news
    directory['checked_on'] = args.edition.isoformat()
    with tempfile.NamedTemporaryFile(mode='w',encoding='utf-8',dir=args.directory.parent,delete=False) as temp:
        json.dump(directory,temp,indent=2,ensure_ascii=False)
        temp.write('\n')
    Path(temp.name).replace(args.directory)
    print(f'{len(news)} linked press releases for {args.body}')


if __name__=='__main__':
    main()
