"""Quantitative regressions for the observed unreadable light controls/cards."""
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'artifacts/visual';OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8768','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
CONTRAST="""(e)=>{
 const c=getComputedStyle(e), rgb=s=>(s.match(/[\\d.]+/g)||[]).slice(0,3).map(Number),lum=s=>{const v=rgb(s).map(n=>{n/=255;return n<=.04045?n/12.92:((n+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
 const bg=e.closest('.stat,.dash-card')||e;const b=getComputedStyle(bg).backgroundColor;
 const f=lum(c.color),v=lum(b);return {ratio:(Math.max(f,v)+.05)/(Math.min(f,v)+.05),color:c.color,background:b,text:e.textContent.slice(0,80)};
}"""
try:
 time.sleep(1)
 with sync_playwright() as p:
  browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
  errors=[]
  for device,width,height in [('phone',390,844),('tablet',834,1112),('desktop',1440,1000)]:
   page=browser.new_page(viewport={'width':width,'height':height})
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto('http://127.0.0.1:8768/#settings',wait_until='networkidle')
   page.get_by_role('button',name='☀ Hell',exact=True).click()
   for route in ['settings','dashboard','news','world','governments','parties','sources','elections']:
    if route in ['settings','dashboard','news','world','governments']:
     page.locator('.sidebar [data-view="'+route+'"]').click()
    else:page.locator('.section-nav [data-destination="'+route+'"]').click()
    page.locator('.hero h1').wait_for()
    assert page.locator('html').get_attribute('data-theme')=='light'
    if route=='elections':
     page.get_by_role('button',name='Amtliche Ergebnisse',exact=True).click()
     page.locator('.election-region').first.wait_for()
     page.locator('.election-area-controls>summary').click()
    for node in page.locator('.field,.search-field,.btn.outline,.stat .num,.stat .label,.stat .micro,.dash-card-value,.dash-card-label,.dash-card-detail').all():
     if node.is_visible():
      result=node.evaluate(CONTRAST)
      assert result['ratio']>=4.5,(device,route,result)
    assert page.locator('.topbar-title strong').evaluate('(e)=>getComputedStyle(e).color')=='rgb(241, 246, 251)'
    assert page.evaluate('document.documentElement.scrollWidth')<=width+2,(device,route,'overflow')
    page.evaluate('window.scrollTo(0,0)')
    if route in ['dashboard','settings','sources','elections']:
     page.screenshot(path=str(OUT/f'theme-{device}-{route}.png'),animations='disabled')
   page.locator('.sidebar [data-view="settings"]').click()
   page.get_by_role('button',name='☾ Dunkel',exact=True).click()
   assert page.locator('html').get_attribute('data-theme')=='dark'
   page.get_by_role('button',name='▣ System',exact=True).click()
   page.emulate_media(color_scheme='light')
   # The system setting follows the OS without an additional user click.
   expect(page.locator('html')).to_have_attribute('data-theme','light')
   page.emulate_media(color_scheme='dark')
   expect(page.locator('html')).to_have_attribute('data-theme','dark')
   assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
   page.close()
  assert not errors,errors
  browser.close()
 print('Light-mode control/card contrast >=4.5:1 at 390/834/1440px; dark/system switching and no implicit persistence verified.')
finally:
 server.terminate();server.wait(timeout=5)
