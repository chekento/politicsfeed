#!/usr/bin/env python3
"""Render a dated progress rubric. No network calls or current-fact inference."""
import argparse
import json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'docs/PROGRESS-DETAIL.json'
OUTPUT=ROOT/'docs/PROGRESS-DETAIL.md'


def calculate(data):
    targets=data['targets']
    if sum(c['weight'] for c in targets)!=100:
        raise ValueError('Category weights must sum to 100')
    overall=0
    unknown=0
    rows=[]
    for category in targets:
        if sum(i['weight'] for i in category['items'])!=100:
            raise ValueError('Item weights must sum to 100: '+category['target'])
        points=0
        for item in category['items']:
            value=item['percent']
            if value is not None and (isinstance(value,bool) or not isinstance(value,(int,float)) or not 0<=value<=100):
                raise ValueError('Invalid task percentage')
            if value is None:
                unknown+=category['weight']*item['weight']/100
            points+=(value or 0)*item['weight']/100
            if not (ROOT/item['evidence']).is_file():
                raise ValueError('Missing evidence file: '+item['evidence'])
        rows.append((category,points))
        overall+=points*category['weight']/100
    return overall,unknown,rows


def percent(value):
    return f'{value:.1f}'.replace('.',',')+' %'


def render(data):
    overall,_,rows=calculate(data)
    count=sum(len(c['items']) for c in data['targets'])
    m=data['measured']
    source_stage=data.get('source_stage')
    channel=f"Quellstand: {source_stage}. Letzte Test-APK: `{data['build']}`." if source_stage else f"Testkanal: `{data['build']}`."
    lines=[f"# PoliticsFeed · detaillierter Entwicklungsstand {data['as_of']}",'',
           f"**Gewichtete Gesamt-Umsetzungsschätzung: {percent(overall)}**, berechnet aus **{count} Teilzielen**. {channel}",'',data['method'],'',
           f"Designabgleich: {m['reference_checks_passed']} von 50 Kriterien erreicht. Vorlagen für {m['reference_screens_available']} von zehn Ansichten lagen vor. Die frühere pauschale 49,4-%-Schätzung verwendete eine gröbere Methode.",'',
           '## Bereichsübersicht','', '| Bereich | Gewicht | Umsetzungsstand |','| --- | ---: | ---: |']
    for category,value in rows:lines.append(f"| {category['target']} | {category['weight']} % | {percent(value)} |")
    lines+=['','## Gezählt statt geschätzt','', '| Bestand | Aktueller Wert | Bedeutung |','| --- | ---: | --- |',
            f"| Länderwahl | {m['country_picker']}/{m['country_scope']} | {percent(m['country_picker']/m['country_scope']*100)} des definierten Auswahlumfangs |",
            f"| Eigene Weltkarten-Geometrie | {m['world_countries_with_geometry']}/195 Länder | {m['world_geo_features']} Länder- und Gebietsgeometrien insgesamt, einschließlich zusätzlicher Gebiete außerhalb des Projektkatalogs |",
            f"| Namensbestand | {m['party_names']} Namen in {m['party_countries']}/195 Ländern | {percent(m['party_countries']/195*100)} Länder mit mindestens einem Namen; keine Vollerfassung |",
            f"| Vollständig auditierte Parteienländer | {m['fully_audited_party_countries']}/195 | Rechtsstatus und Vollständigkeit separat offen |",
            f"| Amtliche Parteiregister | {m['official_party_registers']} nationale oder föderale Register mit {m['official_party_registrations']} Einträgen | Darunter {m['official_party_branches']} separat registrierte Gliederungen. Stand und Geltungsbereich sind je Register belegt. |",
            f"| Parteienrecherche | {m['party_election_links']} Wahlzeilen für {m['party_election_linked_entries']} Registereinträge | {m['party_election_comparisons']} Vergleiche zwischen zwei Wahlausgaben. Namen und Quellen sind je Ergebnis nachvollziehbar. |",
            f"| Regierungs-Institutionsquellen | {m['government_source_countries']}/195 Länder | {percent(m['government_source_countries']/195*100)} Quellenabdeckung; keine Kabinettsvollständigkeit |",
            f"| Vollständig verifizierte aktuelle Kabinette | {m['verified_complete_cabinets']} | Keine vollständigen Amtsinhaber-/Amtszeitbestände |",
            f"| Kabinettsdaten und Koalitionen | {m['cabinet_snapshots']} Mitgliederlisten mit {m['cabinet_office_assignments']} Amtszuordnungen, {m['cabinet_archives']} Archivstände, {m['coalition_records']} Koalitionsbelege | Datierte Quellenstände. Vollständige Amtszeitverläufe sind offen. |",
            f"| Regierungs-Chronik | {m['government_chronicle_countries']}/195 Länder | Länder mit mindestens einem datierten Regierungsbeleg |",
            f"| Direkte Wikipedia-Verknüpfungen | {m['wikipedia_links']} Artikellinks für {m['wikipedia_party_ids']} Partei-IDs | Sprachvarianten zählen nicht als weitere Partei |",
            f"| Nationale aktive Feedländer | {m['national_feed_countries']}/195 | {percent(m['national_feed_countries']/195*100)}; globale Feeds nicht umgedeutet |",
            f"| Erfolgreiche aktive Feeds | {m['feeds_ok']}/{m['feeds_active']} | {percent(m['feeds_ok']/m['feeds_active']*100)} in diesem Abruf, keine Dauerverfügbarkeitsquote |",
            f"| RSS-Snapshot | {m['snapshot_titles']} Titel, davon {m['snapshot_stale']} älterer Cache | Geprüft: {m['snapshot_checked_at']} |",
            f"| Deutschland-Verzeichnis | {m['germany_states']} Länder, {m['germany_districts']} Kreise, {m['germany_municipalities']} Gemeinden | Ausgabe {m['germany_directory_edition']}; spätere Gebietsänderungen nicht zugesichert |",
            f"| Kreisgrenzen | {m['district_boundaries']}/{m['germany_districts']} Kreise | Kartenausgabe {m['boundary_edition']}, deutschlandweiter Schlüsselabgleich |",
            f"| Gemeindegrenzen | {m['municipality_boundaries']}/{m['germany_municipalities']} Gemeinden | Kartenausgabe {m['municipality_boundary_edition']}, deutschlandweiter Schlüsselabgleich |",
            f"| Nationale Kammerprofile | {m['legislature_chambers']} Kammern in {m['legislature_countries']} Ländern | Einkammer- und Zweikammersysteme, IPU-Status und datierte Mitgliederangaben |",
            f"| IPU-Parlamentswahlen | {m['parliament_elections']}/195 Länder, davon {m['parliament_seat_countries']} mit Sitzangaben | Je Land die jüngste im Import enthaltene Wahl der unteren oder einzigen Kammer |",
            f"| Amtliche Wahlarchive | {m['official_archive_editions']} nationale Wahlausgaben | Deutschland 2025, Kanada 2025, Neuseeland 2023 und 2026 |",
            f"| Europawahlergebnisse | {m['european_election_terms']} Wahlperioden, {m['european_delegation_results']} Länderergebnisse | Fraktionssitze bei der konstituierenden Sitzung jeder Wahlperiode |",
            f"| Europäische Wahlstatistik | {m['eu_list_results']} nationale Listenergebnisse | {m['eu_turnout_values']} Beteiligungswerte in {m['eu_turnout_years']} Wahljahren |",
            f"| Wahlkampfmaterial | {m['campaign_materials']} Quellen in {m['campaign_elections']} Wahlen | Programme, Porträts und Debatten |",
            f"| Internationale Institutionen | {m['international_institutions']} Profile, {m['international_events']} Ereignisse, {m['international_bulletins']} Pressemitteilungen | Kuratierte Auswahl mit getrennten Ereignistypen und Quellenlinks |",
            f"| Amtlicher Wahlkalender | {m['election_calendar_dates']} Termine in {m['election_calendar_countries']} Ländern | Quellenprüfung per Skript für zwei Behörden |",
            f"| Offline-UI | {m['ui_keys']} eigene Schlüssel je DE/EN/FR/ES | Vier teilweise lokalisierte Sprachen, kein Anteil aller Sprachen der Welt |",'',
            '## Alle Teilziele','', 'Die Spalte „Art“ trennt gezählte Datenabdeckung, Umsetzungsschätzung und Abnahme eines konkret benannten Umfangs. Die Untergewichte werden innerhalb eines Bereichs zu 100 % summiert; Bereichsgewichte stehen oben. 100 % einer Prüfsuite bedeutet ausschließlich: die angeforderten vorhandenen Fälle bestehen.']
    for category,value in rows:
        lines+=['',f"### {category['target']} · {percent(value)}",'', '| Teilziel | Stand | Art / Untergewicht | Noch offen beziehungsweise Geltung | Beleg |','| --- | ---: | --- | --- | --- |']
        for item in category['items']:
            value='nicht bewertbar' if item['percent'] is None else percent(item['percent'])
            lines.append(f"| {item['task']} | {value} | {item['basis']} · {item['weight']} % | {item['next']} | [{item['evidence']}](../{item['evidence']}) |")
    lines+=['','## Testauslieferung und nächster Abnahmeschritt','',
            'PoliticsFeed Lab ist eine eigene Testinstallation mit Paketkennung `cloud.kosch.politicsfeed.lab`. Sie ersetzt keine vorhandene Alpha/Preview und übernimmt deren privaten Speicher nicht automatisch. Für Übernahme den vorhandenen Einstellungs-Export/-Import verwenden. Die Lab-Testsignatur ist gesichert; sie ist keine Produktionssignatur. Die reguläre veröffentlichte Alpha bleibt 0.1.25.', '',
            'Für eine belastbare nächste Freigabe zuerst die neue APK auf dem Samsung-Gerät prüfen und die offenen Punkte aus dem Designabgleich nachziehen. Danach folgen der freigegebene Snapshot-Dienst, die produktive Übersetzung und die deutlich größeren globalen Datenlücken. Eine Test-APK mit grünen lokalen Prüfungen ist keine Zusage vollständiger Weltabdeckung oder öffentlicher Produktivfreigabe.','']
    return '\n'.join(lines)


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--check',action='store_true');args=parser.parse_args()
    data=json.loads(SOURCE.read_text());content=render(data)
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_text()!=content:raise SystemExit('Progress report is stale; run scripts/progress_report.py')
    else:OUTPUT.write_text(content)
    overall,unknown,rows=calculate(data)
    print(f'Progress: {overall:.2f}% weighted credit; {sum(len(c["items"]) for c in data["targets"])} scoped items; {unknown:.2f} points unassessed')
