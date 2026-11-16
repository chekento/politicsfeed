"""User-owned source edits are transactional, local, and preserve consent."""
import os
from pathlib import Path
import subprocess
import time
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['python3','-m','http.server','8783','--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.5)
    with sync_playwright() as p:
        browser=p.chromium.launch(**({'executable_path':os.environ['CHROMIUM_PATH']} if os.environ.get('CHROMIUM_PATH') else {}))
        for width in [360,390,834,1440]:
            page=browser.new_page(viewport={'width':width,'height':900})
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto('http://127.0.0.1:8783',wait_until='networkidle')
            page.locator('.dash-card').first.wait_for()
            page.evaluate("state.userSources=[{name:'Meine Quelle',url:'https://example.org/rss'},{name:'Zweite Quelle',url:'https://example.net/rss'}];state.sourceToolsOpen=true;changeView('sources')")
            page.locator('.source-edit').first.click()
            dialog=page.locator('.source-edit-dialog')
            assert dialog.get_by_label('Quellenname bearbeiten',exact=True).evaluate('(el)=>el===document.activeElement')
            dialog.get_by_label('Quellenname bearbeiten',exact=True).fill('Nicht speichern')
            dialog.get_by_role('button',name='Abbrechen',exact=True).click()
            assert page.evaluate('state.userSources[0].name')=='Meine Quelle'
            assert page.locator('.source-edit').first.evaluate('(el)=>el===document.activeElement')
            page.locator('.source-edit').first.click()
            dialog.get_by_label('Quellenadresse bearbeiten',exact=True).fill('https://example.net/rss')
            dialog.get_by_role('button',name='Änderungen speichern',exact=True).click()
            assert 'bereits vorhandene' in dialog.get_by_role('alert').inner_text()
            assert page.evaluate('state.userSources[0].url')=='https://example.org/rss'
            dialog.get_by_label('Quellenadresse bearbeiten',exact=True).fill('http://example.org/unsafe')
            dialog.get_by_role('button',name='Änderungen speichern',exact=True).click()
            assert dialog.is_visible()
            dialog.get_by_label('Quellenadresse bearbeiten',exact=True).fill('https://example.org/new#fragment')
            dialog.get_by_label('Quellenname bearbeiten',exact=True).fill('Neu <b>Quelle</b>')
            dialog.get_by_role('button',name='Änderungen speichern',exact=True).click()
            assert page.evaluate('state.userSources[0]')=={'name':'Neu <b>Quelle</b>','url':'https://example.org/new'}
            assert not page.locator('.user-source-description strong b').count()
            assert page.evaluate('localStorage.getItem(storageKey)') is None
            assert page.locator('.source-edit').first.evaluate('(el)=>el===document.activeElement')
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
            page.locator('.source-edit').first.click()
            dialog.get_by_label('Quellenname bearbeiten',exact=True).fill('Abbruch per Escape')
            page.keyboard.press('Escape')
            assert page.evaluate('state.userSources[0].name')=='Neu <b>Quelle</b>'
            page.evaluate('state.persist=true;persist()')
            page.locator('.source-edit').first.click()
            dialog.get_by_label('Quellenname bearbeiten',exact=True).fill('Gespeicherte Quelle')
            dialog.get_by_role('button',name='Änderungen speichern',exact=True).click()
            page.reload(wait_until='networkidle')
            page.locator('.source-toolbox').wait_for()
            assert page.evaluate('state.userSources[0].name')=='Gespeicherte Quelle'
            page.locator('.source-toolbox > summary').click()
            for locale in ['en','fr','es']:
                page.evaluate('(locale)=>{state.locale=locale;state.sourceToolsOpen=true;render()}',locale)
                page.locator('.source-edit').first.click()
                assert dialog.locator('h2').inner_text()==page.evaluate('L("sourceEdit")')
                page.keyboard.press('Escape')
            assert not errors,errors
            print(f'Source editing: cancel/Escape, duplicate and unsafe rejection, text safety, focus, consent/persistence and 4 locales passed at {width}px',flush=True)
            page.close()
        browser.close()
finally:
    server.terminate();server.wait()
