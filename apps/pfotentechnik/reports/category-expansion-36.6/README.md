# Kategorieerweiterung und individuelle Kaufentscheidung

36.6 ist auf dem lokalen Production Build implementiert und abgenommen. **Trinkbrunnen, automatische Katzentoiletten, elektronische Katzenklappen und Haustierkameras: jeweils LOCAL ACCEPTANCE PASS.** Keine Veröffentlichung. [Maschinenlesbarer Abschluss](acceptance.json).

Die Erweiterung verwendet dieselben Produktkarten, Bewertungen, Filter, Wünsche, Vergleichsauswahl und Händlerübergänge wie die bestehende Plattform. Die kompakte Layoutarchitektur aus 36.5.2 gilt für alle vier Produktwelten und beide Themes. Keine neuen Designvarianten, Adminoberflächen, Produktdatenbanken oder indexierbaren Filterseiten.

## Integrierter Bestand und URLs

Der veröffentlichte Katalog enthält 27 Trinkbrunnen, elf automatische Katzentoiletten, zehn Katzenklappen beziehungsweise zugehörige Module und acht Kameras. Die bestehenden redaktionellen Vergleichsauswahlen wurden übernommen. Insgesamt sind **41 unterschiedliche Vergleichsprodukte** interaktiv integriert, davon **31 mit aktuellem EUR-Preis und 38 mit Händlerlink**. Zum Bestand zählt das bereits vorhandene ZeroMOUSE-Nachrüstmodul; es wird ausdrücklich als Zubehör für eine vorhandene kompatible Klappe gekennzeichnet.

- [Katzentrinkbrunnen](http://localhost:4321/vergleiche/beste-trinkbrunnen-fuer-katzen/): 13 interaktive Produkte, zwölf aktuelle Preise.
- [Hundetrinkbrunnen](http://localhost:4321/vergleiche/beste-trinkbrunnen-fuer-hunde/): fünf interaktive Produkte, drei aktuelle Preise.
- [Automatische Katzentoiletten](http://localhost:4321/vergleiche/beste-automatische-katzentoiletten/): zehn Produkte, fünf aktuelle Preise.
- [Mikrochip-Katzenklappen](http://localhost:4321/vergleiche/beste-mikrochip-katzenklappen/): acht Produkte, sieben aktuelle Preise.
- [Klappen mit App und Beuteerkennung](http://localhost:4321/vergleiche/katzenklappen-mit-app-und-beuteerkennung/): fünf Produkte einschließlich des Nachrüstmoduls, fünf aktuelle Preise.
- [Haustierkameras](http://localhost:4321/vergleiche/beste-haustierkameras/): sechs Produkte, vier aktuelle Preise.

Die beiden geschützten Brunnenmodelle PETKIT Eversweet Solo 2 und oneisall 3,5L bleiben in der unveränderten redaktionellen Referenzdarstellung. Zusätzliche Karten und zusätzliche Links zu diesen Experimentprodukten werden vermieden. Andere veröffentlichte Katalogprodukte wurden nicht allein für größere Listen in die Vergleiche aufgenommen.

Die Zahlen der einzelnen Seiten überschneiden sich. [coverage.json](coverage.json) zählt Modellidentitäten eindeutig und liest die tatsächlichen SSR-Payloads des Builds. [inventory.json](inventory.json) enthält den kompakten Implementierungsbestand, technische Felder, bestehende Ratgeber, Bewertungen und die lokal vorhandenen Traffic-Snapshots.

## Produktspezifische Entscheidungshilfen

**Trinkbrunnen:** Akkubetrieb und kabellose Pumpe sind getrennte Anforderungen. Weitere dokumentierte Kriterien sind entnehmbare Pumpe, Spülmaschinenfreigaben für einzelne Teile, Abschaltung bei Wassermangel und Mindestvolumen. Trinkflächenmaterial wird nur innerhalb des tatsächlich belegten Bauteilbezugs beschrieben. Details zeigen Wasserführung, Reinigung, Filterintervalle, Pumpenpflege und vorhandene Geräuschangaben. Bestehende Reinigungs- und Filterratgeber sind verlinkt. Keine erfundenen Reinigungszeiten oder Hygieneversprechen.

**Katzentoiletten:** Verbindliche Streuanforderungen nutzen die vorhandene strukturierte Kompatibilität. Bedingt geeignete Streu erfüllt keine harte Anforderung. Mehrkatzen-Eignung wird nur bei positiver Dokumentation berücksichtigt. Gewichts- und Altersbedingungen bleiben direkt in den Karten erkennbar. Sensorik, mechanische Grenzen, Einstiegsmaße, Verbrauchsmaterial und Bedienung stehen in den Details; daraus wird keine Sicherheitsgarantie abgeleitet. Der individuelle Platzcheck berücksichtigt nur explizit nach Breite, Tiefe und Höhe bezeichnete Außenmaße. Aktuell reicht die Datenlage dafür beim Litter-Robot 4; unbeschriftete Zahlentripel werden nicht geraten. Der Check warnt bei Überschreitung und verspricht bei passenden Außenmaßen keine Einbau- oder Wartungsfreiheit.

**Katzenklappen:** Filter unterscheiden implantierten Mikrochip, herstellerspezifischen Halsbandtag, dokumentierte Einbaumaterialien und Betrieb ohne zusätzlichen Hub. Chipstandards, Durchgang, Richtungsrechte, Ausschnitt, Hub und Zubehörbedingungen werden vertieft dargestellt. Die Einbaukriterien sind Dokumentationsmerkmale, keine pauschalen Kompatibilitäts- oder Montagezusagen. Ein erforderlicher App-Hub wird nicht stillschweigend in den Gerätepreis eingerechnet.

**Kameras:** Lokale Speicherung, dokumentierte Nachtsicht und Zwei-Wege-Audio unterscheiden die vorhandenen Modelle. Kostenlose Grundfunktionen und Bezahldienste bleiben getrennt. Dokumentierte Tarife tragen ihren Recherchestand; sie sind keine neuen Preisbestätigungen. Lokaler Speicher belegt weder vollständigen Offlinebetrieb noch kostenlose Aufzeichnung aller Funktionen. Datenschutzangaben der Hersteller werden nicht zu einer eigenen rechtlichen Bestätigung aufgewertet.

Die tatsächlich angebotenen Filter stehen mit Trefferzahlen je URL in `coverage.json`. Ein Filter bleibt nur sichtbar, wenn er die Auswahl verändert und mindestens zwei Modelle übrig lässt. Deshalb fehlen beispielsweise die Zeitsteuerung mit nur einer positiven Modellzuordnung oder redundante Kriterien, die sämtliche Modelle erfüllen. Aktive Filter bleiben entfernbar. Wünsche nutzen dieselben Kriterien und verändern nur die Eignungssortierung. Der redaktionelle Score bleibt unverändert auf 0–100; keine künstlichen Eignungsprozente.

## Kosten und Datenlücken

**Bestätigte vollständige Gesamtkosten: derzeit null.** Für keines der 41 Modelle liegt in den übernommenen Daten eine ausreichend vollständige, aktuell bezifferte Kombination aller notwendigen Verbrauchsmaterialien, Zusatzkomponenten und Betriebskosten vor. Auch eine belastbare aktuelle EUR-Jahreskostenspanne für Filter lässt sich mit der bestehenden strengen Verbrauchsmateriallogik hier nicht automatisch darstellen. Fehlende Werte werden nicht zu null und nicht zu günstigen Gesamtsummen.

Jede Karte bietet innerhalb ihrer Details den vorhandenen Gesamtkostenrechner für ein, drei oder fünf Jahre an. Eigene Angaben zu Gerätepreis, zusätzlichen Einmalkomponenten, Verbrauchsmaterial, Batterien, Ersatzteilen, Dienst und Strom ergeben ausdrücklich eine **Modellrechnung**. Leere Felder bleiben offen; eine vollständige eigene Modellrechnung ist keine bestätigte Händler-Gesamtsumme. Die Rechnungen verändern weder Händlerpreise noch Sortierung oder strukturierte Daten. Optionale Dienste werden nur nach der bestehenden Logik behandelt und die Annahmen im Ergebnis genannt.

Die priorisierten Recherchefelder sind:

- Vollständige Pflichtverbrauchsmaterial- und Zubehörinventare sowie frische EUR-Packpreise, Packgrößen und exakte Kompatibilität: Voraussetzung für bestätigte TCO und belastbare Betriebskostenfilter.
- Eindeutig bezeichnete Außenmaße und notwendige Freiräume bei Katzentoiletten: Voraussetzung für eine verlässliche gemeinsame Stellflächen-Eingrenzung.
- Konkrete Hub-, Adapter- und Tunnelidentitäten sowie Bundle-Inhalte: Voraussetzung für vollständige Einbaukosten und den späteren Zubehörfinder.
- Teilweise fehlende Angaben zu Trinkflächen, Pumpenzugang, bauteilbezogener Spülmaschinenfreigabe und Kamera-Offlinefunktionen: Unbekanntes erfüllt keine harte Anforderung.

Vorhandene exakte Verbrauchsmaterial-Kompatibilitäten und dokumentierte Ersatzteile werden mit Modellidentität, Bauteilidentität, Anforderung und Herkunft in der Adapterstruktur bereitgestellt. Aus ähnlichen Namen entstehen keine Beziehungen. Bestehende GPS- und Futterautomaten-Datenmodelle bleiben erhalten. Keine neuen Zubehörseiten und keine zweite Datenbank.

## Traffic und Bestandsschutz

Verwendet wurden ausschließlich vorhandene lokale Bing- und GSC-Dashboards. Bing umfasst 30. August bis 28. November 2026; GSC umfasst 23. bis 29. November 2026. Die Perioden sind nicht direkt vergleichbar. Die zugeordneten Bing-Zeilen für Produkte, Vergleiche und vorhandene Ratgeber enthalten 19 Klicks für Trinkbrunnen, 16 für Katzenklappen, fünf für Katzentoiletten und keine positive Klickzeile für Kameras. Fehlende Exportzeilen sind kein Nachweis für null tatsächlichen Traffic. Diese Beobachtung ergänzt die Implementierungspriorisierung; sie ist keine neue SEO-Gesamtprüfung.

[protection.json](protection.json) bestätigt für alle 270 Seiten unveränderte H1, Titles, Canonicals, Meta-Descriptions, Robots-Meta und strukturierte Daten, keine verlorenen bestehenden Linkziele und keine defekten neu hinzugefügten internen Links. Content-Dokumente, Sitemap und Robots sind unverändert. Die geschützten Experiment-Verlinkungen bleiben exakt bei **398 vor und nach der Änderung**. Build-Bildnamen dürfen sich nur bei identischem Quellhash und vorhandener Ausgabedatei unterscheiden.

Die acht bestehenden Berechnungs-, Matching-, Relevanz- und Commerce-Module sind bytegleich zum bisherigen Stand. [Nachweis](business-preservation.json). Amazon-Creators-API, Händlerabrufverfahren, OAuth und Zugangsdaten wurden nicht verändert. Historische Preise bleiben als historische Werte mit Datum gekennzeichnet.

## Browserabnahme und Screenshots

**36 echte Ansichten:** sechs URLs bei 320, 390 und 1440 Pixeln, jeweils hell und dunkel. Geprüft wurden Geometrie, Theme-Parität, Filter, Wünsche, Sortierung, Vergleichsdialog, geöffnete Details, Händlerziele und vollständige beziehungsweise unvollständige eigene Kostenmodelle. **Alle sechs Routen** wurden zusätzlich ohne JavaScript geprüft. [Ergebnisse](browser/results.json).

**Sechs weitere Interaktionsprüfungen** bestätigen tatsächliche Produktdetailnavigation, Preissortierung mit unbekannten Werten am Ende, Begründungen, Bildpriorität und die positiven, negativen und unbekannten Zustände des Platzchecks. [Ergebnisse](interactions/results.json).

**24 getrennte Testfixtures** verwenden tatsächliches Markup und Production-CSS mit synthetischen langen Namen, fehlenden Eigenschaften, fehlenden Preisen und fehlendem Händlerziel. Keine Testprodukte oder Testrouten wurden veröffentlicht. [Ergebnisse](fixtures/results.json).

- Trinkbrunnen: [Desktop hell](browser/beste-trinkbrunnen-fuer-katzen-1440-light-closed.png), [Mobil dunkel](browser/beste-trinkbrunnen-fuer-katzen-390-dark-closed.png).
- Katzentoiletten: [Desktop hell](browser/beste-automatische-katzentoiletten-1440-light-closed.png), [Mobil dunkel](browser/beste-automatische-katzentoiletten-390-dark-closed.png).
- Katzenklappen: [Desktop dunkel](browser/beste-mikrochip-katzenklappen-1440-dark-closed.png), [Mobile Details hell](browser/beste-mikrochip-katzenklappen-390-light-details.png).
- Kameras: [Mobil hell](browser/beste-haustierkameras-390-light-closed.png), [Desktopdetails dunkel](browser/beste-haustierkameras-1440-dark-details.png).

Alle 72 regulären Screenshots liegen im Verzeichnis `browser`. Repräsentative Ansichten aller vier Produktwelten wurden visuell betrachtet. Desktop beginnt die erste Karte bei rund 306 Pixeln; geschlossene Karten liegen bei rund 294 Pixeln, die erste Kamerakarte bei 313 Pixeln. Mobile Kaufaktionen sind sichtbar und überdecken keine Preise. Details nutzen die volle Kartenbreite.

## Tests und Performance

**123 relevante Tests bestanden.** Zusätzlich bestehen die 18 GPS-Regressionsansichten sowie der Preis- und Händlerabgleich aller zwölf Futterautomaten samt Produktseiten. Die vorherigen Verbesserungen bleiben erhalten. Der öffentliche Production Build besteht mit 270 Seiten; das finale Privacy-Gate prüft 6244 Dateien, davon 322 Textartefakte, ohne Verstoß. Nachweise unter `checks`.

Die vier repräsentativen mobilen Lighthouse-Messungen nutzen jeweils frisches Headless-Chrome, dieselbe simulierte Drosselung und lokal ausgelieferte gzip-Dateien. Gegenüber dem unveränderten Ausgangs-Build:

- Trinkbrunnen: Performance 99 → 98, Accessibility 96 → 100, LCP 1,810 → 1,805 Sekunden.
- Katzentoiletten: Performance 99 → 98, Accessibility 96 → 100, LCP 1,809 → 1,804 Sekunden.
- Katzenklappen: Performance 99 → 99, Accessibility 96 → 100, LCP 1,809 → 1,658 Sekunden.
- Kameras: Performance 99 → 100, Accessibility 96 → 100, LCP 1,810 → 1,504 Sekunden.

CLS nach der Erweiterung liegt zwischen 0,0020 und 0,0032; TBT liegt bei 0–9 Millisekunden. Keine Laufzeitfehler. Die kleinen Performance-Punktabweichungen werden nicht als Verbesserung ausgegeben; die gemessenen Ladezeiten und Layoutverschiebungen bleiben im guten Bereich. Rohmessungen unter `lab/before` und `lab/after`. Dies sind Labormessungen, keine öffentlichen Felddaten.

**Release-Status aller vier Gruppen: IMPLEMENTATION READY PASS und LOCAL BROWSER VERIFIED PASS.** Verbleibende Datenlücken sind transparent begrenzte Funktionen, insbesondere keine bestätigte vollständige TCO. Die Seite auf dem bestehenden lokalen Service unter Port 4321 antwortet mit HTTP 200. Keine Commits, Pushes oder Deployments.
