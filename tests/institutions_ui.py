"""Check the international news/elections path on phones, tablets and desktops."""
import os
import re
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
            if width==360:
                # Independent source history must not block the start of the election catalogue.
                page.add_init_script("""
                  const realFetch=window.fetch;
                  let allowHistory;
                  const electionStarted=new Promise(resolve=>allowHistory=resolve);
                  window.fetch=async function(url,...rest){
                    if(url==="data/elections/calendar.json")allowHistory();
                    if(url==="data/source-health-history.json"){
                      const timeout=new Promise(resolve=>setTimeout(()=>resolve("timeout"),4500));
                      window.historyBlockedStart=(await Promise.race([electionStarted,timeout]))==="timeout";
                    }
                    return realFetch.call(window,url,...rest);
                  }
                """)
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
            expect(page.locator('#inst-eu-country')).to_have_value('DE')
            page.locator('#inst-eu-country').select_option('ALL')
            expect(page.locator('.inst-seat-count')).to_contain_text('410')
            page.locator('#inst-eu-country').select_option('GB')
            expect(page.locator('.inst-seat-count')).to_contain_text('81')
            page.locator('#inst-term').select_option('2024-2029')
            expect(page.locator('#inst-eu-country option[value=GB]')).to_have_count(0)
            expect(page.locator('#inst-eu-country')).to_have_value('ALL')
            page.locator('#eu-mode-lists').click()
            expect(page.locator('.eu-lists')).to_have_count(0)
            page.locator('#inst-eu-country').select_option('DE')
            party=page.locator('.eu-lists tbody tr').first
            expect(party).to_contain_text('CDU')
            expect(party.locator('td').last).to_have_text('29')
            expect(party.locator('td').first).to_contain_text('30')
            page.locator('#inst-term').select_option('1979-1984')
            expect(page.locator('.eu-lists tbody tr').first.locator('td').first).to_have_text(page.evaluate('L("euMissing")'))
            page.locator('#eu-mode-history').click()
            expect(page.locator('#inst-term')).to_have_count(0)
            trend=page.locator('.eu-history tbody tr')
            expect(trend).to_have_count(10)
            expect(trend.first.locator('th')).to_have_text('2024')
            expected=page.evaluate('new Intl.NumberFormat(uiLocale(),{maximumFractionDigits:2,signDisplay:"exceptZero"}).format(14)')
            expect(trend.first.locator('.eu-gap')).to_have_text(expected)
            page.locator('#inst-eu-country').select_option('IT')
            expect(trend.first.locator('.eu-preliminary')).to_have_count(1)
            page.locator('#inst-eu-country').select_option('HR')
            expect(trend).to_have_count(4)
            expect(trend.last.locator('th')).to_have_text('2013')
            expect(trend.last.locator('.eu-gap')).to_have_text(page.evaluate('L("euMissing")'))
            page.locator('#eu-metric').select_option('women')
            expect(trend).to_have_count(3)
            page.locator('#inst-eu-country').select_option('ALL')
            page.locator('#eu-metric').select_option('x')
            expect(trend.last.locator('td').first).to_have_text(page.evaluate('L("euMissing")'))
            page.locator('#eu-metric').select_option('turnout')
            page.locator('#inst-eu-country').select_option('DE')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.locator('.inst-europe').scroll_into_view_if_needed()
            page.screenshot(path=str(OUT/f'international-{width}.png'),animations='disabled')
            page.locator('.inst-actions .btn').click()
            expect(institution).to_have_value('ep')
            assert page.locator('.inst-headline').count()>0
            page.locator('#inst-headlines-tab').click()
            expect(page.locator('.articles')).to_be_visible()
            page.locator('[data-destination=elections]').click()
            page.locator('[data-election-tab=campaign]').click()
            page.locator('#camp-type').select_option('profile')
            expect(page.locator('.campaign-entries li')).to_have_count(29)
            search=page.locator('.campaign-panel input[type=search]')
            search.focus()
            search.press('b')
            expect(search).to_be_focused()
            search.fill('todenhöfer')
            expect(page.locator('.campaign-entries li')).to_have_count(1)
            expect(page.locator('.campaign-entries a')).to_have_attribute('href',re.compile(r'https://www.bpb.de/'))
            search.fill('no-matches-000')
            expect(page.locator('.campaign-entries .empty')).to_be_visible()
            page.locator('#camp-election').select_option('eu-ep-2024')
            expect(search).to_have_value('')
            expect(page.locator('.campaign-entries li')).to_have_count(1)
            expect(page.locator('.campaign-entries')).to_contain_text('Eurovision')
            page.locator('#camp-election').select_option('de-btw-2025')
            page.locator('#camp-type').select_option('short')
            expect(page.locator('.campaign-entries li')).to_have_count(2)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            if width==360:assert page.evaluate('window.historyBlockedStart') is False
            assert not errors,errors
            page.close()
        page=browser.new_page()
        page.route('**/data/elections/europe-series.json',lambda route:route.fulfill(status=200,content_type='application/json',body='{}'))
        page.goto('http://127.0.0.1:8793/#elections',wait_until='networkidle')
        page.locator('[data-election-tab=institutions]').click()
        page.locator('#inst-body').select_option('ep')
        expect(page.locator('.inst-seat-count')).to_contain_text('720')
        expect(page.locator('#eu-mode-history')).to_have_count(0)
        page.locator('[data-election-tab=campaign]').click()
        expect(page.locator('#camp-election')).to_be_visible()
        page.close()
        browser.close()
    print('International news and election center: source labels, directory, seat and time series, campaign materials, country changes, fallback data, parallel boot and four responsive locales passed.')
finally:
    server.terminate()
    server.wait()
