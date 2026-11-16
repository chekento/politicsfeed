# Entwicklung während der Actions-Pause · 16.11.2026

Aktualisierung im anschließenden Entwicklungslauf: Browser und Android-Werkzeugkette sind lokal ausführbar; erster vollständiger APK-/Java-Testlauf erfolgreich. Frühere Hindernisse unten sind Diagnosehistorie. Aktueller Umfang und verbleibende Freigabepunkte: [Releasevorbereitung](RELEASE-PREP-2026-11-16.md). Ein Preview-Build mit `-PpoliticsfeedPreview=true` verwendet eine separate Testkennung und ersetzt keine bisherige Alpha.

GitHub Actions ist ein Ausführungsweg für Prüfungen und Builds. Quellcode, Datenpflege und lokale Prüfungen können parallel dazu weitergehen. Eine bestandene lokale Prüfung ersetzt nur ihren tatsächlich ausgeführten Umfang. Der offene Daten-/UI-Stand liegt in PR #53; die ausgefallenen Browser- und Android-Läufe bleiben offen.

## Ein lokaler Prüfaufruf

Mit Python 3.12+ und Node 22+ im Projektordner:

```bash
python scripts/check_local.py
```

Der Aufruf bündelt vorhandene JavaScript-Syntaxprüfungen und Testsuiten, Python-Tests einschließlich deterministischer Android-Assetpaketierung, UI-Kataloge, Parteien-/Wikipedia-Struktur, Regierungssuchplan, JSON-Dateien und lokale Ressourcen. Er startet keine kostenpflichtige API und keine Veröffentlichung. Der Bericht landet unter `artifacts/local-qa.json`, einem von Git ausgeschlossenen Arbeitsverzeichnis. Nicht ausgeführte Browser- und APK-Prüfungen werden ausdrücklich benannt. Browserfehler führen bei Anforderung zu einem fehlgeschlagenen Gesamtergebnis.

Zusätzliche vorhandene Prüfwege:

```bash
python scripts/check_local.py --browser
python scripts/check_local.py --android
```

Browser: Playwright und installiertes Chromium; optional `CHROMIUM_PATH` wie in den bestehenden Tests. Die zehn Browser-Suiten werden nacheinander ausgeführt. Android: JDK 17, Gradle 8.10.2 und Android SDK 35 gemäß `scripts/build_android.sh`. `assembleDebug` erzeugt eine APK ohne GitHub Actions. Bestehende Signaturkontinuität muss vor Weitergabe unabhängig geprüft werden; keine automatische Neuinstallation oder Löschung von Nutzerdaten.

Aktuelle Arbeitsumgebung: Kernprüfungen ausführbar; Chromium-Start scheitert am gesperrten Prozess-Socket, SDK/Gradle fehlen. Der zusätzliche offizielle Headless-Shell-Download war nicht erfolgreich. Diese Hindernisse sind weiterhin ungelöst; ein alternativer Android-/Browser-Rechner muss tatsächlich bereitstehen, bevor ein fertiger APK-Termin zugesagt werden kann.

## Reihenfolge bis zur nächsten Testversion

1. Browser-/Android-Buildweg ohne Actions nutzbar machen und unveränderte Basis damit prüfen.
2. Originalvorlagen für den belastbaren Bildvergleich wieder eindeutig verfügbar machen; Mobilansichten, Abstände, Typografie und Navigation systematisch abgleichen.
3. Durchgängige Bedienabläufe fertigstellen: Suche/Filter, leere Ergebnisse, Länder-/Regionswechsel, Quellenverwaltung, Import/Export, Aktualisierung und Fehlerzustände.
4. Verbleibende UI-Texte lokalisieren und geprüfte Sprachpakete erweitern; produktive Übersetzungsanbindung getrennt einrichten.
5. Länder-/Parteien-/Regierungsquellen und amtliche Wahldaten weiter ausbauen; vorhandene Namen, Rechtsstatus, aktive Newsfeeds und Vollständigkeit getrennt messen.
6. Test-APK bauen, Signatur/Assets prüfen, auf dem Samsung testen und reale Fehler vor der Freigabe beheben.

Das Arbeitsziel ist eine stabile, nutzbare Testversion vor dem 1. Dezember. Die vollständige Produktvision mit allen historischen/regionalen Parteien, Kabinetten und Live-Wahlen für 195 Staaten bleibt ein eigener umfangreicher Daten- und Betriebsauftrag. Ausstehende Daten und Dienste werden nicht durch eine neue Versionsnummer als abgeschlossen behandelt.
