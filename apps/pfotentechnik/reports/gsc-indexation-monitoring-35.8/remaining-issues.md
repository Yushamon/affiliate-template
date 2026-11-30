# Verbleibende Grenzen und Freigabe

## Bestehende Tests verhindern eine uneingeschränkte Gesamtfreigabe

Die letzte vollständige Projektsuite liefert 1.263 Tests: 1.236 bestanden, 27 fehlgeschlagen. Eine separate Kontrollkopie mit dem ursprünglichen Code ohne 35.8, identischen Search-Analytics-Daten und demselben Build-/Content-Store liefert 1.239 Tests: 1.212 bestanden, dieselben 27 fehlgeschlagenen Testnamen. Die zusätzlichen 24 Monitoring-Tests bestehen. Gemeinsam mit den bestehenden Search-Plattform-Tests sind 56 gezielte Tests grün.

Die 27 Fehler betreffen bestehende Produkt-/Preis-/Release-Snapshots, historische Reproduzierbarkeit und Annahmen älterer Auswertungen über ausschließlich CSV-basierte GSC-Daten. Sie werden nicht durch Änderungen an Produkten, Experiment 35.5 oder bestehenden Auditberichten kaschiert. Diese Grenzen bestehen schon ohne die neue Implementation. Die vollständigen Konsolenprotokolle liegen nur lokal unter `/tmp/pfotentechnik-gsc-35.8-*.log` und sind keine Release-Dateien.

## Browser-Abnahme

Die Browsersteuerung meldet „The browser access host is unavailable“. Daher ist keine visuelle oder interaktive Browser-Abnahme behauptet. Verifiziert sind der Production-Build, das ausgelieferte Cockpit-HTML mit neuen Bedienelementen, die lokale API, persistierte/neu geladene Ergebnisse, Sicherheitsablehnungen sowie die fachlichen Tests. Vor einer uneingeschränkten Cockpit-Freigabe die Aktionen und Filter in einem normalen lokalen Browser prüfen.

## Lokaler Betrieb

- Kein automatischer Betriebssystem-Scheduler eingerichtet. `gsc:monitor:weekly` ermöglicht die regelmäßige lokale Ausführung; der Nutzer kann ihn in den vorhandenen Scheduler aufnehmen.
- Kein Monitoring bei ausgeschaltetem oder schlafendem Rechner. Kein Cloud-Dienst wird behauptet.
- Das Inventar kommt aus dem letzten lokalen regulären Build. Neue veröffentlichte Canonicals benötigen einen aktualisierten lokalen Build. Dessen Zeitpunkt wird angezeigt.
- Der lokale Quota-Zähler kennt nicht den Verbrauch anderer Rechner. Externe Google-Limits können den Lauf früher pausieren; Fortsetzung ist vorgesehen.
- Das genaue Veröffentlichungsdatum von 35.5 ist weiterhin unbelegt. Weder T0 noch fehlende Vorher-Inspections werden rekonstruiert. Datierte Commerce-Autorisierung ist kein Deployment-Nachweis.
- Die erste vollständige API-Messung ist die neue Inspection-Baseline. Null neue/deindexierte API-Statuswechsel bedeuten beim Erstlauf keinen unveränderten historischen Google-Index; die separaten CSV-Vergleiche zeigen die belegten Unterschiede.
- Fehlerfälle wie ungültige Tokens, Quota und temporäre Ausfälle sind kontrolliert getestet, nicht absichtlich mit echten Zugangsdaten erzeugt worden. Keine Autorisierung wurde dafür widerrufen oder zurückgesetzt.

## Freigabebezeichnung

Die technische Implementation, die gezielten Tests und der Build sind erfolgreich. Die echten Google-Verbindungstests, Search Analytics, Einzel- und vollständige Inspection sowie dauerhafte Speicherung sind erfolgreich verifiziert. Wegen der roten Gesamtprojektsuite und der offenen Browser-Abnahme wird keine uneingeschränkte formale Stufe-A-/Stufe-B-Gesamtfreigabe erteilt. Der Live-Datenpfad ist tatsächlich verifiziert, nicht simuliert.


## Abschließende Live-Abnahme am 24.11.2026

Der aktuelle, ausdrücklich bewertete Abnahmestand und die mit der öffentlichen Sitemap abgeglichene neue Baseline stehen in [live-acceptance.md](live-acceptance.md). **IMPLEMENTATION READY: FAIL** wegen derselben 27 im Kontrollstand reproduzierten Bestandstestfehler. **LIVE VERIFIED: FAIL**, solange die interaktive/visuelle Browser-Abnahme nicht belegt ist; Google-Verbindung, 269/269 öffentliche URL Inspections, Persistenz und Cockpit-API sind erfolgreich verifiziert. Die ältere lokale Messung oben bleibt als datierter früherer Nachweis erhalten.
