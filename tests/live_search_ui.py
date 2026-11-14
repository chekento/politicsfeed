"""Explicit live lookup: browser/CSP integration with controlled provider responses.

These are deterministic UI tests, not a claim that GDELT is currently reachable.
"""
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'artifacts/visual'
OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8773','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        for width in [360,390,834,1440]:
            page=browser.new_page(viewport={'width':width,'height':900})
            errors=[];calls=[]
            page.on('pageerror',lambda err:errors.append(str(err)))
            def provider(route):
                calls.append(route.request.url)
                route.fulfill(status=200,content_type='application/json',headers={'Access-Control-Allow-Origin':'*'},body=json.dumps({'articles':[
                    {'title':'AI and jobs in parliament','url':'https://news.example.org/ai','seendate':'20261114T120000Z','sourcecountry':'Germany','language':'English'},
                    {'title':'Untrusted scheme','url':'javascript:alert(1)'},
                    {'title':'AI and jobs in parliament','url':'https://news.example.org/ai'},
                ]}))
            page.route('https://api.gdeltproject.org/api/v2/doc/doc?*',provider)
            page.goto('http://127.0.0.1:8773',wait_until='networkidle')
            page.locator('.dash-card').first.wait_for()
            page.evaluate("changeView('news')")
            assert not calls,'Navigation must not call GDELT'
            page.locator('.news-filter-summary').click()
            page.locator('.live-research-summary').click()
            query=page.get_by_role('searchbox',name='Live-Suchbegriffe',exact=True)
            query.fill('"artificial intelligence" jobs')
            page.get_by_label('Landbezug der Live-Recherche',exact=True).select_option('DE')
            page.get_by_label('Zeitraum der Live-Recherche',exact=True).select_option('7d')
            assert not calls,'Editing options must not call GDELT'
            page.get_by_role('button',name='Live bei GDELT suchen',exact=True).click()
            page.wait_for_function("() => document.querySelector('.live-research-status').textContent.includes('1 Treffer')")
            assert len(calls)==1
            assert 'Germany' in calls[0] and 'timespan=7d' in calls[0]
            assert page.locator('.live-research-item').count()==1
            assert page.locator('.live-research-item a').get_attribute('href')=='https://news.example.org/ai'
            assert 'erfasst:' in page.locator('.live-research-item').inner_text()
            page.get_by_role('button',name='Live bei GDELT suchen',exact=True).click()
            assert 'Sitzungs-Cache' in page.locator('.live-research-status').inner_text()
            assert len(calls)==1,'Repeated query should use the five-minute session cache'
            page.evaluate("state.newsFiltersOpen=true;render()")
            assert page.locator('.live-research-item').count()==1,'Results survive ordinary newsroom rerenders'
            assert page.locator('.live-research').evaluate('(el)=>el.open')
            page.evaluate("document.documentElement.dataset.theme='light'")
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),'horizontal overflow'
            page.screenshot(path=str(OUT/f'live-search-{width}.png'),full_page=False)
            page.get_by_role('button',name='Live-Recherche leeren',exact=True).click()
            assert page.locator('.live-research-item').count()==0
            assert not page.locator('.live-research').evaluate('(el)=>el.open')
            page.locator('.live-research-summary').click()
            assert page.get_by_role('searchbox',name='Live-Suchbegriffe',exact=True).input_value()==''
            assert len(calls)==1
            # Rate-limit response is explicit and never retried automatically.
            page.unroute('https://api.gdeltproject.org/api/v2/doc/doc?*',provider)
            limited=[]
            def rate_limit(route):
                limited.append(route.request.url)
                route.fulfill(status=429,headers={'Access-Control-Allow-Origin':'*','Retry-After':'120'},body='')
            page.route('https://api.gdeltproject.org/api/v2/doc/doc?*',rate_limit)
            page.wait_for_timeout(6100)
            page.get_by_role('searchbox',name='Live-Suchbegriffe',exact=True).fill('elections')
            page.get_by_role('button',name='Live bei GDELT suchen',exact=True).click()
            page.wait_for_function("() => document.querySelector('.live-research-status').textContent.includes('begrenzt')")
            assert len(limited)==1
            page.get_by_role('button',name='Live bei GDELT suchen',exact=True).click()
            assert len(limited)==1
            assert not errors,errors
            print(f'Live search {width}px: explicit network, CSP, country/period, cache, safe links, retained state, clear, 429 passed')
            page.close()
        browser.close()
finally:
    server.terminate();server.wait()
