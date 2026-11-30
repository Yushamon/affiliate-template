# Validierung am 24.11.2026

## Automatisierte Prüfungen

- Neue fachliche Monitoring-Tests: **24 bestanden**. Kontrollierte API-Antworten ausschließlich in der Testdatei.
- Zusammen mit bestehender Search-Plattform-Suite: **56/56 bestanden**.
- Vollständige relevante Projektsuite: **1.263 Tests, 1.236 bestanden, 27 fehlgeschlagen**.
- Kontrollkopie ohne 35.8 mit identischen Daten/Build-/Content-Store: **1.239 Tests, 1.212 bestanden, dieselben 27 Fehlertestnamen**. Keine zusätzlichen fehlgeschlagenen Testnamen durch 35.8.
- Regulärer Production-Build: **erfolgreich, 391 Seiten**. Keine Fast-Build-Abkürzung, kein Deployment.
- `git diff --check HEAD`: erfolgreich.

Die neuen Tests decken erfolgreiche/negative/unklare Befunde, Canonical-Abweichungen, fehlende optionale Felder, fehlende Clients/Tokens, ungültige Tokens, Property-Berechtigungen, Rate Limits, Retry-After, temporäre und dauerhafte Fehler, vollständige und partielle Läufe, reale Persistenz, Unterbrechung/Fortsetzung, unveränderliche Erfolge und alte Fehlversuche, Statuswechsel, neue/entfernte Inventar-URLs, konservative Quoten, Inventarfilter, manuelle historische URLs, Experimentintegrität, fehlende Performance-Zeilen, Deutschland-/Vorperiodenwerte, private Pfade und begrenzte Parallelität mit gemeinsamer Quota ab.

## Echte Google-Verifikation

- Vorhandener OAuth-Client und vorhandene lokale Autorisierung wiederverwendet; keine neue Authentifizierung und kein Widerruf.
- `gsc:test`: OAuth-Refresh, API-/Property-Zugriff und echte Search-Analytics-Abfrage erfolgreich.
- `gsc:sync`: echte Fenster 7/28/90/180/365 Tage erfolgreich, einschließlich zusätzlicher Seiten-Vorperioden und Deutschland-Seitenwerte. Vorherige Google-Dashboard-Daten lokal archiviert.
- Einzelprüfung der Startseite: erfolgreich und dauerhaft gespeichert.
- Vollständiger Lauf: **269 geplant, 269 erfolgreich, 0 fehlgeschlagen**. Dynamisches Inventar; keine feste Anzahl im Produktionscode.
- Abschluss der vollständigen Messung: **24.11.2026, 09:21:39 MEZ** (08:21:39 UTC).
- Ergebnis der aktuellen Canonicals: **69 indexiert, 200 nicht indexiert, 0 unbekannt, 0 ungeprüft**. Quote: **25,65 %**, keine Teilmessung.
- Der zunächst sequenzielle Voll-Lauf wurde nach 14 gespeicherten Erfolgen geordnet unterbrochen und mit derselben Run-ID im kontrolliert parallelen Runner fortgesetzt. Die gespeicherten Erfolge blieben erhalten.
- CSV-Vergleich exakter aktueller URLs: **38 historisch positiv / aktuell negativ**, **17 historisch negativ / aktuell positiv**, **204 gleiche beobachtete Endpunkte**, **10 ohne vergleichbare historische Grundlage**. Dies sind getrennte historische Coverage-Vergleiche, keine erfundenen früheren Inspection-Befunde.

## Lokale Integration und Schutz

- Lokaler Monitoring-Endpunkt liefert 269 aktuelle Zeilen, konsistente Kennzahlen, Messhistorie und beide 35.5-Gruppen. Antworten enthalten keine `raw`-Ergebnisobjekte.
- Cockpit-HTML liefert HTTP 200 und enthält die neue integrierte Monitoring-Sektion und Aktionen. Eine echte Einzelprüfung über die neue `google.inspect`-Admin-Action wurde zusätzlich erfolgreich abgeschlossen; anschließend liefert die neu geladene API weiterhin 269 erfolgreiche aktuelle Canonicals und beide vollständig geprüften Zehnergruppen.
- `gsc:monitor:weekly` überspringt eine erneute Google-Abfrage korrekt, solange die letzte vollständige Messung jünger als sieben Tage ist.
- Fremder Browser-Origin: HTTP 403. Explizit fremder HTTP-Host-Header: HTTP 403. Ein normaler Fetch mit manuell gesetztem Host-Header ist kein verlässlicher Test, da der Client diesen ersetzen kann; verifiziert wurde zusätzlich ein tatsächlicher HTTP-Request mit fremdem Host.
- Credential-/Token-Werte werden ausschließlich im Speicher zum lokalen Leak-Vergleich verwendet, nie ausgegeben. Statische Textassets und diese Release-Dokumentation werden gegen die tatsächlichen lokalen Credential-Werte und Inspection-Rohantwortmarker geprüft.
- Private `.search/`-/`.gsc/`- und `.env`-Pfade sind per Gitignore ausgeschlossen. Neue Ergebnisdateien und Metadaten haben Modus 600.
- Gegen die vor Arbeitsbeginn erfassten Hashes sind sämtliche Produkt-/Redaktions-/Experiment-/Research-Dateien und bestehenden Reports unverändert. Von der Gesamtsuite erzeugte Änderungen an fünf vorhandenen Berichten wurden exakt zurückgenommen. Die vorhandene Content-Graph-Änderung blieb unverändert erhalten.
- Die vier bereits zu Beginn geänderten Search-Dashboard-Dateien wurden durch den ausdrücklich angeforderten echten Sync aktualisiert und privat archiviert. Sie stehen nicht in der Release-Positivliste.

## Abnahmegrenze

Der Live-Datenpfad ist belegt. Eine visuelle Browser-Abnahme war mangels verfügbarer Browsersteuerung nicht möglich. Die identischen 27 Altfehler verhindern zusätzlich eine uneingeschränkt grüne Gesamtprojektsuite. Deshalb keine uneingeschränkte formale Gesamtfreigabe als IMPLEMENTATION READY oder LIVE VERIFIED; Details und verbleibende Nutzerschritte in `remaining-issues.md`.


## Abschließende Live-Abnahme am 24.11.2026

Der aktuelle, ausdrücklich bewertete Abnahmestand und die mit der öffentlichen Sitemap abgeglichene neue Baseline stehen in [live-acceptance.md](live-acceptance.md). **IMPLEMENTATION READY: FAIL** wegen derselben 27 im Kontrollstand reproduzierten Bestandstestfehler. **LIVE VERIFIED: FAIL**, solange die interaktive/visuelle Browser-Abnahme nicht belegt ist; Google-Verbindung, 269/269 öffentliche URL Inspections, Persistenz und Cockpit-API sind erfolgreich verifiziert. Die ältere lokale Messung oben bleibt als datierter früherer Nachweis erhalten.
