# 35.8 – Entscheidungsvorlage zur technischen und fachlichen Live-Abnahme

Messung: 24.11.2026, 10:39:19 MEZ bis 24.11.2026, 10:43:07 MEZ. Property: `sc-domain:pfotentechnik.de`.

**IMPLEMENTATION READY: FAIL**
**LIVE VERIFIED: FAIL**

Technik: 1236/1263 Tests bestanden, 27 fehlgeschlagen. Alle 27 Fehlertestnamen treten auch im Kontrollstand ohne 35.8 auf. Keine neuen Fehlertests; die vollständige Suite ist trotzdem nicht grün. Production-Build: PASS, 391 HTML-Seiten. Keine Änderung an funktionalem Code während dieser Abnahme.

Google-Messung, Publikationsabgleich, Persistenz und Cockpit-API erfolgreich; interaktive/visuelle Browser-Abnahme nicht nachgewiesen. Die verbleibende Browser-Grenze wird nicht als bestandene Prüfung gewertet.

## Öffentlicher Messumfang und erste formell abgeglichene Baseline

- Öffentliche Sitemap: **269** Canonicals; lokales Canonical-Inventar aus dem frischen regulären Build: **269**.
- Nur lokal gebaute indexierbare Canonicals: **0**; nur öffentlich vorhandene Canonicals: **0**. Entwürfe, Admin-/Hilfs- und Noindex-Seiten zählen nicht zum Messumfang.
- Die öffentliche Sitemap wurde vor und nach der Messung gelesen; der URL-Bestand blieb unverändert. Es erfolgte kein zusätzlicher Website-Crawl oder SEO-Gesamtaudit.
- Bestehende Google-Verbindung: PASS. Echte URL-Inspection-Einzelabfrage: PASS.
- Neuer vollständiger Lauf: **269/269 erfolgreiche Anfragen, 0 Fehler**. Rohantworten, Normalisierung und eingefrorenes Inventar liegen unveränderlich im vorhandenen privaten Run-Speicher.
- Dieser Lauf ist die erste formell mit der öffentlichen Sitemap abgeglichene Abnahme-Baseline. Frühere echte lokale Läufe vom selben Tag bleiben vollständig erhalten und werden nicht nachträglich umbenannt oder überschrieben.
- Run-ID: `684f5581-1696-4903-989a-30499b051914`. Privater Baseline-Beleg: `../../.search/indexation/acceptance-35.8/baseline-acceptance.json`.

## Tatsächliche Messwerte

- Aktuelle öffentliche Canonicals: **269**.
- Erfolgreich geprüft: **269**; fehlgeschlagen: **0**.
- Indexiert: **69**; nicht indexiert: **200**; unbekannter Messzustand: **0**.
- Tatsächliche Canonical-Indexierungsquote: **25,65 % (69/269)**, vollständige Abdeckung.

Googles gespeicherter Indexierungsbefund ist kein Live-Test der aktuell ausgelieferten Website. „URL ist Google nicht bekannt“ ist ein expliziter Nichtindexierungsbefund, kein unbekanntes oder fehlgeschlagenes Messergebnis.

### Von Google gemeldete Ausschlussgründe

- Gecrawlt – zurzeit nicht indexiert: **116**.
- Gefunden – zurzeit nicht indexiert: **25**.
- URL ist Google nicht bekannt: **59**.

### Indexierung nach Seitentyp

- Berater: **1/1 indexiert (100,00 %)**, 0 nicht indexiert.
- Vergleiche: **18/28 indexiert (64,29 %)**, 10 nicht indexiert.
- Ratgeber und Hubs: **21/85 indexiert (24,71 %)**, 64 nicht indexiert.
- Startseite: **1/1 indexiert (100,00 %)**, 0 nicht indexiert.
- Hersteller: **5/37 indexiert (13,51 %)**, 32 nicht indexiert.
- Produkte: **15/108 indexiert (13,89 %)**, 93 nicht indexiert.
- Sonstige Seiten: **8/9 indexiert (88,89 %)**, 1 nicht indexiert.

Die Typen entsprechen dem vorhandenen Cockpit-Inventar; es wurde keine neue Klassifikation der Inhalte vorgenommen.

### Google-Canonicals

- **0 beobachtete Abweichungen** bei **184** gelieferten Google-Canonical-Angaben.
- Für **85** URLs liefert Google keinen Canonical. Das ist keine belegte Übereinstimmung und keine automatisch angenommene Abweichung.

### Letzte Google-Crawls

- Bis 7 Tage: **6**.
- Mehr als 7 bis 30 Tage: **77**.
- Mehr als 30 bis 90 Tage: **88**.
- Mehr als 90 Tage: **14**.
- Keine Crawlzeit geliefert: **84**.
- Ältester gelieferter Crawl: **13.07.2026, 07:20:45 MEZ**; jüngster: **23.11.2026, 08:59:57 MEZ**.
- Median des Alters unter den 185 gelieferten gültigen Crawlzeiten: **35.2 Tage**.

Das Alter wird relativ zum Ende dieses Messlaufs berechnet. Eine fehlende Crawlzeit beweist keinen nie erfolgten Crawl. Die 84 fehlenden Zeiten gehören zu den 25 gefundenen, noch nicht indexierten und 59 Google unbekannten URLs.

## Antwort auf 35.7: die 90 historisch positiv belegten aktuellen Canonicals

- An beiden belegten Endpunkten indexiert: **52**.
- Historisch indexiert, jetzt nachweislich nicht indexiert: **38**.
- Erneut indexiert mit belegtem negativem Zwischenstatus: **0**.
- Nicht vergleichbar: **0**.

Referenz ist der positive exakte URL-Beleg vom 02.11.2026 aus den vorhandenen 35.7-Daten. „Weiterhin indexiert“ bedeutet positive beobachtete Endpunkte, keine lückenlos belegte Kontinuität. Für eine Wiederaufnahme wurde nach einem ausdrücklich negativen Zwischenbefund nach dem positiven Export gesucht, einschließlich der früheren echten API-Läufe. Es gibt in dieser Neunzigergruppe keine belegte Wiederaufnahme. Fehlende Zwischenmessungen werden nicht rekonstruiert.

Die 38 aktuell negativen Fälle verteilen sich anhand der bestehenden Seitentypen auf **13 Produkte, 16 Ratgeber/Hubs, 5 Vergleiche und 4 Herstellerseiten**. Alle 90 exakten URLs und ihre Einordnung sind im privaten Vergleichs-CSV dokumentiert.

Vorhandene Merkmale aus 35.7, Referenz 02.11.2026: Bei den 52 positiven Endpunkten beträgt die mediane damalige Klicktiefe **2**, die Zahl kontextueller Linkquellen **3** und die Haupttextlänge **1.146,5 Wörter**. Bei den 38 heute negativen Fällen liegen die entsprechenden Werte bei **2**, **2** und **998 Wörtern**. Das sind historische beschreibende Merkmale, keine neue Prüfung und kein Nachweis einer Indexierungsursache.

## Experiment 35.5

- Testgruppe: **2/10 indexiert, 8/10 nicht indexiert, 0 unbekannt; 20 %**.
- Kontrollgruppe: **2/10 indexiert, 8/10 nicht indexiert, 0 unbekannt; 20 %**.
- Alle zwanzig URLs sind öffentlich und wurden erfolgreich geprüft. Zuordnung und Paarung stammen unverändert aus `selection-lock.json`.
- Kein belegtes Veröffentlichungsdatum/T0, keine rekonstruierte Ausgangsmessung. Die seit heute gespeicherte API-Historie ist kein ausreichender Experiment-Beobachtungszeitraum. **Keine kausale Erfolgsbewertung.**

Aktueller Status je Paar:

- P01: Test: `/futterautomat-hund/` – **nicht indexiert**; Kontrolle: `/welcher-futterautomat-ist-der-richtige/` – **indexiert**.
- P02: Test: `/wie-funktioniert-ein-futterautomat/` – **nicht indexiert**; Kontrolle: `/wie-laut-sind-automatische-futterautomaten/` – **nicht indexiert**.
- P03: Test: `/katzentrinkbrunnen-ohne-filter/` – **nicht indexiert**; Kontrolle: `/katzentrinkbrunnen-dauerbetrieb-urlaub/` – **nicht indexiert**.
- P04: Test: `/trinkbrunnen-seniorenkatzen/` – **indexiert**; Kontrolle: `/katzentrinkbrunnen-material-edelstahl-keramik-kunststoff/` – **nicht indexiert**.
- P05: Test: `/trinkbrunnen-fuer-kitten-sicher/` – **nicht indexiert**; Kontrolle: `/trinkbrunnen-hund/` – **nicht indexiert**.
- P06: Test: `/produkt/aqara-smart-pet-feeder-c1/` – **nicht indexiert**; Kontrolle: `/produkt/pawsync-smart-pet-feeder/` – **indexiert**.
- P07: Test: `/produkt/oneisall-3-5l-cordless-fountain/` – **nicht indexiert**; Kontrolle: `/produkt/petlibro-dockstream-cordless/` – **nicht indexiert**.
- P08: Test: `/produkt/petkit-eversweet-solo-2-fountain/` – **nicht indexiert**; Kontrolle: `/produkt/petkit-eversweet-solo-se/` – **nicht indexiert**.
- P09: Test: `/produkt/cat-mate-c200/` – **nicht indexiert**; Kontrolle: `/produkt/cat-mate-c500/` – **nicht indexiert**.
- P10: Test: `/produkt/petlibro-polar-wet-food-feeder/` – **indexiert**; Kontrolle: `/produkt/catit-pixi-smart-6-meal-feeder/` – **nicht indexiert**.

Crawlzeit, Messzeit, Google-Canonical, vorheriger echter API-Befund und verfügbare Performance-Zeitfenster sind je Experiment-URL privat dokumentiert. Vorbereitungstag und Commerce-Autorisierung werden nicht als Veröffentlichungsnachweis verwendet.

## Cockpit, Persistenz und Release-Abgrenzung

- Lokale Cockpit-API: HTTP 200; exakt 269 öffentliche Zeilen, Kennzahlen und Ende des vollständigen Laufs stimmen mit dem gespeicherten Run überein.
- Beide Experimentgruppen sind in der API vollständig enthalten. Die erneute lokale API-Lektüre erzeugt keine Google-Anfragen. Frühere und neue Ergebnisse bleiben nach erneutem Laden verfügbar.
- Die gebaute Cockpit-Seite enthält alle 21 vom Monitor-Skript verwendeten Elemente. Build und API sind geprüft; das ersetzt keine interaktive Browser-Abnahme.
- Automatische Browsersteuerung ausgefallen: Browser-Host nicht verfügbar, native Pipe startet nicht. Aktueller Browser-Abnahmestand: **nicht bestätigt; deshalb LIVE VERIFIED: FAIL**.
- Release-Dateimanifest: **28 explizite Dateien**, keine fehlenden Dateien oder privaten `.search`-/`.gsc`-/Credential-Pfade. Die neue Abnahme ergänzt ausschließlich Berichte; keine neue Funktion wurde entwickelt.
- Sieben bereits zuvor aktualisierte Internal-Link-Audit-Berichte und die vorhandenen Dashboard-/Content-Graph-Änderungen gehören nicht zum Release 35.8.
- In neun bereits zuvor teilweise gestagten Implementierungsdateien weicht der Git-Index vom abgenommenen Arbeitsstand ab. Die Abnahme gilt für den Arbeitsstand, nicht für diese Zwischenstände im Index. Es wurde kein Commit, Push oder Deployment erzeugt.
- Durch die angeforderte komplette Testsuite generierte Änderungen an fünf Bestandsberichten wurden exakt zum Stand vor dieser Abnahme zurückgenommen. Inhalt, Produkte, Scores, Experiment und bestehende Quellen wurden nicht verändert.

## Nachweise

- [Aggregierte Abnahme und Freigabestatus](live-acceptance.json).
- [Alle 269 URL-Ergebnisse, privat](../../.search/indexation/acceptance-35.8/canonical-results.csv).
- [Alle 90 historischen Vergleichsfälle, privat](../../.search/indexation/acceptance-35.8/historical90-comparison.csv).
- [Alle 20 Experimentstatus mit Crawl- und Messzeiten, privat](../../.search/indexation/acceptance-35.8/experiment20-status.csv).
- Lokale vollständige Build-/Test-/Kontrollprotokolle: `/tmp/pfotentechnik-35.8-live-acceptance/`.

## Entscheidung

**Keine uneingeschränkte technische Release-Freigabe:** Die vollständige Projektsuite bleibt wegen 27 reproduzierter Altfehler rot. Der echte Google-Datenpfad, die vollständige öffentliche Messung und die dauerhafte Speicherung sind erfolgreich. Eine Browser-Abnahme darf erst nach tatsächlicher Durchführung positiv bewertet werden. Es wurden keine Inhalte geändert, keine Indexierungsanträge gestellt und nichts veröffentlicht.
u