# Monitoring-Workflow

Alle Befehle werden im Repository-Root ausgeführt. Messungen sind lesend gegenüber Google und stellen keine Indexierungsanträge.

## Vorbereitung und Cockpit

1. Nach neuen/geänderten Canonicals: `npm run build:pfotentechnik`. Das Inventar verwendet die lokal gebauten Sitemaps, keine fest gespeicherte Anzahl.
2. Lokaler Admin: `npm --workspace apps/pfotentechnik run seo:admin`.
3. Cockpit: `npm --workspace apps/pfotentechnik run dev`; der vorhandene Dev-Befehl startet Astro im Hintergrund. Verwalten mit `astro dev status`, `astro dev logs`, `astro dev stop` im App-Verzeichnis.
4. `http://localhost:4321/admin/seo/cockpit/#indexierungsmonitoring` öffnen. Das Öffnen liest nur lokale Daten.
5. Verbindung prüfen, alle Canonicals, Gruppen oder markierte Seiten prüfen. Verfügbar sind Produkt-/Vergleichs-/Hersteller-/Ratgebergruppen, nicht indexierte Seiten und beide 35.5-Gruppen. Fehler können separat wiederholt werden. Für unterbrochene Läufe den gespeicherten Lauf auswählen und fortsetzen.
6. Filter und „Verlauf und Performance“ zeigen die URL-Historie, Crawl-/Canonical-Daten und verfügbare 7-/28-/90-Tage-Performance einschließlich Deutschland. Historische Einzel-URLs werden ausdrücklich separat geprüft.

Während einer Action werden Anzahl, Fortschritt, Erfolge, Fehler, Laufzeit und Status angezeigt. Ein unterbrochener Prozess verliert keine bereits geschriebenen Ergebnisse. Nach Abschluss lädt das Cockpit die neue Ableitung aus dem lokalen Service; ein Seitenneuladen liest dieselbe gespeicherte Historie.

## CLI

Vollständige Messung:

```sh
npm --workspace apps/pfotentechnik run gsc:inspect
```

Einzelne aktuelle URL und eine explizit historische URL:

```sh
npm --workspace apps/pfotentechnik run gsc:inspect -- --url=https://pfotentechnik.de/
npm --workspace apps/pfotentechnik run gsc:inspect -- --url=https://pfotentechnik.de/alter-pfad/ --historical
```

Gruppen, Fehler und Fortsetzung:

```sh
npm --workspace apps/pfotentechnik run gsc:inspect -- --group=comparison
npm --workspace apps/pfotentechnik run gsc:inspect -- --group=experiment
npm --workspace apps/pfotentechnik run gsc:inspect -- --group=treatment
npm --workspace apps/pfotentechnik run gsc:inspect -- --group=control
npm --workspace apps/pfotentechnik run gsc:inspect -- --retry-failed
npm --workspace apps/pfotentechnik run gsc:inspect -- --status
npm --workspace apps/pfotentechnik run gsc:inspect -- --resume=<Run-UUID>
```

Eine Fortsetzung verwendet das ursprüngliche Inventar und überspringt bereits erfolgreiche URLs. Ein neuer Volllauf ermittelt das aktuelle Inventar erneut. Fehler-/Quota-/Abbruchläufe liefern Exitcode 1. Vor erneutem Start Status und Fehler prüfen; ein beendeter vollständiger Lauf wird nicht überschrieben. SIGINT/SIGTERM unterbrechen geordnet. Ein Rechnerabsturz kann den letzten noch nicht gespeicherten API-Aufruf verlieren; die vorhandenen Ergebnisdateien bleiben gültig.

Search Analytics wird bewusst separat synchronisiert:

```sh
npm --workspace apps/pfotentechnik run gsc:test
npm --workspace apps/pfotentechnik run gsc:sync
```

## Regelmäßige lokale Ausführung

```sh
npm --workspace apps/pfotentechnik run gsc:monitor:weekly
```

Der wiederverwendbare Befehl prüft, ob die letzte erfolgreiche vollständige Messung mindestens sieben Tage zurückliegt. Anderenfalls erfolgt keine Google-Abfrage. Er kann aus einem bereits vorhandenen lokalen Scheduler täglich oder wöchentlich ausgeführt werden. Vor dem Befehl in das Repository wechseln und sicherstellen, dass Node/npm über den Scheduler-PATH erreichbar sind. Es wurde hier kein Betriebssystem-Scheduler und keine Cloud-Infrastruktur eingerichtet.

Der CLI-Befehl braucht keinen laufenden HTTP-Admin-Service, aber einen laufenden Rechner, Netzwerk, aktuelle lokale Sitemap-/Canonical-Dateien und gültige OAuth-Daten. Für das Cockpit muss zusätzlich der lokale Admin-Service laufen. Bei ausgeschaltetem oder schlafendem Rechner findet keine Messung statt; der nächste Aufruf holt eine fällige Messung nach. Der lokale Zähler kennt den Verbrauch des anderen Laptops nicht. Googles tatsächliche Quota-Antwort kann deshalb früher pausieren.

## Experiment und Historie

Die bestehende `reports/indexation-gap-analysis-35.5/selection-lock.json` bleibt alleinige Gruppenzuordnung. Die neuen Wochenmessungen werden nicht in die alte, nur für relative Tage 0/7/14/28/56 ausgelegte Evaluator-CSV geschrieben. Keine künstliche T0-Baseline, keine Wirksamkeitsfreigabe, keine Änderungen an Test-/Kontrollseiten. Beobachtungsdauer im Monitoring bedeutet Dauer seit dem ersten vorhandenen API-Befund, nicht seit der unbelegten Veröffentlichung.

Private Historie liegt in `.search/indexation/`. Sie sollte bei einem Laptopwechsel über einen sicheren privaten Übertragungsweg gesichert werden; Git und öffentliche Assets sind dafür nicht vorgesehen. Es gibt keine automatische Löschung oder Verdichtung historischer Ergebnisdateien.
