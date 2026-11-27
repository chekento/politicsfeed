# Quellen-Ausbau in Lab 0.1.43

Der Abruf vom 27. November 2026 lieferte 1.438 frisch abgerufene Titel aus 67 von 68 aktiven Feeds. Fünf Titel der vorübergehend nicht erreichbaren rumänischen Steuerbehörde bleiben als älterer Cache sichtbar. 22 Länder haben eine aktive nationale Quelle, 21 lieferten bei diesem Abruf Titel aus nationalen Feeds.

| Neues Quellenland | Amtlicher Feed | Titel im Snapshot | Belege |
| --- | --- | ---: | --- |
| Österreich | Parlamentskorrespondenz | 35 | [Herausgeber](https://www.parlament.gv.at/aktuelles/pk) · [CC BY 4.0](https://www.parlament.gv.at/recherchieren/open-data/daten-und-lizenz/parlamentskorrespondenz) |
| Indien | Reserve Bank of India · Pressemitteilungen | 10 | [RSS](https://www.rbi.org.in/Scripts/rss.aspx) · [Nutzungsbedingungen](https://www.rbi.org.in/Scripts/Disclaimer.aspx) |
| Japan | Digital Agency · Japanisch und Englisch | 25 + 21 | [RSS](https://www.digital.go.jp/en/rss) · [Nutzungsbedingungen](https://www.digital.go.jp/en/copyright-policy) |

Der Sammler gibt die Originaltitel dieser Feeds mit Herausgeber und Originallink wieder. Feeds mit Vorgabe zur unveränderten Wiedergabe überspringen Titel, die über dem Feldlimit liegen. Bei vollem Snapshot priorisieren Server und Android-Direktabruf mindestens einen frisch abgerufenen nationalen Titel je vertretenem Land, soweit Plätze verfügbar sind. Anschließend füllen die übrigen Titel den Snapshot nach Publikationszeit auf. Die Ausgabereihenfolge bleibt chronologisch.

# Quellen-Ausbau in Lab 0.1.40

Drei zusätzliche amtliche Feeds lieferten beim Abruf am 27. November Titel. Australien kommt als 19. Land mit nationaler RSS-Quelle hinzu. Die beiden UN-Feeds sind als international gekennzeichnet.

| Quelle | Abrufbare Titel im Snapshot | Herausgeberbeleg |
| --- | ---: | --- |
| Reserve Bank of Australia · Media Releases | 1 | [RSS-Verzeichnis](https://www.rba.gov.au/updates/rss-feeds.html) · [Nutzungsbedingungen](https://www.rba.gov.au/copyright/index.html) |
| UN Genf · Sitzungszusammenfassungen | 10 | [RSS-Verzeichnis](https://www.ungeneva.org/en/news-media/rss) |
| UN Genf · Pressekonferenzen | 10 | [RSS-Verzeichnis](https://www.ungeneva.org/en/news-media/rss) |

Die App übernimmt Überschrift, Veröffentlichungszeitpunkt, Herausgeber und Originallink. Bei Pressemitteilungen der australischen Zentralbank kennzeichnet sie die Quelle mit Veröffentlichungsjahr. Die Feeds der polnischen Wettbewerbsbehörde, des polnischen Sicherheitsbüros und der slowenischen Regierung wurden technisch gelesen. Ihre Nutzungsbedingungen stehen zur Prüfung aus. Der dokumentierte Feed von Statistics Poland antwortete beim Test mit HTTP 500.

Der Gesamtabruf lieferte 1.351 Titel aus 63 von 64 aktiven Feeds. Die rumänische Steuerbehörde antwortete auch nach dem Wiederholungsversuch mit HTTP 503. Ihre fünf älteren Titel sind als Cache-Einträge gekennzeichnet.

# Quellen-Ausbau 0.1.23

Geprüfter Abruf: 2026-11-14T01:38:32.572343Z. Nationale Zuordnung meint den Quellenbereich, nicht den Ereignisort. International ausgerichtete Feeds zählen nicht als nationale Abdeckung.

| Land | Quelle | Feed / Nachweis | Abgerufene Titel |
| --- | --- | --- | ---: |
| GB | Vereinigtes Königreich · GOV.UK Nachrichten | [Feed](https://www.gov.uk/search/news-and-communications.atom) · [Herausgeber](https://www.gov.uk/search/news-and-communications) | 20 |
| LU | Luxemburg · Regierung Aktuelles | [Feed](https://gouvernement.lu/fr/actualites/toutes_actualites.rss) · [Herausgeber](https://gouvernement.lu/fr/actualites/toutes_actualites.html) | 35 |
| NO | Norwegen · Regierung Nachrichten | [Feed](https://www.regjeringen.no/en/rss/Rss/2581966/?) · [Herausgeber](https://www.regjeringen.no/no/om-nettstedet/hjelp/rss/id476715/) | 35 |
| BR | Brasilien · Agência Brasil Politik | [Feed](https://agenciabrasil.ebc.com.br/rss/politica/feed.xml) · [Herausgeber](https://agenciabrasil.ebc.com.br/politica) | 10 |
| US | USA · GovInfo Kongressvorlagen | [Feed](https://www.govinfo.gov/rss/bills.xml) · [Herausgeber](https://www.govinfo.gov/feeds) | 35 |
| US | USA · GovInfo Präsidentendokumente | [Feed](https://www.govinfo.gov/rss/dcpd.xml) · [Herausgeber](https://www.govinfo.gov/feeds) | 35 |
| CA | Kanada · Regierung Nationale Nachrichten | [Feed](https://api.io.canada.ca/io-server/gc/news/en/v2?sort=publishedDate&orderBy=desc&publishedDate%3E=2021-10-25&pick=100&format=atom&atomtitle=National%20News) · [Herausgeber](https://www.canada.ca/en/news/subscribe-emails.html) | 35 |
| ES | Spanien · La Moncloa Ministerrat | [Feed](https://www.lamoncloa.gob.es/Paginas/rss.aspx?tipo=15) · [Herausgeber](https://www.lamoncloa.gob.es/Paginas/varios/rss.aspx) | 4 |
| IE | Irland · Oireachtas Pressemitteilungen | [Feed](https://www.oireachtas.ie/en/rss/press-releases.xml) · [Herausgeber](https://www.oireachtas.ie/en/press-centre/press-releases/) | 30 |

Alle neun neuen Feeds lieferten gültige RSS-/Atom-Metadaten mit sicheren Original-Links. Importiert werden maximal 35 Titel je Feed. Insgesamt: 61 Quellen im Katalog, 45 aktiviert, 9 nationale Quellländer. Der geprüfte vollständige Lauf: 45/45 Abrufe erfolgreich, 1.092 frisch abgerufene und keine veralteten Titel. Beim vorangegangenen Lauf waren 44/45 erfolgreich; der UN-Feed erholte sich beim erneuten Abruf. Diese Werte beschreiben diesen Abruf, keine dauerhafte Erreichbarkeitsgarantie.

Gegenüber 0.1.22: 52 → 61 Katalogeinträge, 36 → 45 aktivierte Feeds, 1 → 9 nationale Quellländer (9/195 = 4,6 %). Regierungsverzeichnis (42 Staaten) und Parteienkatalog (134 Namen in 7 Staaten) werden davon getrennt gezählt.

Nicht aktiviert: Italien/Schweden/Finnland wegen HTTP 403; niederländischer Feed wegen 503; White-House-/australischer Beispielpfad wegen 404; indischer PM-Feed nur Testeintrag und PIB ohne verwertbare RSS-Einträge; Schweizer Kandidatenpfad fehlerhaft. Keine Zugangssperre wird umgangen. Irlands öffentlicher RSS-Endpunkt ist erreichbar, auch wenn die HTML-Übersicht automatisierte Seitenabrufe sperrt.

Luxemburgs protokollrelative Links werden jetzt gegen die registrierte HTTPS-Feedadresse aufgelöst. Erst danach gelten weiterhin dieselben Host-, Schema- und Zugangsdatenprüfungen. Fehlende Links, fremde Hosts, HTTP und Skript-URLs bleiben ausgeschlossen. HTML-Entitäten in Titeln werden als reiner Text dekodiert.

Die Kachelbilder sind vorhandene eigene SVG-Illustrationen zum Quellengebiet, keine Ereignisfotos. Es werden weder Publisher-Bilder noch Artikelvolltexte übernommen. Öffentlich angebotene RSS-Feeds ersetzen keine pauschale Wiederveröffentlichungslizenz; Quellenstatus und bisherige Freigabekennzeichnung bleiben einzeln sichtbar.
