"""Reference-view screenshots and shared responsive navigation checks.
Never takes example statistics from the supplied concepts as production data.
"""
import os
import json
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
GOVERNMENT_EVENTS=json.loads((ROOT/'data/government-events.json').read_text())['events']
OUT=ROOT/'artifacts'/'visual';OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8766','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
try:
 time.sleep(1)
 with sync_playwright() as p:
  browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
  errors=[]
  for device,width,height in [('desktop',1440,1000),('tablet',834,1112),('phone',390,844)]:
   page=browser.new_page(locale="de-DE",viewport={'width':width,'height':height})
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto('http://127.0.0.1:8766',wait_until='networkidle')
   page.locator('.dash-card').first.wait_for()
   assert page.locator('.dash-card-icon svg').count()==4
   cards=page.locator('.dash-card').all()
   assert len({round(c.bounding_box()['y']) for c in cards})==1,'Four source/data cards must share one row'
   page.get_by_role('button',name='Alle Mitteilungen',exact=True).click()
   assert page.locator('#view').get_attribute('data-page')=='chronicle'
   page.locator('.sidebar [data-view="dashboard"]').click()
   page.get_by_role('button',name='Einstellungen öffnen',exact=True).click()
   assert page.locator('#view').get_attribute('data-page')=='settings'
   page.locator('.sidebar [data-view="dashboard"]').click()
   assert page.locator('.section-nav').get_by_text('Hyperlokal',exact=True).count()==0
   assert page.locator('.hero').inner_text().find('Ahrensburg')==-1
   assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
   for route in ['dashboard','news','world','elections','governments','parties','sources','settings']:
    if route in ['dashboard','news','world','governments','settings']:
     page.locator('.sidebar [data-view="'+route+'"]').click()
    else:
     page.locator("#menu").click()
     page.locator('.pf-menu [data-destination="'+route+'"]').click()
    page.wait_for_timeout(450)
    page.evaluate("window.scrollTo(0,0)")
    assert page.locator(".hero h1").is_visible(),device+" "+route+" missing title"
    assert page.locator('#view').get_attribute('data-page')==route
    if route=='news':
     assert page.locator('.newsroom-feed-status').count()==1
     assert page.locator('.news-main .articles .item').first.bounding_box()['y']<(650 if device=='phone' else 1000),'Headlines must be visible before long analysis blocks'
     assert page.locator('.news-origin-art img').first.evaluate('(e)=>e.complete && e.naturalWidth>0')
     assert page.locator('.news-main .articles .item').first.locator('.meta').inner_text()
     page.locator(".pf-filter-toggle").click()
     week=page.locator('[data-quick-value="7d"]')
     week.click()
     assert week.get_attribute('aria-pressed')=='true' and page.locator('.news-period').input_value()=='7d'
     week.click()
     assert page.locator('.news-period').input_value()=='any'
     page.locator(".pf-done").click()
    if route=='world':
     layers=page.locator('.atlas-layers')
     assert layers.get_by_role('button').count()==4
     for layer in ['parties','governments','elections','news']:
      option=layers.locator('[data-atlas-layer="'+layer+'"]')
      option.click()
      assert option.get_attribute('aria-pressed')=='true'
      page.locator('.atlas-workspace .geo-region[data-id="DE"][data-coverage-count]').wait_for()
      assert page.locator('.atlas-workspace .geo-map').count()==1
    if route=='dashboard' and width>=701:
     panels=page.locator('.overview-grid>.panel').all()
     assert abs(panels[0].bounding_box()['y']-panels[1].bounding_box()['y'])<2,'Map and headlines should share the overview row'
    if route=="dashboard" and width<=700:
     first,second=page.locator(".overview-grid>.panel").all()[:2]
     assert first.bounding_box()["width"]>=width*.85 and second.bounding_box()["y"]>first.bounding_box()["y"], "Phone panels need the full width"
    if page.evaluate('document.documentElement.scrollWidth')>width+2:
     print('Overflow elements:',page.evaluate("[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:e.className,x:e.getBoundingClientRect().x,right:e.getBoundingClientRect().right})).filter(e=>e.right>innerWidth+2&&e.x>=0).slice(0,20)"),flush=True)
     page.screenshot(animations="disabled",path=str(OUT/f'failure-{device}-{route}.png'))
    assert page.evaluate('document.documentElement.scrollWidth')<=width+2,device+' '+route+' overflow'
    for tab in ['dashboard','news','world','governments','settings']:
     box=page.locator('.sidebar [data-view="'+tab+'"]').bounding_box()
     assert box and 0<=box['x'] and box['x']+box['width']<=width+1
    page.screenshot(animations="disabled",path=str(OUT/f'design-{device}-{route}.png'))
    if route=='parties':
     page.get_by_label('Land des Parteienkatalogs',exact=True).select_option('ZA')
     assert page.locator('.party-entry').count()==18
     assert page.locator('.party-entry').filter(has_text='uMkhonto weSizwe').count()==1
     page.get_by_label('Land des Parteienkatalogs',exact=True).select_option('ALL')
     assert not page.locator('.registry-panel').evaluate('(e)=>e.open'),'Global authority list should not push the party names down the page'
     total=page.evaluate('partyRegistry.parties.length')
     assert page.locator('.party-entry').count()==min(total,60),'Initial party rendering must stay bounded'
     page.evaluate('window.firstPartyNode=document.querySelector(".party-entry")')
     assert not page.locator('.party-entry-details').first.evaluate('(e)=>e.open')
     page.locator('.party-entry-details > summary').first.click()
     assert page.locator('.party-entry-details').first.evaluate('(e)=>e.open')
     page.locator('.more-parties button').click()
     assert page.locator('.party-entry').count()==min(total,120)
     assert page.evaluate('document.querySelector(".party-entry")===window.firstPartyNode')
     assert page.locator('.party-entry-details').first.evaluate('(e)=>e.open')
     assert page.evaluate('document.activeElement===document.querySelectorAll(".party-entry h3")[60]')
     while page.locator('.more-parties button').is_visible():page.locator('.more-parties button').click()
     assert page.locator('.party-entry').count()==total,'Every catalog entry must remain reachable'
     page.get_by_label('Land des Parteienkatalogs',exact=True).select_option('KE')
     assert page.locator('.party-entry').count()==21
     kenya=page.locator('.party-entry').filter(has_text='Chama Cha Mashinani')
     assert 'Geltungsbereich nicht verifiziert' in kenya.inner_text()
     kenya.locator('.party-entry-details > summary').click()
     assert '2025-02-25' in kenya.locator('.party-source-edition').inner_text()
     assert 'Historical list' in kenya.locator('.party-source-scope').inner_text()
     page.get_by_label('Land des Parteienkatalogs',exact=True).select_option('BG')
     search=page.get_by_label('Parteienverzeichnis durchsuchen',exact=True)
     search.fill('Промяната');search.press('Enter')
     assert page.locator('.party-entry').count()==1
     assert 'Парламентарна' not in page.locator('.party-entry h3').inner_text()
     assert 'Продължаваме Промяната' in page.locator('.party-entry h3').inner_text()
     search=page.get_by_label('Parteienverzeichnis durchsuchen',exact=True)
     search.fill('');search.press('Enter')
     page.get_by_label('Land des Parteienkatalogs',exact=True).select_option('IT')
     assert page.locator('.party-entry').count()==12
     long_label=page.locator('.party-entry').filter(has_text='NOI MODERATI')
     long_label.locator('.party-entry-details > summary').click()
     assert long_label.locator('.party-evidence-kind').inner_text()=='Parlamentarische Bezeichnung'
     assert page.evaluate('document.documentElement.scrollWidth')<=width+2,'Long coalition names/source URLs must wrap on mobile'
    if route=='sources':
     assert page.locator('.source-metrics>.stat').count()==5
     assert page.locator('.source-analytics-grid>.panel').count()==4
     page.get_by_label('Zeitraum der Feed-Aktivität',exact=True).select_option('30')
     page.get_by_label('Quellen nach Land filtern',exact=True).select_option('GLOBAL')
     assert page.locator('.compact-source-row').count()>0
     assert all('International' in t for t in page.locator('.source-measurements').all_inner_texts())
     page.get_by_label('Quellen sortieren',exact=True).select_option('volume')
     page.get_by_role('button',name='Zurücksetzen',exact=True).click()
     page.locator('[data-source-status="problem"]').click()
     assert page.locator('.compact-source-row[data-source-state="ok"]').count()==0
     page.locator('[data-source-status="all"]').click()
     page.get_by_label('Quellenregister durchsuchen',exact=True).fill('no-source-with-this-name')
     page.get_by_role('button',name='Filtern',exact=True).click()
     assert page.locator('.compact-source-row').count()==0
    if route=='governments':
     if device=='phone':
      assert page.locator('.compact-gov-entry').first.bounding_box()['y']<height-80,'A phone must show the first government record without a wall of setup text'
     assert page.locator('.compact-gov-entry').count()==20
     page.get_by_label('Regierungsquellen durchsuchen',exact=True).fill('kmu.gov.ua')
     page.get_by_role('button',name='Suchen',exact=True).click()
     assert page.locator('.compact-gov-entry').count()==1
     assert 'Ukraine' in page.locator('.compact-gov-entry').inner_text()
     page.get_by_label('Regierungsquellen durchsuchen',exact=True).fill('')
     page.get_by_role('button',name='Suchen',exact=True).click()
     page.get_by_label('Regierungsquellen sortieren',exact=True).select_option('events')
     assert page.locator('.compact-gov-entry').first.locator('.country-chronicle').count()==1
     page.locator('.chronicle-jump').click()
     assert page.locator('#view').get_attribute('data-page')=='chronicle'
     assert page.locator('.hero h1').inner_text()=='Regierungs-Chronik'
     assert page.locator('.sidebar [data-view="governments"]').get_attribute('aria-current')=='page'
     page.get_by_label('Chronik nach Land filtern',exact=True).select_option('FR')
     assert page.locator('.gov-event-grid .gov-event-card').count()==sum(event['country_iso2']=='FR' for event in GOVERNMENT_EVENTS)
     page.get_by_label('Chronik nach Land filtern',exact=True).select_option('ALL')
     page.evaluate('window.scrollTo(0,0)')
     assert page.locator('.gov-event-grid .gov-event-card').count()==len(GOVERNMENT_EVENTS)
     assert page.locator('.gov-event-grid .gov-event-card').first.bounding_box()['y']<height-80
     assert page.evaluate('document.documentElement.scrollWidth')<=width+2
     page.screenshot(animations="disabled",path=str(OUT/f'design-{device}-chronicle.png'))
     page.locator('.chronicle-back').click()
     assert page.locator('#view').get_attribute('data-page')=='governments'
    if route=='settings':
     page.get_by_role('button',name='☀ Hell',exact=True).click()
     assert page.locator('html').get_attribute('data-theme')=='light'
     page.get_by_role('button',name='☾ Dunkel',exact=True).click()
     page.get_by_label('Reduzierte Animationen',exact=True).check()
     assert 'reduce-motion' in page.locator('html').get_attribute('class')
     assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
   page.locator('.sidebar [data-view="settings"]').click()
   profile={'format':'politicsfeed-settings','schema':1,'preferences':{'country':'US','theme':'dark','location':{'city':'New York','method':'device','latitude':40.7},'consent':True}}
   upload={'name':'settings.json','mimeType':'application/json','buffer':json.dumps(profile).encode()}
   page.get_by_label('Einstellungsdatei auswählen',exact=True).set_input_files(upload)
   page.locator('.profile-confirm').wait_for(state='visible')
   page.locator('.profile-confirm').get_by_role('button',name='Abbrechen',exact=True).click()
   assert page.get_by_label('Standort-Land manuell auswählen',exact=True).input_value()=='ALL'
   page.get_by_label('Einstellungsdatei auswählen',exact=True).set_input_files(upload)
   page.locator('.profile-confirm').get_by_role('button',name='Datei übernehmen',exact=True).click()
   assert page.get_by_label('Standort-Land manuell auswählen',exact=True).input_value()=='US'
   assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
   with page.expect_download() as download_info:
    page.get_by_role('button',name='Exportieren …',exact=True).click()
   saved=json.loads(Path(download_info.value.path()).read_text())
   assert saved['preferences']['country']=='US'
   assert saved['preferences']['location']=={'country':'US','city':'New York','method':'manual'}
   assert 'consent' not in saved['preferences'] and 'latitude' not in json.dumps(saved)
   profile['schema']=99
   page.get_by_label('Einstellungsdatei auswählen',exact=True).set_input_files({'name':'invalid.json','mimeType':'application/json','buffer':json.dumps(profile).encode()})
   page.locator('.profile-feedback').filter(has_text='Keine unterstützte').wait_for()
   assert page.get_by_label('Standort-Land manuell auswählen',exact=True).input_value()=='US'
   page.locator('.sidebar [data-view="settings"]').click()
   page.locator('select[aria-label="Standort-Land manuell auswählen"]').select_option('DE')
   page.get_by_role('button',name='Region übernehmen',exact=True).click()
   page.get_by_label("Bundesland",exact=True).select_option("SH")
   page.get_by_label("Kreis / kreisfreie Stadt",exact=True).select_option("STORMARN")
   page.get_by_label("Gemeinde / Stadt",exact=True).select_option("AHRENSBURG")
   page.locator('.sidebar [data-view="world"]').click()
   assert page.locator('.verified-region-panel').count()==1
   assert '01062001' in page.locator('.verified-region-panel').inner_text()
   page.get_by_role('button',name='Hyperlokal',exact=True).click()
   assert page.locator('.hero h1').inner_text()=='Deutschland hyperlokal'
   assert page.locator('.region-authorities a').count()>=1
   assert page.locator('.region-stories').is_visible()
   assert page.evaluate('document.documentElement.scrollWidth')<=width+2
   page.screenshot(animations="disabled",path=str(OUT/f'design-{device}-manual-region.png'))
   page.locator('.sidebar [data-view="settings"]').click()
   page.locator('select[aria-label="Standort-Land manuell auswählen"]').select_option('ALL')
   page.get_by_role('button',name='Region übernehmen',exact=True).click()
   page.locator('.sidebar [data-view="world"]').click()
   assert page.locator('.verified-region-panel').count()==0
   page.goto('http://127.0.0.1:8766/#chronicle',wait_until='networkidle')
   assert page.locator('#view').get_attribute('data-page')=='chronicle'
   page.locator('.sidebar [data-view="news"]').click()
   page.go_back()
   assert page.locator('#view').get_attribute('data-page')=='chronicle'
   page.go_forward()
   assert page.locator('#view').get_attribute('data-page')=='news'
   page.close()
  assert not errors,errors
  browser.close()
 print('Responsive design checks passed at 390px, 834px and 1440px; 30 current screenshots captured.')
finally:
 server.terminate();server.wait(timeout=5)



