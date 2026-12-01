# 36.9 · Integrierte Veröffentlichungsabnahme

**Entscheidung am 01.12.2026: READY WITH KNOWN ISSUES.** Der integrierte lokale Stand ist für eine freizugebende Veröffentlichung vorbereitet. Kein nachgewiesener verbleibender öffentlicher Funktionsblocker. Die vollständige historische Testsuite ist ausdrücklich **nicht grün**. Externe Händler, aktuelle Indexierung und bestehende Cloudflare-Deployments wurden auftragsgemäß nicht neu abgefragt.

Kein Commit, Push, Deployment oder Indexierungsantrag. Keine sichtbaren Browserfenster, neuen Zugangsdaten, API-Abfragen oder kostenpflichtigen Dienste. Vorhandene parallele Änderungen erhalten.

## Finaler Bestand und Empfehlung

**351 HTML-Seiten, davon 347 indexierbar und in der Sitemap**: unter anderem 108 Hauptproduktseiten und 65 Zubehörseiten. Die übrigen vier HTML-Seiten sind die 404-Seite und drei bewusst zurückgestellte Zubehörseiten. Gegenüber dem Stand vor 36.7/36.8A bestehen **81 zusätzliche erreichbare Routen**: Zubehörfinder, 65 Zubehörartikel, 15 Ratgeber. Davon sind 78 neu indexierbar. [Alle neuen URLs samt Auffindbarkeit](new-public-urls.json), [gesamter gerenderter Bestand](public-pages.json).

- **A · Design, Navigation, Bewertungen: READY.** Kompakter globaler Header, Full-Bleed-Hero, Hell/Dunkel, mobile Navigation und vorhandene redaktionelle Bewertung funktionieren gemeinsam. Keine Scores oder Bewertungsgewichtung verändert.
- **B · Interaktive Produktvergleiche: READY WITH KNOWN ISSUES.** Futterautomaten, GPS, Brunnen, Klappen, Kameras und Toiletten funktionsfähig. Mindestanzahlregel, Filter und Kosten-/Tarifinteraktionen bestehen. Begrenzte Tarif-/Preisbelege bleiben begrenzt; unbekannte Kosten sind keine Nullwerte.
- **C · Zubehörfinder und Katalog: READY WITH KNOWN ISSUES.** 15 eigenständige Produktseiten mit Bild, 47 nützliche Katalogseiten mit gestalterischen Einschränkungen; drei inhaltlich schwache Einträge vor eigenständiger Indexierung verbessern. 50 Bilder fehlen, allein kein Ausschlussgrund. Keine uneingeschränkte Kompatibilität aus bedingten Relationen abgeleitet.
- **D · Evergreen und Rechner: READY.** Alle 15 neuen Artikel vollständig geprüft und konkret verbessert. Vier Rechenhilfen und zwei native Diagnosebäume bestehen, auch im geprüften Verhalten ohne JavaScript. Keine neuen Konkurrenz-URLs für Futtermenge oder Portionskalibrierung.
- **E · Commerce und Privacy: READY WITH KNOWN ISSUES.** Bestehende Amazon-Preise und Aktualisierungsweg erhalten; finale lokale Artefaktprüfung sauber. Händler-Livebestätigung, bekannte Creators-Katalogberechtigung und alte Hosting-Artefakte bleiben separat offen.

**Drei zurückgestellte Indexierungsfälle:** Cat-Mate-Ersatznapf 952, PETKIT Crystal Litter Set, PETLIBRO Polar Stainless Steel Food Bowl 2. Kombination aus offenem Lieferumfang/Packung, fehlender nutzbarer Kaufoption und geringem eigenständigen Inhalt. Jetzt `noindex`, nicht in der Sitemap, weiter als Katalogeintrag erreichbar. Vor aktiver eigenständiger SEO-Veröffentlichung konkrete Ausführung, Menge und Beschaffung ergänzen. Keine Daten erfunden. [Einzelbegründungen und sämtliche 65 Prüfungen](accessory-review.md), [vollständige Felder/Quellen/Varianten](accessory-review.json).

## Konkrete Korrekturen

- Öffentlichen Platzhalter-Alttext der Furbo-Katzenkamera durch die Beschreibung des vorhandenen echten Bildes ersetzt. Der betreffende Leakage-Test besteht anschließend.
- Zweite leere H1 in der Kaufberatung zu einer sinnvollen H2 korrigiert; die bestehende H1 bleibt erhalten.
- Startseiten-Abschlussbutton und kleine Beschriftung mit ausreichendem Kontrast in beiden Themes versehen. Verkürzende `aria-label` an Vergleichskarten entfernt, damit der sichtbare Linkinhalt den zugänglichen Namen bildet.
- Alle 15 austauschbaren Diagrammunterschriften durch individuelle Erklärungen ersetzt; einzelne interne Formulierungen entfernt und das Ladeverfahren für DOG 6/DOG 6 XL/CAT 6 Mini konkretisiert. Keine Artikel künstlich verlängert. Zwei Zubehörtexte von interner Bestands-/Quellensprache bereinigt.
- Drei oben genannte schwache Seiten gezielt aus Indexierung/Sitemap genommen, ohne Finder oder URLs zu entfernen.

[Redaktionelle Einzelabnahme aller 15 Artikel](editorial-review.md). Fachprüfung gegen vorhandene Primärquellenbelege und modellbezogene Aussagen; keine erneute externe Quellenrecherche. Bestehende erfolgreiche Ratgeber nicht umgeschrieben.

## Tests, Build und Browser

- **Vollständige Workspace-Suite genau einmal:** 1.465 Tests, **1.418 PASS / 47 FAIL**. PfotenTechnik 1.439/1.392/47, affiliate-core 26/26/0; Workspace ohne Testskript übersprungen. [Unverändertes Rohprotokoll](full-workspace-tests.log).
- **Einordnung sämtlicher 47 Fehler:** 17 bereits namentlich dokumentierte historische Konflikte; 29 abweichende Routing-/Katalog-/Preis-/Fixture-/Messbaseline-Verträge; ein echter öffentlicher Platzhalterfehler, hier behoben und gezielt nachgeprüft. Die 30 neu gegenüber dem alten Bericht beobachteten Fehlernamen werden ausdrücklich nicht pauschal als historisch bezeichnet. [Einzelbelege je Test](full-suite-analysis.json).
- **153 relevante gezielte Tests PASS**, zusätzlich **5 Startseitentests PASS** nach der Accessibility-Korrektur. Keine bestehenden Tests abgeschwächt oder historischen Berichte umgeschrieben. Kein zweiter kompletter Lauf und keine Behauptung, die vollständige Suite sei inzwischen grün. [Gezielte Tests](targeted-tests.log), [Startseite](home-tests.log).
- **Finaler Production-Build PASS: 351 Seiten.** [Finales Buildprotokoll](release-build-final.log). **Privacy-Gate PASS: 6.462 Dateien, 465 Textdateien, null Verstöße.** Keine ausgelieferten Admin-Routen, privaten Analyse-/Monitoring-Artefakte, Credentials oder Fixtures laut vorhandenem Gate. [Finales Ergebnis](privacy-gate.json).
- **88 integrierte Ansichten und 32 komplette Nutzerwege PASS**, Desktop/Mobil und Hell/Dunkel, zusätzliche 320-px-Stichproben. Alle acht geforderten Wege werden tatsächlich geklickt; Händlerübergänge enden am geprüften externen Link, ohne Shop-Liveabruf. [Browsernachweis](browser/results.json).
- **Alle 15 Artikel: 90 Ansichten + 24 Rechnerzustände PASS**, vier frische Prüfungen ohne JavaScript und zwei native Diagnosebäume. [Nachweis](editorial/browser/results.json).
- **Alle 65 Zubehörseiten im 320-px-Durchlauf PASS**, dazu sechs Finder- und 16 Produktansichten, Hell/Dunkel und Verhalten ohne JavaScript. [Nachweis](accessories/browser/results.json).
- **Finale komplette Startseite: 16 Ansichten 320–1920 px, Hell/Dunkel, null gemeldete WCAG-Verstöße**, zusätzlich zwei Prüfungen mit 200 % Hero-Schrift. [Nachweis](home-accessibility-final/results.json).

## Commerce und Betriebskosten

**469 öffentliche Kauf-Linkvorkommen** inklusive Zubehör-Angebotstabellen geprüft: HTTPS, sichere neue Tabs, notwendige direkte Amazon-Trackingparameter; keine lokalen Linkregel-Verstöße. Gespeicherte Shortlink-Zuordnung bleibt lokale Evidenz, kein neuer Nachweis der realen Weiterleitung. **71 bezifferte Vergleichsangebote/Primärpreise stimmen mit den Produktseiten überein**, einschließlich gleicher Händler-/Varianten-Ziele; nur platzierungsabhängiger Awin-`clickref` wird beim Vergleich ignoriert. Keine doppelten Angebotsziele innerhalb eines Vergleichsprodukts. [Linkliste](merchant-links.json), [Preisvergleich](price-consistency.json).

Alle 65 Zubehörartikel einzeln beurteilt: 59 mit beziffertem frischem Bestandsangebot, 60 mit nutzbarer Kaufoption, 14 mit Affiliate-Angebot. Preis ist kein Lieferbarkeitsnachweis; unbekannter Versand bleibt offen. Fehlende Packungsmenge, Hersteller-SKU oder belastbare ASIN bleiben unbekannt. Interne Schlüssel wie `black`/`magnetic` sind keine Herstellerartikelnummern.

Zubehörzuordnungen zu **37 veröffentlichten Hauptgeräten**, davon **31 mit sichtbarem Produktseiten-Kontext**. Die sechs anderen sind geschützte Experimentseiten und bleiben unverändert; ihr Zubehör ist im Finder erreichbar. Für neun Modelle sind bestehende belegte Nachkaufkosten berechenbar, sechs davon zusätzlich direkt im Produktkontext. Die drei übrigen gehören ebenfalls zum geschützten Bestand. Trinkbrunnenfilter, Automaten-Trockenmittel, Toiletten-Verbrauchsmaterial sowie Tracker-/Klappen-Ersatzteile sind modellgenau zugänglich. Ohne Preis, Menge und Intervall keine erfundenen jährlichen Pflichtkosten. Packungskäufe und Verbrauchsanteile sind getrennt; keine Teilsumme wird vollständige Gerätekosten genannt. [Modelle, Ausnahmen und vorhandene Angebote](commerce-and-costs.json).

**Verbleibende konkrete Commerce-Risiken:** HTML-Amazonquelle hängt von Seitenstruktur, Buybox, ASIN und EUR-Erkennung ab; CAPTCHA/HTTP-Fehler/Mehrdeutigkeit bestätigen keinen Preis. Vorhandene Datierungen bleiben unverändert, historische Beträge sind keine aktuellen Budgetwerte. Nutzungsbedingungen/Programmberechtigung sind nicht neu extern bestätigt; technische Funktion ist keine solche Bestätigung. Creators-Katalogzugriff zuletzt `AssociateNotEligible`, hier kein neuer Probeabruf. Der öffentliche Stand ist statisch: ein lokaler Admin-Sync allein aktualisiert kein Cloudflare-Deployment. Vorhandene Preise wurden nicht pauschal entfernt.

## SEO-Schutz und Nachfrage

**49 Gewinner-URLs und 20 Experimentseiten, 66 unterschiedliche URLs:** Title, H1, Beschreibung, Canonical und Robots unverändert gegenüber dem gesicherten integrierten Vorbestand. **Alle geschützten Linkbeziehungen einschließlich Mehrfachlinks exakt erhalten: 398 → 398.** Robots-Datei unverändert. Alle 81 neuen Routen existieren und besitzen eingehende interne Links; keine neue verwaiste Route, kein defektes internes Ziel oder fehlendes referenziertes Asset. 347 indexierbare HTML-Seiten entsprechen der Sitemap, keine doppelten Canonicals. Strukturierte Daten syntaktisch gültig; Hauptinhalte serverseitig vorhanden. Browserfilter erzeugen keine zusätzlichen HTML-/Sitemap-URLs. [Finaler Schutzbeleg](final-proof.json), [Inventar](public-inventory.json).

Neue Ratgeber werden im Wissenshub und gezielt thematisch erschlossen; keine pauschale automatische Empfehlung auf allen Altseiten. E03/E07 verwenden bestehende URLs. Inhaltliche Aufgabenabgrenzung pro Artikel im Einzelbericht. Hosting-Redirects und aktuelle externe HTTP-/Indexierungszustände sind keine lokale Beweisaussage.

- **Bing:** vorhandener Import vom 30.11.2026, Tagesübersicht 30.08.–28.11.2026: 150 Klicks/4.678 Impressionen. Seitenexport separat: 149 Klicks/2.724 Impressionen; Keywordexport separat: 149/1.413. Unterschiedliche Aggregationen nicht vermischen. `/futtermenge-katze/` trägt im Seitenexport 36 Klicks/1.048 Impressionen und bleibt geschützt.
- **Google:** vorhandener lokaler GSC-Stand, erzeugt 30.11.2026: 01.09.–29.11.2026 0 Klicks/60 Impressionen; Zwölfmonatsfenster separat 20/790. Keine neuen Google- oder Bing-Abfragen, keine Behauptung neuer Indexierungsnachweise.

Quelle: [bestehende getrennte Messbaseline](../growth-36.2/measurement-baseline.json). Noch kein belegter Veröffentlichungszeitpunkt dieser Erweiterung, deshalb keine kausale Traffic-/Conversion-Erfolgsbewertung. `publicationPending` und Kohortenzeitpunkte bleiben bis tatsächlicher Veröffentlichung erhalten.

## Performance und Sichtprüfung

Lighthouse 13.6.0, lokale Einzelmessungen mit gleicher simulierter Netzwerk-/CPU-Drosselung und getrennten mobilen/Desktop-Viewports. **Mobile Scores:** Startseite 100, Futtervergleich 98, GPS 98, Stromratgeber 100. **Desktop:** 89/79/81/92. LCP insgesamt **1,21–2,25 s**, CLS **0–0,0064**, TBT durchgehend **0 ms**; Accessibility in diesen finalen Messungen jeweils 100. Desktop-Vergleiche bieten noch Optimierungspotenzial, ohne beobachteten Layout-/Interaktionsblocker. Keine Feld-Core-Web-Vitals oder pauschale Performancegarantie. [Messwerte und Drosselung](performance.json).

260 tatsächliche Screenshots im Aufgabenverzeichnis; repräsentative Ansichten wurden visuell betrachtet. Einheitliche Typografie/Themeflächen und klare Kaufaktionen, keine beobachteten Überlagerungen oder kaputten Bilder. Fehlende 50 Zubehörmotive bleiben sichtbare gestalterische Einschränkung; kein erfundenes Ersatzfoto. Bestehende große Hub-/Ratgeberköpfe sind keine erneute Designiteration in 36.9.

[Startseite mobil dunkel](home-accessibility-final/390-dark.png) · [GPS Desktop](browser/_vergleiche_beste-gps-tracker-fuer-hunde_1440-light.png) · [Klappen mobil](browser/_vergleiche_beste-mikrochip-katzenklappen_390-light.png) · [Hauptprodukt mobil dunkel](browser/_produkt_tractive-dog-6_390-dark.png) · [Finder dunkel](browser/_zubehoer_1440-dark.png) · [Zubehör](browser/_produkt_catit-pixi-trinkbrunnenfilter_1440-light.png) · [Wissenshub](browser/_wissen_1440-light.png) · [Diagramm mobil](editorial/browser/katzentrinkbrunnen-stromverbrauch-390-light-diagram.png) · [Rechner dunkel](editorial/browser/tool-ownership-390-dark.png) · [Kaufberatung](browser/_kaufberatung_390-light.png) · [Methodik](browser/_so-bewerten-wir_1440-dark.png).

## Tatsächliche Paketabhängigkeiten und Freigabegrenze

**Empfehlung: einen vollständigen atomaren Public-Build veröffentlichen, keine Teilmenge generierter HTML-Dateien mischen.** A liefert gemeinsame Navigation/Bewertung für B und Produktseiten. B importiert dieselbe Commerce-Auflösung (E) sowie Zubehör-/Verbrauchskostenadapter (C). C nutzt gemeinsamen Content-Registry-/Schema-/Produkt-Router sowie Affiliate-/Commerce-Helfer (E). D nutzt gemeinsame Ratgeberdarstellung und bestehende Kostenengine; das Luma-Beispiel hängt zusätzlich am Zubehörkatalog (C). E ist als Public-Privacy-Gate für alle Gruppen erforderlich. Die Importe sind im aktuellen Quellstand vorhanden, keine hypothetischen Paketgrenzen.

D kann redaktionell unabhängig freigegeben werden; eine technisch isolierte Dateiauswahl würde jedoch gemeinsame Quellen und Assets mitnehmen müssen. Fehlende Zubehörbilder erfordern kein Zurückhalten der hochwertigen Ratgeber. Für eine solche Teilveröffentlichung wäre ein sauber neu gebauter Quellstand nötig, kein manuelles Weglassen von Dateien aus diesem Build. Kein solcher Umbau oder Cherry-Pick hier vorgenommen.

**Verbleibende Freigabeschritte:** Veröffentlichung ausdrücklich genehmigen lassen; nachfolgend reale Host-/Redirect-/Cache-/Privacy-Prüfungen durchführen und alte Cloudflare-Deployments anhand tatsächlicher IDs kontrollieren. [Konkrete Live- und Cleanup-Liste](live-checks.md). Alte Deployments wurden weder gelöscht noch für sicher erklärt. Ein dort tatsächlich bestätigtes Privacy-Leck wäre vor Freigabe zu sperren.

[Maschinenlesbare Entscheidung](acceptance.json) · [Dateimanifest und 36.9-Abgrenzung](release-files.json). Das Manifest dient der Prüfung; Recherche-/QA-/Credential-Verzeichnisse sind keine öffentlichen Upload-Artefakte.
