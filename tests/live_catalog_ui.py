"""Updates data in the existing page and recovers the last good edition after a restart."""
import copy
import json
import os
from pathlib import Path
import subprocess
import time

from playwright.sync_api import sync_playwright, expect

ROOT=Path(__file__).resolve().parents[1]
BASE="https://catalog.example.org/live-data/v1/"
NEW_MUNICIPAL_EDITION="2026-02-01"

# The client retains bundled supplements that an older server omits.
# The synthetic release must therefore be dated at least as late as those supplements.
FIXTURE_DAY=subprocess.check_output(
    ["node", "-e", """
        const live=require('./live-catalog.js');
        const {loadPayload}=require('./scripts/publish_live_catalogs.cjs');
        const {codes}=require('./config/countries.json');
        const days=Object.keys(live.limits).map(name=>live.prepare(name,loadPayload(name),codes).day);
        console.log(days.sort().at(-1));
    """], cwd=ROOT, text=True,
).strip()

def edition_time(time_of_day):
    return f"{FIXTURE_DAY}T{time_of_day}:00.000Z"

def read(name):
    return json.loads((ROOT/name).read_text())

def packages():
    registry=read("data/parties.json")
    coverage=read("data/party-coverage.json")
    new_party=copy.deepcopy(next(row for row in registry["parties"] if row["country"]=="DE"))
    new_party.update(id="pf:de:fixture-live-catalog",official_name="Testpartei Datenverbindung",short_name="TDV",
        aliases=["TDV"],search_tags=[{"term":"TDV","match_mode":"exact_phrase","origin":"test_fixture"}])
    registry["parties"].append(new_party)
    registration=read("data/party-registration.json")
    canada=next(row for row in registration["registers"] if row["country"]=="CA")
    canada["entries"][0]["name"]="Testpartei im amtlichen Register"
    coverage["candidate_party_entries"]+=1
    next(row for row in coverage["country_rows"] if row["country"]=="DE")["candidate_records"]+=1
    calendar=read("data/elections/calendar.json")
    calendar["events"].append({**calendar["events"][0],"id":"fixture-election","area":"Testwahlgebiet A","day":"2027-02-01"})
    gov=read("data/governments.json")
    gov["entities"][0]["original_name"]="Testregierung Datenverbindung"
    chambers=read("data/legislatures.json")
    chambers["profiles"]["DE"]["chambers"][0]["name"]["en"]="Updated chamber fixture"
    directory=read("config/regions.json")
    next(row for row in directory["nodes"] if row.get("official_code")=="06415")["name"]="Hanau Testausgabe"
    municipalities={
        f"{state:02}":{**read(f"data/geo/germany-municipalities/{state:02}.json"),"edition":NEW_MUNICIPAL_EDITION}
        for state in range(1,17)
    }
    raw={"regions":{"directory":directory,"boundaries":read("data/geo/germany-districts.geojson"),"municipalities":municipalities},"elections":{"calendar":calendar,"parliaments":read("data/elections/parliaments.json"),"institutions":read("data/elections/institutions.json"),"europe":read("data/elections/european-parliament.json"),"europeSeries":read("data/elections/europe-series.json"),"campaign":read("data/elections/campaign.json")},"parties":{"registry":registry,"coverage":coverage,"registration":registration},
         "governments":{"registry":gov,"chronicle":read("data/government-events.json"),"legislatures":chambers}}
    return {dataset:{"schema":1,"dataset":dataset,"published_at":edition_time("11:00"),"payload":payload}
            for dataset,payload in raw.items()}


def select_hanau_map(page, edition):
    page.locator('.sidebar [data-view="world"]').click()
    page.get_by_role("button",name="Hyperlokal",exact=True).click()
    area=page.locator(".district-map")
    if page.locator(".hyperlocal-picker details").get_attribute("open") is None:
        page.locator(".hyperlocal-picker summary").click()
    page.locator(".hyperlocal-picker").get_by_label("Bundesland",exact=True).select_option("HE")
    area.locator('[data-id="06415"]').press("Enter")
    area.get_by_role("button",name="Gemeindegrenzen",exact=True).click()
    expect(area.locator(".district-credit .geo-note")).to_contain_text(edition)
    area.locator('[data-id="06415000"]').press("Enter")
    expect(page.locator(".region-metrics")).to_contain_text("06415000")


def news_package():
    source=dict(id="fixture-news-live", name="Testredaktion", type="official", country="DE", region="DE",
                site="publisher.example.org", url="https://publisher.example.org/rss", enabled=True,
                attribution_name="Testredaktion", rights_status="fixture",
                licence_url="https://publisher.example.org/rights", evidence="https://publisher.example.org/about")
    checked=edition_time("10:30")
    article=dict(id="fixture-live-title", title="Testmeldung vom verbundenen Datenserver",
                 url="https://publisher.example.org/story", source_id=source["id"], source_name=source["name"],
                 type="official", country="DE", region="DE", published_at=checked, stale=False)
    snapshot=dict(schema=3,status="ok",checked_at=checked,last_success_at=checked,sources=[
        dict(id=source["id"],state="ok",count=1,attempts=1,last_success_at=checked)
    ], articles=[article],errors=[])
    return dict(schema=1,dataset="news",published_at=edition_time("11:00"),
                payload=dict(catalog={"sources":[source]},snapshot=snapshot))


server=subprocess.Popen(["python3","-m","http.server","8785","--bind","127.0.0.1"],cwd=ROOT,
                        stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.8)
    with sync_playwright() as p:
        options={"executable_path":os.environ["CHROMIUM_PATH"]} if os.environ.get("CHROMIUM_PATH") else {}
        browser=p.chromium.launch(**options)
        data=packages()
        newer_edition=data["regions"]["payload"]["municipalities"]
        old_edition={state:{**value,"edition":"2025-01-01"} for state,value in newer_edition.items()}
        data["regions"]["payload"]["municipalities"]=old_edition
        data["regions"]["published_at"]=edition_time("10:00")
        municipal_requests=[]
        data["elections"]["payload"]["europeSeries"]["turnout"]["2024"]["DE"]=64.75
        errors=[]
        calls=[]
        offline=False
        def endpoint(route):
            dataset=route.request.url.rsplit("/",1)[-1].split(".")[0]
            calls.append(dataset)
            assert not ({"cookie","referer","authorization"} & route.request.headers.keys())
            if offline:
                route.abort()
                return
            if dataset not in data:
                route.fulfill(status=404,headers={"access-control-allow-origin":"*"})
                return
            route.fulfill(json=data[dataset],headers={"access-control-allow-origin":"*"})
        page=browser.new_page(viewport={"width":390,"height":844})
        page.on("pageerror",lambda error:errors.append(str(error)))
        page.on("request",lambda request:municipal_requests.append(request.url) if "/germany-municipalities/" in request.url else None)
        page.clock.set_fixed_time(edition_time("12:00"))
        page.route(BASE+"*.json",endpoint)
        page.goto("http://127.0.0.1:8785/#settings",wait_until="networkidle")
        assert not calls,"Unconnected app must never call the live server"
        page.get_by_role("textbox",name="HTTPS-Ordner für Live-Daten").fill(BASE)
        page.get_by_role("button",name="Verbinden",exact=True).click()
        expect(page.locator("[data-live-catalog-status=parties]")).to_contain_text("Aktualisiert")
        assert sorted(calls)==["elections","governments","news","parties","regions"]
        expect(page.locator("[data-live-catalog-status=news]")).to_contain_text("kein Nachrichtenpaket")
        expect(page.locator("[data-live-catalog-status=regions]")).to_contain_text("neueren Stand")
        assert page.evaluate('partyRegistrationDirectory.registers.find(r=>r.country==="CA").entries[0].name')=="Testpartei im amtlichen Register"
        del data["parties"]["payload"]["registration"]
        data["parties"]["published_at"]=edition_time("11:01")
        data["regions"]["payload"]["municipalities"]=newer_edition
        data["regions"]["published_at"]=edition_time("11:00")
        data["news"]=news_package()
        page.get_by_role("button",name="Datenstand prüfen",exact=True).click()
        expect(page.locator("[data-live-catalog-status=regions]")).to_contain_text("Aktualisiert")
        expect(page.locator("[data-live-catalog-status=news]")).to_contain_text("Aktualisiert")
        assert page.evaluate('partyRegistrationDirectory.registers.find(r=>r.country==="CA").entries[0].name')=="Testpartei im amtlichen Register"
        assert page.evaluate("catalog.sources.length")==len(read("config/sources.json")["sources"])+1
        page.locator('.sidebar [data-view="news"]').click()
        search=page.get_by_role("searchbox",name="Feed durchsuchen")
        search.fill("Testmeldung vom verbundenen Datenserver")
        search.press("Enter")
        expect(page.locator('.news-main [data-source-id="fixture-news-live"]')).to_be_visible()
        page.get_by_role("button",name="Suche löschen",exact=True).click()
        assert page.evaluate("partyRegistry.parties.length")==len(data["parties"]["payload"]["registry"]["parties"])
        assert page.evaluate("governmentRegistry.entities[0].original_name")=="Testregierung Datenverbindung"
        assert page.evaluate("legislatureDirectory.profiles.DE.chambers.length")==2
        page.locator("[data-destination=elections]").click()
        expect(page.locator("[data-calendar-id=fixture-election]")).to_contain_text("Testwahlgebiet A")

        expect(page.locator("[data-calendar-id=fixture-election]")).to_be_visible()
        assert page.evaluate('districtLayer.districts.get("06415").name')=="Hanau Testausgabe"
        select_hanau_map(page,NEW_MUNICIPAL_EDITION)
        assert not municipal_requests
        page.locator("[data-destination=elections]").click()
        # An older server can publish a fresh calendar without re-sending both supplements.
        del data["elections"]["payload"]["campaign"],data["elections"]["payload"]["europeSeries"]
        del data["governments"]["payload"]["legislatures"]
        data["governments"]["published_at"]=edition_time("11:15")
        data["regions"]["published_at"]=edition_time("11:15")
        del data["regions"]["payload"]["municipalities"]
        next(row for row in data["regions"]["payload"]["directory"]["nodes"]
            if row.get("official_code")=="06415")["name"]="Hanau Testausgabe B"
        data["elections"]["published_at"]=edition_time("11:15")
        data["elections"]["payload"]["calendar"]["events"][-1]["area"]="Testwahlgebiet B"
        data["parties"]["published_at"]=edition_time("11:15")
        data["parties"]["payload"]["coverage"]["candidate_party_entries"]=0
        page.get_by_role("button",name="Aktualisieren",exact=True).click()
        expect(page.locator("[data-calendar-id=fixture-election]")).to_contain_text("Testwahlgebiet B")
        assert page.evaluate('internationalElections.get("NZ").editions.length')==2
        assert page.evaluate("partyRegistry.parties.length")==len(data["parties"]["payload"]["registry"]["parties"])

        page.locator(".sidebar [data-view=settings]").click()
        expect(page.locator("[data-live-catalog-status=parties]")).to_contain_text("Abruf fehlgeschlagen")
        expect(page.locator("[data-live-catalog-status=regions]")).to_contain_text("Aktualisiert")
        assert page.evaluate('districtLayer.districts.get("06415").name')=="Hanau Testausgabe B"
        assert page.evaluate('districtLayer.features.size')==401
        # A new publication time cannot roll the municipality edition back.
        data["regions"]["published_at"]=edition_time("11:20")
        data["regions"]["payload"]["municipalities"]=old_edition
        page.get_by_role("button",name="Datenstand prüfen",exact=True).click()
        expect(page.locator("[data-live-catalog-status=regions]")).to_contain_text("neueren Stand")
        # Equally reject a non-matching set of district geometries.
        data["regions"]["published_at"]=edition_time("11:25")
        data["regions"]["payload"]["municipalities"]=newer_edition
        data["regions"]["payload"]["boundaries"]["features"].pop()
        page.get_by_role("button",name="Datenstand prüfen",exact=True).click()
        expect(page.locator("[data-live-catalog-status=regions]")).to_contain_text("Abruf fehlgeschlagen")
        data["news"]["published_at"]=edition_time("11:27")
        data["news"]["payload"]["snapshot"]["articles"][0]["url"]="https://different.example.org/story"
        page.get_by_role("button",name="Datenstand prüfen",exact=True).click()
        expect(page.locator("[data-live-catalog-status=news]")).to_contain_text("Abruf fehlgeschlagen")
        assert page.evaluate('news.articles.find(row=>row.id==="fixture-live-title").url')=="https://publisher.example.org/story"
        page.get_by_label("Automatisch bei geöffneter App prüfen",exact=False).check()
        assert page.evaluate("legislatureDirectory.profiles.DE.chambers.length")==2
        page.locator("[data-destination=elections]").click()
        data["elections"]["published_at"]=edition_time("12:15")
        data["elections"]["payload"]["calendar"]["events"][-1]["area"]="Testwahlgebiet C"
        page.clock.set_fixed_time(edition_time("12:31"))
        page.evaluate("window.dispatchEvent(new Event('online'))")
        expect(page.get_by_role("button",name="Neue Daten anzeigen")).to_be_visible()
        expect(page.locator("[data-calendar-id=fixture-election]")).to_contain_text("Testwahlgebiet B")
        page.get_by_role("button",name="Neue Daten anzeigen").click()
        expect(page.locator("[data-calendar-id=fixture-election]")).to_contain_text("Testwahlgebiet C")

        # Older data must not replace the already accepted publication.
        data["elections"]["published_at"]=edition_time("11:00")
        data["elections"]["payload"]["calendar"]["events"][-1]["area"]="Alte Revision"
        page.get_by_role("button",name="Aktualisieren",exact=True).click()
        expect(page.locator("[data-live-catalog-status=elections]")).to_contain_text("neueren Stand")
        expect(page.locator("[data-calendar-id=fixture-election]")).to_contain_text("Testwahlgebiet C")
        assert page.evaluate("legislatureDirectory.profiles.DE.chambers[0].name.en")=="Updated chamber fixture"
        offline=True
        page.reload(wait_until="networkidle")
        assert page.evaluate("legislatureDirectory.profiles.DE.chambers[0].name.en")=="Updated chamber fixture"
        assert page.evaluate('electionCalendar.europeSeries.turnout["2024"].DE')==64.75
        assert page.evaluate('electionCalendar.campaign.elections.length')==2
        assert page.evaluate('internationalElections.get("NZ").editions.length')==2
        assert page.evaluate('partyRegistrationDirectory.registers.find(r=>r.country==="CA").entries[0].name')=="Testpartei im amtlichen Register"
        expect(page.locator("[data-calendar-id=fixture-election]")).to_contain_text("Testwahlgebiet C")
        assert page.evaluate("partyRegistry.parties.length")==len(data["parties"]["payload"]["registry"]["parties"])
        assert page.evaluate("governmentRegistry.entities[0].original_name")=="Testregierung Datenverbindung"
        assert page.evaluate("news.articles.some(row=>row.id==='fixture-live-title')")
        select_hanau_map(page,NEW_MUNICIPAL_EDITION)
        assert not municipal_requests

        page.locator(".sidebar [data-view=settings]").click()
        assert page.evaluate('districtLayer.districts.get("06415").name')=="Hanau Testausgabe B"
        page.get_by_role("button",name="Verbindung trennen").click()
        expect(page.get_by_role("button",name="Datenstand prüfen",exact=True)).to_be_disabled()
        assert not page.evaluate("catalog.sources.some(row=>row.id==='fixture-news-live')")
        assert not page.evaluate("news.articles.some(row=>row.id==='fixture-live-title')")
        assert page.evaluate("legislatureDirectory.profiles.DE.chambers[0].name.en")!="Updated chamber fixture"
        assert page.evaluate("legislatureDirectory.profiles.DE.chambers.length")==2
        page.locator("[data-destination=elections]").click()
        expect(page.locator("[data-calendar-id=fixture-election]")).to_have_count(0)
        assert page.evaluate("partyRegistry.parties.length")==read("data/party-coverage.json")["candidate_party_entries"]
        assert page.evaluate('PoliticsRegions.byId(regionRegistry.nodes,"DE-06415").name')=="Hanau, Brüder-Grimm-Stadt"
        select_hanau_map(page,"2026-01-01")
        assert [url.rsplit("/",1)[-1] for url in municipal_requests]==["06.json"]
        assert not errors,errors
        browser.close()
    print("Live catalogs: all five datasets, optional news, source joins, rollback and offline restart passed")
finally:
    server.terminate()
    server.wait(timeout=5)
