# 35.8.2 – Technische Abschlussabnahme

Stand: 30.11.2026. **Keine vollständige Freigabe. IMPLEMENTATION READY: FAIL; LIVE VERIFIED: FAIL.**

## A. Teststabilisierung

Gesamter Arbeitsstand: **1.251/1.268 PASS, 17 FAIL**, keine übersprungenen Tests. Von den ursprünglichen 27 Fehlern wurden zehn behoben. Jeder ursprüngliche Fehler ist in [test-failures.json](test-failures.json) mit Ursache, Klassifikation, Maßnahme und verbleibendem Fehlerbeleg dokumentiert. Die übrigen 17 betreffen historische Preis-/Quellenschutzverträge und ihre Reports, die mit späteren Commerce-Änderungen kollidieren. Sie sind keine bloße Behauptung „schon vorher defekt“: Commit `c259d18ac4f840ac0c6eb0e680ccfa78af9e64db` aktualisierte 74 Produktdateien nach dem dokumentierten grünen Referenzstand; zusätzlich lief am 30.11. unabhängig ein Commerce-Check (110/110). Diese Arbeiten wurden erhalten.

Korrekturen: historische CSV-Evidenz statt mutablem Live-Dashboard im 36.1-Evaluator; eigene Uhren/Preiszustände für Preis-Unit-Tests; Tarif-Invarianten statt veraltetem Invoxia-Gerätepreis; unabhängige Manipulations-Fixtures mit positivem Kontrollfall. Keine Tests deaktiviert, keine Schutz-Snapshots aktualisiert, keine Commerce-Allowlist hinzugefügt. Ein zusätzlicher zwischenzeitlicher Preis-Fixture-Fehler wurde ebenfalls durch einen expliziten Fixture-Preis behoben.

Konkrete Monitoring-Fehler behoben: direkte Schreibzugriffe auf abgeschlossene Runs werden abgewiesen; wartende parallele Worker beachten nachträglich gesetztes Retry-After erneut. OAuth-Produktion unverändert; drei Tests prüfen Refresh-Erhalt und invalid_grant ohne reale Tokenänderung.

Core **26/26**, Search-Plattform **32/32**, Monitoring/OAuth **29/29**. Production Build erfolgreich: **391 HTML-Seiten**. Persistente vollständige Protokolle lokal unter `.search/stabilization-35.8.2/logs/` (`app-tests-final.log`, `release-tests.log`, `build-final.log`, `release-build.log` und jeweilige Bereichslogs).

Isolierter Release-Kandidat: **1.265/1.265 PASS**, vollständige App-Suite. Rekonstruktion aus `7e7be0ab` und genau den drei schon im damaligen 35.6.1-Abnahmebericht ausgeschlossenen Produktständen aus `8f3bae47`; deren Hashes wurden gegen `excluded-local-changes.json` geprüft. Dazu ausschließlich die positiv gelisteten Implementierungs-/Testdateien und benötigte 35.7-Historienberichte. Keine aktuellen Produktdaten zurückgesetzt. Die Differenz von drei Tests stammt aus später hinzugekommenen Commerce-Tests. Der isolierte Kandidat ist ausdrücklich **keine Freigabe des Gesamtarbeitsstands**.

## B. Browser-Abnahme

Installiertes Google Chrome Headless über CDP; echte gebaute Cockpit-Seite und lokaler Admin-Service. Die frühere native Browser-Brücke war nicht verfügbar; der bestehende CDP-Ansatz des Projekts funktioniert. [browser.json](browser.json) belegt **17 bestandene Prüfbereiche**: echte Baseline 269/69/200 und **25,65 %**, Status-/Seitentypfilter, Suche, Sortierung, URL-Details, Historie, Crawl-/Canonical-Angaben, Experimentgruppen, Reload und tatsächlicher Service-Neustart. Keine unerwarteten JS-Fehler/Requests; genau eine absichtlich simulierte 503-Antwort. Quota-Datei vor/nach identisch; keine Google-Abfrage.

Fehlende Client-/Tokenzustände, Leer-/Fehlerzustände, Aktualisierungsaktionen, Auswahl, Einzelaktion, Vollaktion, Fortsetzung und Fortschritt wurden kontrolliert im Browser abgefangen. Das prüft UI-Verhalten; es ist kein zusätzlicher Live-API-Test. Reale Baseline und Persistenz wurden ohne Mock geladen. Korrekturen: Quote auf zwei Dezimalstellen, vorhandene Sortierauswahl angeschlossen, fehlendes Favicon behoben. Kein horizontaler Dokumentüberlauf in den vier Ansichten.

Genau vier Fullpage-Belege, lokal (PNG nach bestehender Git-Regel ignoriert):

- [375 Light](cockpit-375-light.png)
- [375 Dark](cockpit-375-dark.png)
- [1600 Light](cockpit-1600-light.png)
- [1600 Dark](cockpit-1600-dark.png)

Die extrem langen Fullpage-Bilder werden vom Bildwerkzeug stark verkleinert; eine pixelgenaue manuelle Sichtfreigabe aller Seitenbereiche wird daraus nicht abgeleitet. Interaktive DOM-/Layout- und Funktionsabnahme ist bestanden.

## C. Datenintegrität

[Integrity-Beleg](integrity.json): **558/558 private Evidenzdateien bytegenau unverändert**; darunter alle Runs, Rohantworten, eingefrorenen Inventare, historische 90er-Vergleiche, 38 negative Befunde und alle 20 Experimentbefunde. Die Baseline `684f5581-1696-4903-989a-30499b051914` vom 24.11. bleibt formal erste öffentliche Baseline: 269 erfolgreich, 69 indexiert, 200 nicht indexiert, 0 unbekannt. Keine weitere Google-Messung zur Abnahme.

Historische GSC-Daten und Gruppenzuordnung wurden nicht verändert. 71 geschützte Produktdateien unterscheiden sich hingegen durch parallele Commerce-Arbeit vom zu Beginn gesicherten Arbeitsstand. Während der finalen Prüfung gab es **keine** weiteren Contentänderungen. Die strenge historische Bytegleichheit der Experimentseiten besteht im Gesamtstand deshalb nicht; EXPERIMENT PROTECTION wird konservativ als FAIL ausgewiesen. Monitoring-Rohbefunde und Gruppen bleiben erhalten. Keine kausale Experimentbewertung.

Drei reale geheime Werte wurden ausschließlich im Speicher gegen öffentliche Textartefakte des Builds geprüft: null Treffer. Keine Zugangsdaten im Bericht; private Ordner/Token/Rohdaten im Manifest ausgeschlossen. OAuth-Autorisierung nicht ersetzt oder widerrufen. Fünf durch bestehende Tests generierte Fremdberichte wurden nach jedem Lauf auf ihre unmittelbar vorherigen Bytes zurückgesetzt. Der Vergleich zum anfänglich gesicherten Git-Index zeigt inzwischen 118 abweichende Pfade (siehe integrity.json). Dieser Auftrag führte keinen git-add/reset/index-restore-Befehl aus. Die beobachteten Indexänderungen bleiben zur Prüfung erhalten; keine fremden Staging-Stände zurückgesetzt.

## D. Release-Freigabe

- **FULL TEST SUITE: FAIL**
- **RELEASE-SCOPED TESTS: PASS**
- **PRODUCTION BUILD: PASS**
- **GOOGLE CONNECTION: PASS**
- **URL INSPECTION: PASS**
- **DATA INTEGRITY: PASS**
- **BROWSER VERIFIED: PASS**
- **EXPERIMENT PROTECTION: FAIL**
- **RELEASE MANIFEST: PASS**
- **IMPLEMENTATION READY: FAIL**
- **LIVE VERIFIED: FAIL**

GOOGLE CONNECTION / URL INSPECTION PASS beziehen sich ausdrücklich auf die geschützten echten Live-Belege vom **24.11.2026**. Am 30.11. erfolgte kein neuer Google-Aufruf. LIVE VERIFIED als Gesamtfreigabe bleibt wegen der offenen Gesamtprüfungen FAIL.

Das [Release-Manifest](release-files.json) umfasst die bisherige 28-Dateien-Liste samt notwendigen Korrekturen, Tests und dieser Dokumentation. Hashes gelten für Arbeitsdateien; die getesteten Implementierungsdateien wurden zusätzlich mit dem isolierten Kandidaten abgeglichen. Manifest-Selbsthash wird wegen Selbstreferenz ausgelassen. Git-Index-Abweichungen und ausgeschlossene Fremdarbeit sind dort sowie in integrity.json aufgeführt. Die anfänglich teilweise gestagten Fassungen waren nicht die Abnahmebasis; die Abnahme gilt ausschließlich für die gehashten Arbeitsdateien. Kein Commit, Push oder Deployment.

**Offene Entscheidung:** Die 17 historischen Schutzkonflikte müssen mit dem separaten Commerce-Arbeitsstand fachlich aufgelöst werden. Innerhalb dieses Auftrags dürfen weder seine Produktdaten zurückgesetzt noch neue pauschale Snapshot-/Allowlist-Ausnahmen geschaffen werden. Bis dahin keine Gesamtfreigabe.

## Wöchentlicher Betrieb

Nächster regulärer Termin: **01.12.2026**, frühestens sieben Tage nach erfolgreicher Baseline (ca. 10:43 MEZ). Lokaler Rechner muss eingeschaltet, wach und online sein; Node/npm und lokale OAuth-Dateien müssen verfügbar sein. Kein neuer Scheduler, keine Cloud-Infrastruktur.

1. Nach Veröffentlichungen lokalen Build aktualisieren; öffentliche Sitemap mit lokalem Canonical-Inventar abgleichen und lokale unveröffentlichte URLs separat halten.
2. Den vorhandenen `gsc:monitor:weekly` ausdrücklich starten; Status-/Resume-Optionen siehe [bestehender Workflow](../gsc-indexation-monitoring-35.8/monitoring-workflow.md). Bei Unterbrechung denselben Run fortsetzen, keine vollständigen Doppelabfragen.
3. Unveränderlich gespeicherten Run und Inventar kontrollieren; erfolgreiche individuelle Befunde vergleichen. Fehler/entfernte URLs sind keine Deindexierungen.
4. Statuswechsel, Seitentypen und die 38 negativen historischen URLs gesondert prüfen; Test-/Kontrollgruppe gemäß unveränderter selection-lock auswerten.
5. Search Analytics separat mit `gsc:sync` synchronisieren und privat archivieren. Dieser Lauf wurde hier nicht zusätzlich ausgelöst.
