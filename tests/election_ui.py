"""Real browser tests: official archive, missing countries, linked atlas and privacy."""
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'artifacts/visual'
OUT.mkdir(parents=True,exist_ok=True)
data=json.loads((ROOT/'data/elections/btw2025.json').read_text())
server=subprocess.Popen(['python3','-m','http.server','8767','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
try:
 time.sleep(1)
 with sync_playwright() as p:
  browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
  errors=[]
  for device,width,height in [('phone',390,844),('tablet',834,1112),('desktop',1440,1000)]:
   page=browser.new_page(viewport={'width':width,'height':height})
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.clock.set_fixed_time("2026-11-18T12:00:00Z")  # 18 November 2026 UTC
   page.goto('http://127.0.0.1:8767/#elections',wait_until='networkidle')
   assert page.locator('.calendar-date').count() >= 9
   assert page.locator('.calendar-day').first.get_attribute('datetime') == '2026-11-28'
   page.locator('[data-calendar-filter="country"]').select_option('FR')
   assert page.locator('.calendar-date').count()==2
   assert 'falls erforderlich' in page.locator('.calendar-date').last.inner_text()
   page.locator('[data-calendar-filter="month"]').select_option('2027-05')
   assert page.locator('.calendar-date[data-calendar-id="fr-2027-second"]').is_visible()
   page.locator('[data-calendar-filter="month"]').select_option('')
   page.locator('[data-calendar-filter="country"]').select_option('ALL')
   query=page.locator('[data-calendar-filter="query"]')
   query.fill('Kiesraad')
   assert page.locator('.calendar-date[data-calendar-id="nl-provinciale-staten-2027"]').is_visible()
   assert page.locator('.calendar-date').count()==1
   query.fill('Mississippi')
   mississippi=page.locator('.calendar-date[data-calendar-id="us-mississippi-2027"]')
   assert mississippi.locator('time').get_attribute('datetime')=='2027-11-02'
   assert 'Quelle geprüft am' in mississippi.inner_text()
   assert mississippi.locator('a').get_attribute('href').startswith('https://www.sos.ms.gov/')
   query.fill('Prince Edward Island')
   assert page.locator('.calendar-date[data-calendar-id="ca-pei-2027"]').is_visible()
   query.fill('')
   page.locator('[data-calendar-filter="country"]').select_option('FR')
   page.locator('[data-calendar-filter="kind"]').select_option('regional')
   assert page.locator('.calendar-dates .empty').is_visible()
   page.locator('[data-calendar-filter="kind"]').select_option('ALL')
   page.locator('[data-calendar-filter="country"]').select_option('NZ')
   page.locator('[data-calendar-filter="period"]').select_option('past')
   assert page.locator('.calendar-date[data-calendar-id="nz-2026"]').is_visible()
   page.locator('[data-calendar-filter="period"]').select_option('upcoming')
   page.locator('.calendar-map .geo-region[data-id="DE"]').press('Enter')
   assert page.locator('[data-calendar-filter="country"]').input_value()=='DE'
   assert page.locator('.calendar-date').count()==5
   page.get_by_role('button',name='Amtliche Ergebnisse',exact=True).click()
   page.locator('.election-region').first.wait_for()
   assert page.locator('.election-region').count()==16
   assert page.locator('.election-workspace').get_attribute('data-area')=='DE'
   assert page.get_by_label('Land des Wahlarchivs',exact=True).input_value()=='ALL'
   page.get_by_role('button',name='Kanada 2025',exact=True).click()
   assert page.locator('#archive-country-CA').evaluate('(el)=>el===document.activeElement')
   international=page.locator('.international-election')
   assert '19.641.663' in international.inner_text()
   assert international.locator('.archive-metrics .num').evaluate_all('(values)=>values.every(e=>getComputedStyle(e).display==="block" && e.scrollWidth<=e.clientWidth)')
   assert international.locator('#archive-area option').count()==14
   international.locator('#archive-area').select_option('QC')
   assert '4.470.702' in international.inner_text()
   international.locator('#archive-sort').select_option('seats')
   assert international.locator('#archive-sort').evaluate('(el)=>el===document.activeElement')
   assert 'Liberal Party of Canada' in international.locator('tbody tr').first.inner_text()
   international.locator('.election-provenance summary').click()
   assert international.locator('.election-provenance a').count()==3
   page.get_by_role('button',name='Neuseeland 2026',exact=True).click()
   assert '2.888.890' in international.inner_text()
   assert '130' in international.locator('.archive-metrics').inner_text()
   assert 'Labour Party' in international.locator('tbody tr').first.inner_text()
   international.locator('#archive-sort').select_option('seats')
   assert 'National Party' in international.locator('tbody tr').first.inner_text()
   international.locator('#archive-edition').select_option('2023-10-14')
   assert international.locator('#archive-edition').evaluate('(el)=>el===document.activeElement')
   assert '2.851.211' in international.inner_text()
   assert international.get_by_text('Te Pāti Māori',exact=True).count()>=1
   assert international.locator('#archive-area').count()==0
   page.locator('[data-election-tab="calendar"]').click()
   page.locator('[data-calendar-filter="country"]').select_option('NZ')
   page.locator('[data-calendar-filter="period"]').select_option('all')
   page.locator('[data-calendar-id="nz-2026"] .calendar-archive-result').click()
   assert international.locator('#archive-edition').input_value()=='2026-11-07'
   assert international.locator('h2').evaluate('(el)=>el===document.activeElement')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.get_by_role('button',name='Bundestagswahl 2025',exact=True).click()
   assert page.locator('.election-region').count()==16
   assert 'Endgültiges Ergebnis' in page.locator('.election-status').inner_text()
   assert '82,5 %' in page.locator('.election-metrics').inner_text()
   assert '49.649.512' in page.locator('.election-metrics').inner_text()
   assert 'Wahlarchiv' in page.locator('.page-status').inner_text() and 'Snapshot' not in page.locator('.page-status').inner_text()
   assert '22,55 %' in page.locator('.election-party-row[data-party="CDU"]').inner_text()
   assert '5,97 %' in page.locator('.election-party-row[data-party="CSU"]').inner_text()
   assert '4,98 %' in page.locator('.election-party-row[data-party="BSW"]').inner_text()
   assert 'kein Vergleich' in page.locator('.election-party-row[data-party="BSW"]').inner_text()
   assert page.evaluate('document.documentElement.scrollWidth')<=width+2
   page.screenshot(path=str(OUT/f'election-{device}-results.png'),animations='disabled',full_page=True)
   if device=='phone':page.screenshot(path=str(OUT/'election-phone-first-screen.png'),animations='disabled')
   page.get_by_label('Darstellung der Wahlkarte',exact=True).select_option('party')
   page.get_by_label('Wahlvorschlag für Landesvergleich',exact=True).select_option('SSW')
   page.locator('.election-region[data-id="DE-SH"]').filter(has=page.locator('title').filter(has_text='SSW')).wait_for()
   sh=next(a for a in data['areas'] if a['id']=='DE-SH')
   ssw=next(p for p in sh['groups'] if p['name']=='SSW')
   expected_share=f"{ssw['votes'][1]/sh['valid'][1]*100:.2f}".replace('.',',')+' %'
   assert expected_share in page.locator('.election-region[data-id="DE-SH"]').get_attribute('aria-label')
   assert 'kein Stimmenwert' in page.locator('.election-region[data-id="DE-BY"]').get_attribute('aria-label')
   page.locator('.election-state-list>summary').click()
   assert page.locator('.election-state-button').count()==16
   assert page.locator('.election-state-button').first.get_attribute('data-state')=='DE-SH'
   page.get_by_label('Landesvergleich sortieren',exact=True).select_option('name')
   assert page.locator('.election-state-button').first.get_attribute('data-state')=='DE-BW'
   page.get_by_label('Landesvergleich sortieren',exact=True).select_option('turnout')
   highest=max((a for a in data['areas'] if a['level']=='state'),key=lambda a:a['voters'][0]/a['eligible'][0])
   assert page.locator('.election-state-button').first.get_attribute('data-state')==highest['id']
   page.locator('.election-map-panel').screenshot(path=str(OUT/f'election-{device}-party-map.png'),animations='disabled')
   page.get_by_label('Darstellung der Wahlkarte',exact=True).select_option('leader')
   page.get_by_label('Vorperiode vergleichen',exact=True).uncheck()
   assert page.locator('.election-track.previous').count()==0
   page.get_by_label('Vorperiode vergleichen',exact=True).check()
   page.get_by_role('button',name='Erststimmen',exact=True).click()
   assert '9.936.433' in page.locator('.election-party-row[data-party="SPD"]').inner_text()
   page.get_by_label('Darstellung der Wahlkarte',exact=True).select_option('turnout')
   page.locator('.election-map .geo-heading').filter(has_text='Wahlbeteiligung').wait_for()
   assert 'Wahlbeteiligung' in page.locator('.election-region[data-id="DE-HH"]').get_attribute('aria-label')
   page.locator('.election-area-controls>summary').click()
   page.get_by_label('Ergebnisgebiet: Bundesland',exact=True).select_option('DE-HH')
   assert page.locator('.election-area-controls').evaluate('(e)=>e.open'),'Area controls must stay open during selection'
   assert page.get_by_label('Ergebnisgebiet: Wahlkreis',exact=True).locator('option').count()==7
   page.get_by_label('Ergebnisgebiet: Wahlkreis',exact=True).select_option('DE-WK-018')
   assert page.locator('.election-area-controls').evaluate('(e)=>e.open')
   assert page.locator('.election-workspace').get_attribute('data-area')=='DE-WK-018'
   assert '1 Wahlkreis' in page.locator('.election-metrics').inner_text()
   page.locator('.election-table-details>summary').click()
   expected=next(a for a in data['areas'] if a['id']=='DE-WK-018')
   for party in expected['groups']:
    if party['votes'][0] is not None:
     row=page.locator('.election-table-scroll tbody tr').filter(has=page.get_by_role('rowheader',name=party['name'],exact=True))
     assert row.count()==1
     assert row.locator('td').first.inner_text()==f"{party['votes'][0]:,}".replace(',','.')
   assert page.evaluate('document.documentElement.scrollWidth')<=width+2
   page.get_by_label('Ergebnisgebiet: Bundesland',exact=True).select_option('DE')
   page.get_by_label('Wahlkreis suchen',exact=True).fill('Hamburg')
   page.locator('.election-search').get_by_role('button',name='Suchen',exact=True).click()
   assert '6 von 299' in page.locator('.election-search-count').inner_text()
   page.get_by_label('Wahlkreis suchen',exact=True).fill('no-such-constituency')
   page.locator('.election-search').get_by_role('button',name='Suchen',exact=True).click()
   assert page.get_by_label('Ergebnisgebiet: Wahlkreis',exact=True).locator('option').count()==1
   page.get_by_label('Wahlkreis suchen',exact=True).fill('')
   page.locator('.election-search').get_by_role('button',name='Suchen',exact=True).click()
   page.locator('.election-region[data-id="DE-BY"]').focus()
   page.keyboard.press('Enter')
   assert page.locator('.election-workspace').get_attribute('data-area')=='DE-BY'
   page.locator('.election-country-filter>summary').click()
   page.get_by_label('Land des Wahlarchivs',exact=True).select_option('FR')
   assert page.locator('.election-unavailable').count()==1
   assert page.locator('.election-results').count()==0
   page.get_by_role('button',name='Alle erfassten Wahlen',exact=True).click()
   assert page.locator('.election-results').count()==1
   assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
   page.get_by_role('button',name='Wahl-Nachrichten',exact=True).click()
   assert page.locator('.election-workspace').count()==0
   assert page.locator('.chart-card').count()>=2
   page.locator('.sidebar [data-view="world"]').click()
   page.locator('.geo-region[data-id="DE"]').focus()
   page.keyboard.press('Enter')
   assert page.locator('#view').get_attribute('data-page')=='world'
   assert 'Deutschland' in page.locator('.world-country-detail').inner_text()
   page.locator('.atlas-state-panel .geo-region[data-id="DE-HH"]').focus()
   page.keyboard.press('Enter')
   assert page.get_by_label('Bundesland auf der Nachrichtenkarte',exact=True).input_value()=='Hamburg'
   page.locator('.world-country-detail').screenshot(path=str(OUT/f'election-{device}-atlas-brief.png'),animations='disabled')
   page.locator('.atlas-state-panel').screenshot(path=str(OUT/f'election-{device}-atlas-states.png'),animations='disabled')
   page.get_by_role('button',name='Regionale Quellenmeldungen öffnen',exact=True).click()
   assert page.locator('#view').get_attribute('data-page')=='news'
   page.locator('.sidebar [data-view="world"]').click()
   page.locator('.world-country-detail').get_by_role('button',name='Wahlergebnisse',exact=True).click()
   assert page.get_by_label('Land des Wahlarchivs',exact=True).input_value()=='DE'
   page.locator('.sidebar [data-view="dashboard"]').click()
   assert page.locator('.dashboard-election-preview').count()==1
   page.get_by_role('button',name='Amtliche Ergebnisse erkunden',exact=True).click()
   assert page.locator('.election-workspace').get_attribute('data-area')=='DE'
   page.locator('.sidebar [data-view="settings"]').click()
   page.get_by_role('button',name='☀ Hell',exact=True).click()
   page.locator('.section-nav [data-destination="elections"]').click()
   assert page.locator('html').get_attribute('data-theme')=='light'
   page.screenshot(path=str(OUT/f'election-{device}-light.png'),animations='disabled',full_page=True)
   assert page.evaluate('document.documentElement.scrollWidth')<=width+2
   page.close()
  failure=browser.new_page()
  failure.on('pageerror',lambda e:errors.append(str(e)))
  failure.route('**/data/elections/btw2025.json',lambda route:route.fulfill(status=503,body='unavailable'))
  failure.goto('http://127.0.0.1:8767/#elections',wait_until='networkidle')
  failure.get_by_role('button',name='Amtliche Ergebnisse',exact=True).click()
  assert failure.locator('.international-election').count()==1
  assert failure.locator('#archive-country-CA').get_attribute('aria-pressed')=='true'
  failure.route('**/data/elections/international.json',lambda route:route.fulfill(status=503,body='unavailable'))
  failure.reload(wait_until='networkidle')
  failure.get_by_role('button',name='Amtliche Ergebnisse',exact=True).click()
  assert failure.locator('.election-unavailable').count()==1
  assert failure.locator('.election-results').count()==0
  failure.locator('.sidebar [data-view="news"]').click()
  assert failure.locator('.articles').count()==1
  failure.close()
  assert not errors,errors
  browser.close()
 print('Official election/atlas checks passed: 390/834/1440px, votes, comparisons, search, maps, missing data, tables, light mode, no persistence.')
finally:
 server.terminate();server.wait(timeout=5)
