"""Non-destructive release checks. No external content or automatic location."""
import os
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
os.chdir(Path(__file__).resolve().parents[1])
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=server.serve_forever,daemon=True).start()
start='http://127.0.0.1:%s/'%server.server_port
with sync_playwright() as pw:
    browser=pw.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
    for width in (360,390,834,1440):
        page=browser.new_page(viewport={'width':width,'height':865},locale='de-DE',has_touch=True)
        page.set_default_timeout(12000)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m: print(m.type,m.text[:180]) if m.type in ('warning','error') else None)
        page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(start) else route.abort())
        page.goto(start,wait_until='networkidle')
        def check(name):
            measured=page.evaluate('document.documentElement.scrollWidth')
            print(width,name,measured,errors,flush=True)
            assert not errors,errors
            assert measured<=width+1, name
        page.locator('.dash-card').first.wait_for()
        check('dashboard')
        page.evaluate("changeView('news')")
        page.locator('#news-search').fill('Bundestag OR Haushalt')
        page.locator('#news-search').press('Enter')
        page.locator('.news-main .item').first.wait_for()
        check('news')
        page.evaluate("changeView('world')")
        page.locator('.atlas-country-select').select_option('DE')
        expect(page.locator('.atlas-state-panel path.interactive')).to_have_count(16)
        check('atlas')
        if Path('atlas-lab.js').exists():
            page.locator('[data-de-layer=turnout]').click()
            page.locator('.atlas-state-panel select.state-select').select_option('Hamburg')
            expect(page.locator('.de-summary')).to_contain_text('Hamburg')
            page.locator('.atlas-state-panel .expand-map').click()
            expect(page.locator('dialog.atlas-dialog')).to_be_visible()
            page.keyboard.press('Escape')
            expect(page.locator('dialog.atlas-dialog')).to_have_count(0)
            page.locator('.de-open-news').click()
            expect(page.locator('#news-search')).to_be_visible()
            page.evaluate("changeView('germany')")
            page.evaluate("applyRegion(PoliticsRegions.byId(regionRegistry.nodes,'DE-01062001'))")
            expect(page.locator('.region-authorities')).to_contain_text('Landesportal')
            page.locator('.region-stories .read-context').click()
            expect(page.locator('[data-scope=state]')).to_have_attribute('aria-pressed','true')
            check('local')
            page.evaluate("changeView('sources')")
            page.locator('.council-directory summary').click()
            page.locator('.council-directory input').fill('Köln')
            expect(page.locator('.council-results')).to_contain_text('Köln')
            check('councils')
        page.close()
    browser.close()
server.shutdown()
