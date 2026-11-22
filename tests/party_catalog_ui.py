"""Exercise the expanded party catalog, evidence filters and original scripts."""
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'artifacts/visual';OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8790','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
report=[]
try:
 time.sleep(.4)
 with sync_playwright() as p:
  browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
  for width in [360,390,834,1440]:
   page=browser.new_page(viewport={'width':width,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto('http://127.0.0.1:8790',wait_until='networkidle');page.locator('.dash-card').first.wait_for();page.evaluate("changeView('parties')")
   assert page.evaluate('partyRegistry.parties.length')==1672
   assert page.evaluate('partyCoverage.countries_with_candidate_entries')==149
   cards=page.locator('.party-entry');assert cards.count()==60
   country=page.locator('#party-country');assert country.locator('option').count()==196
   assert '189' in country.locator('option[value=TR]').inner_text()
   assert 'noch kein Namensbestand' in country.locator('option[value=AE]').inner_text()
   country.select_option('TR');assert cards.count()==60
   page.evaluate('window.firstParty=document.querySelector(".party-entry")');cards.first.locator('.party-entry-details > summary').click();page.locator('.more-parties button').click()
   assert cards.count()==120;assert page.evaluate('window.firstParty===document.querySelector(".party-entry")');assert cards.first.locator('.party-entry-details').evaluate('(el)=>el.open')
   while page.locator('.more-parties button').is_visible():page.locator('.more-parties button').click()
   assert cards.count()==189
   assert cards.locator('.party-actions').count()==1
   search=page.locator('#party-search');search.fill('halkin kurtulus');search.press('Enter');assert cards.count()==1 and 'HALKIN KURTULUŞ PARTİSİ' in cards.inner_text()
   assert search.evaluate('(el)=>el===document.activeElement')
   page.screenshot(path=str(OUT/f'party-catalog-{width}-turkish.png'),animations='disabled')
   page.locator('.party-reset').click();country.select_option('BD');search.fill('বাংলাদেশ জামায়াতে');search.press('Enter');assert cards.count()==1 and 'বাংলাদেশ জামায়াতে ইসলামী' in cards.inner_text()
   page.locator('.party-reset').click();country.select_option('ID')
   basis=page.locator('[data-party-filter=partyEvidenceKind]');basis.select_option('registered_name');assert cards.count()==0
   basis.select_option('electoral_label');assert cards.count()==24
   assert basis.evaluate('(el)=>el===document.activeElement')
   assert page.locator('.party-election-reference').count()==24
   assert '2024-02-14' in page.locator('.party-election-reference').first.inner_text()
   page.screenshot(path=str(OUT/f'party-catalog-{width}-election.png'),animations='disabled')
   country.select_option('NP');assert cards.count()==6
   cards.first.locator('.party-entry-details > summary').click();assert 'kein nationales Parteiregister' in cards.first.locator('.party-interparliamentary').inner_text()
   country.select_option('MY');assert cards.count()==11
   search.fill('Pakatan Harapan');search.press('Enter');assert cards.count()==1
   assert 'kein Nachweis des heutigen Parteistatus' in cards.first.locator('.party-election-reference').inner_text()
   page.locator('.party-reset').click();country.select_option('LB');search.fill('Independent National Bloc');search.press('Enter');assert cards.count()==1
   page.locator('.party-reset').click();country.select_option('UA');assert cards.count()==10
   assert '2019-07-21' in cards.first.locator('.party-election-reference').inner_text()
   cards.first.locator('.party-entry-details > summary').click();assert 'Historical 2019' in cards.first.locator('.party-source-scope').inner_text()
   review=page.locator('[data-party-filter=partyReview]');review.select_option('unknown');assert cards.count()==0
   page.locator('.party-reset').click();assert cards.count()==60;assert page.evaluate('state.partyEvidenceKind')=='all' and page.evaluate('state.partyReview')=='all'
   for locale in ['en','fr','es']:
    page.evaluate('(locale)=>{state.locale=locale;state.partyCountry="ID";state.partyEvidenceKind="electoral_label";render()}',locale)
    assert basis.get_attribute('aria-label')==page.evaluate('L("partyEvidenceFilter")')
    assert review.get_attribute('aria-label')==page.evaluate('L("partyReviewFilter")')
    assert cards.count()==24
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'overflow at {width}/{locale}'
   assert not errors,errors
   report.append({'width':width,'passed':True,'catalog_names':1672,'countries':149,'cases':['paging continuity','Turkish/Bengali search','source/review filters','dated election provenance','IPU scope','four locales','no overflow']});page.close()
  browser.close()
 (OUT/'party-catalog-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
finally:
 server.terminate();server.wait()
