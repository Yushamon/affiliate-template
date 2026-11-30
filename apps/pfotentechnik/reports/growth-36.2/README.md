# 36.2 – Erste Welle: Bing-Schutz und öffentlicher Vergleichspilot

**Pakete A–C: READY WITH KNOWN ISSUES. LIVE VERIFICATION: PENDING.** Stand: 30.11.2026. Kein Commit, Push oder Deployment. Kein Veröffentlichungsdatum und kein Mess-T0 gesetzt. Pakete D–I und die Inhaltswelle G sind noch nicht umgesetzt; dies ist die unabhängig veröffentlichbare erste Welle.

## Öffentliche Verbesserung und betroffene URL

`https://pfotentechnik.de/vergleiche/beste-futterautomaten-fuer-katzen/`

Vorher: zwei redaktionelle Finalisten; die persönliche Auswahl lag im aufzuklappenden manuellen Explorer. Jetzt: **zehn veröffentlichte Modelle sofort als serverseitig gerenderte Ergebnisliste**, ohne notwendige Vorauswahl. Filter für Futterart, Tierzahl, Futtertrennung, Mikrochip/RFID, Bedienung ohne App, dokumentierten Offline-Plan, Stromausfall, Kühlung, Kamera, Mahlzeiten, Vorratsvolumen und belegten Gerätepreis. Auf Mobilgeräten ist die Filterleiste zunächst eingeklappt. Die erste Produktüberschrift liegt im gemessenen 375×1000-Viewport bei 856 px.

Anforderungen bleiben zwingend. Unbekannte und eingeschränkt erfüllte Merkmale erfüllen sie nicht. Entfernbare Filter, explizite Lockerungen bei null Treffern, Reset und getrennte optionale Wünsche sind umgesetzt. Wünsche aktivieren die Eignungssortierung; es gibt keinen erfundenen Eignungsprozentsatz. Die Sortierung nach Preis stellt unbekannte Werte hinten an. Belegte Mindestkosten werden nur bei ausreichenden vollständigen Gerät-plus-Pflichtdienst-Daten als eigene Sortierung angeboten. Eine Gesamtkostensortierung wird mangels vollständiger Basis nicht angeboten.

Die bisherigen Inhalte, strukturierten Daten, Links und der manuelle Vergleich bleiben darunter zugänglich. Der bestehende Explorer übernimmt auf Wunsch die Karten-Auswahl. Alle anderen Vergleichsseiten behalten ihre bisherige Nutzerführung. Der Pilot hat laut Original-Seitenexport **0 Klicks und 2 Impressionen** und gehört nicht zum Experiment.

## Paket A: Schutz und Messgrundlage

Die bereits importierten drei Originalexporte werden wiederverwendet und getrennt ausgewertet. Kontrollsummen und Rohdateien liegen unter `reports/search/imports/2026-11-30/`. Keine erneute Bing-Konfiguration oder Search-API-Abfrage.

- Tagesübersicht: **150 Klicks, 4.678 Impressionen**, 91 Tage vom 30.08. bis 28.11.2026. Letzte 28 gelieferte Tage: **66 Klicks, 1.944 Impressionen, 3,40 % CTR**.
- Seitenexport: **149 Klicks, 2.724 Impressionen**, davon 110 Klicks Ratgeber/sonstige Seiten, 30 Produkte, 6 Hersteller, 3 Vergleiche.
- Suchbegriffe: **149 Klicks, 1.413 Impressionen**, 769 Zeilen. Keine Addition dieser Aggregationen. Undatierte Detailzeilen gelten unter der dokumentierten gemeinsamen Exportzeitraum-Annahme, nicht als Tageswerte.
- Schutzgruppe A: **49 exakte Canonicals mit Bing-Klicks**. Gruppe B: **20 Experimentseiten, 10 Treatment/10 Control**. Gruppe C: die genannte Pilot-URL. Überschneidungen A/B unterliegen dem strengeren Experiment-Schutz.

[Schutzliste](protection-baseline.json), [separate Google-/Bing-Messbasis](measurement-baseline.json), [komprimierter ursprünglicher Render-/Quell-/Linkstand](render-baseline.json.gz), [Schutzergebnis](protection-result.json).

**271 Content-Dateien und 164 historische Dateien bytegleich**, alle 270 gerenderten Seiten verglichen; 269 öffentliche Canonicals und Sitemap-Dateien unverändert. **398 eingehende Linkvorkommen aus 216 Quell-/Zielkombinationen** zu Experimentseiten unverändert; diese Zählung erfasst sämtliche HTML-Links einschließlich wiederholter Verweise. Sie ist nicht mit der früheren engeren 205/206-Kantenzählung gleichzusetzen.

Die bereits dokumentierten acht Abweichungen gegenüber der ursprünglichen Experimentquelle sowie die früheren Linkabweichungen bleiben ausdrücklich bestehen. Keine Wiederherstellung alter Preise, keine Neuzuweisung und keine kausale Auswertung. Die 36.2-Sicherung belegt den heutigen Änderungsumfang; sie ersetzt keine historische Baseline.

## Pakete B/C: gemeinsame Komponenten und Daten

Neu: `MarketComparison.astro`, `MarketProductCard.astro`, `marketClient.ts`, `smartMatch.mjs`, `buildMarketProduct.mjs` und eine explizite Pilotkonfiguration. Wiederverwendet: Content Collections, Vergleichsreihenfolge, Decision Quality/Consequences, bestehende Scores, Commerce-Auflösung mit Tracking und Linkattributen, Produktbilder, manueller Explorer, Abonnementkosten und Gesamtkostenmodell 36.0. Keine parallele Produkt-, Preis- oder Kostendatenbank und keine zusätzlichen Laufzeitabhängigkeiten.

Sieben bisherige Nicht-Experimentmodelle plus drei veröffentlichte Katalogmodelle erweitern die Auswahl um RFID, Kamera und lokale Bedienung. Cat Mate C500 erhält keine neue Karte, damit keine zusätzlichen Experiment-Eingänge entstehen. Granary 2 steht weiterhin auf `publicationStatus: draft` und wird durch den bestehenden Veröffentlichungsfilter ausgelassen. Keine Produktquelle oder technische Eigenschaft wurde neu geschrieben oder neu als Herstellerangabe bestätigt. [Datenabdeckung und Quelldateien](data-coverage.json).

**Vier bestehende zugeordnete Händlerangebote außerhalb von Amazon**, mit vier verfügbaren EUR-Preisen; Tracking-Parameter, alternative zulässige Angebote, Affiliate-Kennzeichnung und Sicherheitsattribute bleiben erhalten. Bei sechs Modellen fehlt ein ausreichend gesicherter neuer Kaufübergang; das wird offen angezeigt.

Amazon-Preise und Verfügbarkeiten werden in neuen Karten nicht veröffentlicht. Alte Links allein gelten nicht als unabhängig bestätigter Modellnachweis; Legacy-, widersprüchliche oder ungeklärte Zuordnungen bleiben aus neuen Karten ausgeschlossen. Ein künftig eindeutig belegtes Angebot erhält den neutralen Text „Preis bei Amazon prüfen“. Die alte Vergleichsdarstellung wird nicht rückwirkend verändert und erhält durch diese Abnahme keine pauschale Amazon-Compliance-Freigabe.

## Abnahme und bekannte Grenzen

- **76/76 gezielte Tests bestanden**: neue Auswahlregeln sowie bestehende Commerce-, Vergleichsdaten- und Amazon-Funktionen.
- Ergänzender Kosten-/Consequences-/Finalisten-/Bild-/Privacy-Lauf: **39/42 bestanden**. Exakt drei bereits in 35.11 dokumentierte historische 35.9-Konflikte, keine neuen Fehlernamen. Bestehende Tests oder historische Belege wurden nicht geändert.
- Zusätzlich **55/55 Vergleichs-Regressionstests bestanden**. Dieser Lauf überschneidet sich teilweise mit vorherigen Läufen; die Zahlen werden nicht zu einer künstlichen Gesamtsumme addiert. Keine neue vollständige historische Gesamtdiagnose.
- **Production Build erfolgreich: 270 Seiten, 6.052 Dateien. Public-Privacy-Prüfung bestanden, 0 Verstöße.** Kein Admin, OAuth-Payload oder privates GSC-/Bing-Dashboard in der öffentlichen Ausgabe.
- **14 Headless-Funktionsprüfungen bestanden**, darunter strenge Filter, Nulltreffer/Lockerung, Reset, Preis-/Eignungssortierung, Weitergabe an den bestehenden Detailvergleich, lokale Ereignisse, sichere Händlerlinks, Tastatur und JavaScript-freie Grundauswahl. Drei bestehende Seitentypen zusätzlich auf isolierten Rollout geprüft. Keine sichtbaren Browserfenster; externe Browserabrufe blockiert.
- **375/1440 Pixel, jeweils Hell/Dunkel**, ohne horizontalen Überlauf oder JavaScript-Ausnahmen. [Vorher](before/), [Nachher](after/), [Tests](tests.json), [Build-Log](public-build.log).

Astro vergibt bei der Asset-Deduplizierung teilweise andere Bild-Dateinamen in JSON-LD. **23 beobachtete Verweise zeigen auf byteidentische Bilddateien**, per SHA-256 geprüft; die konkreten Aliase stehen im Schutzergebnis. Andere Änderungen an strukturierten Angaben sind nicht ausgenommen. Negative Kontrollen verwerfen geänderte Überschriften, Schemanamen und unbekannte/geänderte Bilder. Der maschinenlesbare Renderstand bleibt unverändert; der Checker konsumiert die mitgelieferte komprimierte Basis auch ohne private `.search`-Sicherung.

[Performance-Momentaufnahme](performance.json): zusätzlicher externer JavaScript-Code **7.648 Byte**, zusätzliche externe Styles **8.728 Byte** unkomprimiert; keine neue Bibliothek. Pilot-HTML rund **45 KB gzip**. Lokale Ladezeiten sind keine Feldmessung oder belastbare Core-Web-Vitals-Prognose. Der alte Detailvergleich bleibt im HTML und trägt zur Seitengröße bei. Vorherbilder wurden beim ursprünglichen Build erfasst; ein anfänglicher Fehler beim Aufräumen des Headless-Profils ist im Runner behoben. Die abschließende Abnahme beendet sich mit Exitcode 0.

Die vorhandene Cloudflare Web Analytics erfasst hier keine konfigurierten Custom Events. Die neue Oberfläche gibt ausschließlich begrenzte **lokale** `pfotentechnik:interaction`-Ereignisse für Ansicht, Filter, Nulltreffer, Eignung, Details, Händler und Vergleich aus. Keine Formulareingaben, Werte, Referrerpfade oder externe Übermittlung. Google-/Bing-Referrer werden grob gekennzeichnet; **organische Zuordnung bleibt unbekannt**, weil ein Referrer allein organische Herkunft nicht beweist. Kein persistenter Conversion-Sink, keine Verkäufe oder Einnahmenmessung und keine erfundene Conversion-Rate.

Kosten und technische Merkmale bleiben bei fehlender Dokumentation unbekannt. Keine automatische Übertragung pauschaler Batteriemerkmale auf alle Ausfallfunktionen. Keine garantierte Tierbetreuung. Der bestehende allgemeine Kostenrechner und sechs Karten ohne Kaufübergang sind transparente Datenlimits, keine verdeckt vollständige TCO-/Marktabdeckung.

## Reproduktion und nächste Welle

Vom App-Verzeichnis:

```sh
npm run build
python3 scripts/growth-36.2/protect.py check
node --test test/growth-36.2.test.mjs test/comparison-data-platform.test.mjs test/multi-merchant-commerce.test.mjs test/amazon-creators-37.4.test.mjs
node --test test/*comparison*.test.mjs
node test/growth-36.2.browser.mjs
```

Build zuerst vollständig beenden. Der Browserrunner benötigt lokalen Loopback und installiertes Chrome im Headless-Modus; er blockiert externe Abrufe und schreibt ausschließlich in diesen neuen Berichtsordner. `protect.py capture` nicht erneut ausführen: eine vorhandene Schutzbasis wird nicht überschrieben. Die lokale `.search/growth-36.2/`-Sicherung enthält den vollständigen ursprünglichen Arbeitsstand zusätzlich; keine Zugangsdaten sind Teil dieses Releasepakets.

**A kann allein als Daten-/Schutzpaket übernommen werden. B/C bilden den gemeinsam geprüften öffentlichen Pilot und benötigen D–I nicht.** Der minimale optionale Heading-Parameter in `ComparisonProduction` behält standardmäßig das bisherige H1; nur der Pilot verwendet im nachgeordneten alten Vergleich H2. Sämtliche übrigen Seiten sind im Schutzvergleich enthalten.

Nächster konkreter Schritt: Paket D als separat abnehmbaren technischen Portions-/Vorratsplaner additiv in die bestehende Pilotumgebung integrieren, ohne die erfolgreiche Katzenfuttermengen-Seite anzufassen. Danach E und die ersten gezielten G-Verbesserungen, anschließend F, H und I. Es wurden noch keine weiteren Pakete oder Inhaltsverbesserungen vorweggenommen.

Vor einer späteren Live-Freigabe bleibt zusätzlich die bereits dokumentierte Hosting-/Cache-Bereinigung aus 35.12 relevant. Nach tatsächlicher Veröffentlichung erst dann Datum/Messbeginn dokumentieren und Beobachtungen nach 7/28/56/90 Tagen beginnen. Keine rückwirkende T0-Festlegung und keine Indexierungsanträge.

[Maschinenlesbare Freigabe](acceptance.json) · [Release-Dateimanifest](release-files.json).
