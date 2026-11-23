"""Foreground subscriptions: opt-in, cache restart, failure, cancellation and deletion."""
import json, os, subprocess, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'artifacts/visual';OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python3','-m','http.server','8798','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
RSS='<rss><channel><item><title>Subscriptiontest Haushalt</title><link>https://example.org/news/1</link></item><item><title>Subscriptiontest Klima</title><link>https://example.org/news/2</link></item></channel></rss>'
report=[]
try:
 time.sleep(.3)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'))
  for width in [360,390,834,1440]:
   page=browser.new_page(viewport={'width':width,'height':900});errors=[];requests=[];mode={'value':'ok'}
   page.on('pageerror',lambda e:errors.append(str(e)))
   def respond(route):
    requests.append(route.request.url)
    route.fulfill(status=429 if mode['value']=='fail' else 200,headers={'Access-Control-Allow-Origin':'*'},content_type='application/rss+xml',body=RSS)
   page.route('https://example.org/**',respond)
   page.goto('http://127.0.0.1:8798',wait_until='networkidle');page.locator('.dash-card').first.wait_for()
   page.evaluate("state.userSources=[{name:'Meine Nachrichten',url:'https://example.org/rss'}];state.sourceToolsOpen=true;changeView('sources')")
   assert page.locator('.feed-subscribe').is_disabled();assert page.locator('.feed-cache-toggle').is_disabled();assert not requests
   page.evaluate("state.persist=true;PoliticsFeedSubscriptions.setStorage(true);persist();render()")
   # Explicit checkbox does not immediately request a remote source.
   page.locator('.feed-subscribe').check();assert not requests
   page.locator('.feed-cache-toggle').check()
   assert page.evaluate('PoliticsFeedSubscriptions.cache()')
   assert page.evaluate('PoliticsFeedSubscriptions.tick({now:Date.now()+16*60*1000})')
   assert len(requests)==1 and page.evaluate('PoliticsFeedImport.articles().length')==2
   assert page.evaluate("JSON.parse(localStorage.getItem(PoliticsFeedSubscriptions.KEY)).feeds[0].articles.length")==2
   assert page.evaluate("!JSON.stringify(preferenceSnapshot()).includes('Subscriptiontest')")
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.screenshot(path=str(OUT/f'feed-subscriptions-{width}.png'),animations='disabled')
   # Active source drafts block an automatic refresh and keep their focus/value.
   page.locator('.source-create-form input[type=text]').fill('Unsaved draft')
   assert not page.evaluate('PoliticsFeedSubscriptions.tick({now:Date.now()+24*60*60*1000})')
   assert page.locator('.source-create-form input[type=text]').input_value()=='Unsaved draft';assert len(requests)==1
   page.locator('.source-create-form input[type=text]').evaluate('(el)=>el.blur()')
   # Return the synthetic scheduler clock to real time before testing startup.
   page.evaluate("{const key=PoliticsFeedSubscriptions.KEY,data=JSON.parse(localStorage.getItem(key));data.items.forEach(i=>i.lastAttempt=new Date().toISOString());localStorage.setItem(key,JSON.stringify(data))}")
   # Fresh cache survives reload without an unsolicited fresh request.
   page.reload(wait_until='networkidle');page.locator('.source-toolbox').wait_for(state='attached')
   assert page.evaluate('PoliticsFeedImport.articles().length')==2;assert len(requests)==1
   page.locator(".source-toolbox summary").click()
   mode['value']='fail'
   assert not page.evaluate('PoliticsFeedSubscriptions.tick({now:Date.now()+40*60*1000})')
   assert len(requests)==2;assert page.evaluate('PoliticsFeedImport.articles().every(a=>a.stale)')
   assert not page.evaluate('PoliticsFeedSubscriptions.tick({now:Date.now()+41*60*1000})');assert len(requests)==2
   assert not page.evaluate('PoliticsFeedSubscriptions.tick({hidden:true,now:Date.now()+3*60*60*1000})')
   assert not page.evaluate('PoliticsFeedSubscriptions.tick({online:false,now:Date.now()+3*60*60*1000})');assert len(requests)==2
   # Unsubscribe cancels an in-flight read and ignores its late result.
   assert page.evaluate('''async()=>{const original=PoliticsUserFeed;let release;
    window.PoliticsUserFeed={...original,load:()=>new Promise(resolve=>{release=resolve})};
    const job=PoliticsFeedSubscriptions.tick({now:Date.now()+4*60*60*1000});
    PoliticsFeedSubscriptions.subscribe({name:'Meine Nachrichten',url:'https://example.org/rss'},false);
    release('<rss><channel><item><title>Late result</title><link>https://example.org/late</link></item></channel></rss>');
    const result=await job;window.PoliticsUserFeed=original;
    return !result&&!PoliticsFeedImport.articles().some(a=>a.title==='Late result');}''')
   page.evaluate('render()');assert not page.locator('.feed-subscribe').is_checked()
   # Cache off removes stored headlines but preserves this session's accepted titles.
   page.locator('.feed-cache-toggle').uncheck();assert page.evaluate('PoliticsFeedImport.articles().length')==2
   assert page.evaluate('JSON.parse(localStorage.getItem(PoliticsFeedSubscriptions.KEY)).feeds.length')==0
   page.reload(wait_until='networkidle');assert page.evaluate('PoliticsFeedImport.articles().length')==0
   # Corrupt/unsafe cache cannot inject links; valid retained rows are capped and deduplicated.
   assert page.evaluate('''()=>{const p=PoliticsFeedImport,src={name:'Safe feed',url:'https://example.org/rss'};
    const base={source:{...src,country:'DE',fetched:true},imported_at:new Date().toISOString(),articles:[{title:'Unsafe',url:'javascript:alert(1)'}]};
    if(p.normalize(base)!==null)return false;
    base.articles=Array.from({length:305},(_,i)=>({title:'T'+i,url:'https://example.org/'+i,published_at:'2100-01-01'}));
    const normalized=p.normalize(base);if(normalized.articles.length!==300||normalized.articles.some(a=>a.published_at))return false;
    p.commit(normalized);PoliticsFeedSubscriptions.setCache(true);
    const saved=JSON.parse(localStorage.getItem(PoliticsFeedSubscriptions.KEY));
    if(saved.feeds[0].articles.length!==50)return false;
    PoliticsFeedSubscriptions.setStorage(false);return localStorage.getItem(PoliticsFeedSubscriptions.KEY)===null&&!PoliticsFeedSubscriptions.enabled(src.url)&&!PoliticsFeedSubscriptions.cache();}''')
   # Quota errors are visible and do not discard session titles.
   assert page.evaluate('''()=>{PoliticsFeedSubscriptions.setStorage(true);const original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')};try{PoliticsFeedSubscriptions.setCache(true);return PoliticsFeedSubscriptions.storageError()&&PoliticsFeedImport.articles().length===300}finally{Storage.prototype.setItem=original;PoliticsFeedSubscriptions.setStorage(false)}}''')
   # A failing write while disabling caching cannot leave the old saved headlines behind.
   assert page.evaluate('''()=>{PoliticsFeedSubscriptions.setStorage(true);PoliticsFeedSubscriptions.setCache(true);const original=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('Quota','QuotaExceededError')};try{PoliticsFeedSubscriptions.setCache(false);return localStorage.getItem(PoliticsFeedSubscriptions.KEY)===null}finally{Storage.prototype.setItem=original;PoliticsFeedSubscriptions.setStorage(false)}}''')
   # Importing settings never imports subscription consent or keeps old cached titles.
   assert page.evaluate('''async()=>{const source={name:'Meine Nachrichten',url:'https://example.org/rss'};PoliticsFeedSubscriptions.setStorage(true);PoliticsFeedSubscriptions.subscribe(source,true);PoliticsFeedSubscriptions.setCache(true);const p=PoliticsProfiles.normalize(preferenceSnapshot(),profileContext());if(!(await applyProfile(p)))return false;return !PoliticsFeedSubscriptions.enabled(source.url)&&!PoliticsFeedSubscriptions.cache()&&PoliticsFeedImport.articles().length===0}''')
   # Revocation through the existing YouTube settings switch also stops RSS storage.
   page.evaluate("PoliticsFeedSubscriptions.setStorage(true);PoliticsFeedSubscriptions.subscribe(state.userSources[0],true);state.partySubtab='shortcuts';changeView('parties')")
   page.get_by_role('checkbox',name='Shortcuts und persönliche Einstellungen dauerhaft nur in diesem Browser speichern',exact=True).uncheck()
   assert page.evaluate('!state.persist&&localStorage.getItem(PoliticsFeedSubscriptions.KEY)===null&&!PoliticsFeedSubscriptions.enabled(state.userSources[0].url)')
   page.evaluate('render()');assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   assert not errors,errors
   report.append({'width':width,'requests':len(requests),'opt_in_restart_error_backoff_cancel_cache_revocation_quota':True});page.close()
  browser.close()
 (OUT/'feed-subscriptions-ui-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report))
finally:
 server.terminate();server.wait()
