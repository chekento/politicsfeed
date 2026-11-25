"""Exercise list continuity and map controls; report browser CPU-throttled timings."""
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'artifacts/visual'
OUT.mkdir(parents=True, exist_ok=True)
server = subprocess.Popen(['python3', '-m', 'http.server', '8769', '--bind', '127.0.0.1'], cwd=ROOT,
                          stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)
results = []
try:
    time.sleep(1)
    with sync_playwright() as p:
        browser = p.chromium.launch(**({'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        for width in [360, 390, 834, 1440]:
            page = browser.new_page(viewport={'width': width, 'height': 900})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto('http://127.0.0.1:8769', wait_until='networkidle')
            page.locator('.dash-card').first.wait_for()
            cdp = page.context.new_cdp_session(page)
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            elapsed = page.evaluate("""() => {const start=performance.now(); changeView('news'); return performance.now()-start;}""")
            page.locator('.news-main .item').first.wait_for()
            party_elapsed=page.evaluate("""() => {const start=performance.now();changeView('parties');return performance.now()-start;}""")
            assert page.locator('.party-entry').count()==60
            page.evaluate('window.firstParty=document.querySelector(".party-entry")')
            page.locator('.party-entry-details > summary').first.click()
            page.locator('.more-parties button').click()
            assert page.locator('.party-entry').count()==120
            assert page.evaluate('document.querySelector(".party-entry")===window.firstParty')
            assert page.locator('.party-entry-details').first.evaluate('(d)=>d.open')
            print(json.dumps({'width':width,'partyInitialMsAt4xCPU':round(party_elapsed,2),'initialEntries':60,'totalCatalog':page.evaluate('partyRegistry.parties.length')}),flush=True)
            page.locator('.sidebar [data-view="news"]').click()
            assert page.locator('#civic-art').evaluate('(img)=>img.complete && img.naturalWidth>0')
            assert page.locator('#civic-art').get_attribute('src').endswith('.webp')
            count = page.locator('.news-main .item').count()
            page.evaluate("""() => {window.firstNewsCard=document.querySelector('.news-main .item'); const d=document.createElement('details');d.open=true;d.className='continuity-probe';firstNewsCard.append(d);window.firstNewsMap=document.querySelector('.newsroom-grid');}""")
            more = page.locator('.more-news button')
            more.scroll_into_view_if_needed()
            scroll_before = page.evaluate('scrollY')
            page.evaluate('window.paginationScrollStart=scrollY')
            more.click()
            assert page.locator('.news-main .item').count() > count
            assert page.evaluate("document.querySelector('.news-main .item')===window.firstNewsCard")
            assert page.evaluate("document.querySelector('.newsroom-grid')===window.firstNewsMap")
            assert page.locator('.continuity-probe').evaluate('(d)=>d.open')
            scroll_after=page.evaluate('scrollY')
            if abs(scroll_after-scroll_before)>=80:
                page.screenshot(path=str(OUT/f'failure-usability-{width}-scroll.png'))
            assert abs(scroll_after-scroll_before) < 80, {'width':width,'before':scroll_before,'after':scroll_after}
            assert page.locator('.more-news [role=status]').inner_text()
            assert page.evaluate("document.activeElement===document.querySelectorAll('.news-main .item')["+str(count)+"].querySelector('h3 a')")
            # A changed country must invalidate per-render memoization.
            page.locator('.sidebar [data-view=news]').click()
            page.get_by_label('Land auswählen', exact=True).select_option('AD')
            assert page.locator('.news-main .item').count()==0
            page.get_by_label('Land auswählen', exact=True).select_option('ALL')
            assert page.locator('.news-main .item').count()>0
            page.locator('.sidebar [data-view=world]').click()
            controls = page.locator('.geo-host .geo-controls').first
            svg = page.locator('.geo-host .geo-map').first
            svg.wait_for()
            initial = svg.get_attribute('viewBox')
            controls.get_by_role('button', name='Karte vergrößern', exact=True).click()
            assert svg.get_attribute('viewBox') != initial
            # Review regression: clipped SVG geometry must not create an
            # unintended scrolling canvas outside the bounded viewBox.
            assert svg.evaluate('(element) => getComputedStyle(element).overflow') == 'hidden'
            scroller = page.locator('.geo-host .geo-scroller').first
            scroller.focus()
            scroller.press('ArrowRight')
            before_drag = svg.get_attribute('viewBox')
            controls.get_by_role('button', name='Karte verschieben aktivieren', exact=True).click()
            assert controls.locator('[aria-pressed=true]').count()==1
            scroller.scroll_into_view_if_needed()
            box=svg.bounding_box()
            x,y=box['x']+box['width']*.6,box['y']+box['height']*.5
            page.mouse.move(x,y)
            page.mouse.down()
            page.mouse.move(x-35,y+12,steps=8)
            page.mouse.up()
            page.wait_for_timeout(50)
            assert svg.get_attribute('viewBox') != before_drag
            assert page.locator('#view').get_attribute('data-page')=='world'
            controls.get_by_role('button',name='Kartenausschnitt zurücksetzen',exact=True).click()
            assert svg.get_attribute('viewBox') == initial
            assert controls.locator('[aria-pressed=false]').count()==1
            assert page.evaluate('document.documentElement.scrollWidth')<=width+2
            page.screenshot(path=str(OUT/f'usability-{width}-map.png'),animations='disabled')
            picker = page.locator('.atlas-country-select')
            assert picker.locator('option').count() == 196
            picker.select_option('VA')
            vatican = svg.locator('path.selected[data-id=VA]')
            vatican.wait_for(state='attached')
            assert svg.locator('path.interactive').count() == 195
            assert vatican.get_attribute('role') == 'button'
            controls.get_by_role('button', name='Größte Landesfläche zeigen').click()
            assert float(svg.get_attribute('viewBox').split()[2]) < 1
            assert vatican.evaluate("""path => {
                const box=path.getBoundingClientRect(), map=path.ownerSVGElement.getBoundingClientRect();
                return box.width > map.width * .16 && box.height > map.height * .4 && box.left >= map.left-1 &&
                       box.right <= map.right+1 && box.top >= map.top-1 && box.bottom <= map.bottom+1;
            }""")
            controls.get_by_role('button', name='Kartenausschnitt zurücksetzen').click()
            assert svg.get_attribute('viewBox') == initial
            page.locator('.world-country-detail').get_by_role('button', name=page.evaluate('L("parlTab")'), exact=True).click()
            page.locator('.parliament-detail').wait_for()
            assert page.evaluate('state.parliamentCountry') == 'VA'
            assert page.evaluate('document.documentElement.scrollWidth') <= width+2
            assert not errors, errors
            results.append({'width':width,'cpu_throttle':4,'news_render_ms':round(elapsed,1),'pagination_preserves_nodes':True,'map_controls':True})
            print(json.dumps(results[-1]), flush=True)
            page.close()
        # A missing detail file must not hide the base map. Retry without reloading the app.
        page = browser.new_page(viewport={'width':360,'height':844})
        pattern = '**/data/geo/world-details.geojson'
        page.route(pattern, lambda route: route.fulfill(status=503, body='Unavailable'))
        page.goto('http://127.0.0.1:8769/#world', wait_until='networkidle')
        atlas = page.locator('.atlas-workspace')
        picker = atlas.locator('select')
        picker.select_option('VA')
        expect(atlas.locator('.geo-map path.interactive')).to_have_count(166)
        retry = atlas.get_by_role('button',name='Karte erneut laden')
        expect(retry).to_be_visible()
        assert picker.input_value() == 'VA'
        page.unroute(pattern)
        retry.click()
        expect(atlas.locator('.geo-map path.interactive')).to_have_count(195)
        expect(retry).to_have_count(0)
        expect(atlas.locator('path.selected[data-id=VA]')).to_have_count(1)
        # Also recover when the base map fails to load.
        base = '**/data/geo/world-110m.geojson'
        page.route(base, lambda route: route.fulfill(status=503, body='Unavailable'))
        page.reload(wait_until='networkidle')
        expect(retry).to_be_visible()
        expect(picker.locator('option')).to_have_count(196)
        page.unroute(base)
        retry.click()
        expect(atlas.locator('.geo-map path.interactive')).to_have_count(195)
        page.close()
        browser.close()
    (OUT/'usability-metrics.json').write_text(json.dumps(results,indent=2)+'\n')
    print(json.dumps(results,indent=2))
finally:
    server.terminate()
    server.wait(timeout=10)

