# 36.5 – GPS-Geräte, Tarife und Zahlungszeiträume

Die bestehende öffentliche Vergleichskomponente unterstützt jetzt GPS-Geräte, die individuelle Tarifwahl und einen gemeinsamen Betrachtungszeitraum von 1, 3 oder 5 Jahren. Drei Jahre sind voreingestellt. Karten, Bewertungen, Filterrelevanz und der manuelle Vergleich von zwei bis vier Geräten verwenden dieselben vorhandenen Komponenten wie der Futterautomaten-Vergleich. Es gibt keine zweite Vergleichsplattform, Tarifdatenbank oder neue Verwaltungsoberfläche.

## Integrierte bestehende URLs

- `/vergleiche/beste-gps-tracker-fuer-hunde/` – 12 Geräte.
- `/vergleiche/beste-gps-tracker-fuer-katzen/` – 3 Geräte.
- `/vergleiche/gps-tracker-ohne-abo/` – 2 Geräte, mit zusätzlichem Handgerät als notwendigem Kostenbestandteil.
- `/vergleiche/gps-tracker-mit-langer-akkulaufzeit/` – 8 Geräte aus der vorhandenen redaktionellen Auswahl.
- `/vergleiche/kleine-gps-tracker-fuer-katzen/` – 3 Geräte.

Zusammen sind sämtliche **14 veröffentlichten GPS-Geräte** abgedeckt. Die feste redaktionelle Grundauswahl bleibt von persönlichen Filtern getrennt und wird durch Zurücksetzen nicht erweitert. Kleine Auswahlen erhalten dieselbe Kartenansicht ohne große permanente Sidebar. Vorhandene Kaufberatung bleibt serverseitig verfügbar und ist bei GPS direkt aufgeklappt. Der ältere technische Referenzbereich bleibt lesbar; seine zweite interaktive Vergleichssteuerung ist abgeschaltet. Der persönliche Direktvergleich verwendet weiterhin den vorhandenen gemeinsamen Controller.

## Geräte, Tarife und Quellen

Es bestehen **40 Geräte-Tarif-Zuordnungen**, entsprechend **28 verschiedenen Anbieter-Tarif-Kombinationen**. Die Quelle bleibt das vorhandene `subscription`-Objekt des jeweiligen Produkts. Keine Tarifpreise wurden neu recherchiert, umdatiert oder erfunden. Die Recherchezeitpunkte und Herstellerquellen werden in den Tarifdetails angezeigt. **10 Geräte** haben derzeit einen bestätigten Gerätepreis. Beim Enabot ROLA, Garmin TT 25, Pawfit 3 und Prothelis AREA fehlt ein aktueller qualifizierter Anschaffungspreis; historische oder unabhängige Referenzen gelten nicht als aktuelles Händlerangebot.

Für Enabot ist ein externer SIM-Tarif notwendig, dessen Preis fehlt. Bei SATELLAI fehlen belastbare Tarifbeträge. Garmin T 20 und TT 25 benötigen kein Mobilfunkabo, aber ein separat zu bezahlendes kompatibles Handgerät. Dessen unbekannter Preis verhindert eine Gesamtsumme. Einzelne Anfangsmonate werden nur aus den tatsächlich zugeordneten strukturierten Tarifinformationen übernommen; beispielsweise werden die paketabhängigen PAJ-Inklusivmonate nicht pauschal jedem Angebot zugerechnet.

DOG 6 und DOG 6 XL bleiben getrennte vorhandene Modelle. Die recherchierte DOG 6 XL Adventure Edition ist wegen 100 g, abweichendem Mindesttiergewicht und Befestigung keine bloße Farbvariante. Sie wird mangels veröffentlichter eigener Produktidentität nicht neu angelegt. Ihre Unterschiede werden in der GPS-Methodik erläutert. Hersteller-Maximallaufzeiten und Energiesparbedingungen bleiben ausdrücklich gekennzeichnet; es gibt keine erfundene Alltagsschätzung und keine Laufzeitsortierung über unvereinbare Messbedingungen.

## Berechnung und individuelle Auswahl

Die Zahlungsberechnung liegt im bestehenden Tarifkostenmodul. Sie trennt Geräteanschaffung, tatsächlich fällige Pflichtdienstzahlungen, dokumentierte Aktivierungsgebühren, anfängliche Zahlung, zeitanteilige Nutzungskosten, verbleibende Zahlungen aus der Mindestlaufzeit und durchschnittliche Monatskosten. Die öffentliche Summe heißt ausdrücklich **Gerät + Pflichtdienst**. Optionale Extras, Strom und Ersatzteile gehören nicht dazu. Eine unbekannte ausdrücklich notwendige Gebühr oder Zusatzhardware wird nicht als kostenlos behandelt.

Die belegten Erstlaufzeiten erlauben bei acht Geräten eine Summe für ein Jahr. Bei drei Jahren fehlt im voreingestellten Tarif jeweils ein bestätigter Verlängerungspreis. Deshalb wird **ohne Nutzereingriff keine dreijährige Summe erfunden**. Die ausdrückliche Auswahl „mit heutigem Tarifpreis weiterrechnen“ erzeugt bei acht Geräten ein klar gekennzeichnetes Szenario. Das ist keine Preisgarantie. Alternativ kann ein innerhalb seiner Laufzeit ausreichend langer belegter Tarif gewählt werden.

Reine Testfixtures belegen unter anderem: Ein Gerät für 79 EUR plus 120 EUR für zwei Jahre kostet bereits im ersten Betrachtungsjahr 199 EUR; der Nutzungsanteil des Dienstes beträgt dann 60 EUR. Bei 36 Monaten werden unter ausdrücklich angenommener Wiederbuchung zwei volle Zweijahreszahlungen fällig, bei 60 Monaten drei. Ein hypothetischer Fünfjahres-Vorauszahlungstarif wird vollständig bezahlt, auch wenn nur ein Jahr betrachtet wird. Diese Fixture-Preise werden nicht als Herstellerdaten veröffentlicht. Ein echter Browserfall prüft entsprechend den vorhandenen Weenect-Fünfjahrestarif mit 250 EUR Vorauszahlung bei drei Jahren Betrachtung.

Filter und Sortierung reagieren auf Zeitraum und gewählten kompatiblen Tarif. Unbekannte Werte stehen numerisch zuletzt und erfüllen keine harte Budgetgrenze. Aktive Filter bleiben entfernbar. Die zentrale Mindest-zwei-Regel blendet redundante oder zu kleine Optionen aus. Tarifabhängige Live-, Zaun-, Familien- und Reisefunktionen erfüllen eine Anforderung nur mit einem entsprechenden Beleg für den gewählten Tarif; bloße Gerätefähigkeit genügt nicht. Daher werden ohne ausreichende tarifbezogene Belege keine solchen Filter angeboten. Es gibt keinen neuen Gesamtscore und keine provisionsbasierte Tarifauswahl.

## Zusatzauftrag: Amazon-Preise und zugehörige Produktseiten

Die zusätzliche Ausschlussregel für bestehende Amazon-Hauptangebote ist im Futterautomaten-Vergleich korrigiert. Der Preis und der primäre Händlerübergang verwenden dieselbe Angebots-ID. Sämtliche **12 zugehörigen Produktseiten** wurden mit dem Vergleich im echten Headless-Browser abgeglichen:

- **10 aktuelle Vergleichspreise**, passend zum jeweiligen Produktseitenangebot und Händlerziel.
- **1 früherer Preis:** Air WiFi, 109,99 EUR mit ursprünglichem Datum; erfüllt keine aktuelle Budgetgrenze.
- **1 Produkt ohne belastbaren Betrag:** SureFeed Connect; kein erfundener Preis.

Mehrfach verwendete ASINs werden nicht ungeprüft unterschiedlichen Modellen als aktuelles Vergleichsangebot zugeordnet. Bestehende bestätigte andere Händler bleiben verwendbar. Die wiederhergestellte Commerce-Aktualisierung, Amazon-Zugänge und Händlerabrufverfahren wurden durch 36.5 nicht verändert. Es gab in diesem Auftrag keinen weiteren Amazon-, Google- oder Bing-API-Abruf und keine Indexierungsanträge.

## Abnahme und Bestandsschutz

**106 relevante Tests bestanden.** Die echte Browserprüfung umfasst 1440 Pixel Desktop, 390×844 und kleine 320-Pixel-Ansichten in Hell/Dunkel, 1/3/5 Jahre, kompatible Tarifwechsel, Vorauszahlung, unbekannte Verlängerung, fehlende Preise, die Garmin-Konstellation ohne Pflichtabo, mehrere Filter, Kostensortierung, den bestehenden manuellen Vergleich und eine Darstellung ohne JavaScript. Fehlende reale Zustände werden ausschließlich in getrennten Testfixtures geprüft. Zusätzliche Tastaturprüfung: 20 Tab-Schritte im mobilen Filterdialog, Escape und Rückkehr des Fokus zum Auslöser; alle Tarifauswahlen besitzen Labels. Die lokale Berechnung benötigte in diesem Lauf im Median rund 16 ms. Dies ist keine Feldmessung von INP.

H1, Titles, Canonicals, Metaangaben, redaktionelle Quelldokumente, vorhandene Linkziele, Sitemap und Robots sind unverändert. Alle **398 geschützten eingehenden Experiment-Verlinkungen** bleiben einschließlich mehrfacher Links erhalten. Die Strukturdaten behalten ihre Inhalte; lediglich einige ausgelieferte Bildvarianten erhalten neue Build-Dateinamen bei identischer Quellbild-ID und vorhandenen Zieldateien. Es gibt keine neuen Review-/AggregateRating-Daten, Tarif-URLs oder Gesamtkosten als Händlerpreis. Der Produktbewertungs-Code bleibt unverändert.

Screenshots und tatsächliche Zustandsnachweise: `browser/`, `feeder-products/`. Datenabdeckung: `coverage.json`. Schutzprüfung: `protection.json`. Tests: `tests.log`. Die endgültigen Build-, Performance- und Freigabewerte stehen in `acceptance.json`.

Keine sichtbaren Browserfenster geöffnet. Kein Commit, Push oder Deployment durch diesen Auftrag. Die öffentliche Veröffentlichung und eine anschließende produktive Live-Abnahme stehen weiterhin aus.
