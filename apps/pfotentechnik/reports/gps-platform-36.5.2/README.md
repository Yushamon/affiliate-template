# GPS Vergleich Responsive Layout und Kostenkommunikation

Abnahme des Korrekturauftrags 36.5.2 auf dem lokalen Production Build. Der maschinenlesbare Abschlussstatus steht in [acceptance.json](acceptance.json). Die vorherigen Designstudien aus 36.5.1 sind historische Entwürfe; die Anwendung verwendet eine gemeinsame GPS-Darstellung für beide Themes.

## Ursachen und Korrekturen

Die GPS-Karten erbten weiterhin die Grid-Zeilen und Angebotsregeln der Futterautomatenkarten. Darüber lagen mehrfach definierte GPS-Regeln. Der Kartenfuß, die Angebotsposition und die mobilen Spalten wurden damit aus unterschiedlichen Stylesheets gesteuert. Die Tarifdetails waren in der schmalen Angebotsspalte verschachtelt. Die Kostenoptionen verwendeten eine Positionierung, die nicht genügend Platz in der Zeitraumzeile reservierte. Die Theme-Varianten verstärkten die strukturellen Unterschiede.

Die bisherigen Kartenstyles wurden nach `feeder-card.css` ausgelagert und gemeinsam mit den Kartenregeln in `premium-market.css` ausdrücklich auf Nicht-GPS-Karten begrenzt. `gps-premium.css` wurde durch eine zusammenhängende Layoutdefinition ersetzt. Es gibt keine gesonderten Theme-Grids und keine zweite produktive GPS-Variante.

Desktop verwendet drei Spalten mit einer 280 Pixel breiten Angebotsspalte. Bild, Produktdaten, Kosten und Kaufaktion haben eindeutige Grid-Zuordnungen. Mobil folgen Identität, Kosten, Tarifdetails, Händlerangebot, technische Merkmale und Kartenfuß im normalen Dokumentfluss. Der Händlerbutton überdeckt keine Preise. Die technischen Merkmale verwenden mobil zwei Spalten. Unter 360 Pixeln dürfen lange Kostenzeilen in eine Spalte wechseln.

`GpsTariffs.astro` ist ein vollbreites Geschwisterelement der Angebotsspalte. `GpsCostSummary.astro` stellt die kompakte Zusammenfassung dar. `MarketMerchantOffer.astro` verwendet die bestehenden Händlerdaten und Linkattribute in beiden Produktwelten. Native Details bleiben als Fallback erhalten; die sichtbaren Schaltflächen synchronisieren ihren Öffnungszustand über `aria-expanded` und `aria-controls`.

Zeitraumsteuerung und Kostenoptionen liegen im Dokumentfluss. Mobil hat die Zeitraumsteuerung eine eigene Zeile; geöffnete Optionen nehmen die volle verfügbare Breite ein. Unter 1280 Pixeln öffnet der Filterbutton den bestehenden Dialog. Bei sichtbarer vollständiger Sidebar entfällt dieser zusätzliche Button. Die Filterentscheidung im Client berücksichtigt die tatsächliche Sichtbarkeit der Sidebar.

Die gemeinsame PfotenTechnik-Bewertung bleibt auf der bestehenden Skala 0–100. Produktname und Methodiklink erhalten mindestens 24 Pixel hohe Linkflächen. Scores, Gewichte und Empfehlungslogik wurden nicht verändert.

## Kostenkommunikation

Die Darstellung folgt den bestehenden Tarifbedingungen: beispielsweise „84,00 € für 12 Monate“ und „jährlich im Voraus“. Mehrjährige Vorauszahlungen werden entsprechend ihrer dokumentierten Laufzeit beschrieben. Eine jährlich wiederkehrende Zahlung wird nicht als einmalig bezeichnet.

Bei unbekannter Verlängerung wird die bekannte Anfangszahlung gezeigt und ihr Umfang genannt. Beim DOG 6 sind 41,40 € Gerätepreis plus 84,00 € für die ersten zwölf Monate als 125,40 € anfänglich zu zahlen dargestellt. Für drei Jahre wird ausdrücklich auf den fehlenden bestätigten Verlängerungspreis hingewiesen. Dieser Betrag wird weiterhin nicht als bestätigte Dreijahressumme sortiert oder gefiltert.

Eine Fortschreibung ist nur unter der bestehenden, ausdrücklich aktivierten Szenarioannahme möglich. Dann trägt das Ergebnis eine Schätzkennzeichnung. Unbekannte Pflichtkosten und zusätzlich erforderliche Hardware werden nicht als null angesetzt. Doppelte Kostenzeilen werden ausgeblendet; Vertragsbindung, Zahlungsintervall, zusätzliche Verpflichtungen und Quellen bleiben zugänglich.

Die acht geschützten Module für Berechnung, Produktadapter, Matching, Filterrelevanz und Commerce sind gegenüber dem Beginn von 36.5.1 bytegleich. Nachweis: [business-preservation.json](business-preservation.json). Der Bestand bleibt bei 14 GPS-Geräten auf fünf bestehenden Vergleichsseiten mit 40 Tarifzuordnungen und 28 unterschiedlichen Anbietertarifen. Die dokumentierten Datenlücken bleiben bestehen; siehe [Bestandsabdeckung](../gps-platform-36.5/coverage.json).

## Tatsächliche Browserprüfung

Geprüft wurden 320, 360, 390, 430, 768, 1024, 1280, 1440 und 1920 Pixel, jeweils hell und dunkel. Die Prüfung verwendet den gebauten lokalen Seitenstand in Headless-Chrome. Externe Requests sind blockiert; es wurden keine sichtbaren Browserfenster geöffnet.

[Responsive Ergebnisse](browser/results.json) enthalten die tatsächlichen Bounding-Boxes. Geprüft werden Zeitraum und Optionen ohne Überlagerung, Kaufaktion ohne Preisüberdeckung, fehlender Seitenüberlauf, vollbreite Tarifdetails, Beträge innerhalb ihrer Kostenzeilen, erreichbare Interaktionen und identische Theme-Geometrie. Die Bedienelemente wurden tatsächlich betätigt: Tarifwechsel, 1/3/5 Jahre, Szenarioannahme, zwei geöffnete Tarife, Filter, Sortierung, Vergleichsdialog, Begründung und Theme-Wechsel. Fokussierte Tarifsteuerungen werden nicht vom Header verdeckt.

[Isolierte Grenzfälle](fixtures/results.json) verwenden reales Markup und Production-CSS mit ausdrücklich synthetischen langen Namen, großen Beträgen und fehlendem Händlerangebot. Diese 18 Zustände erzeugen weder veröffentlichte Testprodukte noch zusätzliche Routen.

Die Desktopkarte liegt bei rund 309 Pixeln und damit knapp oberhalb der angestrebten 260–300 Pixel. Die vollständige Kostenabgrenzung bleibt dafür lesbar. Keine feste Kartenhöhe und kein Abschneiden. Die aktuellen Einzelmaße stehen im Browserprotokoll.

## Screenshots

- [Desktop hell geschlossen](browser/1440-light-closed.png)
- [Desktop dunkel geschlossen](browser/1440-dark-closed.png)
- [Desktop mit Tarifdetails](browser/1440-light-tariffs.png)
- [Mobil hell geschlossen](browser/390-light-closed.png)
- [Mobil dunkel geschlossen](browser/390-dark-closed.png)
- [Mobil hell mit Tarifdetails](browser/390-light-tariffs.png)
- [Mobil dunkel mit Tarifdetails](browser/390-dark-tariffs.png)
- [Mobil mit Kostenoptionen](browser/390-light-cost-options.png)

Die neutrale Angebotsdarstellung ist in beiden Themes umgesetzt. Produktbild, Bewertung, Kosten und Kaufaktion bleiben klar getrennt. Geöffnete Tarifdetails wachsen über die Kartenbreite. Die übrigen Breiten und Zustände sind ebenfalls als Screenshots im Verzeichnis `browser` abgelegt.

## Regression und Schutz

Die zwölf Futterautomaten und ihre zugehörigen Produktseiten wurden gegengeprüft: zehn aktuelle Preise, ein ausdrücklich historischer Preis und ein Produkt ohne belegbaren Betrag. Preis und Händlerziel stimmen zwischen Vergleich und Produktseite überein. Kein fehlender Preis wurde erfunden. [Nachweis](../gps-platform-36.5/feeder-products/results.json).

Für Katzentoiletten, Haustierkameras, Mikrochipklappen und Trinkbrunnen enthält [other-worlds/results.json](other-worlds/results.json) die zusätzliche Browserprüfung bei 390 und 1440 Pixeln in beiden Themes. Die gezielten GPS-Regeln greifen dort nicht.

Die relevante Testsuite umfasst 111 bestandene Tests. Der Production Build umfasst 270 Seiten. Das anschließende Privacy-Gate prüft 6127 Dateien, davon 322 Textdateien, ohne Verstoß. Es handelt sich um die auf die Änderung bezogene Suite, nicht um eine erneute technische oder redaktionelle Gesamtprüfung.

Der [Schutzvergleich](../gps-platform-36.5/protection.json) bestätigt unveränderte Metadaten und strukturierte Daten, keine verlorenen bestehenden Linkziele, unveränderte Content-Dokumente, Canonicals, Sitemap und Robots sowie exakt 398 geschützte Experiment-Verlinkungen vor und nach der Änderung. Umbenannte Build-Bilder werden nur dann als äquivalent anerkannt, wenn ihr Quellhash übereinstimmt und die erzeugte Datei vorhanden ist.

Die abschließenden lokalen Lighthouse-Messungen stehen unter `lab/after`: mobil Performance 99 und Accessibility 100, LCP 1,65 Sekunden, CLS 0,002 und TBT 32 Millisekunden; Desktop Performance 81 und Accessibility 100, LCP 2,10 Sekunden, CLS 0,0064 und TBT 0. Beide Messungen nutzen das im Laborskript dokumentierte simulierte Drosselungsprofil. Die Messung rechtfertigt keine pauschale Performance-100-Aussage; sie bestätigt hier insbesondere geringe Layoutverschiebungen und keine Laufzeitfehler. Simulierte Messwerte sind keine öffentlichen Felddaten.

**Release-Status: IMPLEMENTATION READY PASS; LOCAL BROWSER VERIFIED PASS.** Die Abnahme bezieht sich auf den lokalen Build und die geprüften Zustände. Bekannte Preis- und Tarifdatenlücken bleiben transparent erhalten. Keine Veröffentlichung und kein externer API-Test. Keine Commits, Pushes oder Deployments.
