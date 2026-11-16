"""Real-browser i18n acceptance with controlled local packs, not Google calls.

Tests only the reviewed navigation-only locale-pack contract. The fixture is not
a translated PoliticsFeed release or proof of worldwide UI localization.
"""
import json
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
server = subprocess.Popen(
    ["python3", "-m", "http.server", "8774", "--bind", "127.0.0.1"],
    cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
)
strings = {
    "dashboard": "لوحة المعلومات", "news": "الأخبار", "map": "الخريطة",
    "governments": "الحكومات", "settings": "الإعدادات",
    "parties": "الأحزاب", "sources": "المصادر", "elections": "الانتخابات",
    "search": "بحث سياسي", "locale": "اللغة",
    "translateDisclaimer": "الترجمة تتطلب مراجعة الحقوق"
}
manifest = {"schema": 1, "scope": "navigation_only", "packs": [
    {"locale": "ar", "name": "العربية", "path": "locales/ar.json", "reviewed": True}
]}
pack = {
    "schema": 1, "scope": "navigation_only", "locale": "ar",
    "direction": "rtl", "reviewed": True, "strings": strings
}
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser = p.chromium.launch(**(
            {"executable_path": os.environ["CHROMIUM_PATH"]}
            if os.environ.get("CHROMIUM_PATH") else {}
        ))
        for width in [390, 1440]:
            for approved in [True, False]:
                page = browser.new_page(viewport={"width": width, "height": 920})
                errors, google = [], []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.on("request", lambda req: google.append(req.url)
                        if "translation.googleapis.com" in req.url else None)
                page.route("**/locales/manifest.json", lambda route: route.fulfill(
                    status=200, content_type="application/json", body=json.dumps(manifest)))
                body = dict(pack, reviewed=approved)
                page.route("**/locales/ar.json", lambda route: route.fulfill(
                    status=200, content_type="application/json",
                    body=json.dumps(body, ensure_ascii=False)))
                page.goto("http://127.0.0.1:8774/#settings", wait_until="networkidle")
                page.get_by_label("Sprache der App wählen").wait_for()
                select = page.get_by_label("Sprache der App wählen")
                assert select.locator("option").count() == 5, (width, approved)
                assert page.locator("html").get_attribute("lang") == "de"
                select.select_option("ar")
                if approved:
                    expect(page.locator("html")).to_have_attribute("lang", "ar")
                    assert page.locator("html").get_attribute("dir") == "rtl"
                    assert "الأخبار" in page.locator('nav#nav [data-view="news"]').inner_text()
                    assert page.evaluate("state.locale") == "ar"
                    assert page.evaluate("document.documentElement.scrollWidth") <= width + 2
                else:
                    page.get_by_role("status").filter(
                        has_text="Sprachpaket ist momentan nicht verfügbar").wait_for()
                    assert page.locator("html").get_attribute("lang") == "de"
                    assert page.evaluate("state.locale") == "de"
                assert not google, "No Google Cloud calls from static browser or APK"
                assert page.evaluate(
                    "localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
                assert not errors, (width, approved, errors)
                print(f"Reviewed/offline RTL language selection {width}px, "
                      f"approved={approved}: passed")
                page.close()
        # Built-in UI strings, safe source content and language changes in real flows.
        for width in [360, 390, 834, 1440]:
            for locale in ["en", "fr", "es"]:
                page = browser.new_page(viewport={"width": width, "height": 920})
                errors, calls, cloud = [], [], []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.on("request", lambda req: cloud.append(req.url)
                        if "translation.googleapis.com" in req.url else None)
                def provider(route):
                    calls.append(route.request.url)
                    route.fulfill(status=200, content_type="application/json",
                                  headers={"Access-Control-Allow-Origin": "*"},
                                  body=json.dumps({"articles": [{
                                      "title": '<b>Original RSS title</b> $&',
                                      "url": "https://news.example.org/i18n",
                                      "seendate": "20261114T120000Z",
                                      "sourcecountry": "Germany", "language": "English"
                                  }]}))
                page.route("https://api.gdeltproject.org/api/v2/doc/doc?*", provider)
                page.goto("http://127.0.0.1:8774/#settings", wait_until="networkidle")
                page.locator(".language-panel select").select_option(locale)
                expect(page.locator("html")).to_have_attribute("lang", locale)
                assert page.locator(".language-panel select").evaluate("el => el === document.activeElement")
                assert page.locator("#profile-settings").get_attribute("aria-label") == page.evaluate("L('openSettings')")
                page.locator("#global-search-trigger").click()
                expect(page.locator("#news-search")).to_be_focused()
                assert page.locator("#news-search").get_attribute("placeholder") == page.evaluate("L('searchPlaceholder')")
                assert page.locator(".toolbar select").first.locator("option[value=DE]").inner_text() == page.evaluate("new Intl.DisplayNames([state.locale], {type:'region'}).of('DE')")
                page.locator("#news-search").fill("Bundestag")
                page.locator("#news-search").press("Enter")
                assert "Bundestag" in page.locator(".news-search-status").inner_text()
                # Static translations never change publisher titles.
                expected = page.evaluate("rankedNews(visibleNews())[0]?.article.title")
                if expected:
                    assert expected in page.locator(".articles").inner_text()
                page.get_by_role("button", name=page.evaluate("L('clearSearch')"), exact=True).click()
                expect(page.locator("#news-search")).to_be_focused()
                page.locator(".news-filter-summary").click()
                assert page.locator(".news-period option[value='7d']").inner_text() == page.evaluate("L('last7d')")
                page.locator(".news-topic").select_option("economy")
                assert page.locator(".news-topic option:checked").inner_text() == page.evaluate("L('topicEconomy')")
                page.locator(".live-research-summary").click()
                page.locator(".live-research-query input").fill('"artificial intelligence" jobs')
                assert not calls and not cloud
                page.locator(".live-research-form button[type=submit]").click()
                page.locator(".live-research-item").wait_for()
                assert len(calls) == 1
                assert page.locator(".live-research-item a").inner_text() == '<b>Original RSS title</b> $&'
                assert page.locator(".live-research-item b").count() == 0
                assert page.locator(".live-research-status").inner_text().startswith("1 ")
                page.locator('.section-nav [data-destination="parties"]').click()
                assert page.locator('.party-entry').count()==60
                assert page.locator('#party-search').get_attribute('aria-label')==page.evaluate("L('partyCatalogSearch')")
                assert page.locator('.more-parties button').inner_text()==page.evaluate("L('partyShowMore')")
                assert page.locator('.party-evidence > summary').inner_text()==page.evaluate("L('partyMethod')")
                page.locator('#party-country').select_option('TH')
                page.locator('#party-search').fill('PHEU THAI');page.locator('#party-search').press('Enter')
                expect(page.locator('#party-search')).to_be_focused()
                assert page.locator('.party-entry h3').inner_text()=='เพื่อไทย'
                page.locator('.party-entry-details > summary').click()
                assert page.locator('.party-source-retrieval').inner_text()==page.evaluate("L('partyIndexedSource')")
                page.locator('.party-reset').click()
                expect(page.locator('#party-search')).to_be_focused()
                assert page.locator('.party-entry').count()==60
                page.locator('.sidebar [data-view="news"]').click()
                page.evaluate("state.locale='en';render()")
                assert "1 result ·" in page.locator(".live-research-status").inner_text()
                assert len(calls) == 1, "Changing language must not fetch again"
                assert page.evaluate("document.documentElement.scrollWidth") <= width + 2
                assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
                assert not errors and not cloud, (width, locale, errors, cloud)
                print(f"Built-in localization {locale}, {width}px: search, filters, safe live results, locale refresh and no persistence passed")
                page.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=5)


