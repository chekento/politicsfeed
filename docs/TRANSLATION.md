# Aktueller Zwischenstand · 16.11.2026

304 eigene UI-Schlüssel je DE/EN/FR/ES. Quellen-/Parteien-/Regierungs-/Regionsbedienung und der neue persönliche Quellen-Editordialog wurden erweitert. Viele weitere Detailtexte bleiben deutsch. Kein produktiver Google-Dienst und keine vollständige Weltsprachenabdeckung. Die folgenden Einträge beschreiben den früheren Ausbau und behalten ihren historischen Umfang.

---

# PoliticsFeed – Google Cloud Translation und Offline-Lokalisierung

**Stand 15. November 2026 · Issue #29 · Ausbau im Entwicklungsbranch, noch kein APK-Release.**

## Tatsächliche Ausgangslage

Vier eingebaute Offline-Sprachen (Deutsch, Englisch, Französisch, Spanisch) enthalten jetzt jeweils **166 app-eigene Textschlüssel statt elf**. Navigation, zentrale RSS-Suchfilter, GDELT-Bedienung samt Status/Fehlern, Abschnittsnavigation und ausgewählte Einstellungen sind angebunden. Viele weitere Detailtexte, Diagramme, Wahlansichten und Dialoge bleiben deutsch. Google Cloud Translation ist **nicht produktiv angebunden**. Die Android-PWA benötigt keinen Google-API-Key und führt keine automatische Übersetzung von Nachrichtentexten aus.

Google Cloud Translation unterstützt sehr viele Sprachen, aber nicht buchstäblich alle Sprachen der Welt. Die jeweils aktuell tatsächlich als Zielsprachen unterstützten Codes liefert Googles API v3 /supportedLanguages, mit languageCode, displayName und supportTarget.

## Neu umgesetzt: sicheres Übersetzungssystem

1. Der serverseitige Baustein `services/google_translation.py` kann `get_supported_languages` authentifiziert über Google Cloud Translation v3 abfragen, mit Google Application Default Credentials. Die Antwort wird gegen Format, Zielsprach-Unterstützung, Dubletten und unzulässige Werte validiert. Keine Provider-Kennzeichnung wird mit einer bereits lokalisierten UI gleichgesetzt.
2. In `locales/source.de.json` stehen 166 app-eigene deutsche Texte als stabile Schlüssel. `locales/ui.en.json`, `ui.fr.json` und `ui.es.json` enthalten dieselben Schlüssel. `python scripts/build_ui_catalog.py` prüft Schlüssel, nichtleere Texte und identische benannte Platzhalter und erzeugt `ui-strings.js`; `--check` prüft die Synchronität ohne Änderungen oder Netzaufrufe. Das ist noch keine Extraktion aller UI-Texte.
3. `scripts/build_ui_locales.py` übersetzt nur diese 166 eigenen App-Texte in ausdrücklich gewählte, laut aktuellem Provider unterstützte Zielsprachen. Der kostenpflichtige Schritt erfordert einen expliziten Kommandozeilen-Schalter und eine separat eingerichtete Google-Cloud-Identität.
4. Der Generator schreibt ausschließlich nach `locales/review/<code>.json` und markiert die Texte als `reviewed=false`. Dieses Verzeichnis wird aus dem Android-Paket ausgeschlossen. Es erfolgt keine automatische Veröffentlichung.
5. `translation.js` unterstützt manifestbasierte, **zuvor geprüfte** zusätzliche Offline-Sprachpakete. Neue Pakete mit `scope="app_ui_partial"` müssen alle aktuellen Schlüssel und unveränderte Platzhalter enthalten. Alte `navigation_only`-Pakete mit den ursprünglichen elf Schlüsseln bleiben kompatibel; zusätzliche Texte fallen auf Deutsch zurück. `locales/manifest.json` listet ausschließlich freigegebene Pakete; die App lädt sie nur auf Auswahl und ausschließlich aus gleichen-origin lokalen Dateien nach. Ungültige, unvollständige, nicht freigegebene oder externe Pfade werden verworfen. Ein Fallback verhindert leere Navigationslabels. Nach dem tatsächlichen Laden stellt die App die dokumentierte Schreibrichtung `ltr` oder `rtl` ein.
6. Die App zeigt nur tatsächlich installierte und verifizierte Sprachen im Sprachmenü. Der Google-Providerkatalog ist **nicht** die Auswahl installierter App-Sprachen. Ohne zusätzliche Pakete sind weiterhin genau die vier eingebauten Offline-Sprachen mit Teilabdeckung verfügbar.

### Anbindung und Verhalten

UI-Aufrufe verwenden explizite Schlüssel statt nachträglicher DOM-Übersetzung. RSS-Titel, GDELT-Titel, ursprüngliche Partei-/Institutionsnamen, Quellenangaben und Nutzereingaben werden nicht automatisch übersetzt. Benannte Platzhalter werden vor dem Rendern in Textwerte eingesetzt; die Anzeige erfolgt weiterhin über Textknoten. Die Google-Staging-Antwort wird ebenfalls auf unveränderte Platzhalter geprüft.

Ländernamen werden mit `Intl.DisplayNames` je aktiver Sprache erzeugt; zentrale Datum-/Zahlformatierung und Treffer-Singular/Plural verwenden `Intl`. Die GDELT-Anfrage ergänzt weiterhin den dokumentierten englischen Ländernamen, unabhängig von der UI-Sprache. Sprache und Suchbegriffe werden durch einen Sprachwechsel nicht an einen Übersetzungsdienst übermittelt.

Die lokale Suche verwendet `#news-search` als feste Fokusadresse statt einer sprachabhängigen ARIA-Beschriftung. Nach Sprachwahl bleibt der Fokus auf der Sprachauswahl. Bereits gespeicherte Live-Treffer und deren Abrufzeit bleiben bei Sprachwechsel erhalten; ihre Bedienelemente und Statusmeldungen werden ohne neuen Providerabruf neu beschriftet. Speichern bleibt an die vorhandene lokale Einwilligung gebunden.

### Prüfstand dieses Ausbaus

20 JavaScript-Suiten, 63 Python-Unit-Tests und deterministische Android-Paketierung bestehen lokal. Der lokale Chromium-Start scheitert an der Socket-Beschränkung der Ausführungsumgebung; dies ist kein bestandener Browsertest. `tests/i18n_ui.py` ergänzt die bisherigen RTL-Paketfixtures um EN/FR/ES bei 360/390/834/1440 Pixeln: Sprachwechsel, Suchfokus, lokalisierte Filter/Ländernamen, originale RSS-Titel, sichere GDELT-Titel, Treffererhalt und keine Persistenz ohne Einwilligung. Diese echten Browserprüfungen laufen zusätzlich im GitHub-Workflow. Physische Android- und vollständige sprachliche Abnahme bleiben offen.

### Bedienbarer Build-Prozess

Nur nach Einrichtung eines Google-Cloud-Projekts mit freigeschalteter Translation API, Quotas und Budgetbegrenzung sowie einem eingeschränkt berechtigten serverseitigen Service Account oder Workload Identity:

```bash
export GOOGLE_CLOUD_PROJECT="your-project"
python scripts/build_ui_locales.py --list
python scripts/build_ui_locales.py --language it --authorize-billable
```

Das zweite Kommando ist **kostenpflichtig** und erzeugt nur eine Staging-Datei, keine sofort veröffentlichte UI. Danach Terminologie, politische Begriffe, Trunkierung, Zeilenumbruch, Zeichen, Fokus und TalkBack prüfen. Für die Freigabe das Paket redaktionell kontrollieren, `reviewed=true` und `direction="ltr"` bzw. `direction="rtl"` setzen, nach `locales/<kleingeschriebener-code>.json` übernehmen und in `locales/manifest.json` als geprüft registrieren. Für Sprachvarianten wie pt-BR ist der lokal verwendete Dateiname `pt-br.json`.

CI und Standard-Android-Build nutzen **keinen** Cloud-Schlüssel, stellen **keine** kostenpflichtigen Google-Anfragen und packen den Staging-Ordner nicht in eine APK.

## Inhalt und Rechte konsequent trennen

App-eigene Beschriftungen dürfen nicht mit Drittanbieter-Nachrichten verwechselt werden. Die vorhandene `validate_translation`-Prüfung und der UI-Policy-Hinweis sind keine pauschale Rechtefreigabe. Fremde RSS-Titel, Artikel oder amtliche Texte dürfen nur nach serverseitiger, pro Quelle dokumentierter Lizenz-/Rechteprüfung und ausdrücklichem Nutzerwunsch übermittelt werden. Ein späterer Produktivdienst braucht Authentifizierung, Schutz vor Missbrauch, Rate-Limiting, Billing-Budget, DSGVO/DPA-Prüfung, Datenminimierung und nachvollziehbare Korrekturen. Kein automatischer Volltext-Scraper, keine Übersetzung durch clientseitig behauptete Lizenzen. Maschinelle Übersetzungen sind als solche mit Quelle, Original, Datum und gegebenenfalls Korrekturen zu kennzeichnen.

## Noch offene Aufgaben für die ganze App

- Alle verbleibenden sichtbaren UI-Texte aus Dashboard, Newsroom, Karten, Parteien, Regierungen, Wahlen, Quellen, Medien, Einstellungen, Dialogen, Fehlern und Hilfe in stabile, kontextreiche i18n-Schlüssel extrahieren.
- Formatierung/Plurale, Datums-, Uhrzeit- und Zahlenschreibweisen, automatische Regionen-, Parteien- und Institutionennamen prüfen.
- Lokalisierungspakete für sämtliche jeweils von Google unterstützten Zielsprachen **schrittweise** erzeugen, redaktionell freigeben und mobile RTL-/Schriftsatz-/Accessibility-Tests je Sprachfamilie durchführen.
- Produktiven sicheren Cloud-Dienst deployen, Nutzer-Authentifizierung, Budget, Nutzungsrechte und Betreiber-Dokumentation freigeben.
- Lizenzierte News-Übersetzung mit tatsächlichem Nutzer-Opt-in, Originalanzeige und sicherer Korrekturmöglichkeit separat realisieren.

## Offizielle Dokumentation und Prüfbarkeit

Google: https://docs.cloud.google.com/translate/docs/reference/rest/v3/SupportedLanguages

Google: https://docs.cloud.google.com/translate/docs/samples/translate-v3-get-supported-languages

Offline-Regressionen: `tests/test_translation.cjs` und `tests/test_google_translation.py`. Weitere Android-Paketprüfung: `tests/test_android_packaging.py`.

**Nicht behaupten:** vollständige App-Übersetzung, alle Sprachen der Welt oder aktive Cloud-Integration. Diese drei Ziele sind mit dem vorliegenden Teilpaket noch nicht erreicht.


