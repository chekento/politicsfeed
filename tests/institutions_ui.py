"""Check the international news/elections path on phones, tablets and desktops."""
import os
from pathlib import Path
import subprocess
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'artifacts' / 'visual'
OUT.mkdir(parents=True, exist_ok=True)
server = subprocess.Popen(['python3','-m','http.server','8793','--bind','127.0.0.1'], cwd=ROOT,
                          stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    with sync_playwright() as engine:
        options = {'executable_path':os.environ['CHROMIUM_PATH']} if os.getenv('CHROMIUM_PATH') else {}
        browser = engine.chromium.launch(**options)
        for width, lang in [(360,'de'),(390,'en'),(834,'fr'),(1440,'es')]:
            page=browser.new_page(viewport={'width':width,'height':850})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto('http://127.0.0.1:8793/#news',wait_until='networkidle')
            page.locator('#inst-news-tab').click()
            page.evaluate('(lang)=>{state.locale=lang;render()}',lang)
            institution=page.locator('#inst-body')
            expect(institution.locator('option')).to_have_count(21)
            institution.select_option('nato-pa')
            assert page.locator('.inst-news-row').count()>0
            expect(page.locator('.inst-actions .btn')).to_be_visible()
            page.locator('.inst-actions .btn').click()
            expect(institution).to_have_value('nato-pa')
            expect(page.locator('.inst-event[data-kind=session]')).to_have_count(1)
            institution.select_option('g20')
            page.locator('#inst-event-kind').select_option('election')
            expect(page.locator('.inst-events .empty')).to_be_visible()
            page.locator('#inst-event-kind').select_option('summit')
            expect(page.locator('.inst-event')).to_have_count(2)
            expect(page.locator('.inst-event').first).to_contain_text('Miami')
            institution.select_option('un')
            expect(page.locator('.inst-event')).to_have_count(1)
            expect(page.locator('.inst-actions a[href*="digitallibrary.un.org"]')).to_have_count(1)
            institution.select_option('ep')
            expect(page.locator('.inst-seat-count')).to_contain_text('720')
            assert page.locator('#inst-term option').count()==10
            page.locator('#inst-eu-country').select_option('DE')
            expect(page.locator('.inst-seat-count')).to_contain_text('96')
            page.locator('#inst-term').select_option('1979-1984')
            expect(page.locator('.inst-seat-count')).to_contain_text('410')
            expect(page.locator('#inst-eu-country')).to_have_value('ALL')
            page.locator('#inst-eu-country').select_option('GB')
            expect(page.locator('.inst-seat-count')).to_contain_text('81')
            page.locator('#inst-term').select_option('2024-2029')
            expect(page.locator('#inst-eu-country option[value=GB]')).to_have_count(0)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.locator('.inst-europe').scroll_into_view_if_needed()
            page.screenshot(path=str(OUT/f'international-{width}.png'),animations='disabled')
            page.locator('.inst-actions .btn').click()
            expect(institution).to_have_value('ep')
            assert page.locator('.inst-headline').count()>0
            page.locator('#inst-headlines-tab').click()
            expect(page.locator('.articles')).to_be_visible()
            assert not errors,errors
            page.close()
        browser.close()
    print('International news and election center: source labels, directory, seat history, country changes, empty states and four responsive locales passed.')
finally:
    server.terminate()
    server.wait()
