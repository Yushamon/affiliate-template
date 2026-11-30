# 36.0 – Traffic Growth & Content Opportunities

Stand: **30.11.2026**, Arbeitsbasis `0e86004a2f77930c26014c2eee1da85315bb053b`.

**Drei bestehende Inhalte sind fertig erweitert; der öffentliche Kostenrechner ist lokal funktionsfähig und geprüft. Gesamtfreigabe: BLOCKED. Live-Verifikation: PENDING.** Kein Commit, Push oder Deployment.

## Konkrete Verbesserungen

- **PETKIT YumShare Solo 2:** Modell P572, App offline versus reale Futterausgabe, Kameraverlust im Backup, Care+-Abgrenzung und kontrollierter Heimtest. Die vorhandene Option `showEditorialContent` ist für dieses Produkt aktiviert, damit die Markdown-Hilfe öffentlich im Build erscheint. Keine Änderung am globalen Produkt-Renderer.
- **Futterautomaten für zwei Katzen:** SureFeed Standard/Connect versus PETLIBRO One RFID – implantierter Chip, Halsbandtag, geschützter Napf und programmierte Vorratsausgabe getrennt. Die Tabelle steht im vorhandenen aufklappbaren Hintergrund-/Methodikteil; keine neue Vergleichsseite, kein neuer Score.
- **Lauter Katzenbrunnen:** konkreter Fehlerbaum für Wasserweg/Pumpe/Tanksitz/Resonanz, Wireless-Abgrenzung und modellgenaue Ersatzteilprüfung. Keine universelle Pumpenkompatibilität oder erfundene Reparaturzusage.
- **Kostenrechner unter `/kaufberatung/#gesamtkosten`:** Anschaffung, Abo, Filter, Batterien, regelmäßige Ersatzteile und Strom für 1/3/5 Jahre. 108 veröffentlichte Modelle, davon 74 mit aktuell übernehmbaren Kaufpreisen. Derzeit **0 zulässige automatische Filterkostenspannen**; unbekannte Werte bleiben offen. Manuelle Jahresannahmen sind möglich. Optionale Dienste bewusst auswählbar, Vorauszahlungen/enthaltene Monate berücksichtigt. Unvollständige Beträge heißen Teilsummen. Keine Eingabenspeicherung oder neue Datenübertragung.

Die vier geänderten URLs sind `/produkt/petkit-yumshare-solo-2/`, `/vergleiche/beste-futterautomaten-fuer-zwei-katzen/`, `/katzentrinkbrunnen-laut-pumpe/` und `/kaufberatung/`. Keine neuen Canonicals; Sitemap weiterhin **269**.

## Nachfrage und Auswahl

Vorhandene echte GSC-Daten vom 30.11.: **0 Klicks / 13 Impressionen** für 02.–29.11.; **0 / 60** für 01.09.–29.11. Über 12 Monate insgesamt **20 / 790**. Für die konkreten heutigen Zielseiten im 12-Monats-Fenster: Solo 2 **1 Klick / 26 Impressionen / Position 8,2**, Mehrkatzenvergleich **0 / 12 / Position 50**, Pumpenratgeber **0 / 11 / Position 8**. Query- und Seitenwerte nicht addieren. Alte Aliaspfade bleiben getrennt. Das geringe Datenvolumen erlaubt keine belastbare Wachstumsvorhersage.

Bing: gespeicherte historische CSV-Werte, **56 Klicks / 1.890 Impressionen** für 18.10.–14.11.; keine Seiten-/Query-Daten, deshalb keine behaupteten thematischen Bing-Gewinner. Nicht neu konfiguriert. Bestehender Content Graph, Produktdaten, 35.5/35.7-Indexierungsbestand und redaktionelles Ledger wurden gelesen und erhalten. Die Inspection vom 24.11. ist historischer Statusbeleg, keine neue Messung oder Wirkungskontrolle.

Die drei Maßnahmen verbinden belegte Bestandsimpressionen mit klaren Nutzerfragen, passenden Primärquellen und kleinen Erweiterungen vorhandener URLs. Der Rechner nutzt vorhandene Preis-/Abo-/Consumables-Logik; keine parallele GSC- oder Kosten-Datenpflege.

## Kataloge und funktionale Prioritäten

**25 Problemthemen** und **16 bewusste Modellpaare** sind priorisiert. Sechs bereits ausreichend abgedeckte Problemintentionen bleiben ohne neue Inhalte. Mehrere Unterfragen wurden in den drei Paketen zusammengefasst. Geschützte Experimentmodelle und noch unzureichende Quellenlagen sind ausdrücklich zurückgestellt. Potenzial, Aufwand und Priorität sind Einschätzungen; Metriken/Quellen sind davon getrennte Fakten.

- [Priorisierte Übersicht](opportunities.md)
- [Vollständiger Problemkatalog](../../research/traffic-growth-36.0/problem-opportunities.json)
- [Vollständiger Vergleichskatalog](../../research/traffic-growth-36.0/comparison-opportunities.json)
- [22 Quellen mit Zugriffsart und Modell-/Regionsgrenzen](../../research/traffic-growth-36.0/sources.json)
- [Verwendete Daten, Zeitfenster, Zielseiten und Input-Hashes](data-basis.json)
- [Funktionenkonzept, Auswahlbegründung, URLs, Messplan und Folgeaufträge](functions-and-measurement.md)

Funktionale Reihenfolge: **A Kostenrechner umgesetzt**, **D vorhandene Kaufberater um belegte Ausfall-/Reinigungs-/Ersatzteilkriterien ergänzen**, **B bestehende Vergleichsplattform gezielt erweitern**, **C modellgenauen Teilefinder erst nach kuratierter Kompatibilitätsbasis umsetzen**.

## Technische Abnahme

- **200/200 Tests bestanden:** 107 zu Kosten, Abo, Beratung und Filter-/Zubehördaten; 93 zu Search, Indexation und Commerce. [Ergebnisse](acceptance.json). Keine vollständige Gesamtsuite für 36.0 wiederholt.
- **Production Build bestanden:** 391 Seiten, 269 Sitemap-Canonicals. Finaler vollständiger Build nach Aktivierung des redaktionellen Solo-2-Inhalts und EUR-Schutz der Filterdaten. `git diff --check` bestanden.
- **15 Headless-Prüfungen bestanden:** reale DOM-Berechnung, unvollständige Kosten, manuelle Annahme, Modellwechsel, Reset, Eingabegrenzen, Tastatur, Live-Region, drei gerenderte Texte/Canonicals, 375/1600 Pixel und Hell/Dunkel ohne Überlauf. Keine JavaScript-Ausnahmen, fehlerhaften lokalen Antworten, POSTs oder Google-API-Abfragen. **Keine sichtbaren Browserfenster.** [Browserprotokoll](browser.json).
- Visuelle Stichproben: [mobil hell](calculator-375-light.png), [mobil dunkel](calculator-375-dark.png), [Desktop hell](calculator-1600-light.png), [Desktop dunkel](calculator-1600-dark.png). Mobil hell und Desktop dunkel zusätzlich bildlich geprüft.
- **3.121 geschützte Bestandsdateien verglichen:** nur die fünf dafür vorgesehenen bestehenden Source-Dateien verändert; keine unerwarteten Änderungen. Metadaten der drei Inhaltsdateien nur `updatedAt`, bei Solo 2 zusätzlich die notwendige Anzeigeoption. Preise, Scores, Commerce-/OAuth-Code und Ledger unverändert. [Integritätsnachweis](integrity.json).
- **20/20 aktuelle Experimentquellen unverändert**, Gruppen und aktuelle eingehende Verlinkung erhalten: 206 Kanten, dieselben fünf bereits vor 36.0 vorhandenen Abweichungen. Gegen den ursprünglichen 35.5-Freeze weiterhin nur 12/20 exakte Quellen; das ist dokumentierter Altstand, keine neue Intervention. Keine kausale Auswertung oder rückwirkende T0-Definition. [Vergleich zum Original](experiment-versus-original.json).

Die Abnahme hat die zunächst unsichtbare Solo-2-Ergänzung gefunden und über die vorhandene Anzeigeoption behoben. Außerdem wird eine künftige Filterpreisbasis in Fremdwährung ausdrücklich nicht als Euro übernommen. Die finale Prüfung enthält diese Korrekturen.

## Freigabe nach neuer Regel

Der [Release-Workflow](../../docs/seo-release-workflow.md) verwendet künftig **READY**, **READY WITH KNOWN ISSUES**, **BLOCKED**; fehlende Live-Prüfungen sind separat **PENDING**. Schutzprüfungen und historische Nachweise wurden nicht abgeschwächt.

Die letzte vollständige 35.11-Suite hatte 1.251 bestandene und 17 fehlgeschlagene Tests bei 1.268 Tests; die Fehler waren dort auch auf dem damaligen committed Stand nachgewiesen und klassifiziert. Diese historische Evidenz ist **kein neuer Gesamtsuitenlauf** auf dem heutigen Arbeitsstand. Die Konflikte betreffen ältere Quellen-/Commerce-/Berichtsverträge; sie blockieren nach neuer Regel nicht allein wegen ihrer Anzahl. Ursachen und Einzelabgrenzung: [historische Konfliktliste](../integrated-release-35.11/historical-conflicts.json). Alle hier erneut ausgeführten relevanten Suiten sind grün; keine neue Regression darin festgestellt.

**Der tatsächliche Blocker bleibt ein Sicherheitsproblem:** Der unverändert übernommene Standardbuild enthält Search-Analytics im statischen `/admin/seo/cockpit/`; im 35.11-Live-Nachweis war diese Seite ohne Zugangsschutz öffentlich erreichbar. `noindex` ist kein Zugriffsschutz. Der aktuelle Build enthält den Payload weiterhin. [Bestehender Sicherheitsnachweis](../integrated-release-35.11/security.json), [aktueller Buildbefund](integrity.json). Die öffentliche Erreichbarkeit wurde für 36.0 nicht erneut abgefragt; der konkrete Veröffentlichungsfehler ist nicht behoben. Kein Credential-Endpunkt angefragt, keine OAuth-Änderung, kein Sicherheitsgate umgangen.

Daher **Gesamtstatus BLOCKED**, obwohl die lokalen 36.0-Funktions-/Inhaltsprüfungen bestanden sind. **READY WITH KNOWN ISSUES** wäre mit diesem Sicherheitsproblem nicht gerechtfertigt. Nach dessen separat abgenommener Behebung ist die Releaseentscheidung erneut zu treffen. Live-Inhaltsabnahme, tatsächliches Veröffentlichungsdatum/T0 und Trafficwirkung bleiben **PENDING**.

[Maschinenlesbare Abnahme](acceptance.json) · [Dateimanifest mit SHA-256](release-files.json). Keine weiteren SEO-Gesamtaudits, Inhaltsmassenproduktion, Indexierungsanträge, neuen Google-Messungen, Zugangsdaten in Berichten, Commits, Pushes oder Deployments.
