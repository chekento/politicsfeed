"""Nationwide regional navigation and search under phone/desktop constraints."""
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'artifacts/visual'
OUT.mkdir(parents=True, exist_ok=True)
server = subprocess.Popen(['python3', '-m', 'http.server', '8781', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
report = []
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser = p.chromium.launch(**({'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        for width in [360, 390, 834, 1440]:
            page = browser.new_page(viewport={'width': width, 'height': 900})
            errors, requests = [], []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('request', lambda request: requests.append(request.url))
            page.add_init_script("navigator.geolocation.getCurrentPosition=()=>{throw new Error('Unexpected GPS request')}")
            page.goto('http://127.0.0.1:8781', wait_until='networkidle')
            page.locator('.dash-card').first.wait_for()
            assert page.evaluate('state.country') == 'ALL'
            assert page.evaluate('regionRegistry.nodes.length') == 11165
            assert not page.locator('.region-picker').count()
            page.evaluate("state.country='DE';state.region='DE';changeView('settings')")
            picker = page.locator('.region-picker[data-region-context=location]')
            assert picker.get_by_label('Bundesland', exact=True).locator('option').count() == 17
            picker.get_by_label('Bundesland', exact=True).select_option('RP')
            picker.get_by_label('Kreis / kreisfreie Stadt', exact=True).select_option('DE-07232')
            assert picker.get_by_label('Gemeinde / Stadt', exact=True).locator('option').count() == 234
            picker.get_by_label('Bundesland', exact=True).select_option('HH')
            assert page.evaluate('state.region') == 'HH'
            assert not picker.get_by_label('Gemeinde / Stadt', exact=True).count()
            picker.get_by_label('Kreis / kreisfreie Stadt', exact=True).select_option('DE-02000')
            picker.get_by_label('Gemeinde / Stadt', exact=True).select_option('DE-02000000')
            assert page.evaluate('state.land') == 'Hamburg'
            assert 'Hamburg' in page.evaluate('state.locationCity')
            cdp = page.context.new_cdp_session(page)
            cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4})
            before = len(requests)
            search = picker.get_by_role('searchbox')
            search.fill('Bayern')
            page.wait_for_function("() => document.querySelectorAll('.region-result').length===20")
            assert picker.locator('.region-result').count() == 20
            search.fill('München Bayern')
            picker.locator('.region-result').filter(has_text='09162000').wait_for()
            assert search.evaluate('(el)=>el===document.activeElement')
            search.fill('zzzzzzzzzzz')
            picker.get_by_role('status').filter(has_text='Keine Gemeinde').wait_for()
            assert not picker.locator('.region-result').count()
            search.fill('01062001')
            picker.locator('.region-result').filter(has_text='Ahrensburg').click()
            assert page.evaluate('state.region') == 'AHRENSBURG'
            assert page.evaluate('state.land') == 'Schleswig-Holstein'
            assert page.evaluate('state.locationCity').startswith('Ahrensburg')
            assert len(requests) == before, 'Manual region search must stay offline'
            assert '2026-01-31' in picker.inner_text()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'settings overflow'
            page.screenshot(path=str(OUT/f'regions-{width}-selection.png'), animations='disabled')
            page.evaluate("state.persist=true;persist();changeView('news')")
            picker = page.locator('.region-picker[data-region-context=filters]')
            assert 'Ahrensburg' in picker.locator('summary').inner_text()
            picker.locator('summary').click()
            picker.get_by_label('Gemeinde / Stadt', exact=True).select_option('STORMARN')
            assert page.evaluate('state.locationCity') == ''
            assert page.evaluate('visibleNews().every(a=>a.country===\"DE\"&&a.region===\"STORMARN\")')
            picker.get_by_label('Bundesland', exact=True).select_option('DE')
            assert page.evaluate('state.land') == ''
            assert not picker.get_by_label('Kreis / kreisfreie Stadt', exact=True).count()
            # Same-name entries are distinguished by parent path and code.
            picker.get_by_role('searchbox').fill('Neustadt')
            page.wait_for_function("() => document.querySelectorAll('.region-result').length>1")
            labels = picker.locator('.region-result').all_text_contents()
            assert len(labels) == len(set(labels)) and all(' › ' in label for label in labels)
            picker.get_by_role('searchbox').fill('11000000')
            picker.locator('.region-result').filter(has_text='11000000').click()
            assert page.evaluate('state.region') == 'DE-11000000'
            assert page.evaluate('state.land') == 'Berlin'
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'news overflow'
            page.reload(wait_until='networkidle')
            page.wait_for_function('() => regionRegistry.nodes.length===11165')
            assert page.evaluate('state.region') == 'DE-11000000'
            # Setup draft stays separate until explicitly applied.
            page.evaluate("state.dashboardConfigureOpen=true;state.setupDraft=null;state.setupComplete=false;changeView('dashboard')")
            setup = page.locator('.region-picker[data-region-context=setup]')
            setup.get_by_role('searchbox').fill('09162000')
            setup.locator('.region-result').filter(has_text='09162000').click()
            assert page.evaluate('state.setupDraft.region') == 'DE-09162000'
            assert page.evaluate('state.region') == 'DE-11000000'
            page.locator('.setup-actions').get_by_role('button', name='Weiter', exact=True).click()
            page.locator('.setup-actions').get_by_role('button', name='Weiter', exact=True).click()
            page.get_by_role('button',name='Meine Politik-Zentrale übernehmen',exact=True).click()
            assert page.evaluate('state.region') == 'DE-09162000'
            assert page.evaluate('state.land') == 'Bayern'
            assert page.evaluate('state.locationCity').startswith('München')
            page.locator('.quick-filters').get_by_role('button',name='🇺🇸 USA',exact=True).click()
            assert page.evaluate('state.region') == 'DE'
            assert page.evaluate('state.land') == '' and page.evaluate('state.locationCity') == ''
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'dashboard overflow'
            timing = page.evaluate("() => {const start=performance.now();PoliticsRegions.search(regionRegistry.nodes,'Bayern');return performance.now()-start}")
            assert not errors, errors
            report.append({'width':width,'search_ms_at_4x_cpu':round(timing,1),'passed':True})
            print(f'Nationwide cascade, search, city-state, reset, offline/privacy, setup, persistence, bounded DOM, no overflow: {width}px passed; search {timing:.1f}ms at 4x CPU')
            page.close()
        browser.close()
    (OUT/'regions-report.json').write_text(json.dumps(report, indent=2)+'\n')
finally:
    server.terminate()
    server.wait()
