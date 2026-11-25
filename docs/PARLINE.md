# Parlamentswahlen weltweit

Im Wahlzentrum unter **Parlamentswahlen** öffnet die Suche Länder anhand des lokalisierten Namens oder des zweistelligen Ländercodes. Die Liste beginnt mit den neuesten erfassten Wahlterminen. Ein Wahlbericht zeigt den Zeitraum, die im Bericht genannten Gruppen und vorhandene Sitzangaben. Über „Parteien dieses Landes ansehen“ gelangt man in den gefilterten Parteienkatalog.

## Kammerprofile vom 23. November 2026

Die Schaltfläche **Parlamentskammern** am Anfang des Wahlberichts springt direkt zum Profil. Von dort öffnet sich das Regierungsregister desselben Landes. [Kammerprofil Deutschlands bei 360 Pixeln Breite](screenshots/kammerprofil-mobil.png)

Die Parlamentsansicht und das Regierungsregister zeigen 278 Kammern in 193 Projektländern. Für Palästina und den Vatikan fehlt in dieser Ausgabe ein Kammerprofil. Die Kammernamen stammen aus den englischen und französischen IPU-Feldern. Für 268 Kammern liegt eine Mitgliederzahl vor. Das Datum am Wert bezeichnet den Beginn der IPU-Beobachtung. Das Datum der Gesamtausgabe steht separat im Profil. Suspendierungen und fehlende Angaben sind ausdrücklich gekennzeichnet.

Der Import verbindet die vollständigen IPU-Sammlungen `parliaments` und `chambers` anhand von Länderkennung, Kammerkennung und der am Stichtag gültigen Struktur. Historische Oberhäuser von heutigen Einkammersystemen bleiben im Quellarchiv. Kammerprofile gelangen über das Regierungsdatenpaket auf vorhandene Installationen mit Unterstützung für Kammerprofile. Ältere Server können das Zusatzfeld weglassen. Für die Bearbeitung und Weiterverwendung gilt dieselbe IPU-Lizenz wie beim Wahlarchiv.

```sh
python scripts/import_legislatures.py --cache /tmp/parline-2026-11-23 --as-of 2026-11-23 --output data/legislatures.json
```

## Ausgabe vom 22. November 2026

Der Import verknüpft die beiden IPU-Parline-API-Sammlungen zu Wahlen und politischen Gruppen. Je Projektland wird die zeitlich jüngste im Datenbestand bis zum Stichtag abgeschlossene Wahl der unteren beziehungsweise einzigen Parlamentskammer ausgewählt. Der Stichtag ist das Abrufdatum. Der angezeigte Wahlzeitraum stammt aus den Datumsfeldern. Die Kennung im Quellenlink wird unverändert übernommen.

- 193 von 195 Projektländern mit einem datierten Bericht. Für Palästina und den Vatikan lieferte diese Auswahl keinen Bericht.
- 142 Länder mit mindestens einer numerischen Sitzangabe. Bei acht Einträgen der Zentralafrikanischen Republik enthält die Quelle Gruppenbezeichnungen ohne Gesamtsitzzahl. Weitere 50 Berichte enthalten keine Gruppenaufschlüsselung. Die App lässt Fehlwerte offen.
- Historische Wahlresultate können von der heutigen Zusammensetzung eines Parlaments abweichen. Einige Ausgaben stammen aus früheren Jahrzehnten. Unterbrechungen des parlamentarischen Betriebs und Regierungswechsel werden durch das Wahldatum nicht erfasst. Vorläufigkeit wird bei expliziter Kennzeichnung am Beginn der Ergebnishinweise angezeigt. Weitere Erläuterungen stehen im verlinkten Originalbericht.
- 210 neu übernommene Wahlbezeichnungen in 34 bisher leeren Länderkatalogen. Generische Sammelkategorien und Minderheitensitze bleiben Bestandteil der Wahltabelle. Eine Aufnahme in den Namenskatalog erfordert einen identifizierbaren Wahlnamen. Ein Beleg zum Wahltag begründet keinen aktuellen Rechtsstatus.

## Herkunft und Weiterverwendung

Daten von der **Inter-Parliamentary Union, Parline**, abgerufen am 22.11.2026. Die IPU veröffentlicht diese Daten unter [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Für hieraus abgeleitete Datenauszüge gilt dieselbe Lizenz. Bearbeitung durch PoliticsFeed umfasst die Länderauswahl, Auswahl der Wahlausgabe, Verknüpfung der Quellennamen und Formatierung für die Offline-Anzeige. Für eine kommerzielle Nutzung der IPU-Daten ist eine gesonderte Erlaubnis erforderlich. [Parline API](https://api.data.ipu.org/) · [IPU-Nutzungsbedingungen](https://www.ipu.org/terms-use)

## Aktualisierung

Für jede Ausgabe ein leeres Cache-Verzeichnis verwenden. Anstelle von YYYY-MM-DD das tatsächliche Abrufdatum einsetzen. Der Import kontrolliert Seitenumfang, Quelllizenz, Wahlzeitraum und die Länderzuordnung der Gruppennamen. Die Dateien im Cache ermöglichen die Wiederholung derselben Ausgabe.

```sh
python scripts/import_parline_elections.py --cache /tmp/parline-YYYY-MM-DD --as-of YYYY-MM-DD --output data/elections/parliaments.json
```

Die Übernahme neuer Parteinamen ist ein separater, wiederholbarer Prüfschritt. Der SHA-256-Beleg im Namensimport vom 22.11.2026 bezieht sich auf die normalisierte Länderzeile in dieser Parline-Ausgabe (UTF-8, sortierte JSON-Schlüssel, kompakte Trennzeichen). Das vorhandene Publikationsskript erstellt das gemeinsame Paket `elections.json` aus Kalender und internationalem Wahlbestand. Die App prüft die Datenstände beider Teile vor der Übernahme.
