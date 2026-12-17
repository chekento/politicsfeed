"""Exercise the actual browser UI without sending any browser request externally."""
import functools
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
            for width,lang in [(360,"en-GB"),(1440,"de-DE")]:
                page=browser.new_page(locale=lang,viewport={"width":width,"height":920},has_touch=width<500)
                errors=[]
                page.on("pageerror",lambda e: errors.append(str(e)))
                page.route("**/*",lambda route: route.continue_() if route.request.url.startswith(origin) else route.abort())
                page.goto(origin+"#news",wait_until="domcontentloaded")
                focus=page.locator(".pf-news-desk [data-pf-focus]")
                expect(focus).to_have_count(6,timeout=20000)
                expect(page.locator("html")).to_have_attribute("lang",lang[:2])
                page.locator(".pf-density").click()
                expect(page.locator(".pf-density")).to_have_attribute("aria-pressed","true")
                for code in ("DE","US","GB","AU","CA"):
                    chip=page.locator(f'[data-pf-focus="{code}"]')
                    chip.click()
                    expect(chip).to_have_attribute("aria-pressed","true")
                page.locator('[data-pf-focus="ALL"]').click()
                mark=page.locator(".articles .pf-article-tools button[aria-pressed]").first
                expect(mark).to_be_visible(timeout=12000)
                mark.click()
                expect(mark).to_have_attribute("aria-pressed","true")
                expect(page.locator(".pf-reading-list summary")).to_contain_text("(1)")
                mark.click()
                expect(page.locator(".pf-reading-list summary")).to_contain_text("(0)")
                assert page.evaluate("document.documentElement.scrollWidth")<=width+1
                page.evaluate("changeView('world')")
                expect(page.locator(".atlas-focus .btn").first).to_be_visible()
                page.locator(".atlas-focus .btn").first.click()
                expect(page.locator(".pf-news-desk")).to_be_visible()
                page.evaluate("changeView('settings')")
                expect(page.locator(".language-panel select")).to_have_value("auto")
                page.locator(".language-panel select").select_option("fr")
                expect(page.locator("html")).to_have_attribute("lang","fr")
                page.locator(".language-panel select").select_option("auto")
                expect(page.locator("html")).to_have_attribute("lang",lang[:2])
                page.route("**/data/app-releases.json",lambda route: route.fulfill(json={"schema":1,"generated_at":datetime.now(timezone.utc).isoformat(),"releases":[{"tag_name":"v0.1.50-lab","draft":False,"prerelease":True,"published_at":"2026-12-17T00:00:00Z"}]}))
                page.locator(".pf-release-desk button").click()
                expect(page.locator(".pf-release-desk [role=status] a")).to_have_text("v0.1.50-lab")
                assert not errors,errors
                page.close()
            browser.close()
    finally:
        server.shutdown()
