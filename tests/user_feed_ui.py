"""Own-feed UI, network limits, errors, cancellation and session-only merge."""
import json,os,subprocess,time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'artifacts/visual';OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8797','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
RSS='<rss><channel><item><title>Eigener Live-Test Haushalt</title><link>https://example.org/news/1</link></item><item><title>Eigener Live-Test Klimapolitik</title><link>/news/2</link></item></channel></rss>'
report=[]
try:
 time.sleep(.3)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'))
  for width in [360,390,834,1440]:
   page=browser.new_page(viewport={'width':width,'height':900});errors=[];requests=[];mode={'value':'ok'}
   page.on('pageerror',lambda e:errors.append(str(e)))
   def handle(route):
    requests.append(route.request)
    headers={'Access-Control-Allow-Origin':'*'}
    if mode['value']=='denied':route.abort();return
    if mode['value']=='429':route.fulfill(status=429,headers=headers,body='limit');return
    if mode['value']=='large':route.fulfill(status=200,headers=headers,body='x'*(2*1024*1024+1));return
    route.fulfill(status=200,headers=headers,content_type='application/rss+xml',body='<html/>' if mode['value']=='bad' else RSS)
   page.route('https://example.org/**',handle)
   page.goto('http://127.0.0.1:8797',wait_until='networkidle');page.locator('.dash-card').first.wait_for()
   page.evaluate("state.userSources=[{name:'Meine Nachrichten',url:'https://example.org/feed.xml'}];state.sourceToolsOpen=true;changeView('sources')")
   assert not requests
   def open_fetch():
    page.get_by_role('button',name='Feed jetzt abrufen',exact=True).click();dlg=page.locator('.feed-import-dialog');assert not dlg.locator('.feed-import-file').is_visible();return dlg
   dialog=open_fetch();assert not requests
   dialog.get_by_label('Quellengebiet selbst zuordnen',exact=True).select_option('DE')
   dialog.get_by_role('button',name='Jetzt abrufen und Vorschau',exact=True).click();dialog.get_by_role('status').filter(has_text='2 Titel bereit').wait_for()
   assert page.evaluate('PoliticsFeedImport.articles().length')==0
   assert requests[0].headers.get('cookie') is None and requests[0].headers.get('referer') is None
   dialog.get_by_role('button',name='Abbrechen',exact=True).click();assert page.evaluate('PoliticsFeedImport.articles().length')==0
   dialog=open_fetch();dialog.get_by_role('button',name='Jetzt abrufen und Vorschau',exact=True).click();dialog.get_by_role('button',name='In dieser Sitzung übernehmen',exact=True).click()
   assert page.evaluate('PoliticsFeedImport.articles().length')==2
   for failure,message in [('429','begrenzt Abrufe'),('denied','Browser konnte'),('bad','Keine gültige'),('large','groß')]:
    mode['value']=failure;dialog=open_fetch();dialog.get_by_role('button',name='Jetzt abrufen und Vorschau',exact=True).click();dialog.get_by_role('status').filter(has_text=message).wait_for()
    assert not dialog.get_by_role('button',name='In dieser Sitzung übernehmen',exact=True).is_visible()
    assert page.evaluate('PoliticsFeedImport.articles().length')==2
    assert dialog.get_by_role('button',name='Jetzt abrufen und Vorschau',exact=True).is_enabled()
    dialog.get_by_role('button',name='Abbrechen',exact=True).click()
   mode['value']='ok';dialog=open_fetch();dialog.get_by_role('button',name='Jetzt abrufen und Vorschau',exact=True).click();dialog.get_by_role('button',name='In dieser Sitzung übernehmen',exact=True).click();assert page.evaluate('PoliticsFeedImport.articles().length')==2
   # Abort cannot write; reject invalid public URLs before any request.
   checks=page.evaluate('''async()=>{const p=PoliticsUserFeed,source={name:'Test',url:'https://example.org/rss'};
    const controller=new AbortController();controller.abort();let aborted=false;try{await p.load(source,{signal:controller.signal})}catch(e){aborted=e.message==='feedCancelled'}if(!aborted)throw Error('abort');
    for(const url of ['http://example.org/rss','https://127.0.0.1/rss','https://name:secret@example.org/rss']){let blocked=false;try{await p.load({name:'Test',url})}catch(e){blocked=e.message==='feedInvalid'}if(!blocked)throw Error('URL accepted')}
    // Outstanding request must be cancelled on dialog close; late data cannot commit itself.
    const saved=window.fetch;window.fetch=(_,options)=>new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}));
    const aborter=new AbortController();const job=p.load(source,{signal:aborter.signal});aborter.abort();let cancel=false;try{await job}catch(e){cancel=e.message==='feedCancelled'}finally{window.fetch=saved}if(!cancel)throw Error('inflight abort');return true;
   }''');assert checks
   page.evaluate("state.country='ALL';state.region='DE';state.search='Eigener Live-Test';state.newsFeed='ALL';changeView('news')")
   page.locator('.articles .item').first.wait_for();assert page.locator('.articles .item').count()==2
   assert page.evaluate('!JSON.stringify(preferenceSnapshot()).includes("Eigener Live-Test")')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.screenshot(path=str(OUT/f'user-feed-{width}.png'),animations='disabled')
   page.reload(wait_until='networkidle');assert page.evaluate('PoliticsFeedImport.articles().length')==0
   assert not errors,errors
   report.append({'width':width,'requests':len(requests),'preview_accept_cancel_errors_reimport_session':True});page.close()
  browser.close()
 (OUT/'user-feed-ui-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
finally:
 server.terminate();server.wait()
