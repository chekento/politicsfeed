#!/usr/bin/env python3
"""One-pass live availability evidence; network failures are observations, not UI test passes."""
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
import json
from pathlib import Path
import time
import urllib.parse
import urllib.request
from refresh import fetch_source, failure, RestrictedRedirect, LIMIT_BYTES, USER_AGENT

ROOT=Path(__file__).resolve().parents[1]
NEW_IDS={'se-riksdag-bills','se-riksdag-decisions','no-storting-news','dk-folketing-sessions','fi-government-releases'}

def probe_feed(source):
    try:
        articles=fetch_source(source)
        return {'id':source['id'],'url':source['url'],'state':'ok' if articles else 'empty','accepted_metadata_count':len(articles),'sample_publication_dates':[a['published_at'] for a in articles[:3]]}
    except Exception as exc:
        state,error,_=failure(exc)
        return {'id':source['id'],'url':source['url'],'state':state,'error':error,'diagnostic':str(exc)[:200]}

def probe_publishers(sources, budget=110, probe=probe_feed):
    """One sequential queue per feed host. Respect refusals and bounded CI time."""
    deadline = time.monotonic() + budget
    groups = {}
    for source in sources:
        if source.get('enabled') and (source.get('country') == 'DE' or source['id'] in NEW_IDS):
            groups.setdefault(urllib.parse.urlsplit(source['url']).hostname, []).append(source)

    def visit(group):
        held = None
        rows = []
        for source in group:
            if time.monotonic() >= deadline:
                held = 'time_budget'
            if held:
                row = dict(id=source['id'], url=source['url'], state='not_checked', error=held)
            else:
                row = probe(source)
                if row.get('error') in {'HTTP 401','HTTP 403','HTTP 429','HTTP 451'}:
                    held = 'host_backoff'
                elif len(group) > 1:
                    time.sleep(.2)
            row['country'] = source.get('country')
            rows.append(row)
        return rows

    # Start long queues first to avoid holding up many small publishers.
    with ThreadPoolExecutor(max_workers=4) as pool:
        return [r for batch in pool.map(visit, sorted(groups.values(),key=len,reverse=True)) for r in batch]


def main():
    checked=dt.datetime.now(dt.timezone.utc).isoformat()
    sources=json.loads((ROOT/'config/sources.json').read_text())['sources']
    feed_rows=probe_publishers(sources)
    germany=[row for row in feed_rows if row['country']=='DE']
    counts={state:sum(row['state']==state for row in germany) for state in sorted({r['state'] for r in germany})}
    print('DE RSS probe', json.dumps({'total':len(germany),'counts':counts},sort_keys=True))
    for row in germany:
        print('DE feed',row['id'],row['state'],row.get('accepted_metadata_count',0),row.get('error','-'))
    endpoint='https://api.gdeltproject.org/api/v2/doc/doc'
    query=urllib.parse.urlencode({'query':'parliament','mode':'artlist','format':'json','maxrecords':'5','timespan':'24h','sort':'datedesc'})
    live={'endpoint':endpoint,'query':'parliament','state':'not_checked'}
    try:
        opener=urllib.request.build_opener(RestrictedRedirect(['api.gdeltproject.org']))
        req=urllib.request.Request(endpoint+'?'+query,headers={'User-Agent':USER_AGENT,'Accept':'application/json'})
        with opener.open(req,timeout=20) as res:
            body=res.read(LIMIT_BYTES+1)
        if len(body)>LIMIT_BYTES:raise ValueError('Response exceeds limit')
        payload=json.loads(body)
        if not isinstance(payload,dict) or not isinstance(payload.get('articles'),list):raise ValueError('Not an article list')
        live.update(state='ok',returned_metadata_count=len(payload['articles']))
    except Exception as exc:
        state,error,_=failure(exc);live.update(state=state,error=error)
    result={'checked_at':checked,'method':'One request per endpoint; no retries, proxy bypass or article retrieval. Availability does not validate content or rights.','feeds':feed_rows,'gdelt':live}
    output=ROOT/'artifacts/research-probe.json';output.parent.mkdir(exist_ok=True);output.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps(result,ensure_ascii=False,indent=2))

if __name__=='__main__':main()
