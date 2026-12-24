"""Public user journeys of the local atlas. No third-party requests."""
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import json
import os
import re
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
rss_count=sum(s["enabled"] and s["country"]=="DE" and s.get("format")!="aw-polls" for s in json.loads((ROOT/"config/sources.json").read_text())["sources"])
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=str(ROOT))) as server,sync_playwright() as pw:
    Thread(target=server.serve_forever,daemon=True).start()
    url='http://127.0.0.1:'+str(server.server_port)
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    for width in (320,390,834,1366):
        page=browser.new_page(locale="de-DE",viewport={'width':width,'height':865},has_touch=True)
        page.set_default_timeout(6500)
        errors=[];offsite=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('request',lambda r:offsite.append(r.url) if r.url.startswith("http") and not r.url.startswith(url+'/') else None)
        page.goto(url,wait_until='networkidle')
        assert page.locator('.dash-card-value').evaluate_all(
            'values=>values.every(el=>el.clientHeight<parseFloat(getComputedStyle(el).lineHeight)*1.5)')
        assert page.locator('.dash-card').evaluate_all('''cards=>cards.length===4 && cards.every(card=>{
            const [label,value,icon]=['label','value','icon'].map(id=>card.querySelector('.dash-card-'+id).getBoundingClientRect());
            const separate=(a,b)=>a.bottom<=b.top+.5 || b.bottom<=a.top+.5 || a.right<=b.left+.5 || b.right<=a.left+.5;
            return separate(label,value)&&separate(icon,value)&&separate(icon,label);
        })'''),width
        page.locator('.de-explore').click()
        area=page.locator('.district-map')
        expect(area.locator('[data-shade]')).to_have_count(406)
        page.locator('[data-map-metric="area"]').click()
        expect(area.locator('[data-id="01062"]')).to_have_attribute('aria-label',re.compile('.*km²$'))
        area.locator('.atlas-max').click()
        dialog=page.locator('.atlas-full')
        expect(dialog).to_be_visible()
        svg=dialog.locator('.geo-map'); initial=svg.get_attribute('viewBox')
        svg.hover();page.mouse.wheel(0,-120)
        page.wait_for_timeout(160)
        assert svg.get_attribute('viewBox')!=initial
        before=float(svg.get_attribute('viewBox').split()[2])
        cdp=page.context.new_cdp_session(page)
        rect=svg.bounding_box()
        def pinch(event,spread):
            points=[dict(x=rect['x']+rect['width']/2+n*spread,
                         y=rect['y']+rect['height']/2,id=n+2) for n in (-1,1)] if spread else []
            cdp.send('Input.dispatchTouchEvent',dict(type=event,touchPoints=points))
        pinch('touchStart',22)
        pinch('touchMove',42)
        pinch('touchMove',62)
        pinch('touchEnd',0)
        page.wait_for_timeout(150)
        assert float(svg.get_attribute('viewBox').split()[2])<before
        dialog.locator('.atlas-max').click()
        expect(dialog).to_have_count(0)
        page.locator('.de-finder input').fill('22926')
        page.locator('.de-option').filter(has_text='Ahrensburg').click()
        expect(page.locator('.region-banner h2')).to_contain_text('Ahrensburg')
        expect(page.locator('.de-facts')).to_contain_text('34.531')
        expect(page.locator('.de-facts')).to_contain_text('35,29')
        expect(page.locator('.de-votes meter')).to_have_count(5)
        expect(page.locator('.de-actions a[href$="/gemeindeverzeichnis/01062001"]')).to_have_count(1)
        expect(page.locator('.de-actions a[href*="www.ahrensburg.de"]')).to_have_count(1)
        expect(page.locator('[data-id="01062001"]')).to_have_attribute('aria-pressed','true')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        page.locator('.de-actions button').click()
        expect(page.locator('.live-research-query input')).to_have_value(re.compile('.*Ahrensburg.*Gemeinderat.*'))
        page.evaluate("changeView('sources')")
        page.locator('.de-directory summary').click()
        page.locator('.de-directory select').nth(1).select_option('RSS')
        expect(page.locator('.de-directory .note').last).to_contain_text(f'{rss_count} Einträge')
        page.locator('.de-directory input').fill('Digitales')
        expect(page.locator('.de-source')).to_have_count(1)
        page.locator('.de-directory input').fill('Koeln')
        page.locator('.de-directory select').nth(1).select_option('OParl')
        expect(page.locator('.de-source')).to_contain_text('Köln')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        page.evaluate("changeView('world')")
        page.locator('.atlas-workspace .atlas-max').click()
        expect(dialog).to_be_visible()
        page.keyboard.press('Escape')
        expect(dialog).to_have_count(0)
        page.evaluate("state.electionTab='calendar';changeView('elections')")
        page.locator('.land-panel summary').click()
        expect(page.locator('.land-map path.election-region')).to_have_count(16)
        expect(page.locator('.land-map path[style*=fill]')).to_have_count(16)
        page.locator('.land-map .atlas-max').click()
        expect(dialog).to_be_visible()
        dialog.locator('[data-id="DE-SH"]').press('Enter')
        expect(dialog).to_have_count(0)
        expect(page.locator('.land-selects select').first).to_have_value('01')
        page.locator('.land-selects select').nth(1).select_option('07')
        expect(page.locator('.land-race')).to_have_count(2)
        expect(page.locator('.land-map .geo-info')).to_contain_text('Schleswig-Holstein')
        expect(page.locator('.land-delta')).to_contain_text('8,1')
        page.locator('.land-party input').first.check()
        expect(page.locator('.land-sum').first).to_contain_text('Noch 1')
        page.locator('.land-party input').nth(1).check()
        expect(page.locator('.land-sum').first).to_contain_text('Absolute Mehrheit')
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
        assert not errors and not offsite,(errors,offsite)
        print(width,'px passed',flush=True)
        page.close()
    browser.close();server.shutdown()
