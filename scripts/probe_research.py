#!/usr/bin/env python3
"""One-pass live availability evidence; network failures are observations, not UI test passes."""
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
import json
from pathlib import Path
import urllib.parse
import urllib.request
from refresh import fetch_source, failure, RestrictedRedirect, LIMIT_BYTES, USER_AGENT

ROOT=Path(__file__).resolve().parents[1]
NEW_IDS={'se-riksdag-bills','se-riksdag-decisions','no-storting-news','dk-folketing-sessions','fi-government-releases'}

def probe_feed(source):
    try:
        articles=fetch_source(source)
        return {'id':source['id'],'url':source['url'],'state':'ok','accepted_metadata_count':len(articles),'sample_publication_dates':[a['published_at'] for a in articles[:3]]}
    except Exception as exc:
        state,error,_=failure(exc)
        return {'id':source['id'],'url':source['url'],'state':state,'error':error,'diagnostic':str(exc)[:200]}

def main():
    checked=dt.datetime.now(dt.timezone.utc).isoformat()
    sources=json.loads((ROOT/'config/sources.json').read_text())['sources']
    with ThreadPoolExecutor(max_workers=4) as pool:
        feed_rows=list(pool.map(probe_feed,[s for s in sources if s['id'] in NEW_IDS]))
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
