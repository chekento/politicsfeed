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
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=5)
