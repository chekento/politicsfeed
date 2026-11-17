"""Exercise personal file imports and OSM without requesting real provider tiles."""
import base64
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'artifacts/visual'
OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8789','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
RSS=b'''<rss version="2.0"><channel><title>Test</title>
<item><title><![CDATA[Importtest <b>Klima</b> &amp; Parlament]]></title><link>https://example.org/politik/1</link><pubDate>Mon, 16 Nov 2026 12:00:00 GMT</pubDate></item>
<item><title>Importtest Haushalt</title><link>/politik/2</link></item>
<item><title>Duplicate</title><link>https://example.org/politik/1</link></item>
<item><title>Unsafe</title><link>javascript:alert(1)</link></item>
<item><title>No link</title></item></channel></rss>'''
PNG=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+a7l0AAAAASUVORK5CYII=')
report=[]
try:
 time.sleep(.4)
 with sync_playwright() as p:
  browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
  for width in [360,390,834,1440]:
   page=browser.new_page(viewport={'width':width,'height':900});errors=[];tile_requests=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   def tile(route):
    tile_requests.append(route.request.url);route.fulfill(status=200,content_type='image/png',body=PNG,headers={'Cache-Control':'max-age=604800'})
   page.route('https://tile.openstreetmap.org/**',tile)
   page.goto('http://127.0.0.1:8789',wait_until='networkidle');page.locator('.dash-card').first.wait_for()
   page.evaluate("state.country='DE';changeView('world')")
   page.get_by_role('button',name='Online-Karte einschalten',exact=True).wait_for();assert not tile_requests
   page.get_by_role('button',name='Online-Karte einschalten',exact=True).click();page.locator('.osm-tile').first.wait_for()
   page.locator('.osm-status').filter(has_text='Zoom').wait_for();assert 1<=len(tile_requests)<=30
   assert page.locator('.osm-attribution').is_visible()
   first=page.locator('.osm-tile').first.get_attribute('src')
   page.get_by_role('button',name='Straßenkarte vergrößern',exact=True).click()
   page.wait_for_function('(first)=>document.querySelector(".osm-tile").src!==first',arg=first)
   stage=page.locator('.osm-stage');stage.focus();stage.press('ArrowRight');stage.press('Escape');page.locator('.osm-status').filter(has_text='Zoom').wait_for()
   page.screenshot(path=str(OUT/f'extensions-{width}-map.png'),animations='disabled')
   page.get_by_role('button',name='Online-Karte ausschalten',exact=True).click();assert not page.locator('.osm-tile').count()
   count=len(tile_requests);page.evaluate("changeView('news')");page.wait_for_timeout(100);assert len(tile_requests)==count
   # Create a bookmark and exercise the actual file-chooser form.
   page.evaluate("state.userSources=[{name:'Private Testquelle',url:'https://example.org/feed.xml'}];state.sourceToolsOpen=true;changeView('sources')")
   page.get_by_role('button',name='RSS-Datei importieren',exact=True).click();dialog=page.locator('.feed-import-dialog')
   dialog.get_by_label('RSS-/Atom-Datei auswählen',exact=True).set_input_files({'name':'feed.xml','mimeType':'application/xml','buffer':RSS})
   dialog.get_by_label('Quellengebiet selbst zuordnen',exact=True).select_option('DE')
   dialog.get_by_role('button',name='Datei prüfen und Vorschau',exact=True).click()
   dialog.get_by_role('status').filter(has_text='2 Titel bereit').wait_for()
   assert page.evaluate('PoliticsFeedImport.articles().length')==0,'preview must be read-only'
   dialog.get_by_role('button',name='Abbrechen',exact=True).click();assert page.evaluate('PoliticsFeedImport.articles().length')==0
   def import_file(payload=RSS):
    page.get_by_role('button',name='RSS-Datei importieren',exact=True).click()
    dlg=page.locator('.feed-import-dialog');dlg.get_by_label('RSS-/Atom-Datei auswählen',exact=True).set_input_files({'name':'feed.xml','mimeType':'application/xml','buffer':payload});dlg.get_by_label('Quellengebiet selbst zuordnen',exact=True).select_option('DE');dlg.get_by_role('button',name='Datei prüfen und Vorschau',exact=True).click();return dlg
   dialog=import_file();dialog.get_by_role('button',name='In dieser Sitzung übernehmen',exact=True).click()
   assert page.evaluate('PoliticsFeedImport.articles().length')==2
   dialog=import_file();dialog.get_by_role('button',name='In dieser Sitzung übernehmen',exact=True).click();assert page.evaluate('PoliticsFeedImport.articles().length')==2,'reimport replaces previous data'
   dialog=import_file(b'<!DOCTYPE rss [<!ENTITY leak SYSTEM "https://example.org/private">]><rss><channel><item><title>&leak;</title></item></channel></rss>');dialog.get_by_role('status').filter(has_text='Keine gültige').wait_for();assert not dialog.get_by_role('button',name='In dieser Sitzung übernehmen',exact=True).is_visible();dialog.get_by_role('button',name='Abbrechen',exact=True).click()
   # Atom, RDF, malformed input, limits and date handling use the same real browser parser.
   checks=page.evaluate('''() => {
    const src={name:'Test',url:'https://example.org/rss'},p=PoliticsFeedImport;
    const atom=p.parse('<feed xmlns="http://www.w3.org/2005/Atom"><entry><title>A</title><link href="https://example.org/a"/><updated>2020-01-01T00:00:00Z</updated></entry></feed>',src);
    if(atom.articles.length!==1||atom.articles[0].published_at!=='2020-01-01T00:00:00.000Z')throw Error('atom');
    const rdf=p.parse('<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns="http://purl.org/rss/1.0/"><item><title>R</title><link>https://example.org/r</link></item></rdf:RDF>',src);if(rdf.articles.length!==1)throw Error('rdf');
    for(const xml of ['<rss><item>','<html/>','<!ENTITY x "x"><rss/>','x'.repeat(p.MAX_BYTES+1)]){let rejected=false;try{p.parse(xml,src)}catch{rejected=true}if(!rejected)throw Error('accepted bad XML')}
    const xml='<rss><channel>'+Array.from({length:305},(_,i)=>'<item><title>T'+i+'</title><link>https://example.org/'+i+'</link><pubDate>2100-01-01</pubDate></item>').join('')+'</channel></rss>';
    const result=p.parse(xml,src);if(result.articles.length!==300||result.skipped!==5||result.articles[0].published_at!==null)throw Error('limits/dates');return true;
   }''');assert checks
   page.evaluate("state.country='ALL';state.region='DE';state.search='Importtest';state.newsFeed='ALL';changeView('news')")
   page.locator('.articles .item').first.wait_for();assert page.locator('.articles .item').count()==2
   assert page.locator('.feed-import-badge').count()==2
   assert page.evaluate('!JSON.stringify(preferenceSnapshot()).includes("Importtest")')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.screenshot(path=str(OUT/f'extensions-{width}-imports.png'),animations='disabled')
   page.evaluate("state.sourceToolsOpen=true;changeView('sources')")
   page.get_by_role('button',name='Sitzungsimport entfernen',exact=True).click();page.locator('dialog.confirm-source').get_by_role('button',name='Abbrechen',exact=True).click();assert page.evaluate('PoliticsFeedImport.articles().length')==2
   page.get_by_role('button',name='Sitzungsimport entfernen',exact=True).click();page.locator('dialog.confirm-source').get_by_role('button',name='Ja, Quelle entfernen',exact=True).click();assert page.evaluate('PoliticsFeedImport.articles().length')==0
   assert not errors,errors
   report.append({'width':width,'mock_tiles':len(tile_requests),'parser_cases':'RSS/Atom/RDF, duplicates, missing/unsafe links, DTD/entity, malformed, size/item limits, future dates','passed':True});page.close()
  browser.close()
 (OUT/'extensions-ui-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
finally:
 server.terminate();server.wait()
