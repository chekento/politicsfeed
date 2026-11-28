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
   page.get_by_role('button',name='Amtliche Register',exact=True).click()
   register=page.locator('.party-registration'); source_cards=register.locator('.party-registration-source'); entries=register.locator('.registration-entry')
   assert 'Amtliche Quellen und Verzeichnisse (3)' in page.locator('.hero .page-status').inner_text()
   assert 'Durchsuchen Sie die geprüften Registerstände' in page.locator('.hero .lead').inner_text()
   assert source_cards.count()==3 and entries.count()==30
   assert register.locator('.party-registration-provenance').get_attribute('open') is None
   assert '30 von 88' in register.get_by_role('status').inner_text()
   register.locator('.party-registration-more').click()
   assert entries.count()==60 and entries.nth(30).locator('h3').evaluate('(el)=>el===document.activeElement')
   selector=register.locator('[data-registration-filter=country]')
   selector.select_option('AU')
   register.locator('[data-registration-filter=kind]').select_option('branch')
   assert entries.count()==23 and 'Veröffentlichter Stand vom' in source_cards.inner_text()
   assert register.locator('.party-registration-provenance').get_attribute('open') is not None
   reg_search=register.get_by_role('searchbox',name='Register durchsuchen')
   reg_search.fill('Australian Labor Party')
   assert entries.count()==8 and 'Gliederung von Australian Labor Party (ALP)' in entries.first.inner_text()
   assert reg_search.evaluate('(el)=>el===document.activeElement')
   entries.first.locator('.registration-research > summary').click()
   entries.first.get_by_text('Für diese Gliederung liegen hier keine separat zugeordneten Wahlergebnisse vor.').wait_for()
   register.locator('[data-registration-filter=kind]').select_option('all')
   selector.select_option('CA');reg_search.fill('quebecois')
   assert entries.count()==1 and entries.first.get_by_role('heading').inner_text()=='Bloc Québécois'
   assert 'elections.ca' in entries.first.get_by_role('link').get_attribute('href')
   page.evaluate('''() => {
    const fixture={title:"Bloc Québécois · Testmeldung",source_id:"ca-government-news",source_name:"Testquelle",country:"CA",url:"https://example.org/snapshot-ca",published_at:"2026-11-28T08:00:00Z",stale:false};
    news.articles=[fixture,{...fixture,country:"FR",url:"https://example.org/snapshot-fr"},...news.articles];
   }''')
   entries.first.locator('.registration-research > summary').click()
   report_row=entries.locator('.research-election')
   report_row.wait_for()
   assert report_row.get_by_text('22',exact=True).is_visible()
   result_links=entries.locator('.research-headline > a')
   assert result_links.count()==1 and result_links.first.get_attribute('href')=='https://example.org/snapshot-ca'
   report_row.get_by_role('button',name='Ergebniszeile öffnen').click()
   focused=page.locator('.international-election tr.research-result-focus')
   assert focused.locator('th').inner_text()=='Bloc Québécois' and focused.evaluate('(el)=>el===document.activeElement')
   page.go_back()
   reg_search.wait_for()
   assert entries.locator('.registration-research').evaluate('(el)=>el.open')
   selector.select_option('NZ');reg_search.fill('opportunity')
   entries.first.locator('.registration-research > summary').click()
   comparison=entries.locator('.research-election-comparison')
   comparison.wait_for()
   assert '+7 Sitze' in comparison.inner_text()
   assert entries.locator('.research-election').count()==2
   old_result=entries.locator('.research-election').last
   assert 'The Opportunities Party (TOP)' in old_result.inner_text()
   assert 'elections.nz' in old_result.get_by_role('link',name='Beleg der Namensänderung').get_attribute('href')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   old_result.get_by_role('button',name='Ergebniszeile öffnen').click()
   assert page.locator('.international-election #archive-edition').input_value()=='2023-10-14'
   assert page.locator('.research-result-focus th').inner_text()=='The Opportunities Party (TOP)'
   page.go_back()
   reg_search.wait_for()
   selector.select_option('NZ');reg_search.fill('pati maori')
   assert entries.count()==1 and entries.first.get_by_role('heading').inner_text()=='Te Pāti Māori'
   reg_search.fill('kein-treffer');assert entries.count()==0 and register.locator('.empty').is_visible()
   reg_search.fill('')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'registration overflow at {width}'
   reg_search.blur()
   page.evaluate('window.scrollTo(0,0)')
   page.screenshot(path=str(OUT/f'party-registration-{width}.png'),animations='disabled')
   page.locator('.party-subtab').first.click();country.select_option('CA')
   page.get_by_role('button',name='Zum amtlichen Register',exact=True).click()
   assert selector.input_value()=='CA' and entries.count()==14
   page.locator('.party-subtab').first.click()
   for locale in ['en','fr','es']:
    page.evaluate('(locale)=>{state.locale=locale;state.partyCountry="ID";state.partyEvidenceKind="electoral_label";render()}',locale)
    assert basis.get_attribute('aria-label')==page.evaluate('L("partyEvidenceFilter")')
    assert review.get_attribute('aria-label')==page.evaluate('L("partyReviewFilter")')
    assert cards.count()==24
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),f'overflow at {width}/{locale}'
   assert not errors,errors
   report.append({'width':width,'passed':True,'catalog_names':1672,'countries':149,'official_registrations':88,'cases':['paging continuity','Turkish/Bengali search','source/review filters','dated election provenance','IPU scope','official registration search and branches','four locales','no overflow']});page.close()
  browser.close()
 (OUT/'party-catalog-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
finally:
 server.terminate();server.wait()
