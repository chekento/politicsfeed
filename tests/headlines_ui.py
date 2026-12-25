"""Contract tests with local device doubles. No article is sent to a service."""
import base64, mimetypes, os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for native in [True,False]:
        app="https://appassets.androidplatform.net/assets/politicsfeed/" if native else "https://example.test/"
        page=browser.new_page(locale="de-DE",viewport={"width":390,"height":920},has_touch=True)
        page.set_default_timeout(10000)
        failures=[]
        page.on("pageerror",lambda e: (failures.append(str(e)),print(str(e),e.stack,flush=True)))
        def packaged(route):
            url=route.request.url
            if not url.startswith(app):route.abort();return
            if url==app+"user-feed-revoke-all":route.fulfill(status=204,body="");return
            path=(root/urlparse(url[len(app):]).path).resolve()
            if root in path.parents and path.is_file():
                route.fulfill(path=path,content_type=mimetypes.guess_type(str(path))[0] or "application/octet-stream")
            else:route.fulfill(status=404,body="")
        page.route("**/*",packaged)
        page.add_init_script("""window.calls=[];window.network='translated';
          window.PoliticsReader={postMessage(raw){
            const r=JSON.parse(raw);
            if(r.op!=='translate')return;
            window.calls.push(r);
            const out={id:r.id,source:'en',status:window.network,text:'Prüftitel <u>Text</u>'};
            setTimeout(()=>this.onmessage({data:JSON.stringify(out)}),10);
          }}""" if native else """window.calls=[];
          Object.defineProperty(window,'LanguageDetector',{value:undefined});
          Object.defineProperty(window,'Translator',{value:{create:async cfg=>({translate:async text=>{
            window.calls.push(cfg.targetLanguage);return 'Prüftitel im Browser';
          }})}});""")
        page.goto(app+"index.html#news")
        page.locator('[data-pf-focus="US"]').first.click(timeout=20000)
        assert page.evaluate("HeadlineReader.language()")=="de"
        assert not page.evaluate("calls.length")
        def shot(name):
            if native and os.environ.get("PF_SHOW_UI")=="true":
                data=base64.b64encode(page.screenshot(type="jpeg",quality=75)).decode()
                for n in range(0,len(data),3000): print("PFTEST_"+name+" "+data[n:n+3000],flush=True)
        page.locator('.hr-row .yt-open').click()
        expect(page.locator('.yt-count')).to_contain_text('/ 50')
        page.locator('.yt-market').select_option('DE')
        shot("channels")
        page.locator('.yt-find').fill('bundestag')
        expect(page.locator('.yt-view')).to_have_count(1)
        page.locator('.yt-pin').click()
        expect(page.locator('.yt-pin')).to_have_attribute("aria-pressed","true")
        page.locator('.yt-favorites').click()
        expect(page.locator('.yt-view')).to_have_count(1)
        page.locator('.yt-view').click()
        expect(page.locator('.yt-channel a').first).to_have_attribute("href","https://www.youtube.com/channel/UCbh5D3EdIHP4YQA5X-eK1ug/videos")
        expect(page.locator('.yt-fetch')).to_have_count(int(native))
        page.locator('.yt-channel-search input').fill('KI & Arbeit')
        expect(page.locator('.yt-channel-search a')).to_have_attribute('href', 'https://www.youtube.com/channel/UCbh5D3EdIHP4YQA5X-eK1ug/search?query=KI%20%26%20Arbeit')
        shot("channelSearch")
        page.locator('.yt-sheet .pf-x').click()
        page.locator('.news-main .item .pf-more').first.click()
        page.locator('.yt-related').click()
        expect(page.locator('.yt-submit')).to_have_attribute("href",__import__("re").compile(r"https://www.youtube.com/results\?search_query=.+"))
        page.locator('.yt-query').fill('KI & Arbeitsmarkt Deutschland')
        page.locator('.yt-chip').nth(1).click()
        assert '%26' in page.locator('.yt-submit').get_attribute('href') and '%23Shorts' in page.locator('.yt-submit').get_attribute('href')
        shot("media")
        page.locator('.yt-save').click()
        expect(page.locator('.yt-pick')).to_have_count(4)
        page.locator('.yt-sheet .pf-x').click()
        page.locator('.ds-open').click()
        page.locator('.ds-market').select_option('US')
        page.locator('.ds-find').fill('ProPublica')
        expect(page.locator('.ds-name')).to_have_count(1)
        if native:
            assert 'us-rss-' in page.locator('.ds-single').get_attribute('href')
        page.locator('.ds-sheet .pf-x').click()

        page.locator(".hr-row .hr-open").first.click()
        expect(page.locator(".hr-intro")).to_contain_text("Deutsch")
        page.locator(".hr-remember:not(.hr-dual) input").check()
        if native and os.environ.get("PF_SHOW_UI")=="true":
            data=base64.b64encode(page.screenshot(type="jpeg",quality=75)).decode()
            for n in range(0,len(data),3000): print("PFTEST_language "+data[n:n+3000],flush=True)
        page.locator(".hr-enable").click()
        done=page.locator('[data-read="translated"]').first
        expect(done).to_contain_text("Prüftitel")
        assert page.evaluate("calls.every(r=>(r.target||r)==='de')")
        assert not done.locator("u").count()
        assert page.evaluate("newsArticlePool().some(PoliticsNewsFilters.compileSearch('Prüftitel'))")
        assert page.evaluate("!newsArticlePool().some(a=>a.title.includes('Prüftitel'))")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        page.locator(".hr-toggle").first.click()
        assert "Prüftitel" not in page.locator('[data-read="original"]').first.inner_text()
        page.locator(".hr-toggle").first.click()
        expect(done).to_contain_text("Prüftitel")
        page.locator(".news-main .item .pf-more").first.click()
        page.locator(".yt-related").click()
        expect(page.locator(".yt-query")).to_have_value(__import__("re").compile("^Prüftitel"))
        page.locator(".yt-raw").click()
        assert "Prüftitel" not in page.locator(".yt-query").input_value()
        page.locator(".yt-sheet .pf-x").click()
        page.evaluate("PoliticsUX.search()")
        page.locator('.pf-find input').fill('Klimapolitik')
        page.locator('.pf-translate summary').click()
        page.locator('.pf-translate select').select_option('en')
        page.locator('.pf-translate-action').click()
        expect(page.locator('.pf-translate-preview strong')).to_contain_text("Prüftitel")
        shot("internationalSearch")
        page.locator('.pf-translate-preview button').click()
        expect(page.locator('.pf-find input')).to_have_value(__import__("re").compile(r"Klimapolitik ODER .+"))
        page.locator('.pf-search .pf-x').click()
        page.reload()
        expect(page.locator(".hr-row .hr-enabled").first).to_contain_text("Deutsch")
        expect(done).to_contain_text("Prüftitel")
        if native:
            page.evaluate("window.network='wifi'")
            page.locator(".hr-row .hr-open").first.click()
            page.locator(".hr-enable").click()
            expect(page.locator('[data-read="wifi"]').first).to_contain_text("WLAN")
            page.evaluate("window.network='translated'; window.dispatchEvent(new Event('online'))")
            expect(done).to_contain_text("Prüftitel")
        page.locator(".hr-row .hr-open").first.click()
        page.locator(".hr-remember:not(.hr-dual) input").uncheck()
        page.locator(".hr-disable").click()
        assert page.evaluate("localStorage.getItem('politicsfeed.headlines.v1')===null")
        expect(done).to_have_count(0)
        page.locator(".hr-row .hr-open").first.click()
        page.locator(".hr-dual input").check()
        page.locator(".hr-enable").click()
        expect(page.locator(".hr-second").first).to_be_visible()
        page.locator(".hr-row .hr-open").first.click()
        page.locator(".hr-local").click()
        assert page.evaluate("newsArticlePool().every(a=>HeadlineReader.same(a)) && newsArticlePool().length>0")
        page.locator(".hr-all").click()
        assert page.evaluate("newsArticlePool().length===1500")
        assert not failures,failures
        print("PASS language detection, activation, persistence, original, recovery",native,flush=True)
        page.close()
    browser.close()
