"""Country lookup, seats, source boundaries, cross-navigation and offline screens."""
import os
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts/visual"
OUT.mkdir(parents=True, exist_ok=True)
with subprocess.Popen(["python3","-m","http.server","8786","--bind","127.0.0.1"], cwd=ROOT,
                      stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL) as server:
    try:
        with sync_playwright() as p:
            options = {"executable_path":os.environ["CHROMIUM_PATH"]} if os.environ.get("CHROMIUM_PATH") else {}
            browser = p.chromium.launch(**options)
            for width, locale in [(360,"de"),(390,"en"),(834,"fr"),(1440,"es")]:
                page = browser.new_page(viewport={"width":width,"height":844})
                errors = []
                page.on("pageerror",lambda err: errors.append(str(err)))
                page.goto("http://127.0.0.1:8786/#elections",wait_until="networkidle")
                page.locator("[data-election-tab=parliaments]").click()
                page.evaluate("(locale)=>{state.locale=locale;render()}",locale)
                picker = page.locator(".parliament-picker")
                search = picker.locator("input")
                detail = page.locator(".parliament-detail")
                expect(picker.locator("[data-country]")).to_have_count(8)
                picker.locator(".btn").click()
                assert picker.locator("[data-country]").count()==28
                def select(code):
                    if not picker.evaluate("(e)=>e.open"):
                        picker.locator("summary").click()
                    search.fill(code)
                    picker.locator(f"[data-country={code}]").press("Enter")
                    assert detail.locator("h3").evaluate("el=>el===document.activeElement")
                select("BS")
                assert detail.locator("tbody tr").count()==2
                assert detail.locator("tbody td strong").all_text_contents()==["33","8"]
                assert detail.locator(".warning").is_visible()
                assert detail.locator("a.btn").get_attribute("href").endswith("/BS-LC01-E20260512/")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                page.screenshot(path=str(OUT/f"parliaments-{width}.png"),animations="disabled")
                expect(detail.locator(".legislature-chamber")).to_have_count(2)
                detail.locator(".party-from-election").click()
                expect(page.locator("#party-country")).to_have_value("BS")
                expect(page.locator(".party-entry")).to_have_count(2)
                page.locator(".party-parliament-link").click()
                expect(detail.locator("tbody tr")).to_have_count(2)
                select("CF")
                assert detail.locator("tbody tr").count()==8
                assert detail.locator("tbody strong").count()==0
                select("AE")
                expect(detail.locator(".empty")).to_be_visible()
                assert detail.locator("a.btn").count()==1
                assert detail.locator(".legislature-chamber").count()==1
                select("VA")
                expect(detail.locator(".empty")).to_be_visible()
                assert detail.locator("a").count()==0
                expect(detail.locator(".legislature-profile")).to_contain_text(page.evaluate('L("legMissing")'))
                select("AF")
                expect(detail.locator(".legislature-profile .warning")).to_be_visible()
                expect(detail.locator(".legislature-members")).to_have_text([page.evaluate('L("legUnknown")')]*2)
                select("DE")
                assert detail.locator('.legislature-chamber').count()==2
                detail.locator(".jump-to-chambers").press("Enter")
                assert page.evaluate('document.activeElement.matches(".legislature-profile h4")')
                assert detail.locator('.legislature-chamber a[href*="bundestag.de"]').count()>0
                if width==360:
                    first_card=detail.locator(".legislature-chamber").first.bounding_box()
                    assert 0 <= first_card["y"] < 450
                    page.screenshot(path=str(OUT/"chamber-profile-phone.png"),animations="disabled")
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
                if not picker.evaluate("(e)=>e.open"):
                    picker.locator("summary").click()
                search.fill("zzzzzzz")
                expect(picker.locator("[data-country]")).to_have_count(0)
                assert "0" in picker.get_by_role("status").inner_text()
                assert not errors,errors
                page.close()
            browser.close()
        print("Country lookup, source reports, numeric and unknown seats, empty states, four languages and four widths passed.")
    finally:
        server.terminate()
