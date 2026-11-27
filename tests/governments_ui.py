"""Full-register search and incremental official-source browsing at four widths."""
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'artifacts/visual'
OUT.mkdir(parents=True, exist_ok=True)
server = subprocess.Popen(['python3','-m','http.server','8782','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
report=[]
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        for width in [360,390,834,1440]:
            page=browser.new_page(viewport={'width':width,'height':900})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto('http://127.0.0.1:8782',wait_until='networkidle')
            page.locator('.dash-card').first.wait_for()
            page.evaluate("changeView('governments')")
            cards=page.locator('.compact-gov-entry')
            assert cards.count()==20
            page.evaluate('window.firstGovernment=document.querySelector(".compact-gov-entry")')
            cards.first.locator('summary').click()
            page.locator('.more-governments button').click()
            assert cards.count()==40
            assert page.evaluate('window.firstGovernment===document.querySelector(".compact-gov-entry")')
            assert cards.first.locator('details').evaluate('(el)=>el.open')
            assert cards.nth(20).locator('h3').evaluate('(el)=>el===document.activeElement')
            while page.locator('.more-governments button').is_visible():page.locator('.more-governments button').click()
            assert cards.count()==195
            ids=cards.evaluate_all('(els)=>els.map(el=>el.dataset.governmentId)')
            assert len(ids)==len(set(ids))
            search=page.get_by_role('searchbox',name='Regierungsquellen durchsuchen',exact=True)
            search.fill('KASACHSTAN primeminister')
            search.press('Enter')
            assert cards.count()==1 and 'Kazakhstan' in cards.inner_text()
            assert search.evaluate('(el)=>el===document.activeElement')
            page.locator('.government-reset').click()
            assert cards.count()==20 and search.input_value()==''
            assert search.evaluate('(el)=>el===document.activeElement')
            # Accent-insensitive and multiple fields, not only an entire literal substring.
            search.fill('Laos Ministerium')
            search.press('Enter')
            assert cards.count()==1 and 'Lao' in cards.inner_text()
            search.fill('cote')
            search.press('Enter')
            assert cards.count()==1 and 'Ivoire' in cards.inner_text()
            page.locator('.government-reset').click()
            page.get_by_label('Regierungsland auswählen',exact=True).select_option('AM')
            assert cards.count()==1 and 'Government of the Republic of Armenia' in cards.inner_text()
            assert page.get_by_label('Regierungsland auswählen',exact=True).evaluate('(el)=>el===document.activeElement')
            page.get_by_label('Regierungsland auswählen',exact=True).select_option('AD')
            assert cards.count()==1 and 'Andorra' in cards.inner_text()
            page.locator('.legislature-elections').click()
            assert page.locator('.parliament-detail .legislature-chamber').count()==1
            page.locator('.government-from-election').click()
            assert page.get_by_label('Regierungsland auswählen',exact=True).input_value()=='AD'
            page.evaluate("governmentRegistry.entities=governmentRegistry.entities.filter(e=>e.country_iso2!=='AD');render()")
            assert cards.count()==0 and 'keine Regierung' in page.locator('.government-register').inner_text()
            page.locator('.government-reset').click()
            page.get_by_label('Regierungsquellen sortieren',exact=True).select_option('checked')
            assert cards.count()==20
            assert '2026-11-24' in cards.first.inner_text()
            assert page.get_by_label('Regierungsquellen sortieren',exact=True).evaluate('(el)=>el===document.activeElement')
            cabinet=page.locator('.cabinet-workspace')
            cabinet_search=cabinet.get_by_role('searchbox',name='Kabinette durchsuchen')
            cabinet_search.fill('Babis Prime')
            assert cabinet.locator('.cabinet-country[open] > .cabinet-members > .cabinet-member strong').all_text_contents()==['Andrej Babiš']
            assert cabinet.get_by_role('status').inner_text()=='Gefundene Amtszuordnungen · 1'
            assert cabinet_search.evaluate('(el)=>el===document.activeElement')
            assert cards.count()==20
            cabinet_search.fill('kein-treffer')
            assert cabinet.locator('.cabinet-country').count()==0
            assert 'Keine passenden' in cabinet.get_by_role('status').inner_text()
            cabinet_search.fill('')
            assert cabinet.locator('.cabinet-country').count()==10
            page.get_by_label('Regierungsland auswählen',exact=True).select_option('CA')
            cabinet_search.fill('MELANIE industry')
            assert cabinet.locator('.cabinet-country[open] > .cabinet-members > .cabinet-member strong').all_text_contents()==['Mélanie Joly']
            assert 'pm.gc.ca' in cabinet.get_by_role('link',name='Amtliche Kabinettsübersicht öffnen').get_attribute('href')
            cabinet_search.fill('')
            page.locator('.government-reset').click()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.screenshot(path=str(OUT/f'governments-{width}.png'),animations='disabled')
            # Main source controls and the newly added electoral label work in all bundled languages.
            for locale in ['en','fr','es']:
                page.evaluate('(locale)=>{state.locale=locale;state.governmentCountry="AM";state.governmentSearch="";render()}',locale)
                assert page.locator('.government-register select').first.get_attribute('aria-label')==page.evaluate('L("chooseGovernmentCountry")')
                assert page.locator('.gov-source-actions a').inner_text()==page.evaluate('L("governmentOpenSource")')
                assert cards.count()==1
            page.evaluate("state.locale='en';state.partyCountry='SG';state.partySearch='';changeView('parties')")
            assert page.locator('.party-entry').count()==41
            assert 'historical participant list' in page.locator('.party-evidence-kind').first.inner_text()
            page.locator('.party-entry-details > summary').first.click()
            assert '2025-04-23' in page.locator('.party-source-edition').first.inner_text()
            page.evaluate("state.partyCountry='CY';state.partySearch='Άμεση';render()")
            assert page.locator('.party-entry').count()==1 and 'Άμεση Δημοκρατία Κύπρου' in page.locator('.party-entry').inner_text()
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            assert not errors,errors
            report.append({'width':width,'passed':True})
            print(f'Official sources: paging continuity/full inventory, search/reset/focus, sorting, unknown countries, 4 languages and election-label provenance passed at {width}px',flush=True)
            page.close()
        browser.close()
    (OUT/'governments-report.json').write_text(json.dumps(report,indent=2)+'\n')
finally:
    server.terminate();server.wait()
