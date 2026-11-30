# Architektur

## Bestehende Module

- `src/lib/search/providers/google/client.mjs`: zusätzliche Methode `inspect(siteUrl, inspectionUrl, {signal})` auf `google.searchconsole({version: "v1", auth})`. Der bestehende Autorisierungsclient wird unverändert verwendet. Bestehende Search-Analytics-Methoden bleiben erhalten.
- `src/lib/search/indexation/inventory.mjs`: bestehende gebaute Sitemaps und ausschließlich die für Inventarmitgliedschaft nötigen Canonical-/Noindex-Signale. Kein Crawl oder SEO-Audit. Standardmäßig nur indexierbare, selbstkanonische HTTPS-URLs der Property; keine Admin-, API-, Foundation-, Hilfs- oder alternativen URLs.
- `model.mjs`: Normalisierung und konservative Statuswechsel.
- `store.mjs`: private atomische Dateien, unveränderliche Ergebnisdateien, Run-Metadaten, Quota und prozessübergreifende Sperre.
- `runner.mjs`: Einzel-/Gruppen-/Vollprüfung, acht Worker, gemeinsame sequenzielle Quota-Reservierung mit mindestens 200 ms zwischen Anfragestarts, maximal drei Versuche je URL.
- `dashboard.mjs`: aus Messhistorie abgeleitete lokale Ansicht, exakte historische CSV-Belege, bestehende Performance-Daten und unveränderte Experimentzuordnung.

## Integration

`google.inspect` ist eine neue allowlist-basierte Action im bestehenden `action-service.mjs`. `GET /api/admin/search/indexation` liefert ausschließlich die abgeleitete Ansicht ohne Rohantworten. Beide nutzen den bestehenden lokalen Admin-Service. Die Historienroute und das Starten von Inspection-Actions lehnen fremde Hostnamen und nicht lokale Bindings ab; die vorhandene Origin-Allowlist bleibt wirksam.

`IndexationMonitoring.astro` wird in `IndexationOverview.astro` eingebunden. Die Komponente importiert keine Historien-/Credential-Dateien. Ein clientseitiges Skript liest ausschließlich die lokale API und erstellt DOM-Knoten über `textContent`; Google-Texte werden nicht als HTML interpretiert. Auf Produktionshosts gibt es weder einen privaten Datenabruf noch Inspection-Aktionen. Bestehende historische CSV-Ansichten bleiben erhalten.

## Speichertrennung

- `.search/google-*.json`: vorhandene lokale OAuth-Konfiguration, unverändert.
- `.search/indexation/runs/<uuid>/run.json`: Metadaten und eingefrorenes Inventar.
- `.search/indexation/runs/<uuid>/results/<sequenz>-<uuid>.json`: atomisch veröffentlichte, bleibende Rohdaten und Normalisierung einer Beobachtung.
- `.search/indexation/quota.json`: lokale Tageszählung und gemeinsamer Retry-After-Zeitpunkt.
- `.search/indexation/inspection.lock`: Sperre für CLI und Admin; lebende Prozesse werden nie allein aufgrund ihres Alters entsperrt.
- `.search/indexation/derived/dashboard.json`: wiederherstellbare lokale Dashboard-Ableitung.
- `.search/indexation/analytics/<zeit>-<uuid>/`: vorherige Google-Dashboards und neue Search-Analytics-Fenster, einschließlich verfügbarer Deutschland-/Vorperiodenwerte.
- `dist/`: statisches Produktions-Build ohne diese privaten Dateien.

Keine Datenbank, keine zusätzlichen Hosting-Dienste. Dateien erhalten Modus 600, neue private Verzeichnisse 700. Erfolgreiche vollständig abgeschlossene Läufe können nicht überschrieben oder fortgesetzt werden. Wiederholungen erzeugen neue Läufe; Fortsetzungen unvollständiger Läufe bewahren auch alte Fehlversuche.

## Quoten und Fehler

Google dokumentiert 2.000 URL Inspections pro Tag und Property sowie 600 pro Minute. Der Runner begrenzt seine eigenen Starts auf höchstens etwa 300 pro Minute, inklusive Wiederholungen, und zählt vor jeder physischen Anfrage dauerhaft. Der Tageswechsel orientiert sich an America/Los_Angeles. Andere Rechner/Clients sind in diesem lokalen Zähler nicht sichtbar; Googles Quota-Antwort bleibt maßgeblich.

429, temporäre Server-/Netzwerkfehler: begrenztes Backoff. Retry-After wird berücksichtigt und bei Rate Limits für alle Worker gemeinsam gespeichert. Lange Wartezeiten, Quota-, Authentifizierungs- oder Property-Probleme pausieren den Lauf. Bereits laufende erfolgreiche Antworten werden gespeichert. Neue Anfragen werden danach nicht gestartet. Dauerhafte URL-Probleme bleiben pro URL dokumentiert; andere URLs können weiterlaufen.

Referenzen: https://developers.google.com/webmaster-tools/v1/urlInspection.index/inspect und https://developers.google.com/webmaster-tools/limits
