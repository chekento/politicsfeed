"""Reference-view screenshots and shared responsive navigation checks.
Never takes example statistics from the supplied concepts as production data.
"""
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'artifacts'/'visual';OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8766','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
try:
 time.sleep(1)
 with sync_playwright() as p:
  browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
  errors=[]
  for device,width,height in [('desktop',1440,1000),('tablet',834,1112),('phone',390,844)]:
   page=browser.new_page(viewport={'width':width,'height':height})
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto('http://127.0.0.1:8766',wait_until='networkidle')
   page.locator('.dash-card').first.wait_for()
   assert page.locator('.dash-card-icon svg').count()==4
   page.get_by_role('button',name='Einstellungen öffnen',exact=True).click()
   assert page.locator('#view').get_attribute('data-page')=='settings'
   page.locator('.sidebar [data-view="dashboard"]').click()
   assert page.locator('.section-nav').get_by_text('Hyperlokal',exact=True).count()==0
   assert page.locator('.hero').inner_text().find('Ahrensburg')==-1
   assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
   for route in ['dashboard','news','world','elections','governments','parties','sources','settings']:
    if route in ['dashboard','news','world','governments','settings']:
     page.locator('.sidebar [data-view="'+route+'"]').click()
    else: page.locator('.section-nav [data-destination="'+route+'"]').click()
    page.wait_for_timeout(450)
    page.evaluate("window.scrollTo(0,0)")
    assert page.locator(".hero h1").is_visible(),device+" "+route+" missing title"
    assert page.locator('#view').get_attribute('data-page')==route
    if page.evaluate('document.documentElement.scrollWidth')>width+2:
     print('Overflow elements:',page.evaluate("[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:e.className,x:e.getBoundingClientRect().x,right:e.getBoundingClientRect().right})).filter(e=>e.right>innerWidth+2&&e.x>=0).slice(0,20)"),flush=True)
     page.screenshot(path=str(OUT/f'failure-{device}-{route}.png'))
    assert page.evaluate('document.documentElement.scrollWidth')<=width+2,device+' '+route+' overflow'
    for tab in ['dashboard','news','world','governments','settings']:
     box=page.locator('.sidebar [data-view="'+tab+'"]').bounding_box()
     assert box and 0<=box['x'] and box['x']+box['width']<=width+1
    page.screenshot(path=str(OUT/f'design-{device}-{route}.png'))
    if route=='governments':
     page.locator('.chronicle-jump').click();page.wait_for_timeout(250)
     page.screenshot(path=str(OUT/f'design-{device}-chronicle.png'))
    if route=='settings':
     page.get_by_role('button',name='☀ Hell',exact=True).click()
     assert page.locator('html').get_attribute('data-theme')=='light'
     page.get_by_role('button',name='☾ Dunkel',exact=True).click()
     page.get_by_label('Reduzierte Animationen',exact=True).check()
     assert 'reduce-motion' in page.locator('html').get_attribute('class')
     assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
   page.locator('.sidebar [data-view="settings"]').click()
   page.locator('select[aria-label="Standort-Land manuell auswählen"]').select_option('DE')
   page.get_by_role('button',name='Region übernehmen',exact=True).click()
   page.locator('select[aria-label="Amtlich bestätigte Region manuell auswählen"]').select_option('AHRENSBURG')
   page.locator('.sidebar [data-view="world"]').click()
   assert page.locator('.verified-region-panel').count()==1
   assert '01062001' in page.locator('.verified-region-panel').inner_text()
   page.screenshot(path=str(OUT/f'design-{device}-manual-region.png'))
   page.locator('.sidebar [data-view="settings"]').click()
   page.locator('select[aria-label="Standort-Land manuell auswählen"]').select_option('ALL')
   page.get_by_role('button',name='Region übernehmen',exact=True).click()
   page.locator('.sidebar [data-view="world"]').click()
   assert page.locator('.verified-region-panel').count()==0
   page.close()
  assert not errors,errors
  browser.close()
 print('Responsive design checks passed at 390px, 834px and 1440px; 27 current screenshots captured.')
finally:
 server.terminate();server.wait(timeout=5)
