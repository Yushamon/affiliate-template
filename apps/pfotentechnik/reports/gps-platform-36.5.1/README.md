# 36.5.1 – zwei tatsächliche GPS-Designvarianten

**LOCAL DESIGN REVIEW READY.** Beide Varianten wurden mit denselben zwölf realen Geräten der bestehenden Hundevergleichsseite im Browser gerendert. Die fünf bestehenden GPS-Landingpages verwenden weiterhin dieselben Komponenten und ihre unveränderten redaktionellen Produktauswahlen. Keine neue Varianten-URL und keine zweite Vergleichsimplementierung.

**A – kompakter klassischer Vergleich:** Produktbild, Name und Bewertung links/mittig; Kosten und Kaufaktion in einer ruhigen rechten Spalte. Die technischen Merkmale sind sehr schnell zwischen Geräten vergleichbar. Diese Richtung liegt näher am vorhandenen Futterautomatenvergleich und ist lokal voreingestellt. Der Kostenbereich tritt dezenter auf.

**B – kostenorientierte Variante:** Derselbe Bestand, dieselbe Logik und dieselben Controls; Gerätepreis, Abo und längerfristige Kosten sind in einer gemeinsamen getönten Fläche stärker gebündelt. Die Kostenunterscheidung ist auffälliger. Dafür benötigen die technischen Merkmale im schmaleren Mittelteil mehr Zeilen; mobil ist die Karte etwas höher. B ist ein temporär in den lokalen Browser injizierter CSS-Designzustand. `design-study-b.css` wird nicht von der Anwendung importiert und nicht öffentlich ausgeliefert.

## Tatsächlich gemessene Kompaktheit

- Desktop 1440×900: erste Karte bei **281 px**. A: **305 px** Kartenhöhe, zweite Karte zu **98,9 %** sichtbar. B: **310 px** Kartenhöhe, zweite Karte zu **96,0 %** sichtbar.
- Mobil 390×844: erste Karte bei **340 px**. Bewertung und Preis sind unmittelbar sichtbar; die Kaufaktion endet bei A bei **629 px**, bei B bei rund **631 px** und liegt damit im ersten Bildschirm.
- Kleine 320-Pixel-Ansicht: erste Karte bei **359 px**. Der zusätzliche Umbruch wird erhalten; keine Inhalte werden zur Einhaltung eines Pixelziels abgeschnitten. Die Kaufaktion bleibt innerhalb von 844 px erreichbar.
- Keine Preis-/Button-Überlagerungen, kein horizontaler Seitenüberlauf und keine störenden Schnellfilter-Scrollbalken. Die Technikmerkmale stehen mobil in zwei Spalten. Umfangreichere Tarifdetails nutzen geöffnet die verfügbare Kartenbreite.

Die Bewertung ist die vorhandene zentrale PfotenTechnik-Darstellung auf 0–100 direkt am Produktnamen. Hersteller-Maximalwerte zur Laufzeit bleiben als solche kenntlich. Beim DOG 6 werden die vorhandenen 14 Tage mit und sechs Tage ohne Sparzonen getrennt dargestellt. Andere Laufzeitbedingungen werden nicht daraus abgeleitet oder weggelassen; sie stehen direkt bei der Angabe beziehungsweise in der vorhandenen Vertiefung.

Der Kopfbereich enthält eine kurze Einleitung und die Segmentauswahl „Kosten für: 1 Jahr / 3 Jahre / 5 Jahre“. Die Architektur-Erklärung zur Grundauswahl wurde aus dem Kopf entfernt. Berechnungsannahmen befinden sich hinter dem zugänglichen Kostenoptionen-Symbol. Die Option bleibt standardmäßig aus. Aus ihr entstehende Beträge heißen ausdrücklich **geschätzte Kosten**. Bekannte Geräte-, Abo- und Startzahlungen bleiben von unbekannten Kosten nach Vertragsende getrennt.

## Screenshots A

- 1440×900: [hell](browser/a-1440-light.png), [dunkel](browser/a-1440-dark.png).
- 390×844: [hell](browser/a-390-light.png), [dunkel](browser/a-390-dark.png).
- 320 px: [hell](browser/a-320-light.png), [dunkel](browser/a-320-dark.png).
- [Tarifdetails geöffnet](browser/a-tariff-details.png), [belegte Einjahreskosten](browser/a-confirmed-one-year-costs.png), [aktive Filter](browser/a-active-filters.png).
- [Kostenoptionen](browser/a-cost-options.png), [ausdrücklich geschätzte Dreijahreskosten](browser/a-estimated-three-year-costs.png).

## Screenshots B

- 1440×900: [hell](browser/b-1440-light.png), [dunkel](browser/b-1440-dark.png).
- 390×844: [hell](browser/b-390-light.png), [dunkel](browser/b-390-dark.png).
- 320 px: [hell](browser/b-320-light.png), [dunkel](browser/b-320-dark.png).
- [Tarifdetails geöffnet](browser/b-tariff-details.png), [belegte Einjahreskosten](browser/b-confirmed-one-year-costs.png), [aktive Filter](browser/b-active-filters.png).
- [Kostenoptionen](browser/b-cost-options.png), [ausdrücklich geschätzte Dreijahreskosten](browser/b-estimated-three-year-costs.png).

Die voreingestellte Dreijahresansicht der Basis-Screenshots dokumentiert die realen unvollständigen Verlängerungskosten. Für belegte Gesamtkosten wurde der tatsächlich verfügbare Einjahrestarif ausgewählt. Keine synthetischen Preise wurden für die öffentlichen Screenshots eingesetzt. Alle 22 Ansichten entstanden aus der echten Anwendung in Headless-Chrome und wurden anhand von Layoutmaßen und visuellen Stichproben überprüft.

## Erhalt der Funktionalität

**108 relevante Tests bestanden.** Die acht Kernmodule für Tarife, Berechnung, Geräteadapter, Matching, Filterrelevanz und Commerce sind gegenüber Beginn von 36.5.1 bytegleich. Die Prüfung umfasst 1/3/5 Jahre, kompatible Tarifwahl, echte Vorauszahlungen, unbekannte Verlängerungen, explizite Prognosen, fehlende Preise, die Garmin-Konstellation ohne Pflichtabo, mehrere Filter, numerische Kostensortierung und den bestehenden manuellen Vergleich. Ein Filterbutton bleibt bei fehlenden sinnvollen Optionen verborgen. Aktive Filter bleiben entfernbar. Tastatursteuerung, Fokusführung und die Darstellung ohne JavaScript bestehen weiter.

Auch der zusätzliche Auftrag zum Futterautomaten-Vergleich bleibt erfüllt: zwölf zugehörige Produktseiten abgeglichen, zehn aktuelle Vergleichspreise, ein ausdrücklich früherer Preis und ein Produkt ohne erfundenen Betrag. Die Händlerabrufverfahren und Affiliate-Ziele wurden nicht neu umgebaut.

Der öffentliche Production-Build besteht mit **270 Seiten**. Das Privacy-Gate prüft **6127 Dateien**, ohne Verletzung. H1, Titles, Canonicals, Metaangaben, redaktionelle Quelldokumente, vorhandene Linkziele, Sitemap, Robots und die Inhalte der Strukturdaten bleiben erhalten; normale Bilddatei-Fingerprints können sich bei identischer Quellbild-ID ändern. Die **398 geschützten eingehenden Experiment-Verlinkungen** sind einschließlich mehrfacher Links unverändert. Keine neuen Such-API-Abfragen oder Indexierungsanträge.

Die Datenlücken aus 36.5 bleiben transparent: 14 Geräte, 40 Geräte-Tarif-Zuordnungen beziehungsweise 28 verschiedene Anbieter-Tarife; keine erfundenen Verlängerungspreise oder kostenlosen Zusatzgeräte. Die Darstellung ändert die Datenlage nicht. Vollständige Messwerte, Performance und Release-Dateien stehen in `acceptance.json`, `browser/results.json` und `release-files.json`.

Keine sichtbaren Browserfenster geöffnet. Keine Commits, Pushes oder Deployments. A ist die lokale Arbeitsansicht; B bleibt ein temporäres Designartefakt zur Beurteilung. Keine zusätzliche öffentliche Designvariante veröffentlicht.
