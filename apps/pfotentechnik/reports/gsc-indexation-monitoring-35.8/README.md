# GSC URL Inspection & Indexation Monitoring 35.8

Stand: 24.11.2026. Lokale Erweiterung der vorhandenen Search-Plattform, keine neue GSC-Integration, keine Änderung der OAuth-Methode und keine Cloud-Laufzeit. Kein Push, Deployment oder Indexierungsantrag.

## Umsetzung

1. Die vorhandene Integration wird wiederverwendet: `googleapis`, Google-Provider, OAuth, Search-Admin-Actions, lokale API und bestehendes SEO-Cockpit.
2. URL Inspection ist implementiert: einzelne URL, Auswahl/Gruppen, vollständiger Canonical-Bestand, Fehlerwiederholung und Fortsetzung.
3. Das Inventar wird bei jedem neuen Lauf aus den vorhandenen gebauten Sitemaps mit Canonical-/Noindex-Signalen ermittelt. Keine fest codierte URL-Anzahl. Vor neuen Messungen nach URL-/Content-Veröffentlichungen den lokalen Build aktualisieren.
4. Alle Ergebnisse werden dauerhaft und getrennt von Produktionsassets unter `.search/indexation/` gespeichert. Historische Ergebnisdateien werden nicht überschrieben.
5. Statuswechsel vergleichen exakte URLs mit dem letzten erfolgreichen Befund. Fehler, unbekannte Vorzustände und Inventarentfernungen sind keine Deindexierungen.
6. Das Monitoring ist im bestehenden Cockpit unter `/admin/seo/cockpit/#indexierungsmonitoring` verfügbar. Google-Abfragen beginnen nur durch eine explizite Aktion oder CLI-Ausführung.
7. Historische GSC-CSV-Dateien und Auswertungen bleiben erhalten. Coverage-Exporte und individuelle Inspection-Ergebnisse werden getrennt dargestellt. Search-Analytics-Syncs archivieren alte und neue Google-Daten zusätzlich privat.
8. Die zehn Test- und zehn Kontrollseiten aus 35.5 werden aus der bestehenden `selection-lock.json` übernommen. Keine Experimentseiten oder Gruppenzuordnungen geändert. T0 ist nicht belegt und bleibt unbekannt.
9. OAuth-Client und Token sind inzwischen lokal vorhanden. Der Nutzer muss keine neue Autorisierung erzeugen; normale Tests, gezielte Messungen und Wochenmessungen sind dokumentiert in `monitoring-workflow.md`.
10. Live-Prüfung und Freigabegrenzen stehen in `validation.md` und `remaining-issues.md`. Keine simulierten Live-Ergebnisse.

## Freigabestufen

- **Stufe A – IMPLEMENTATION READY:** fachliche Tests und Build werden gegen die vorhandene Projektsuite geprüft. Eine grüne neue Testsuite ersetzt keine grüne Gesamtprojektsuite.
- **Stufe B – LIVE VERIFIED:** zusätzlich echte Google-Verbindung, echte Einzelprüfung, vollständiger erfolgreicher aktueller Canonical-Lauf, dauerhafte Speicherung und korrekte Darstellung erforderlich.

Der konkrete Abnahmestand wird nach den Prüfungen in `validation.md` festgehalten; bestehende fremde Testfehler werden nicht durch Änderungen an Produkten, Experimenten oder historischen Berichten behoben.

## Release-Grenze

`release-files.json` ist die Positivliste dieses Auftrags. Bereits vorhandene Dashboard-/Content-Graph-Änderungen und weitere lokale Datenupdates gehören nicht zur Codefreigabe 35.8. Private `.search`-/OAuth-Dateien sind grundsätzlich ausgeschlossen.


## Abschließende Live-Abnahme am 24.11.2026

Der aktuelle, ausdrücklich bewertete Abnahmestand und die mit der öffentlichen Sitemap abgeglichene neue Baseline stehen in [live-acceptance.md](live-acceptance.md). **IMPLEMENTATION READY: FAIL** wegen derselben 27 im Kontrollstand reproduzierten Bestandstestfehler. **LIVE VERIFIED: FAIL**, solange die interaktive/visuelle Browser-Abnahme nicht belegt ist; Google-Verbindung, 269/269 öffentliche URL Inspections, Persistenz und Cockpit-API sind erfolgreich verifiziert. Die ältere lokale Messung oben bleibt als datierter früherer Nachweis erhalten.
