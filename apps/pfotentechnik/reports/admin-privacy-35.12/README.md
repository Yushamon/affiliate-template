# 35.12 – Admin Privacy & Pragmatic Release

Stand: **30.11.2026**. **IMPLEMENTATION: READY WITH KNOWN ISSUES. LIVE VERIFICATION: PENDING.** Die endgültige Live-Sicherheitsfreigabe bleibt blockiert, bis das bereinigte Artefakt veröffentlicht und die Entfernung auf allen relevanten Hosts/Caches nachgewiesen ist. Kein Push, Deployment oder produktiver Löschvorgang.

## Gewählte Lösung

Der öffentliche Standardbuild enthält keine Admin-Routen. Die unveränderten Seiten wurden nach `src/pages/_admin/` verschoben; die Foundation-Vorschau nach `_foundation.astro`. Astro schließt diese Quellen selbst vom dateibasierten Routing aus. Eine kleine Integration injiziert die bisherigen URLs nur für lokalen Dev-Betrieb und die ausdrückliche Konfiguration `astro.admin.config.mjs`.

`npm run build:pfotentechnik` → **`apps/pfotentechnik/dist`**, öffentlich. `npm --workspace apps/pfotentechnik run build:admin` → **`.admin-dist`**, lokal und Git-ignoriert, mit Nicht-veröffentlichen-Kennzeichen. Lokaler Preview ist auf Loopback begrenzt; abweichender privater Output oder LAN-Bindung werden abgewiesen. Kein Umgebungsflag erweitert den Standardbuild versehentlich um Admin-Seiten. Der vorhandene Dev-Betrieb injiziert die bisherigen lokalen URLs automatisch. Bestehender Admin-Service, OAuth, Google-/Bing-Provider und Commerce-Logik bleiben unverändert.

**15 Quellverschiebungen sind byteidentisch**, einschließlich zweier alter Backup-Dateien und der Foundation-Datei. 12 echte Admin-Quellrouten plus Foundation bleiben lokal registriert. Quellenlesende Tests und ein aktuelles Prüfskript verwenden die neuen Pfade. Öffentliche Komponenten wurden weder verschoben noch entfernt.

## Nachweis öffentlicher Build

- Vollständiger finaler Standardbuild **PASS**, **270 erzeugte Seiten**, **269 unveränderte Sitemap-Canonicals**.
- **6.045 Dateien / 317 Textartefakte** geprüft; **0 Privacy-Verstöße**. Der automatische Gate prüft nach dem Build erneut, zusätzlich wird die transitive Client-Modulgrenze beim Bündeln geprüft. Die Guards haben positive und negative Kontrollfälle.
- **120 Admin-HTML-Dateien plus Foundation** und **fünf exklusive Admin-JS-Dateien** entfallen. Interne Analytics-/Monitoring-/Workspace-Payloads, interne API-Referenzen, Roh-Content-Graph und Credential-Muster werden im öffentlichen Artefakt nicht gefunden. Die öffentliche API für Beratungsprodukte bleibt erhalten.
- **270 öffentliche HTML-Dateien** mit dem Ausgangsartefakt verglichen: keine verlorene öffentliche Datei, keine Änderung an sichtbaren Texten, Links inklusive Affiliate-Zielen/`rel`, Canonicals, Robots/SEO-Metadaten oder JSON-LD-Inhalten.
- Geänderte Bild-URLs wurden nur dann als gleichwertig behandelt, wenn die tatsächlich erzeugten Bildbytes denselben SHA-256 hatten. Ein fehlendes oder anderes Bild würde die Prüfung verletzen. Byteidentische Umbenennungen sind somit keine pauschale Metadatenausnahme. Die öffentliche Berater-JSON ist bis auf ihren gültigen Build-Zeitstempel identisch. Robots, Redirects und beide Sitemaps sind byteidentisch.
- Drei lokal vorhandene geheime Werte gegen versionierte Textdateien sowie beide Builds verglichen: **0 Treffer**, keine versionierten Credential-Dateien, keine Roh-Inspection-Payloads im öffentlichen Build. Werte und Tokens werden nicht ausgegeben; kein Credential-Endpunkt angefragt.

[Öffentlicher Scan](public-scan.json) · [Öffentliche Regression](public-regression.json) · [Secret-Scan](secret-scan.json). Das ist ein lokaler Artefaktnachweis, keine Behauptung, die alte Live-Version sei bereits bereinigt.

## Lokale Funktionen und Regression

- Lokaler Admin-Build **PASS**, **391 Seiten**, davon weiterhin **120 Admin-HTML-Dateien**. Der Public-Gate weist diesen privaten Build erwartungsgemäß zurück.
- **16 lokale Headless-Prüfungen bestanden**: gespeicherte echte Baseline 269/269, 69 indexiert / 200 nicht indexiert, 25,65 %, Suche/Filter/Sortierung/Detail, Historie/Experimentansicht, leere und fehlende Auth-Zustände, kontrolliert simulierte Einzel-/Gesamtabfrage, Auswahl, Fortsetzen und Reload. Sämtliche Search-API-Antworten abgefangen; kein Google-/Bing-Aufruf, kein Admin-Service-Neustart.
- **14 lokale Dev-Fälle bestanden**: Cockpit, Commerce, Produktliste/-editor, Draft-Preview, Redaktion/Advisor, History, Tasks/Prompts, Media, Topical Authority und Foundation erreichbar. Preview eines veröffentlichten Modells korrekt 404; Draft-Preview 200. Bestehender Preview-Opt-in für einen privaten statischen Build bleibt erhalten.
- Bestehender Admin-Service: Loopback, Google im gespeicherten Status konfiguriert/verbunden, Bing lokal nicht konfiguriert. Das ist **kein neuer Live-Verbindungstest**. Der temporäre Dev-Server auf 4324 wurde nach Abnahme beendet; der vorhandene Service auf 4178 blieb bestehen.
- **15 öffentliche Headless-Prüfungen bestanden** am bereinigten Build: Kostenrechner, Modellwechsel, Teilkosten, Eingabegrenzen, Tastatur, 375/1600 Pixel in Hell/Dunkel sowie drei öffentliche Inhalts-/Canonical-Stichproben. Keine sichtbaren Browserfenster.
- **Gesamtsuite tatsächlich ausgeführt: 1.294 Tests, 1.277 bestanden, 17 fehlgeschlagen.** Exakt dieselben 17 Fehlernamen wie im 35.11-Nachweis, keine zusätzlichen finalen Fehler. Die 16 Privacy-Tests sind grün und Teil dieser Gesamtsuite. Bestehende Commerce-, Search-, Admin- und redaktionelle Funktionstests sind weiterhin enthalten.

[Gesamtergebnisse und Fehlernamen](tests.json) · [Lokaler Browser](admin-browser.json) · [Öffentlicher Browser](public-browser.json) · [Dev-/Providerstatus](local-runtime.json).

Ein vorzeitig gestarteter Vorbereitungslauf überlappte einen regenerierenden Build und wird ausdrücklich nicht als Freigabenachweis benutzt. Die genannten Gesamtergebnisse stammen aus dem finalen getrennten Lauf gegen die fertiggestellten Artefakte; die vollständigen privaten Logs und Hashes sind im Manifest referenziert.

## Historische Konflikte und Schutz

Die 17 verbleibenden Konflikte werden aus [35.11](../integrated-release-35.11/historical-conflicts.json) übernommen; keine erneute Gesamtdiagnose. Sie betreffen alte bytegenaue Produkt-/Commerce-/Berichtsverträge. Keine fehlgeschlagene Prüfung wird als bestanden ausgegeben und kein Guard abgeschaltet.

Zwei gezielte aktuelle Anpassungen verhindern unpassende Abhängigkeiten: Der heutige Public-Sitemap-Check erwartet keine interne Foundation mehr; die alte 36.1-Indexierungsansicht und die damalige Kontextintervention werden gegen ihren **unveränderten historischen Bericht und ihre eingefrorene Vorherbasis** geprüft. Exakte damalige Linkzahlen bleiben vorgeschrieben. Eine unabhängige Rekonstruktion besteht mit den Originaldaten und erkennt einen manipulierten Zielpfad als abweichend. Neue erlaubte Links heutiger Seiten ändern dadurch nicht rückwirkend den historischen Beleg.

**565 historische Monitoring-Dateien unverändert.** Produktquellen, Preise/Bestätigungsdaten, Bewertungslogik, Integrationen und redaktionelles Ledger unverändert. Keine aktuellen Preise zurückgesetzt, keine neuen getrennten Bestätigungs-/Änderungsdaten persistiert. Die unveränderten Commerce-Tests schützen auch erfolgreiche unveränderte Bestätigungen sowie fehlgeschlagene Abrufe.

Experiment 35.5: aktuelle 20 Quellen und Gruppen erhalten; die dokumentierten acht früheren Produktquellabweichungen, 206 statt 205 eingehenden Kanten und drei hinzugekommenen/zwei entfallenen Verbindungen bleiben Einflussfaktoren. Keine Neu-Festlegung, kein T0 und keine kausale Bewertung. [Experimentnachweis](experiment-protection.json).

**Offengelegte QA-Ausnahme:** Beim Wiederverwenden des 36.0-Browserrunners wurden versehentlich drei ignorierte lokale PNG-Dateien unter `reports/traffic-growth-36.0/` neu erzeugt: Desktop hell/dunkel und mobil dunkel. Die exakten ursprünglichen Binärdateien sind nicht mehr verfügbar. Die ursprünglichen Hashes bleiben im unveränderten 36.0-Manifest; die Abweichungen werden nicht durch Umdatieren oder neue Soll-Hashes kaschiert. Die aktuelle Bildabnahme liegt zusätzlich getrennt hier. Der wiederverwendbare Runner unterstützt jetzt `PT_BROWSER_QA_OUTPUT`; ein erneuter erfolgreicher Lauf schrieb ausschließlich in den neuen 35.12-Ordner. Browser-JSON, historische Mess-/Importdateien und Originalberichte 35.5–35.11 sind bytegleich erhalten. Diese Ausnahme betrifft lokale QA-Bilder, keine produktiven Inhalte oder Search-Daten. [Integritätsprüfung samt Pfadliste](integrity.json).

## Hosting-Bereinigung und Live-Abnahme

Im Repository ist Cloudflare Pages als bestehender Veröffentlichungsweg dokumentiert. Aktive Projekt-/Cacheeinstellungen und alte Deployment-Hosts wurden nicht kontoseitig inventarisiert. Das vorbereitete Vorgehen unterscheidet daher bestätigte lokale Dateipfade von noch zu erhebenden Hosting-IDs.

1. Nach Freigabe nur den sauberen vollständigen `dist`-Stand mit dem vorhandenen Weg veröffentlichen; keine private Admin-Ausgabe hochladen.
2. Die alte öffentliche `/admin/`-Familie, Foundation und exklusiven alten Admin-Assets anhand des [Bereinigungsmanifests](hosting-cleanup.json) entfernen lassen. Bei Pages ersetzt das neue aktive Artefakt den Dateistand; ein persistenter Uploadbaum müsste separat bereinigt werden.
3. Alte Hash-Deployments und Branch-Aliasse separat erfassen und nach Freigabe entfernen beziehungsweise wirksam serverseitig sperren; ein neuer Build bereinigt diese alten URLs nicht.
4. Zusätzliche Zonen-/Hosting-Caches berücksichtigen und betroffene URLs invalidieren. Kein Cachebuster als alleiniger Entfernungsbeleg.
5. Auf Hauptdomain, `pages.dev`, alten Deployments und Aliasen ohne Anmeldung 404/410 oder wirksame Sperre sowie fehlende Payloads nachweisen; öffentliche Nutzerseiten und 269 Canonicals gegenprüfen.

Die ausführlichen konkreten Schritte und die kurze öffentliche Prüfliste stehen in [docs/admin-privacy-35.12.md](../../docs/admin-privacy-35.12.md), einschließlich offizieller Quellen zum Pages- und Cacheverhalten. Keine produktiven Dateien oder alten Deployments wurden hier gelöscht.

## Entscheidung

**READY WITH KNOWN ISSUES** für die Veröffentlichungsvorbereitung des lokal geprüften Fixes. Die 17 nachgewiesen fachfremden Konflikte verhindern die unabhängige Privacy-Korrektur nicht automatisch; die lokale QA-Bildausnahme ist offengelegt. **LIVE VERIFICATION: PENDING**. Solange alte Daten öffentlich erreichbar sind beziehungsweise die Entfernung noch nicht öffentlich belegt ist, bleibt die **endgültige Live-Sicherheitsfreigabe blockiert**.

[Maschinenlesbare Abnahme](acceptance.json) · [Release-Dateimanifest](release-files.json). Keine neuen SEO-Funktionen, Inhalte, Audits, Indexierungsanträge oder externen Messungen. Kein Commit, Push oder Deployment.
