# 35.12 – Admin privat halten und Altartefakte bereinigen

Die Implementierung benötigt keine neue Hosting-, Datenbank- oder OAuth-Architektur. Der Standardbuild veröffentlicht keine internen Seiten. Lokal bleiben dieselben URLs unter `/admin/seo/` verfügbar. Private Quellseiten liegen unter `src/pages/_admin/`, die Designvorschau unter `_foundation.astro`. Astro ignoriert diese Dateirouten; eine kleine Integration registriert sie ausschließlich im Dev-Modus beziehungsweise mit der expliziten lokalen Admin-Konfiguration. Quellen und relative Imports bleiben ansonsten unverändert.

## Verbindliche Build-Grenze

- Öffentlich: `npm run build:pfotentechnik`; Hosting-Output **`apps/pfotentechnik/dist`**.
- Lokal erweitert: `npm --workspace apps/pfotentechnik run build:admin`; Output **`.admin-dist`**. Dieses Verzeichnis ist Git-ignoriert, enthält ein `publish:false`-Kennzeichen und muss lokal bleiben. Preview: `npm --workspace apps/pfotentechnik run preview:admin`, nur Loopback. Die Konfiguration verweigert einen abweichenden Output und eine LAN-Bindung.
- Lokaler Alltag: im App-Verzeichnis `astro dev --background`, Verwaltung mit `astro dev status`, `astro dev logs`, `astro dev stop`. Dazu der unveränderte lokale Service `npm run seo:admin` auf `127.0.0.1:4178`. Die bestehenden Origin-Regeln gelten weiter; übliche Dev-/Preview-Ports 4321–4325 verwenden.
- Die bisherige Draft-Preview ist absichtlich nur für Entwürfe verfügbar. Im Dev-Modus automatisch, für den lokalen statischen Admin-Build optional über den bestehenden `PFOTENTECHNIK_DRAFT_PREVIEW=1`. Ein Preview einer veröffentlichten Produktseite bleibt 404.

Der öffentliche Build prüft Route-/Dateinamen sowie HTML, JavaScript, JSON, Sourcemaps und weitere Textartefakte auf interne Payloads und Credential-Muster. Zusätzlich blockiert die Client-Bundle-Grenze transitive Admin-/Search-Datenmodule. Der abschließende Scan läuft nach dem vollständigen Build nochmals. `public/api/advisor-products.json` bleibt als benötigter öffentlicher Endpunkt erhalten. Die realen OAuth-Werte und Zugangsdaten werden weder umkonfiguriert noch in Berichten ausgegeben.

## Was vom bisherigen Hosting verschwinden muss

Das lokale Vorher-Artefakt enthält **120 Admin-HTML-Dateien plus eine interne Foundation-Seite**. Die genaue Pfadliste und fünf entfallene Admin-JavaScript-Dateien stehen in `reports/admin-privacy-35.12/public-regression.json` und im daraus abgeleiteten Bereinigungsmanifest. Insbesondere betroffen:

- `/admin/seo/`, Cockpit, Preise/Commerce, Produktliste und Produkteditoren, Advisor, History, Tasks, Prompts, Media und Topical Authority.
- `/foundation/` als interne Designvorschau.
- Alte Admin-HTML-Aliasse und die entfallenen gehashten JS-Dateien. Search-Daten waren inline im HTML eingebettet; ein Entfernen der JS-Dateien allein genügt daher nicht.
- Ein bisher mit aktivierter Draft-Preview veröffentlichter Bestand kann zusätzliche `/admin/seo/products/*/preview/`-Dateien haben. Die gesamte öffentliche `/admin/`-Familie muss verschwinden; die lokale Liste ist kein vollständiges Inventar sämtlicher historischen Hosting-Versionen.

Die fünf entfallenen JS-Dateien heißen im geprüften Vorher-Build `SeoWorkPackages…BFHLo4Kw.js`, `SearchIntegrations…BkuB1bCv.js`, `prices…BCBAs8db.js`, `media…DlaOxZuV.js` und `IndexationMonitoring…D8Lgj8Jl.js`. Die vollständigen Namen stehen im Manifest. Keine gemeinsamen öffentlichen JS-/CSS-/Bilddateien pauschal löschen.

Der Public-Ordner enthält außerdem 15 kopierte README-Dateien mit allgemeinen Hinweisen zur Bildnutzung. Sie sind keine Search-Exports oder Zugangsdaten und werden im Text-/Secret-Scan berücksichtigt. Sie werden in diesem gezielten Fix nicht als Analytics-Leck behandelt. Vollständiger Content Graph, Dashboard-Exports und Monitoring-Rohdaten werden weder als JSON kopiert noch in den öffentlichen Client-Bundle aufgenommen; öffentlich benötigte abgeleitete Verlinkungen bleiben erhalten.

## Vorbereitetes Vorgehen – noch nicht ausgeführt

Der vorhandene Repository-Deploymentweg ist als **Cloudflare Pages** mit `npm run build:pfotentechnik` und `apps/pfotentechnik/dist` dokumentiert. Aktive Kontoeinstellungen, Deployment-IDs, Preview-Domains und Cache-Regeln wurden für diesen Auftrag nicht aus einem Hosting-Konto ausgelesen. Diese Punkte vor Freigabe im bestehenden Projekt bestätigen; keine neue Plattform einrichten.

1. Den geprüften Stand samt Manifest freigeben. Buildkommando und Output kontrollieren; `.admin-dist`, Repository-Root, `.search`, `research` und `reports` dürfen nicht als Uploadquelle dienen. Nur den erfolgreichen öffentlichen Build veröffentlichen.
2. Das neue vollständige Pages-Deployment als aktive Produktion veröffentlichen und Deployment-ID/Revision/Zeitpunkt festhalten. Ein vollständiges Pages-Artefakt ersetzt den aktiven Dateistand; fehlende Routen fallen mit der vorhandenen `404.html` auf 404. Kein inkrementeller Upload in einen alten Dateibaum. Falls entgegen dem dokumentierten Weg ein persistenter Uploadordner verwendet wird, dessen alte `/admin/`-/Foundation-Dateien und ausschließlich veraltete Admin-Assets anhand des Manifests nach gesonderter Freigabe entfernen.
3. **Alte Deployments separat behandeln.** Hash-Preview-URLs bleiben ihrem alten Deployment zugeordnet und sind standardmäßig öffentlich. Ein neuer Produktionsbuild bereinigt diese alten URLs nicht. Im bestehenden Pages-Projekt alle betroffenen alten Deployments und Branch-Aliasse identifizieren. Nach ausdrücklicher Freigabe betroffene alte Deployments entfernen oder bis zur erlaubten Entfernung wirksam serverseitig sperren. Keine Rücknahme auf einen exponierten Altstand. Aktive Produktion nicht eigenmächtig löschen. Keine pauschale automatische Löschung im vorbereiteten Code.
4. Custom-Domain-Cache-Regeln und etwaige vorgeschaltete Caches prüfen. Pages-Caching und benutzerdefinierte Zonen-Caches sind getrennt; letztere können Altinhalte weiter ausliefern. Betroffene Regeln korrigieren/eingrenzen und die alten Admin-/Foundation-URLs sowie entfallenen Admin-Assets gezielt invalidieren. Eine Cache-Invalidierung ersetzt weder das neue Artefakt noch die Bereinigung älterer Deployments.
5. Produktionsdomain, vorhandene `pages.dev`-Domain, Branch-Aliasse und alle betroffenen alten Hash-Domains öffentlich prüfen. Nur tatsächlich vorhandene Hosts in die Prüfliste aufnehmen; ihre Namen hier nicht erfinden.

Cloudflare dokumentiert das dateibasierte Serving und den 404-Fallback sowie die getrennte Wirkung eigener Cache-Regeln: [Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/). Alte Hash-Deployments und deren öffentliche Zugänglichkeit sind gesondert beschrieben: [Preview Deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/). Für eine nach Freigabe ausgeführte gezielte Entfernung existieren Dashboard und API/CLI: [Pages API](https://developers.cloudflare.com/pages/configuration/api/). Diese Links belegen Plattformverhalten, keine hier schon geänderte Kontokonfiguration.

## Kurze öffentliche Abnahme nach Veröffentlichung

- Ohne Anmeldung und mit normalen Requests die gesamte alte `/admin/`-Pfadliste sowie `/foundation/` und die entfallenen JS-URLs prüfen. Erwartet: **404/410**, beziehungsweise eine belegte serverseitige Sperre. Auch Slash-/`index.html`-Varianten und Weiterleitungen prüfen. Kein HTTP-200-SPA-Fallback mit alten Daten.
- Antworttexte in-memory auf `data-search-json`, Monitoring-/Workspace-Payloads und andere interne Signaturen prüfen. Keine Antwortkörper, Suchdaten oder Credentials in öffentliche Logs kopieren. Eine leere Datenanzeige durch fehlgeschlagenes JavaScript ist kein Nachweis einer bereinigten HTML-Antwort.
- Auch ohne Cachebuster prüfen; `Age`/`CF-Cache-Status` und Redirect-Ziele festhalten. Eine zufällig ungecachte Anfrage allein belegt keine Cache-Bereinigung. Nach Invalidierung dieselben URLs erneut regulär aufrufen.
- Hauptdomain, `pages.dev`, alte Hash-URLs und Branch-Aliasse abnehmen. Alte Deployments dürfen keine Daten mehr ohne wirksamen Zugriffsschutz liefern.
- Vier bestehende öffentliche Stichproben und der öffentliche Berater-Endpunkt funktionieren: Produkt, Ratgeber, Vergleich, `/kaufberatung/` einschließlich Rechner. Affiliate-Ziele, strukturierte Produktdaten, Robots, Redirects und die unveränderten **269 Sitemap-Canonicals** gegen das lokale Manifest prüfen.
- Keine Google-/Bing-API-Abfrage oder Indexierungsanträge dafür auslösen. Nachweise bestehen aus HTTP-Status, Headern, Metadaten/Hashes und unbedenklichen Renderprüfungen.

Bis diese öffentlichen Nachweise vorliegen: **LIVE VERIFICATION: PENDING**, endgültige Live-Sicherheitsfreigabe weiterhin blockiert. Der sauber geprüfte lokale Fix darf trotzdem **READY WITH KNOWN ISSUES** zur autorisierten Veröffentlichung sein; bekannte fachfremde historische Tests werden transparent aufgeführt.
