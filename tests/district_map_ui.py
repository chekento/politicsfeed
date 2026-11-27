"""Exercise the actual regional view on phone, tablet and desktop with the offline assets."""
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


@contextmanager
def server():
    http = ThreadingHTTPServer(('127.0.0.1', 0), partial(Handler, directory=str(ROOT)))
    thread = Thread(target=http.serve_forever, daemon=True)
    thread.start()
    try:
        yield f'http://127.0.0.1:{http.server_port}'
    finally:
        http.shutdown()
        http.server_close()


with server() as address, sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
    for width in (360, 390, 834, 1440):
        page = browser.new_page(viewport={'width': width, 'height': 860})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(address + '/#world', wait_until='networkidle')
        assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('germany-districts.geojson'))")
        municipality_loads = []
        page.on('request', lambda request: municipality_loads.append(request.url) if '/germany-municipalities/' in request.url else None)
        page.get_by_role("button", name="Hyperlokal", exact=True).click()
        area = page.locator('.district-map')
        shapes = area.locator('path[role=button]')
        expect(shapes).to_have_count(401)
        expect(area.locator('[aria-pressed=true][data-id]')).to_have_count(0)
        expect(area.get_by_role('link', name='BKG', exact=True)).to_have_attribute('href', 'https://www.bkg.bund.de')
        expect(area.get_by_text('2026-01-01', exact=False)).to_be_visible()
        svg = area.locator('svg')
        initial = svg.get_attribute('viewBox')
        area.get_by_role('button', name='Karte vergrößern').click()
        assert svg.get_attribute('viewBox') != initial
        area.get_by_role('button', name='Kartenausschnitt zurücksetzen').click()
        assert svg.get_attribute('viewBox') == initial
        picker = page.locator('.hyperlocal-picker')
        picker.locator('summary').click()
        picker.get_by_label('Bundesland', exact=True).select_option('HE')
        expect(area.locator('.geo-heading')).to_contain_text('Hessen')
        expect(shapes).to_have_count(27)
        hanau = area.locator('[data-id="06415"]')
        hanau.focus()
        hanau.press('ArrowRight')
        assert not hanau.evaluate('el=>document.activeElement===el')
        area.locator('path:focus').press('ArrowLeft')
        expect(hanau).to_be_focused()
        hanau.press('Enter')
        expect(hanau).to_have_attribute('aria-pressed', 'true')
        expect(hanau).to_be_focused()
        expect(page.locator('.region-banner h2')).to_contain_text('Hanau')
        expect(area.locator('path[tabindex="0"]')).to_have_count(1)
        picker.get_by_role('searchbox').fill('06415000')
        picker.locator('.region-result').click()
        expect(hanau).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('.region-metrics')).to_contain_text('06415000')
        assert not municipality_loads
        area.get_by_role('button', name='Gemeindegrenzen', exact=True).click()
        expect(shapes).to_have_count(1)
        expect(area.locator('[data-id="06415000"]')).to_have_attribute('aria-pressed', 'true')
        expect(area.locator('.district-credit .geo-note')).to_contain_text('Gemeindegrenzen · Stand 2026-01-01')
        assert [url.rsplit('/', 1)[1] for url in municipality_loads] == ['06.json']
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        # City-state + click selection checks that the fitted viewport works for a single feature.
        picker.get_by_label('Bundesland', exact=True).select_option('BE')
        expect(shapes).to_have_count(1)
        shapes.click()
        expect(shapes).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('.region-metrics')).to_contain_text('11000')
        area.get_by_role('button', name='Gemeindegrenzen', exact=True).click()
        expect(shapes).to_have_count(1)
        area.locator('[data-id="11000000"]').press('Enter')
        expect(area.locator('[data-id="11000000"]')).to_be_focused()
        expect(page.locator('.region-metrics')).to_contain_text('11000000')
        if width == 390:
            picker.get_by_label('Bundesland', exact=True).select_option('SH')
            area.locator('[data-id="01062"]').press('Enter')
            page.route('**/germany-municipalities/01.json', lambda route: route.abort())
            area.get_by_role('button', name='Gemeindegrenzen', exact=True).click()
            expect(area.get_by_role('status')).to_contain_text('nicht verfügbar')
            expect(picker.get_by_role('searchbox')).to_be_visible()
            page.unroute('**/germany-municipalities/01.json')
            area.get_by_role('button', name='Karte erneut laden').click()
            first = area.locator('[data-id="01062001"]')
            expect(first).to_be_visible()
            assert shapes.count() > 30
            first.focus()
            first.press('ArrowRight')
            assert not first.evaluate('el=>document.activeElement===el')
            area.locator('path:focus').press('ArrowLeft')
            expect(first).to_be_focused()
            first.press('Enter')
            expect(first).to_have_attribute('aria-pressed', 'true')
            expect(first).to_be_focused()
            expect(page.locator('.region-metrics')).to_contain_text('01062001')
            assert [url.rsplit('/', 1)[1] for url in municipality_loads].count('01.json') == 2
        assert not errors, errors
        print(f'{width}px: district selection, keyboard, zoom, municipality and city-state passed', flush=True)
        page.close()

    page = browser.new_page()
    page.route('**/germany-districts.geojson', lambda route: route.abort())
    page.goto(address + '/#germany', wait_until='networkidle')
    expect(page.locator('.district-map')).to_contain_text('nicht verfügbar')
    page.locator('.hyperlocal-picker summary').click()
    page.locator('.hyperlocal-picker').get_by_label('Bundesland', exact=True).select_option('BY')
    expect(page.locator('.region-banner h2')).to_contain_text('Bayern')
    browser.close()
