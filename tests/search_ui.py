"""Browser regression for combined newsroom search at phone and desktop widths."""
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
server = subprocess.Popen(['python3', '-m', 'http.server', '8772', '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(0.5)
    with sync_playwright() as p:
        browser = p.chromium.launch(**({'executable_path': os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        for width in [390, 1440]:
            page = browser.new_page(viewport={'width': width, 'height': 900})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto('http://127.0.0.1:8772', wait_until='networkidle')
            page.locator('.dash-card').first.wait_for()
            page.evaluate("""() => {
                const base=news.articles.find(a=>allowedSource(a.source_id));
                news.articles=[
                    {...base,id:'search-1',published_at:'2025-11-21T12:00:00Z',title:'KI verändert Jobs im Parlament'},
                    {...base,id:'search-2',published_at:'2025-11-22T12:00:00Z',title:'Künstliche Intelligenz und Arbeitsmarkt'},
                    {...base,id:'search-3',published_at:'2025-11-23T12:00:00Z',title:'KI im Sport'}
                ];
                state.country='ALL';state.region='DE';state.newsVisibleCount=300;
                changeView('news');
            }""")
            search=page.get_by_role('searchbox', name='Feed durchsuchen', exact=True)
            search.fill('KI Jobs OR "künstliche Intelligenz" Arbeitsmarkt')
            search.press('Enter')
            assert page.locator('.news-main .item').count()==2
            assert '2 passende RSS-Titel' in page.locator('.news-search-status').inner_text()
            assert page.evaluate('state.newsVisibleCount') is None
            link=page.get_by_role('link', name='Mit diesen Begriffen aktuell im Web recherchieren ↗')
            assert 'duckduckgo.com/?q=' in link.get_attribute('href')
            search.fill('KI -Jobs -Sport')
            search.press('Enter')
            assert page.locator('.news-main .item').count()==0
            assert '0 passende RSS-Titel' in page.locator('.news-search-status').inner_text()
            clear=page.get_by_role('button',name='Suche löschen',exact=True)
            clear.click()
            assert page.locator('.news-main .item').count()==3
            assert search.evaluate('(el)=>el===document.activeElement')
            assert not page.locator('.news-search-status').count()
            page.locator('.news-filter-summary').click()
            page.locator('.news-date-from').fill('2025-11-22')
            page.locator('.news-date-to').fill('2025-11-22')
            assert page.locator('.news-main .item h3').all_text_contents()==['Künstliche Intelligenz und Arbeitsmarkt']
            page.locator('.news-date-to').fill('2025-11-21')
            assert page.locator('.news-filter-panel [role="alert"]').is_visible()
            page.locator('.filter-chip[data-filter="date-range"]').click()
            assert page.locator('.news-main .item').count()==3
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'horizontal overflow'
            assert not errors, errors
            print(f'Combined newsroom search, empty state, clear/focus, no overflow: {width}px passed')
            page.close()
        browser.close()
finally:
    server.terminate()
    server.wait()
