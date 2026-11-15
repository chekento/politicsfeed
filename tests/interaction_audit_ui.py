"""Cross-feature acceptance: actual app with controlled RSS/locale responses.

Preview captures are the untouched initial app using the repository snapshot.
Synthetic headlines used later are test fixtures, never production data.
"""
import base64
import copy
from datetime import datetime, timedelta
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts/interaction-audit"
OUT.mkdir(parents=True, exist_ok=True)
original = json.loads((ROOT / "data/news.json").read_text())
updated = copy.deepcopy(original)
stamp = datetime.fromisoformat(original["checked_at"].replace("Z", "+00:00")) + timedelta(minutes=5)
updated["checked_at"] = updated["last_success_at"] = stamp.isoformat().replace("+00:00", "Z")
sample = original["articles"][0]
updated["articles"].insert(0, dict(sample, id="interaction-rss-new", title="Neue RSS-Testmeldung zur Politik", published_at=updated["checked_at"], stale=False))
manifest = {"schema": 1, "scope": "navigation_only", "packs": [
    {"locale": "ar", "name": "العربية", "path": "locales/ar.json", "reviewed": True}
]}
arabic = {"schema": 1, "scope": "navigation_only", "locale": "ar", "direction": "rtl", "reviewed": True,
          "strings": {key: "نص عربي" for key in "dashboard news map governments settings parties sources elections search locale translateDisclaimer".split()}}
server = subprocess.Popen(["python3", "-m", "http.server", "8776", "--bind", "127.0.0.1"], cwd=ROOT,
                          stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
previews = []
def emit_preview(path):
    print("REVIEW_IMAGE_JSON " + json.dumps({"name": path.name, "base64": base64.b64encode(path.read_bytes()).decode()}), flush=True)
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser = p.chromium.launch(**({"executable_path": os.environ["CHROMIUM_PATH"]} if os.environ.get("CHROMIUM_PATH") else {}))
        for width in (360, 390, 834, 1440):
            page = browser.new_page(viewport={"width": width, "height": 900})
            errors, external, held, held_news = [], [], [], []
            body = {"news": original, "packMode": "reject", "holdNews": False}
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.on("request", lambda req: external.append(req.url) if "gdeltproject.org" in req.url or "translation.googleapis.com" in req.url else None)
            def news_response(route):
                if body["holdNews"]:
                    held_news.append(route)
                else:
                    route.fulfill(status=200, content_type="application/json", body=json.dumps(body["news"]))
            page.route("**/data/news.json", news_response)
            page.route("**/locales/manifest.json", lambda route: route.fulfill(status=200, content_type="application/json", body=json.dumps(manifest)))
            def locale_response(route):
                if body["packMode"] == "hold":
                    held.append(route)
                else:
                    route.fulfill(status=200, content_type="application/json", body=json.dumps(dict(arabic, reviewed=body["packMode"] == "approve")))
            page.route("**/locales/ar.json", locale_response)
            page.goto("http://127.0.0.1:8776/#dashboard", wait_until="networkidle")
            page.locator(".dash-card").first.wait_for()
            page.evaluate("payload => window.PoliticsSnapshotSync.validate(payload)", updated)
            if width == 1440:
                path = OUT / "desktop-dashboard.jpg"
                page.screenshot(path=str(path), type="jpeg", quality=68, animations="disabled")
                emit_preview(path)
            page.locator('.sidebar [data-view="news"]').click()
            expect(page.locator('.hero h1')).to_be_focused()
            if width in (360, 390):
                path = OUT / f"phone-news-{width}.jpg"
                page.screenshot(path=str(path), type="jpeg", quality=68, animations="disabled")
                emit_preview(path)
            if width <= 600:
                assert page.locator("#news-search").bounding_box()["height"] >= 44
                assert page.locator(".section-link").first.bounding_box()["height"] >= 44
                assert page.locator(".news-main .arrow-link").first.bounding_box()["width"] >= 44
            # Dashboard modules: native checkbox/arrow actions, preview and reset.
            page.locator('.sidebar [data-view="settings"]').click()
            editor = page.locator(".dashboard-layout-settings")
            editor.locator('[data-module="activity"] input').uncheck()
            editor.locator('[data-module="chronicle"] [data-action="up"]').click()
            editor.locator('[data-module="chronicle"] [data-action="up"]').click()
            assert editor.locator('.dashboard-layout-preview [data-module]').evaluate_all("nodes=>nodes.map(n=>n.dataset.module)") == ['map','chronicle','news']
            if width == 390:
                editor.evaluate("el=>el.scrollIntoView({block:'start',behavior:'instant'})")
                path = OUT / "phone-dashboard-modules.jpg"
                page.screenshot(path=str(path), type="jpeg", quality=68, animations="disabled")
                emit_preview(path)
            page.locator('.sidebar [data-view="dashboard"]').click()
            assert page.locator('.overview-grid>[data-dashboard-module]').evaluate_all("nodes=>nodes.map(n=>n.dataset.dashboardModule)") == ['map','chronicle','news']
            page.locator('.sidebar [data-view="settings"]').click()
            for module_id in ['map','news','activity','chronicle']:
                page.locator(f'.dashboard-layout-row[data-module="{module_id}"] input').uncheck()
            page.locator('.sidebar [data-view="dashboard"]').click()
            assert page.locator('.overview-grid>[data-dashboard-module]').count() == 0
            assert page.locator('.dash-card').count() == 4
            page.locator('.overview-grid .btn').click()
            page.locator('.reset-dashboard-layout').click()
            page.locator('.sidebar [data-view="dashboard"]').click()
            assert page.locator('.overview-grid>[data-dashboard-module]').evaluate_all("nodes=>nodes.map(n=>n.dataset.dashboardModule)") == ['map','news','activity','chronicle']
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
            page.locator('.sidebar [data-view="news"]').click()
            # Controlled headlines exercise the same real filtering and renderer.
            page.evaluate("""() => {
                window.auditOriginal = news;
                const source = catalog.sources.find(s => s.enabled && s.country === 'DE' && news.articles.some(a=>a.source_id===s.id));
                window.auditSourceId = source.id;
                const base = news.articles.find(a => a.source_id === source.id);
                const stamp = new Date().toISOString();
                news = {...news, articles: ['CDU berät Haushalt', 'SPD berät Haushalt', 'CDU fordert Debatte'].map((title,i) => ({...base, id:'audit-'+i, title, stale:false, published_at:stamp}))};
                render();
            }""")
            assert page.locator(".news-main .item").count() == 3
            page.locator('.section-nav [data-destination="parties"]').click()
            page.get_by_label("Parteienverzeichnis durchsuchen", exact=True).fill("christlich DE")
            page.get_by_role("button", name="Parteien suchen", exact=True).click()
            cdu = page.evaluate("partyRegistry.parties.find(p=>p.short_name==='CDU').id")
            entry = page.locator(f'[data-party-id="{cdu}"]')
            assert entry.count() == 1
            entry.locator(".party-entry-details > summary").click()
            entry.locator(".party-newsroom-link").click()
            assert page.locator(".news-main .item").count() == 2
            assert page.locator('[data-filter="party"]').count() == 1
            page.locator("#news-search").fill("no-such-term")
            page.locator("#news-search").press("Enter")
            assert page.locator(".news-empty").count() == 1
            assert page.locator(".filter-chip").count() == 2
            page.locator('.news-empty .btn').first.click()
            assert page.locator(".news-main .item").count() == 3
            assert page.locator(".active-news-filters").count() == 0
            expect(page.locator("#news-search")).to_be_focused()
            page.get_by_label("Land auswählen", exact=True).select_option("AD")
            assert page.locator(".news-empty").count() == 1
            page.locator('[data-filter="country"]').click()
            assert page.locator(".news-main .item").count() == 3
            page.evaluate("state.country='DE';state.region='SH';state.land='Schleswig-Holstein';render()")
            page.get_by_label("Land auswählen", exact=True).select_option("FR")
            page.get_by_label("Land auswählen", exact=True).select_option("DE")
            assert page.evaluate("state.region") == "DE" and page.evaluate("state.land") == ""
            page.locator('[data-filter="country"]').click()
            page.locator(".news-filter-summary").click()
            page.locator(".news-period").select_option("7d")
            page.locator(".news-topic").select_option("economy")
            assert page.locator(".news-main .item").count() == 2
            page.locator('[data-filter="topic"]').click()
            assert page.locator(".news-main .item").count() == 3
            assert page.locator('[data-filter="period"]').count() == 1
            page.locator(".reset-news-selection").click()
            page.locator('.sidebar [data-view="world"]').click()
            expect(page.locator('.hero h1')).to_be_focused()
            page.go_back()
            expect(page.locator('#view')).to_have_attribute("data-page", "news")
            expect(page.locator('.hero h1')).to_be_focused()
            # An automatic refresh must not swap the data under an old reading list.
            page.evaluate("news=window.auditOriginal;state.autoNewsRefresh=true;rssLastAttempt=0;render();window.oldAuditCard=document.querySelector('.news-main .item');document.body.tabIndex=-1;document.body.focus({preventScroll:true});window.scrollTo({top:550,behavior:'instant'})")
            page.wait_for_function("() => window.scrollY >= 250")
            body["news"] = updated
            page.evaluate("refreshNewsSnapshot({automatic:true})")
            assert page.evaluate("news.checked_at") == original["checked_at"]
            assert page.evaluate("pendingNewsSnapshot?.checked_at") == updated["checked_at"], page.locator('#sync').get_attribute('title')
            assert page.evaluate("document.querySelector('.news-main .item')===window.oldAuditCard")
            page.locator(".rss-update-notice .btn.primary").click()
            assert page.evaluate("news.checked_at") == updated["checked_at"]
            assert page.evaluate("pendingNewsSnapshot") is None
            assert "Neue RSS-Testmeldung" in page.locator(".news-main .articles").inner_text()
            page.evaluate("state.autoNewsRefresh=false")
            # Imported locale is loaded before *any* profile state changes.
            page.locator('.sidebar [data-view="settings"]').click()
            # A user starts typing after an automatic request has already started.
            newer = copy.deepcopy(updated)
            newer["checked_at"] = newer["last_success_at"] = (stamp + timedelta(minutes=5)).isoformat().replace("+00:00", "Z")
            body["holdNews"] = True
            page.evaluate("state.autoNewsRefresh=true;rssLastAttempt=0;void refreshNewsSnapshot({automatic:true})")
            for _ in range(20):
                if held_news:
                    break
                page.wait_for_timeout(50)
            assert len(held_news) == 1
            city_input = page.get_by_label("Ort oder Stadt manuell eingeben", exact=True)
            city_input.fill("Noch nicht gespeicherter Ort")
            body["holdNews"] = False
            held_news.pop().fulfill(status=200, content_type="application/json", body=json.dumps(newer))
            page.wait_for_function("() => !rssRefreshBusy")
            assert city_input.input_value() == "Noch nicht gespeicherter Ort"
            assert page.evaluate("news.checked_at") == updated["checked_at"]
            assert page.evaluate("pendingNewsSnapshot.checked_at") == newer["checked_at"]
            page.evaluate("state.autoNewsRefresh=false")
            profile = {"format": "politicsfeed-settings", "schema": 1, "preferences": {"country": "US", "locale": "ar", "dashboardLayout": [{"id": "news", "visible": True}, {"id": "map", "visible": False}], "consent": True}}
            upload = {"name": "profile.json", "mimeType": "application/json", "buffer": json.dumps(profile).encode()}
            page.get_by_label("Einstellungsdatei auswählen", exact=True).set_input_files(upload)
            page.locator(".profile-confirm").get_by_role("button", name="Datei übernehmen", exact=True).click()
            page.locator(".profile-import-status").filter(has_text="Sprachpaket").wait_for()
            assert page.evaluate("state.country") == "ALL" and page.evaluate("state.locale") == "de"
            page.locator(".profile-confirm").get_by_role("button", name="Abbrechen", exact=True).click()
            body["packMode"] = "hold"
            page.get_by_label("Einstellungsdatei auswählen", exact=True).set_input_files(upload)
            page.locator(".profile-confirm").get_by_role("button", name="Datei übernehmen", exact=True).click()
            page.wait_for_timeout(150)
            assert len(held) == 1
            page.locator(".profile-confirm").get_by_role("button", name="Abbrechen", exact=True).click()
            held.pop().fulfill(status=200, content_type="application/json", body=json.dumps(arabic))
            page.wait_for_function("() => window.PoliticsTranslation.direction('ar') === 'rtl'")
            assert page.evaluate("state.country") == "ALL" and page.evaluate("state.locale") == "de"
            page.get_by_label("Einstellungsdatei auswählen", exact=True).set_input_files(upload)
            page.locator(".profile-confirm").get_by_role("button", name="Datei übernehmen", exact=True).click()
            expect(page.locator("html")).to_have_attribute("lang", "ar")
            expect(page.locator("html")).to_have_attribute("dir", "rtl")
            assert page.evaluate("state.country") == "US"
            assert page.evaluate("state.dashboardLayout[0].id") == "news"
            assert page.evaluate("state.dashboardLayout.find(x=>x.id==='map').visible") is False
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
            assert page.evaluate("document.documentElement.scrollWidth") <= width + 2
            assert not errors and not external, (width, errors, external)
            print(f"Cross-feature audit {width}px: party handoff, chips, empty recovery, focus/history, deferred RSS, transactional locale import/cancel and no implicit network/storage passed", flush=True)
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=5)
