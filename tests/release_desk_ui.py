"""Exercise the actual browser UI without sending any browser request externally."""
import functools, os, base64
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from datetime import datetime, timezone
from pathlib import Path
import threading
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
with ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root))) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    origin=f"http://127.0.0.1:{server.server_port}/"
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch()
            for width,lang in [(390,"de-DE"),(360,"en-GB"),(320,"fr-CA"),(834,"es-MX"),(1440,"de-DE")]:
                page=browser.new_page(locale=lang,viewport={"width":width,"height":920},has_touch=width<500)
                errors=[]
                def log_error(error):
                    errors.append(str(error))
                    print(str(error),error.stack,flush=True)
                def screenshot(name):
                    if width==390 and os.environ.get("PF_SHOW_UI")=="true":
                        data=base64.b64encode(page.screenshot(type="jpeg",quality=69)).decode()
                        for n in range(0,len(data),3000): print("PFTEST_"+name+" "+data[n:n+3000],flush=True)
                page.on("pageerror",log_error)
                page.route("**/*",lambda route: route.continue_() if route.request.url.startswith(origin) else route.abort())
                page.goto(origin+"#news",wait_until="domcontentloaded")
                focus=page.locator(".pf-news-desk [data-pf-focus]")
                expect(focus).to_have_count(6,timeout=20000)
                expect(page.locator("html")).to_have_attribute("lang",lang[:2])
                first=page.locator(".news-main .articles .item").first
                expect(first).to_be_visible(timeout=12000)
                manual=page.locator(".fr-hero .fr-action")
                expect(manual).to_be_visible()
                expect(manual).to_have_text({"de":"Aktualisieren","en":"Refresh","fr":"Actualiser","es":"Actualizar"}[lang[:2]])
                assert manual.bounding_box()["height"]>=44 and manual.bounding_box()["y"]<170
                assert page.evaluate("document.documentElement.scrollWidth")<=width+1
                screenshot("desk")
                page.locator(".ds-open").click()
                expect(page.locator(".ds-sheet")).to_be_visible()
                expect(page.locator(".ds-single")).to_have_count(0)
                assert page.locator(".ds-sheet").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                page.locator(".ds-sheet .pf-x").click()
                if width==320 and os.environ.get("PF_SHOW_UI")=="true":
                    data=base64.b64encode(page.screenshot(type="jpeg",quality=75)).decode()
                    for n in range(0,len(data),3000): print("PFTEST_small "+data[n:n+3000],flush=True)
                if width==390:
                    held=[]
                    page.route("**/data/news.json",lambda route: held.append(route))
                    def upcoming():
                        for j in range(100):
                            if held:break
                            page.wait_for_timeout(40)
                        assert len(held)==1,len(held)
                        return held.pop()
                    manual.click()
                    expect(manual).to_have_attribute("aria-busy","true")
                    manual.evaluate("e=>e.click()")
                    upcoming().fulfill(status=503,body="unavailable")
                    expect(page.locator(".fr-failed")).to_be_visible()
                    expect(first).to_be_visible()
                    page.locator(".fr-hide").click()
                    manual.click()
                    upcoming().fulfill(path=root/"data/news.json",content_type="application/json")
                    expect(page.locator(".fr-success")).to_contain_text("Keine neuen Titel")
                    page.locator(".fr-hide").click()
                    page.evaluate("""() => {
                      const el=document.querySelector('.fr-hero h1');
                      for(const [type,y] of [['touchstart',110],['touchmove',230],['touchend',230]]){
                        const pt=new Touch({identifier:1,target:el,clientX:40,clientY:y});
                        el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[pt],changedTouches:[pt]}));
                      }
                    }""")
                    req=upcoming()
                    new=page.evaluate("""() => {
                        const s=structuredClone(localNewsEdition.snapshot);
                        s.checked_at=s.last_success_at=new Date(Date.parse(s.checked_at)+1000).toISOString();
                        s.articles.unshift({...s.articles[0],id:"manual-test",title:"Refresh Test",url:"https://example.org/new",published_at:s.checked_at});
                        window.keptCard=document.querySelector('.news-main .item');
                        window.scrollTo({top:500,behavior:'instant'});return s;
                    }""")
                    req.fulfill(json=new)
                    page.wait_for_function("() => !rssRefreshBusy && !!pendingNewsSnapshot")
                    assert page.evaluate("window.scrollY>300&&window.keptCard===document.querySelector('.news-main .item')")
                    expect(page.locator(".rss-update-notice .btn.primary")).to_be_visible()
                    expect(page.locator(".fr-float")).to_be_hidden()
                    page.locator(".rss-update-notice .btn.outline").click()
                    page.locator(".fr-float").click()
                    expect(page.locator(".fr-open")).to_contain_text("Neu im Feed · 1")
                    page.locator(".fr-open").click()
                    expect(page.locator(".bf-detail")).to_contain_text("Refresh Test")
                    page.keyboard.press("Escape")
                    page.unroute("**/data/news.json")
                    page.reload(wait_until="domcontentloaded")
                    expect(first).to_be_visible(timeout=16000)
                    print("Manual refresh, retry, deduplication, pull, reading position and new-only sheet passed",flush=True)
                page.locator(".ed-launchers .bf-open").first.click()
                page.locator(".bf-manage").click()
                page.locator('.bf-tags [data-key="law"]').click()
                page.locator('.bf-codes [data-key="DE"]').click()
                screenshot("edit")
                page.locator(".bf-edit .bf-apply").click()
                expect(page.locator(".bf-personal .bf-row").first).to_be_visible()
                assert page.evaluate('state.myTopics.includes("law")&&state.countryWatch.includes("DE")')
                screenshot("mine")
                page.locator(".bf-manage").click()
                page.locator(".bf-edit .bf-reset").click()
                page.locator(".bf-edit .bf-apply").click()
                page.locator(".bf-personal .pf-x").first.click()
                first.locator(".pf-more").click()
                page.locator(".bf-follow").click()
                expect(page.locator(".bf-personal .bf-following button")).to_have_count(1)
                page.locator(".bf-following button").click()
                expect(page.locator(".bf-personal .bf-row")).to_have_count(0)
                page.locator(".bf-personal .pf-x").first.click()
                page.locator(".ed-show").click()
                page.locator('[data-density="list"]').click()
                expect(page.locator("#view.ea-compact")).to_have_count(1)
                screenshot("compact")
                page.locator(".ed-show").click()
                page.locator('[data-density="cards"]').click()
                expect(first.locator(".ea-origin")).to_be_visible()
                if width==1440 and os.environ.get("PF_SHOW_UI")=="true":
                    data=base64.b64encode(page.screenshot(type="jpeg",quality=70)).decode()
                    for n in range(0,len(data),3000): print("PFTEST_wide "+data[n:n+3000],flush=True)
                page.locator(".ed-open-compare").click()
                expect(page.locator(".ed-country-bar")).to_have_count(5)
                page.locator(".ed-controls select").first.select_option("money")
                expect(page.locator(".ed-compare")).to_be_visible()
                page.locator(".ed-country-bar[data-market=US]").click()
                expect(page.locator(".ed-country-bar[data-market=US]")).to_have_attribute("aria-pressed","true")
                screenshot("compare")
                page.locator(".ed-controls select").first.select_option("all")
                page.locator(".ed-compare input").fill("Bundestag")
                page.locator(".ed-compare .pf-find button").click()
                expect(page.locator(".ed-output .pf-hit").first).to_be_visible()
                page.locator(".ed-compare .pf-x").click()
                page.locator(".ed-open-saved").click()
                page.locator(".ed-saved input").fill("Bundestag")
                page.locator(".ed-saved .pf-find button").click()
                expect(page.locator(".ed-query-open")).to_have_count(1)
                page.locator(".ed-query .pf-x").click()
                expect(page.locator(".ed-query-open")).to_have_count(0)
                page.locator(".ed-saved .pf-sheet-head button").click()
                if width==390: assert first.bounding_box()["y"]<420,first.bounding_box()
                page.locator("#menu").click()
                expect(page.locator(".pf-menu .pf-build")).to_contain_text("0.1.58-lab")
                screenshot("menu")
                page.locator(".ed-themes button").nth(1).click()
                expect(page.locator("html")).to_have_attribute("data-theme","light")
                page.locator(".pf-menu .pf-x").first.click()
                screenshot("light")
                page.locator("#menu").click()
                page.locator(".ed-themes button").first.click()
                expect(page.locator("html")).to_have_attribute("data-theme","dark")
                assert page.evaluate("PoliticsUX.closeTop()")
                expect(page.locator(".pf-menu")).to_have_count(0)
                page.locator("#global-search-trigger").click()
                page.locator(".pf-search input").fill("22926")
                expect(page.locator(".pf-matches button.pf-hit").first).to_contain_text("Ahrensburg")
                page.locator(".pf-search .bf-region-open").first.click()
                # No German regional press is distributed. Verify the empty-state path
                # and the region auto-selection, then exercise a synthetic on-device feed.
                expect(page.locator(".bf-region .bf-local-feeds")).to_be_visible()
                page.locator(".bf-region .bf-local-feeds").click()
                expect(page.locator(".ds-controls select").first).to_have_value("SH")
                expect(page.locator(".ds-row").first).to_be_visible()
                page.locator(".ds-sheet .pf-x").click()
                page.locator(".bf-region .pf-x").click()
                page.evaluate("""() => {
                  const f=catalog.sources.find(x=>x.id==="sh-press");
                  news.articles.push({id:"test-sh",title:"Testmeldung aus dem Landtag",source_name:f.name,source_id:f.id,
                     country:"DE",region:"SH",type:"official",published_at:news.checked_at,stale:false,url:"https://example.org/test"});
                }""")
                page.locator(".pf-search .bf-region-open").first.click()
                expect(page.locator(".bf-region .bf-row").first).to_be_visible()
                page.evaluate("news.articles.pop()")
                expect(page.locator(".bf-region [data-key=federal]")).to_be_visible()
                duplicates=page.locator(".bf-region .bf-copies")
                if duplicates.count():
                    duplicates.first.locator("summary").click()
                    expect(duplicates.first.locator("a").first).to_be_visible()
                screenshot("region")
                page.locator(".bf-region .bf-political").click()
                expect(page.locator(".bf-region .bf-political")).to_have_attribute("aria-pressed","true")
                page.locator(".bf-region .pf-sheet-head button").click()
                page.locator(".pf-search input").fill("Bundestag")
                expect(page.locator(".pf-search a.pf-hit").first).to_be_visible()
                screenshot("search")
                page.keyboard.press("Escape")
                expect(page.locator(".pf-search")).to_have_count(0)
                page.locator(".pf-filter-toggle").click()
                expect(page.locator(".pf-filters")).to_be_visible()
                screenshot("filters")
                page.locator('[data-quick-value="7d"]').click()
                expect(page.locator(".news-period")).to_have_value("7d")
                page.locator('[data-quick-value="7d"]').click()
                page.locator(".priority-mode").select_option("latest")
                assert not page.evaluate("state.newsBriefing")
                page.locator(".priority-mode").select_option("briefing")
                page.locator(".pf-done").click()
                expect(page.locator(".pf-filters")).not_to_be_visible()
                page.locator(".ed-show").click()
                screenshot("options")
                page.locator(".pf-stats").click()
                expect(page.locator(".pf-analysis .newsroom-feed-status")).to_be_visible()
                page.keyboard.press("Escape")
                page.locator(".ed-show").click()
                page.locator(".pf-density").click()
                expect(page.locator(".pf-density")).to_have_attribute("aria-pressed","true")
                for code in ("DE","US","GB","AU","CA"):
                    chip=page.locator(f'[data-pf-focus="{code}"]')
                    chip.click()
                    expect(chip).to_have_attribute("aria-pressed","true")
                    assert page.evaluate("visibleNews().length")>0,code
                    assert page.evaluate("visibleNews().every(a=>a.country===state.country)")
                page.locator(".ed-show").click()
                page.locator(".pf-political").click()
                expect(page.locator(".pf-political")).to_have_attribute("aria-pressed","true")
                assert page.evaluate("visibleNews().every(a=>PoliticsNewsFilters.political(a))")
                page.locator(".ed-show").click()
                page.locator(".pf-political").click()
                page.locator('[data-pf-focus="ALL"]').click()
                mark=page.locator(".articles .pf-article-tools button[aria-pressed]").first
                expect(mark).to_be_visible(timeout=12000)
                if width>850:
                    page.locator(".ed-show").click()
                    page.locator(".pf-jump").click()
                else: first.evaluate("el=>el.scrollIntoView({block:'start'})")
                page.wait_for_timeout(240)
                screenshot("headlines")
                bar=page.locator(".articles .pf-article-tools").first
                assert bar.evaluate("node=>node.scrollWidth<=node.clientWidth+1"),width
                bar.locator(".pf-more").click()
                expect(page.locator(".pf-actions")).to_be_visible()
                screenshot("tools")
                page.locator('.pf-actions [data-tool="related"]').click()
                expect(page.locator(".pf-related")).to_be_visible()
                page.keyboard.press("Escape")
                expect(page.locator(".pf-related")).to_have_count(0)
                mark.click()
                expect(mark).to_have_attribute("aria-pressed","true")
                expect(page.locator(".pf-reading-list summary")).to_contain_text("(1)")
                page.locator(".pf-reading-list summary").click()
                page.locator(".pf-reading-entries button").click()
                expect(mark).to_have_attribute("aria-pressed","false")
                bar.locator(".pf-more").click()
                expect(page.locator(".pf-actions")).to_be_visible()
                page.locator('.pf-actions [data-tool="filter"]').click()
                assert page.evaluate("visibleNews().length>0 && visibleNews().every(a=>a.source_id===state.newsFeed)")
                expect(page.locator(".pf-reading-list summary")).to_contain_text("(0)")
                assert page.evaluate("document.documentElement.scrollWidth")<=width+1
                page.evaluate("changeView('world')")
                expect(page.locator(".ed-map-actions .btn").first).to_be_visible()
                expect(page.locator(".pf-pin")).to_have_count(5)
                page.evaluate("window.scrollTo(0,0)")
                page.wait_for_timeout(2700) if width==390 else None
                screenshot("world")
                page.locator('.ea-bar [data-scope=eu]').click()
                expect(page.locator(".ea-eupin")).to_have_count(27)
                expect(page.locator(".ea-countries .ea-result")).to_have_count(27)
                page.evaluate("window.scrollTo(0,0)")
                screenshot("eu")
                page.locator(".bf-choose").click()
                page.locator(".bf-topic").select_option("law")
                page.locator(".bf-range").select_option("24")
                screenshot("lens")
                page.locator(".bf-apply").click()
                expect(page.locator(".bf-clear")).to_be_visible()
                assert page.evaluate("""Brief.mapRows().every(a=>Press.subjects(a).includes('law')) &&
                    Brief.mapRows().filter(a=>EuroAtlas.isMember(a.country)).length===
                    [...document.querySelectorAll('.ea-countries .ea-result b')].reduce((n,b)=>n+Number(b.textContent),0)""")
                page.wait_for_timeout(220)
                screenshot("lawmap")
                page.locator(".bf-hits").click()
                expect(page.locator(".bf-detail .bf-row").first).to_be_visible()
                page.keyboard.press("Escape")
                page.locator(".bf-clear").click()
                expect(page.locator(".bf-clear")).to_be_hidden()
                assert page.evaluate("document.documentElement.scrollWidth")<=width+1
                scope=page.locator(".ea-card .geo-map")
                euview=scope.get_attribute("viewBox")
                assert float(euview.split()[2])<450
                page.locator(".ea-toggle-labels").click()
                expect(page.locator(".ea-labels")).to_be_hidden()
                page.locator(".ea-toggle-labels").click()
                page.locator('.ea-atlas [data-atlas-layer="parties"]').click()
                expect(scope).to_have_attribute("viewBox",euview)
                page.locator('.ea-atlas [data-atlas-layer="news"]').click()
                expect(page.locator(".ea-eupin")).to_have_count(27)
                page.locator('.ea-atlas .ea-search').click()
                page.locator('.ea-picker input').fill("MT")
                page.locator('.ea-picker .ea-result[data-code="MT"]').click()
                expect(page.locator(".pf-country")).to_be_visible()
                page.locator(".pf-country .ea-watch").click()
                expect(page.locator(".pf-country .ea-watch")).to_have_attribute("aria-pressed","true")
                screenshot("malta")
                page.locator(".pf-country .btn.outline").first.click()
                expect(page.locator(".atlas-country-select")).to_have_value("MT")
                expect(scope).not_to_have_attribute("viewBox",euview)
                page.locator(".ea-card .ea-eupin[data-code=MT]").click()
                expect(page.locator(".pf-country")).to_be_visible()
                page.keyboard.press("Escape")
                page.locator(".ea-stars").click()
                expect(page.locator(".ea-countries .ea-result")).to_have_count(1)
                page.locator(".ea-stars").click()
                page.locator(".ea-compare").click()
                expect(page.locator(".ed-country-bar")).to_have_count(27)
                page.locator(".ed-controls select").first.select_option("law")
                screenshot("eucompare")
                page.keyboard.press("Escape")
                page.locator('.ea-bar [data-scope=world]').click()
                expect(page.locator(".pf-pin")).to_have_count(5)
                page.evaluate("window.scrollTo(0,0)")
                page.locator(".pf-pin").first.click()
                expect(page.locator(".pf-country")).to_be_visible()
                page.keyboard.press("Escape")
                if width==390:
                    svg=page.locator(".atlas-workspace .geo-map").first
                    rect=svg.bounding_box()
                    cdp=page.context.new_cdp_session(page)
                    cx=rect['x']+rect['width']/2
                    cy=rect['y']+rect['height']/2
                    def touch(event,points):
                        cdp.send('Input.dispatchTouchEvent',dict(type='touch'+event,touchPoints=[dict(x=cx+x,y=cy,id=i+1) for i,x in enumerate(points)]))
                    touch('Start',[-20,20])
                    touch('Move',[-46,46])
                    touch('Move',[-72,72])
                    touch('End',[])
                    page.wait_for_timeout(180)
                    before=svg.get_attribute("viewBox")
                    assert float(before.split()[2])<900,before
                    touch("Start",[0]);touch("Move",[30]);touch("Move",[80]);touch("End",[])
                    page.wait_for_timeout(180)
                    assert svg.get_attribute("viewBox")!=before
                    expect(page.locator(".pf-country")).to_have_count(0)
                page.locator('[data-atlas-focus="US"]').click()
                expect(page.locator(".atlas-country-select")).to_have_value("US")
                page.locator(".atlas-workspace .atlas-max").click()
                assert page.locator(".atlas-full .geo-zoom-level").inner_text()!="100 %"
                page.mouse.move(8,10)
                expect(page.locator(".atlas-full .atlas-probe")).to_contain_text(page.evaluate('countryName("US")'))
                expect(page.locator(".atlas-full .geo-info")).to_have_text(page.evaluate('countryName("US")'))
                screenshot("atlas")
                page.keyboard.press("Escape")
                page.locator(".ed-map-actions .btn").first.click()
                expect(page.locator(".pf-news-desk")).to_be_visible()
                page.evaluate("changeView('settings')")
                expect(page.locator(".language-panel select")).to_have_value("auto")
                page.locator(".language-panel select").select_option("fr")
                expect(page.locator("html")).to_have_attribute("lang","fr")
                page.locator(".language-panel select").select_option("auto")
                expect(page.locator("html")).to_have_attribute("lang",lang[:2])
                page.route("**/data/app-releases.json",lambda route: route.fulfill(json={"schema":1,"generated_at":datetime.now(timezone.utc).isoformat(),"releases":[{"tag_name":"v0.1.59-lab","assets":[{"state":"uploaded","size":5432100,"name":"PoliticsFeed-0.1.59-lab.apk"}],"draft":False,"prerelease":True,"published_at":"2026-12-17T00:00:00Z"}]}))
                page.locator(".pf-release-desk>button").click()
                expect(page.locator(".pf-release-desk [role=status] a.external")).to_have_text("v0.1.59-lab")
                expect(page.locator(".pf-download")).to_have_attribute("href","https://github.com/chekento/politicsfeed/releases/download/v0.1.59-lab/PoliticsFeed-0.1.59-lab.apk")
                page.locator(".pf-local-check summary").click()
                page.locator(".pf-local-check input").fill("https://github.com/chekento/politicsfeed/releases/tag/v0.1.59-lab")
                page.locator(".pf-local-check button").click()
                expect(page.locator(".pf-local-check a")).to_have_text("v0.1.59-lab")
                page.locator(".pf-local-check input").fill("https://example.net/v0.1.59-lab")
                page.locator(".pf-local-check button").click()
                expect(page.locator(".pf-local-check a")).to_have_count(0)
                assert page.evaluate("document.documentElement.scrollWidth")<=width+1
                print(width,lang,"passed",flush=True)
                page.route("**/data/app-releases.json",lambda route:route.fulfill(status=404,body=""))
                page.route("https://api.github.com/**",lambda route:route.fulfill(status=404,body=""))
                page.locator(".pf-release-desk>button").click()
                expect(page.locator(".pf-release-desk>[role=status]")).to_have_text(page.evaluate("deskText(19)"))
                expect(page.locator(".pf-release-desk>[role=status] a")).to_have_count(0)
                page.evaluate("changeView('news')")
                first.locator(".ea-origin").click()
                expect(page.locator(".ea-atlas")).to_be_visible()
                assert not errors,errors
                page.close()
            # Simulate the packaged origin, including the native metadata callback.
            from urllib.parse import urlparse
            import mimetypes
            app_origin="https://appassets.androidplatform.net/assets/politicsfeed/"
            page=browser.new_page(locale="de-DE",user_agent="Android PoliticsFeed/0.1.58-lab",viewport={"width":390,"height":920},has_touch=True)
            page.on("pageerror",log_error)
            requests=[]
            def packaged(route):
                url=route.request.url
                if not url.startswith(app_origin):
                    requests.append(url);route.abort();return
                # MainActivity consumes this command instead of navigating away.
                if url==app_origin+"user-feed-revoke-all":
                    route.fulfill(status=204,body="");return
                path=(root/urlparse(url[len(app_origin):]).path).resolve()
                if root in path.parents and path.is_file():route.fulfill(path=path,content_type=mimetypes.guess_type(str(path))[0] or "application/octet-stream")
                else:route.fulfill(status=404,body="")
            page.route("**/*",packaged)
            page.goto(app_origin+"index.html#dashboard",wait_until="domcontentloaded")
            page.wait_for_timeout(2400)
            print("Packaged page",page.url,page.locator("body").inner_text()[:100],flush=True)
            expect(page.locator(".de-explore")).to_be_visible(timeout=16000)
            width=390
            expect(page.locator(".bf-card").first.locator(".bf-bars rect")).to_have_count(6)
            expect(page.locator(".ed-feature .fr-locator")).to_be_visible()
            expect(page.locator(".ed-feature .ea-highlight")).to_be_visible()
            screenshot("home")
            page.locator(".ds-open").click()
            expect(page.locator(".ds-row")).to_have_count(12)
            expect(page.locator(".ds-count")).to_contain_text("332")
            batch=page.locator(".ds-batch").get_attribute("href")
            assert batch.startswith("feeds-refresh?lang=de&ids=") and batch.count("%2C")==11,batch
            for selector in (".ds-star",".ds-page",".ds-batch",".ds-single",".ds-tab"):
                rect=page.locator(selector).first.bounding_box()
                assert rect["width"]>=44 and rect["height"]>=44,(selector,rect)
            screenshot("sources")
            page.locator(".ds-bar .ds-page").last.click()
            expect(page.locator(".ds-count")).to_contain_text("13–24")
            page.locator(".ds-bar .ds-page").first.click()
            page.locator(".ds-controls select").first.select_option("NW")
            expect(page.locator(".ds-count")).to_contain_text("16")
            page.locator(".ds-find").fill("Koeln")
            expect(page.locator(".ds-row")).to_have_count(1)
            expect(page.locator(".ds-single")).to_have_attribute("href",page.locator(".ds-batch").get_attribute("href"))
            page.locator(".ds-star").click()
            expect(page.locator(".ds-star")).to_have_attribute("aria-pressed","true")
            page.locator(".ds-star").click()
            page.locator("[data-tab=forum].ds-tab").click()
            expect(page.locator(".ds-count")).to_contain_text("21")
            expect(page.locator(".ds-batch,.ds-single")).to_have_count(0)
            screenshot("forum")
            page.locator("[data-tab=usenet].ds-tab").click()
            page.locator(".ds-find").fill("politik.misc")
            expect(page.locator(".ds-name")).to_have_attribute("href","https://groups.google.com/g/de.soc.politik.misc")
            page.locator("[data-tab=links].ds-tab").click()
            page.locator(".ds-find").fill("Koeln OParl")
            expect(page.locator(".ds-name").first).to_be_visible()
            page.locator(".ds-find").fill("")
            expect(page.locator(".ds-count")).to_contain_text("587")
            page.locator(".ds-controls select").last.select_option("data")
            screenshot("dataportal")
            page.locator("[data-tab=feeds].ds-tab").click()
            page.locator(".ds-controls select").last.select_option("vote")
            expect(page.locator(".ds-single")).to_have_attribute("href","feeds-refresh?lang=de&ids=de-aw-votes")
            page.locator(".ds-sheet .pf-x").click()
            quick=page.locator(".fr-hero .fr-action").get_attribute("href")
            assert quick.startswith("feeds-refresh?lang=de&ids=") and quick.count("%2C")==11,quick
            page.locator(".fr-more").click()
            expect(page.locator(".fr-sources span")).to_have_count(12)
            expect(page.locator(".fr-all")).to_have_attribute("href","feeds-refresh?lang=de")
            screenshot("refresh")
            page.keyboard.press("Escape")
            cdp=page.context.new_cdp_session(page)
            def swipe(dy):
                for i in range(7):
                    cdp.send("Input.dispatchTouchEvent",{"type":"touchMove" if i else "touchStart","touchPoints":[{"x":56,"y":98+dy*i/6}]})
                cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]})
            swipe(45)
            expect(page.locator("dialog.fr-sheet[open]")).to_have_count(0)
            swipe(175)
            expect(page.locator("dialog.fr-sheet[open]")).to_be_visible()
            expect(page.locator(".fr-sheet .fr-action")).to_have_attribute("href",quick)
            page.keyboard.press("Escape")
            print("Packaged touch: short swipe cancelled, long swipe opens the exact source selection",flush=True)
            page.evaluate("PoliticsRefresh.nativeEvent(0,0,12,0);PoliticsRefresh.nativeEvent(0,8,12,0);PoliticsRefresh.nativeEvent(0,6,12,0)")
            expect(page.locator(".fr-status")).to_contain_text("8 / 12")
            expect(page.locator(".fr-hero progress")).to_have_attribute("value","8")
            screenshot("progress")
            page.evaluate("PoliticsRefresh.nativeEvent(3,0,0,0)")
            expect(page.locator(".fr-failed")).to_be_visible()
            page.locator(".fr-hide").click()
            page.locator(".bf-card").first.click()
            expect(page.locator(".bf-detail .bf-go-map")).to_be_visible()
            screenshot("topic")
            page.keyboard.press("Escape")
            expect(page.locator(".ea-launch")).to_have_count(1)
            old=page.locator(".ed-title").inner_text()
            page.locator(".ed-arrow").last.click()
            assert old!=page.locator(".ed-title").inner_text()
            page.locator(".ed-arrow").first.click()
            assert old==page.locator(".ed-title").inner_text()
            page.locator(".ed-feature").evaluate("""hero=>{
              for(const [kind,x] of [['touchstart',300],['touchend',90]]){
                const pt=new Touch({identifier:1,target:hero,clientX:x,clientY:440});
                hero.dispatchEvent(new TouchEvent(kind,{changedTouches:[pt],touches:kind==='touchstart'?[pt]:[]}));
              }
            }""")
            assert old!=page.locator(".ed-title").inner_text()
            page.locator(".ed-arrow").first.click()
            assert page.evaluate("document.documentElement.scrollWidth")<=391
            page.locator("#menu").click()
            expect(page.locator('.pf-menu a[href="check-lab-file"]')).to_be_visible()
            expect(page.locator('.pf-menu a[href="private-release-check"]')).to_be_visible()
            screenshot("androidmenu")
            assert not [url for url in requests if "github.com" in url]
            page.evaluate("""() => {
              const trigger=document.querySelector('.pf-menu a[href="private-release-check"]');
              trigger.addEventListener('click',ev=>ev.preventDefault());trigger.click();
              PoliticsUX.privateResult('busy');
              PoliticsUX.privateResult(JSON.stringify([{draft:false,prerelease:true,tag_name:'v0.1.59-lab',published_at:'2025-01-01',assets:[{state:'uploaded',size:5000000,name:'PoliticsFeed-0.1.59-lab.apk'}]}]));
            }""")
            expect(page.locator(".pf-download")).to_be_visible()
            assert not errors,errors
            page.keyboard.press("Escape")
            page.locator(".fr-locator").click()
            expect(page.locator(".ea-atlas")).to_be_visible()
            assert not errors,errors
            print("Packaged origin and manual metadata callback passed")
            page.close()
            browser.close()
    finally:
        server.shutdown()
