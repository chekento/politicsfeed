"""Browser acceptance for versioned same-origin RSS refresh and safe fallbacks.

This exercises a controlled local JSON producer. It does NOT claim a deployed
Android public endpoint, a genuinely live news provider, or factual verification.
"""
import copy
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
original=json.loads((ROOT/"data/news.json").read_text(encoding="utf8"))
assert original["schema"]==3 and original["sources"]
assert original["status"] in ("ok","partial")
example=next(a for a in original["articles"] if a["source_id"] in {
    s["id"] for s in original["sources"] if s["state"]=="ok"
})
updated=copy.deepcopy(original)
from datetime import datetime, timedelta
checked=datetime.fromisoformat(original["checked_at"].replace("Z","+00:00"))
new_checked=checked+timedelta(minutes=5)
updated["checked_at"]=new_checked.isoformat().replace("+00:00","Z")
updated["last_success_at"]=updated["checked_at"]
updated["articles"].insert(0,{**example,"id":"browser-sync-case-1",
    "title":"Neue überprüfte Testmeldung zur Politik",
    "published_at":(new_checked-timedelta(seconds=10)).isoformat().replace("+00:00","Z"),"stale":False})
assert updated["checked_at"]>original["checked_at"]

server=subprocess.Popen(["python3","-m","http.server","8775","--bind","127.0.0.1"],
    cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser=p.chromium.launch(**(
            {"executable_path":os.environ["CHROMIUM_PATH"]}
            if os.environ.get("CHROMIUM_PATH") else {}))
        for width in (390,1440):
            current={"body":original}
            page=browser.new_page(viewport={"width":width,"height":900})
            errors=[]
            page.on("pageerror",lambda error:errors.append(str(error)))
            def intercept(route):
                route.fulfill(status=200,content_type="application/json",
                              body=json.dumps(current["body"],ensure_ascii=False))
            page.route("**/data/news.json",intercept)
            page.goto("http://127.0.0.1:8775/#news",wait_until="networkidle")
            page.locator(".news-filter-summary").click()
            page.get_by_role("button",name="RSS-Datenstand prüfen").wait_for()
            assert page.evaluate("news.schema")==3
            assert page.evaluate("state.country")=="ALL"
            current["body"]=updated
            page.get_by_role("button",name="RSS-Datenstand prüfen").click()
            expect(page.get_by_text("Neue überprüfte Testmeldung zur Politik",exact=True)).to_be_visible()
            assert page.evaluate("news.checked_at")==updated["checked_at"]
            assert page.evaluate("document.documentElement.scrollWidth")<=width+2
            current["body"]={**updated,"checked_at":(new_checked+timedelta(minutes=10)).isoformat().replace("+00:00","Z"),"status":"stale"}
            page.get_by_role("button",name="RSS-Datenstand prüfen").click()
            expect(page.locator("#sync")).to_have_attribute("title",__import__("re").compile("Abgleich fehlgeschlagen"))
            assert page.evaluate("news.checked_at")==updated["checked_at"],"Failed update erased the valid data"
            page.locator('.sidebar [data-view="settings"]').click()
            checkbox=page.get_by_label("RSS-Aktualisierung bei geöffneter Web-App aktivieren")
            assert not checkbox.is_checked()
            checkbox.check()
            assert page.evaluate("state.autoNewsRefresh") is True
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
            checkbox=page.get_by_label("RSS-Aktualisierung bei geöffneter Web-App aktivieren")
            checkbox.uncheck()
            assert page.evaluate("state.autoNewsRefresh") is False
            assert not errors,errors
            print(f"Safe same-origin RSS reload, bad-snapshot retention, consent at {width}px passed")
            page.close()
        browser.close()
finally:
    server.terminate();server.wait(timeout=5)
