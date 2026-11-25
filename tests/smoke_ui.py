#!/usr/bin/env python3
"""Visual smoke and screenshot evidence from the ACTUAL PoliticsFeed HTML/CSS/JS.
Screenshots are CI artifacts; these are not concept art. Does not visit external links.
"""
from pathlib import Path
import subprocess
import time
import os
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "artifacts" / "visual"
OUT.mkdir(parents=True, exist_ok=True)
process = subprocess.Popen(["python3","-m","http.server","8765","--bind","127.0.0.1"],
                           cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.STDOUT)
try:
    time.sleep(1.5)
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, **({"executable_path":os.environ["CHROMIUM_PATH"]} if os.environ.get("CHROMIUM_PATH") else {}))
        errors=[]
        for device, size in [("desktop",{"width":1440,"height":900}),("tablet",{"width":834,"height":1112}),("phone",{"width":390,"height":844})]:
            page=browser.new_page(viewport=size,device_scale_factor=1)
            page.on("pageerror",lambda exc: errors.append(str(exc)))
            page.goto("http://127.0.0.1:8765",wait_until="networkidle",timeout=30000)
            page.locator(".dash-card").first.wait_for(timeout=15000)
            assert page.locator("#civic-art").get_attribute("src").endswith("header-world.webp"),"Global start must not default to Germany or Ahrensburg"
            assert "Ahrensburg" not in page.locator("#civic-country-label").inner_text()
            assert page.locator(".location-card").count()==1
            if device=="phone":
                # A previous 820px sidebar slide-out transform must NEVER hide the new bottom dock.
                sidebar=page.locator(".sidebar")
                bounds=sidebar.bounding_box()
                assert bounds is not None,"Mobile five-tab dock does not render"
                assert 0 <= bounds["x"] <= 2,"Bottom dock was pushed off the left viewport: "+str(bounds)
                assert bounds["width"] >= 388,"Mobile bottom dock must span the phone: "+str(bounds)
                assert bounds["y"] >= 700 and bounds["y"] + bounds["height"] <= 845,"Dock must be anchored to viewport bottom: "+str(bounds)
                for tab in ["dashboard","news","world","governments","settings"]:
                    assert sidebar.locator('button[data-view="'+tab+'"]').is_visible(),"Mobile dock tab missing: "+tab
            page.locator('button[data-view="news"]').click()
            page.locator(".articles").wait_for(timeout=15000)
            assert page.locator(".chart-card").count() >= 2,"No actual data charts"
            assert page.locator(".signals-panel").count() == 1,"Missing evidence-labeled signals panel"
            assert page.locator(".topic-overview").count()==1,"Missing priority-ordered topics overview"
            assert page.locator(".topic-overview-item").count()>0,"No source-backed topics despite news records"
            assert page.locator(".news-history-panel").count()==1,"No long-term first-seen RSS history panel"
            assert "keine belegten politischen ereignisse" in page.locator(".news-history-panel").inner_text().lower()
            assert page.locator("link[rel='icon']").count()==1
            filter_panel=page.locator(".news-filter-panel")
            assert filter_panel.count()==1,"Advanced metadata filters absent"
            filter_panel.locator(":scope > summary").click()
            page.locator('select[aria-label="Zeitraum nach Veröffentlichungsdatum"]').select_option("7d")
            assert page.locator('select[aria-label="Zeitraum nach Veröffentlichungsdatum"]').input_value()=="7d"
            page.locator('select[aria-label="Quellen-Feed"]').select_option("bt-topics")
            page.locator('select[aria-label="Titelthema"]').select_option("election")
            page.locator('select[aria-label="Meldungsstatus"]').select_option("fresh")
            assert page.locator(".news-filter-panel").is_visible(),"Filters must remain open after rerender"
            page.get_by_role("button",name="Zusatzfilter zurücksetzen").click()
            assert page.locator('select[aria-label="Zeitraum nach Veröffentlichungsdatum"]').input_value()=="any"
            assert page.locator('select[aria-label="Quellen-Feed"]').input_value()=="ALL"
            assert page.locator('select[aria-label="Titelthema"]').input_value()=="ALL"
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
            page.screenshot(animations="disabled",path=str(OUT/(device+"-newsroom.png")),full_page=True)
            sorter=page.locator('select[aria-label="Priorität und Sortierung der Nachrichten"]')
            sorter.select_option("general")
            assert page.locator(".priority-why").count()>0,"General prioritization has no reason breakdown"
            page.locator(".priority-why summary").first.click()
            assert "Aktualität" in page.locator(".priority-why").first.inner_text()
            page.get_by_role("button",name="Prioritäten einstellen").click()
            assert page.locator(".priority-settings").is_visible(),"Priority settings should be open"
            page.locator('.priority-topic').filter(has_text="Wahlen").locator('input').check()
            page.locator('textarea[aria-label="Eigene Nachrichten-Prioritätsschlagwörter"]').fill("Kreistag, Klimaschutz")
            page.locator('select[aria-label="Priorisiertes Land"]').select_option("DE")
            page.get_by_role("button",name="Auswahl anwenden").click()
            assert page.locator('select[aria-label="Priorität und Sortierung der Nachrichten"]').input_value()=="personal"
            assert "kreistag" in page.locator('textarea[aria-label="Eigene Nachrichten-Prioritätsschlagwörter"]').input_value().lower()
            assert page.locator(".priority-why").count()>0
            assert "Meine priorisierten Themen" in page.locator(".topic-overview").inner_text()
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None,"Ranking settings must not persist without opt-in"
            page.screenshot(animations="disabled",path=str(OUT/(device+"-priority.png")),full_page=True)
            def go(name):
                if name in ["dashboard","news","world","governments","settings"]:
                    page.locator('.sidebar button[data-view="'+name+'"]').click()
                else:
                    page.locator('.section-nav button[data-destination="'+name+'"]').click()
                page.wait_for_timeout(350)
            go("dashboard")
            page.locator(".dashboard-configuration > summary").click()
            assert page.locator(".dash-card").count()==4,"No interactive political dashboard summary"
            assert page.locator(".location-card").count()==1
            assert "freigabe" in page.locator(".location-card").inner_text().lower()
            assert page.locator("#civic-art").get_attribute("src").endswith("header-world.webp")
            assert page.locator(".setup-panel").count()==1,"Missing adaptive dashboard setup wizard"
            assert "SCHRITT 1 VON 3" in page.locator(".setup-panel").inner_text()
            page.locator('select[aria-label="Dashboard-Land auswählen"]').select_option("DE")
            assert page.locator('.dashboard-configuration').evaluate('(e)=>e.open'),"Country selection must preserve the open setup disclosure"
            assert "direkt dem Staat" in page.locator(".setup-panel").inner_text()
            page.get_by_role("button",name="Weiter").click()
            page.locator('select[aria-label="Dashboard-Quellentyp"]').select_option("all")
            page.locator('select[aria-label="Dashboard-Nachrichtentiefe"]').select_option("compact")
            page.get_by_role("button",name="Weiter").click()
            page.locator(".setup-topic").filter(has_text="Kommunalpolitik").locator("input").check()
            assert not page.locator(".setup-consent input").is_checked()
            page.get_by_role("button",name="Meine Politik-Zentrale übernehmen").click()
            assert page.locator("#civic-art").get_attribute("src").endswith("header-de.webp")
            assert page.locator(".setup-complete").count()==1
            assert "compact" in page.locator(".setup-complete").inner_text().lower()
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None,"Wizard must not save without opt-in"
            page.screenshot(animations="disabled",path=str(OUT/(device+"-dashboard.png")),full_page=True)
            go("news")
            assert page.locator(".articles .item").count()<=20,"Compact mode should initially render 20 news entries"
            assert page.locator(".more-news button").count()==1,"Further political stories must remain accessible"
            page.locator(".more-news button").click()
            assert page.locator(".articles .item").count()>20
            go("governments")
            assert page.locator('select[aria-label="Regierungsland auswählen"]').count()==1
            page.locator('.gov-country-chip').filter(has_text='Deutschland').click()
            assert "Bundeskabinett" in page.locator("#view").inner_text()
            page.locator('.government-reset').click()
            assert page.locator('.compact-gov-entry').count()==20
            assert page.locator('.gov-country-chip').count()==9
            page.locator('.gov-country-chip').filter(has_text='Schweiz').click()
            assert 'Schweizerischer Bundesrat' in page.locator('#view').inner_text()
            assert page.get_by_label('Regierungsland auswählen',exact=True).input_value()=='CH'
            page.get_by_label('Regierungsland auswählen',exact=True).select_option('FR')
            assert 'Composition du Gouvernement' in page.locator('#view').inner_text()
            page.locator('.country-chronicle').click()
            assert page.locator('#view').get_attribute('data-page')=='chronicle'
            assert page.locator('.gov-event-card').count()==1
            assert page.locator('.gov-event-date').inner_text()=='2026-02-26'
            page.locator('.gov-event-card').get_by_role('button',name='Land auswählen').click()
            assert page.get_by_label('Regierungsland auswählen',exact=True).input_value()=='FR'
            page.get_by_label('Regierungsland auswählen',exact=True).select_option('AD')
            assert 'Andorra' in page.locator('.gov-institution').inner_text()
            assert page.locator('.legislature-chamber').count()==1
            page.screenshot(animations="disabled",path=str(OUT/(device+"-governments.png")),full_page=True)
            go("world")
            page.get_by_role('group',name='Interaktive politische Weltkarte',exact=True).wait_for(timeout=12000)
            page.screenshot(animations="disabled",path=str(OUT/(device+"-worldmap.png")),full_page=True)
            assert "aktivierten, direkt national zugeordneten" in page.locator(".country-source-summary").inner_text()
            no_feed=page.locator(".country-option").filter(has_text="Andorra")
            assert "Keine nationale RSS-Quelle" in no_feed.locator(".country-coverage").inner_text()
            no_feed.locator(".country-button").click()
            assert page.locator('#view').get_attribute('data-page')=='world'
            page.locator('.world-country-detail').get_by_role('button',name='Nachrichten',exact=True).click()
            assert page.locator(".country-no-feed").count()==1,"No explicit missing national RSS notice"
            assert page.locator(".news-history-unavailable").count()==1,"No sources must not create zero-value bars"
            assert page.locator(".news-history-graph").count()==0
            page.locator('select[aria-label="Land auswählen"]').select_option("DE")
            assert page.locator(".news-history-unavailable").count()==0
            assert page.locator(".news-history-graph").count()==1,"Existing observed German RSS history should be shown"
            go("elections")
            page.get_by_role('button',name='Wahl-Nachrichten',exact=True).click()
            assert "KEINE AMTLICHEN" in page.locator("#view").inner_text()
            assert page.locator(".chart-card").count()>=2
            page.screenshot(animations="disabled",path=str(OUT/(device+"-elections.png")),full_page=True)
            go("parties")
            assert page.locator(".party-entry").count() >= 30,"Global party seed catalog not visible"
            assert "Dokumentierte Namen" in page.locator("#view").inner_text()
            page.locator(".party-entry-details > summary").first.click()
            page.locator(".party-entry").first.locator(".party-term").first.wait_for()
            media=page.locator(".party-entry").first.locator(".party-media")
            media.locator("summary").click()
            assert media.locator(".party-media-links a").count()==1
            assert media.locator(".party-media-links a").first.get_attribute("href").startswith("https://de.wikipedia.org/wiki/")
            media.locator('select[aria-label^="YouTube-Suchthema"]').select_option("interview")
            media.locator('select[aria-label^="Zeitraum der YouTube-Suche"]').select_option("year")
            video=media.locator('a:has-text("YouTube-Suche öffnen")')
            assert video.get_attribute("href").startswith("https://www.youtube.com/results?search_query=")
            assert "Interview" in media.locator(".media-query").inner_text()
            language=media.locator('select[aria-label^="Wikipedia-Sprache"]')
            language.select_option("fr")
            assert media.locator('a:has-text("Wikipedia-Suche")').get_attribute("href").startswith("https://fr.wikipedia.org/w/index.php?search=")
            page.screenshot(animations="disabled",path=str(OUT/(device+"-parties.png")),full_page=True)
            page.locator('select[aria-label="Land des Parteienkatalogs"]').select_option("CA")
            assert page.locator(".party-entry").count()==14,"Missing official Canadian party registry candidates"
            canada=page.locator(".party-entry").filter(has_text="Conservative Party of Canada").first
            canada.locator(".party-entry-details > summary").click()
            canada.locator(".party-media summary").click()
            assert canada.locator(".party-media-links a").count()>=2,"Missing multilingual English/German Wikipedia articles"
            page.locator('select[aria-label="Land des Parteienkatalogs"]').select_option("AU")
            assert page.locator(".party-entry").count()==16,"Missing Australian electoral-party candidates"
            page.locator('select[aria-label="Land des Parteienkatalogs"]').select_option("NZ")
            assert page.locator(".party-entry").count()==17,"Missing the 17 documented 2026 New Zealand election party list entries"
            assert page.locator(".registry-panel a").count()==1,"Official NZ Electoral Commission register must be visible"
            page.locator('select[aria-label="Land des Parteienkatalogs"]').select_option("FR")
            assert page.locator(".party-entry").count()==2,"French parliamentary-source name candidates must be displayed without implying party-status verification"
            page.locator('select[aria-label="Land des Parteienkatalogs"]').select_option("VA")
            assert page.locator(".party-entry").count()==0,"Countries without source-backed party inventory must not fabricate entries"
            assert "noch keine Parteieinträge" in page.locator("#view").inner_text()
            page.get_by_role("button",name="YouTube-Shortcuts").click()
            assert page.locator(".shortcut-card").count()==3,"YouTube subtab must provide exactly three example queries"
            assert [x.strip() for x in page.locator(".shortcut-share").all_inner_texts()]==[
                "60 % · Allgemein","30 % · Speziell","10 % · Sehr speziell"
            ],"Illustrative 60/30/10 template split must be explicit"
            link=page.locator(".shortcut-card").first.locator('a:has-text("YouTube-Suche öffnen")').get_attribute("href")
            assert link.startswith("https://www.youtube.com/results?search_query=")
            assert "keine gemessenen" in page.locator(".shortcut-explainer").inner_text().lower()
            assert "KI & Arbeitsmarkt Deutschland" in page.locator(".shortcut-card").nth(2).inner_text()
            assert "Künstliche Intelligenz KI Arbeitsmarkt Deutschland Jobs Beschäftigung Auswirkungen" in page.locator(".shortcut-card").nth(2).inner_text()
            assert "Stormarn" not in page.locator(".shortcut-card").nth(2).inner_text()
            page.locator('input[aria-label="Neuer Shortcut-Name"]').fill("Meine Hamburg-Politik")
            page.locator('input[aria-label="Neue YouTube-Suchbegriffe"]').fill("Hamburg Bürgerschaft Live Debatte")
            page.get_by_role("button",name="Shortcut hinzufügen").click()
            assert page.locator(".shortcut-card").count()==4,"New custom shortcut must be usable"
            custom=page.locator(".shortcut-card").last
            assert "Hamburg Bürgerschaft" in custom.inner_text()
            custom.get_by_role("button",name="Nach oben").click()
            assert "Meine Hamburg-Politik" in page.locator(".shortcut-card").nth(2).inner_text()
            page.locator(".shortcut-card").first.get_by_role("button",name="Bearbeiten").click()
            page.locator('input[aria-label="Shortcut-Bezeichnung bearbeiten"]').fill("Meine Politik-News")
            page.locator('input[aria-label="Shortcut-Suchbegriffe bearbeiten"]').fill("Politik heute Deutschland Nachrichten")
            page.get_by_role("button",name="Änderungen übernehmen").click()
            assert "Meine Politik-News" in page.locator(".shortcut-card").first.inner_text()
            assert "60 %" not in page.locator(".shortcut-card").first.inner_text(),"Edited examples must not retain unearned popularity estimates"
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None,"Personal YouTube searches should not persist without consent"
            page.screenshot(animations="disabled",path=str(OUT/(device+"-youtube-shortcuts.png")),full_page=True)
            page.get_by_role("button",name="Parteienverzeichnis").click()
            assert page.locator(".party-entry").count()==0,"Party subtab must return to selected country without losing filters"
            go("sources")
            assert page.locator(".source-row").count() >= 52,"New Zealand official RSS and disabled RNZ candidate must be visible"
            assert page.locator(".reliability-panel").count()==1,"Missing RSS reliability dashboard"
            page.locator(".source-method > summary").click()
            assert page.locator(".reliability-panel").is_visible()
            assert "Verlässlichkeit" in page.locator(".reliability-panel").inner_text()
            toolbox=page.locator(".source-toolbox")
            assert toolbox.count()==1
            assert not toolbox.evaluate("(e) => e.open"),"User source tool must be unobtrusive by default"
            toolbox.locator("summary").click()
            page.locator('input[aria-label="Eigene Quelle benennen"]').fill("Meine regionale Politik")
            page.locator('input[aria-label="Eigene Quelle HTTPS URL"]').fill("https://example.org/politics.rss")
            page.get_by_role("button",name="Quellenlink hinzufügen").click()
            assert page.locator(".user-source-item").count()==1
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None
            page.locator(".user-source-item").get_by_role("button",name="Entfernen").click()
            assert page.locator(".confirm-source").is_visible()
            page.get_by_role("button",name="Abbrechen").click()
            assert page.locator(".user-source-item").count()==1,"Cancel must keep source"
            page.locator(".user-source-item").get_by_role("button",name="Entfernen").click()
            page.get_by_role("button",name="Ja, Quelle entfernen").click()
            assert page.locator(".user-source-item").count()==0,"Confirmed removal must be reversible via re-add"
            page.screenshot(animations="disabled",path=str(OUT/(device+"-sources.png")),full_page=True)
            go("settings")
            assert page.locator(".language-panel").count()==1
            page.locator('.language-panel select').select_option("en")
            page.wait_for_function("() => document.documentElement.lang === 'en'")
            assert page.locator("#global-search-label").inner_text().startswith("Politics")
            assert page.locator('.language-panel select').get_attribute('aria-label') == "Choose app language"
            page.locator('.language-panel select').select_option("de")
            page.wait_for_function("() => document.documentElement.lang === 'de'")
            assert page.locator('.language-panel select').get_attribute('aria-label') == "Sprache der App wählen"
            page.locator('select[aria-label="Standort-Land manuell auswählen"]').select_option("US")
            page.locator('input[aria-label="Ort oder Stadt manuell eingeben"]').fill("  New York  ")
            page.get_by_role("button",name="Region übernehmen").click()
            assert page.locator("#civic-art").get_attribute("src").endswith("header-us.svg")
            assert "New York" in page.locator(".location-feedback").first.inner_text()
            page.get_by_label("Ich stimme ausdrücklich dem lokalen Speichern meiner Auswahl zu.").check()
            assert page.evaluate("JSON.parse(localStorage.getItem('politicsfeed-v0.1-local-settings')).priorityMode")=="personal"
            assert len(page.evaluate("JSON.parse(localStorage.getItem('politicsfeed-v0.1-local-settings')).youtubeShortcuts"))==4,"Explicit consent must save user-owned shortcuts"
            page.reload(wait_until="networkidle")
            page.locator('.location-card').first.wait_for(timeout=12000)
            assert page.locator('#view').get_attribute('data-page')=='settings',"Reload must retain the current #settings route"
            assert page.locator("#civic-art").get_attribute("src").endswith("header-us.svg"),"Opted-in manual place country did not restore"
            go("parties")
            page.get_by_role("button",name="YouTube-Shortcuts").click()
            assert page.locator(".shortcut-card").count()==4,"Custom shortcuts must restore after a reload with consent"
            go("settings")
            page.get_by_role("button",name="Alle lokalen Einstellungen löschen").click()
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None,"Full deletion must erase personal ranking preferences"
            assert page.locator("#civic-art").get_attribute("src").endswith("header-world.webp"),"Delete should restore global-first country"
            go("dashboard")
            page.context.grant_permissions(["geolocation"],origin="http://127.0.0.1:8765")
            page.context.set_geolocation({"latitude":48.8566,"longitude":2.3522,"accuracy":5000})
            if not page.locator(".dashboard-configuration").evaluate("el=>el.open"):
                page.locator(".dashboard-configuration > summary").click()
            page.get_by_role("button",name="Land einmalig per Standortfreigabe bestimmen").click()
            page.locator('.topbar[data-civic-country="FR"]').wait_for(timeout=14000)
            assert page.evaluate("localStorage.getItem('politicsfeed-v0.1-local-settings')") is None,"Geolocation without opt-in must not persist"
            assert "GPS" in page.locator(".location-feedback").first.inner_text() or "Gerätefreigabe" in page.locator(".location-feedback").first.inner_text()
            if device=="phone":
                page.locator('select[aria-label="Standort-Land manuell auswählen"]').select_option("ALL")
                page.locator('input[aria-label="Ort oder Stadt manuell eingeben"]').fill("")
                page.get_by_role("button",name="Region übernehmen").click()
                assert page.locator("#civic-art").get_attribute("src").endswith("header-world.webp")
                showcase=[("dashboard","01-dashboard"),("news","02-newsroom"),("world","03-world-atlas"),
                          ("elections","05-elections"),("governments","06-governments"),
                          ("parties","07-parties"),("sources","08-sources"),("settings","09-settings")]
                for route,name in showcase:
                    go(route)
                    page.screenshot(animations="disabled",path=str(OUT/("showcase-"+name+".png")),full_page=False)
                go("parties")
                page.get_by_role("button",name="YouTube-Shortcuts").click()
                page.screenshot(animations="disabled",path=str(OUT/"showcase-10-youtube-shortcuts.png"),full_page=False)
            w=page.evaluate("({scroll:document.documentElement.scrollWidth,view:innerWidth})")
            assert w["scroll"] <= w["view"] + 2, "Horizontal viewport overflow: "+str(w)
            page.close()
        assert not errors,"Uncaught JavaScript errors: "+str(errors)
        browser.close()
        print("Visual smoke passed: desktop + phone, adaptive dashboard, government unknown state, news paging, existing maps/charts/preferences.")
finally:
    process.terminate()
    process.wait(timeout=5)





