# 36.7 — Zubehörfinder und realer Zubehörkatalog

Der Zubehörfinder ist lokal implementiert: **65 neue Markdown-Produkte, 115 Packungs-/Ausführungsvarianten, 76 bestätigte beziehungsweise belastbar dokumentierte Modellbeziehungen und 31 kontextbezogene Hauptproduktseiten.** Einstieg: [lokaler Zubehörfinder](http://localhost:4321/zubehoer/).

**Technische Funktionsabnahme: PASS. Vollständige gestalterische Abnahme: PARTIAL.** Es wurden **keine neuen Zubehörfotos veröffentlicht**, weil für die identifizierten Aufnahmen keine anwendbare Nutzungserlaubnis belegt werden konnte. Diese Bildlücke wird ausdrücklich nicht als erfüllte Anforderung ausgegeben. Kein Commit, Push oder Deployment.

## Bestand und öffentliche Integration

- Trinkbrunnen: **16** Zubehöridentitäten.
- Futterautomaten: **21**.
- Automatische Katzentoiletten: **9**.
- GPS-Tracker: **12**.
- Katzenklappen: **7**.

Alle 65 Artikel liegen regulär unter `src/content/products/*.md`; JSON-Recherchedateien ersetzen keine Produktdateien. Farben und Packungsgrößen werden innerhalb einer Identität zusammengefasst. Die zwei dokumentierten Drittanbieterprodukte stammen von slofe3d; es wird keine pauschale Gleichwertigkeit mit Originalteilen behauptet. Keine Zubehörscores, Kundensterne oder erfundenen Testnoten.

Das Inventar erfasst **108 veröffentlichte Hauptgeräte**. Für **37** davon bestehen bestätigte Zubehörbeziehungen. **73** Beziehungen sind herstellerbestätigt, **3** anderweitig dokumentiert; **9** sind ausdrücklich bedingt und **2** ausgeschlossen. Fehlende Beziehungen bleiben unbekannt. Die sechs abgedeckten geschützten Hauptproduktseiten erhalten keinen neuen Zubehörblock; dadurch bleiben die Experimentseiten und deren Verlinkung erhalten. Auf den übrigen **31** abgedeckten Hauptproduktseiten wird der Bereich tatsächlich gerendert.

Es entstehen **66 neue öffentliche URLs**: `/zubehoer/` und 65 den bestehenden URL-Konventionen folgende `/produkt/<slug>/`-Routen. Keine kombinatorischen Modell-/Filter-Landingpages und keine indexierbaren Suchparameter. Vollständige URL- und Gerätezuordnung: [coverage.json](coverage.json).

## Bedienung, Kompatibilität und Kosten

Die Suche berücksichtigt Hersteller, Titel, Modell, vorhandene Artikelnummer, Slug und vorhandene alternative Bezeichnungen sowie Schreibvarianten wie „DOG6“. Erst nach Bestätigung des konkreten Geräts wird auf dessen Beziehungen gefiltert. Ein ähnlicher Modellname erzeugt keine Kompatibilität.

Verfügbar sind Geräteauswahl, Zubehörart, Original/Alternative und die zusätzliche Anzeige bedingter Zuordnungen. Voraussetzungen stehen am Produkt; unbekannte und ausgeschlossene Beziehungen erscheinen nach Modellbestätigung nicht als passend. Seriennummern, XS-Cats-/Dogs-Ausführung, Connect-Unterschiede und dokumentierte mechanische Einschränkungen bleiben erhalten. Die Modellauswahl benötigt weder Konto noch neues Tracking oder Browserprofil. Der optionale Bereich „Meine Geräte“ wurde nicht ergänzt.

Die Berechnung verwendet die **bestehende Verbrauchskostenlogik**, ergänzt um gemeinsam genutzte Packungsaufrundung für ein, drei und fünf Jahre. Stückpreis, amortisierter Verbrauch und volle Kaufpackungen bleiben getrennt. Eigener Vorrat mindert Packungskäufe, nicht den dargestellten Verbrauch des Geräts. Unbekannte Mengen, Intervalle, Währungen oder nicht frische Preise führen zu keiner erfundenen Nullrechnung. Versand wird nicht als kostenlos vorausgesetzt.

**Neun Hauptmodelle** erhalten belastbare Teilkosten aus dem neuen Katalog. Sechs davon zeigen diese zusätzlich auf der Hauptproduktseite; die drei geschützten Modelle behalten ihre bisherigen Seiten und sind über den Finder erreichbar. Die Vergleichsdetails greifen auf denselben Katalogadapter zu. Es wird keine vollständige Gerätekostensumme behauptet, solange Pflichtbestandteile und laufende Kosten unvollständig sind. Optionales Reparaturzubehör wird nicht zu regelmäßig verpflichtenden Kosten umgedeutet.

## Bestehender Commerce-Dienst

- **59** Zubehörprodukte besitzen mindestens einen öffentlich nutzbaren frischen EUR-Preis im recherchierten Snapshot. Das ist keine pauschale Lieferbarkeitszusage.
- **24** verlinkbare Affiliate-Angebote verwenden die bereits vorhandenen AWIN-/Amazon-Ziele. Andere Herstellerangebote sind ausdrücklich direkte, provisionsfreie Ziele.
- **41** Zubehörprodukte besitzen eine automatische Quelle im bestehenden Commerce-Dienst; manuell gepflegte Herstellerbeobachtungen bleiben im vorhandenen Admin bearbeitbar.
- Die bestehende globale Warteschlange entdeckt die neuen Produktdateien. Manuelle Zubehörangebote werden nicht an einen unpassenden automatischen Parser geschickt und behalten ihre gespeicherten Werte.
- Der vorhandene Shopify-Handler wurde auf PETKIT EU, Closer Pets und Oneisall EU erweitert. Exakte Varianten-ID, SKU, EUR-Währung und erwarteter Host bleiben verbindlich; kein zweites Aktualisierungssystem.

Alle vier Herstellershops wurden **live und rein lesend** über den bestehenden Handler geprüft. Zusätzlich wurde genau ein neues PETKIT-Zubehörprodukt über `/api/admin/prices/check` mit **drei erfolgreichen Variantenaktualisierungen lokal gespeichert**. Keine pauschale Aktualisierung bestehender Hauptgeräte. Nachweise: [commerce-live.json](commerce-live.json), [admin-commerce-live.json](admin-commerce-live.json).

Der laufende Astro-Hintergrundserver hatte einen veralteten negativen Modulcache nach der Routenumstellung; nach regulärem Neustart liefern neue und bestehende Produktseiten wieder HTTP 200. Der untätige lokale Admin-Dienst wurde zum Laden der erweiterten Commerce-Logik neu gestartet. Gespeicherte Autorisierungen wurden nicht geändert. Finder, Produktseiten und private SEO-Admin-Routen sind erreichbar: [local-services.json](local-services.json).

## Recherche, ASINs und Bilder

**Zwei tatsächliche Varianten-ASINs** sind veröffentlicht: Catit PIXI 3er-Filterpack und Tractive DOG 6 Mint-Gummiklammern im Zweierpack. Fünf konkrete Amazon-Produktseiten wurden erfolgreich abgerufen, deren Bildmetadaten identifiziert und die Zuordnungen überprüft. Widersprüchliche Hersteller-/Modellfelder und nicht ausreichend gesicherte SKU-Zuordnungen wurden nicht übernommen. Die vorhandene Creators-API-Konfiguration und ihr bekannter `AssociateNotEligible`-Status bleiben erhalten; kein neuer API-Verbindungstest, keine CAPTCHA-Umgehung. [Amazon-Nachweise](../../research/accessory-finder-36.7/amazon-identity-evidence.json).

**Bildabdeckung: 0 neue Zubehörfotos.** Für 39 Herstellerkatalog-Produkte sind 167 Bildkandidaten strukturiert erfasst; zusätzlich wurden SKU-Bilder, Amazon-Bildmetadaten, Herstellerseiten, Affiliate-Material und die Tractive-Pressebibliothek geprüft. Die Pressebibliothek enthält keine passenden Fotos der hier erfassten Zubehörteile. Lokal wurde kein verwendbarer freigegebener Zubehörfeed gefunden. Öffentlich erreichbare Fotos und eine Affiliate-Programmteilnahme allein werden nicht als Download-/Weiterverwendungserlaubnis behandelt. Vorhandene Gerätefotos dienen weiterhin der Modellidentifikation. Keine KI-Produktbilder und keine künstlichen Bildplatzhalter.

Konkrete offene Modellfälle sind unter anderem PETKIT RECT gegenüber MAX 2 UVC, N60/Max Pro gegenüber Max Pro 2, regionale SureFlap-Connect-Tunnelangaben, Oneisall 2 l gegenüber 2,2/3,2 l sowie nicht eindeutig aufgeschlüsselte PETLIBRO-Paketmengen. „Monatlich“ wird nicht ohne Kennzeichnung zu einem festen 30-Tage-Herstellerintervall. Einzelne dokumentierte historische Quellen werden als solche übernommen, ohne daraus heutige Händlerpreise abzuleiten.

Die Orientierungszahlen für Brunnen, Toiletten und Klappen wurden deshalb unterschritten: nicht veröffentlichte Hauptgeräte, ungeklärte Revisionen und nicht belegte Zuordnungen wurden ausgeschlossen; Packungen und Farben nicht zur Mengenerhöhung aufgeteilt. Die konkreten Entscheidungen und Bildlücken stehen in [research-decisions.json](../../research/accessory-finder-36.7/research-decisions.json).

## Prüfungen und visuelle Abnahme

**144 relevante Tests bestanden.** Enthalten sind Katalog-/Schema-Validierung aller Produkte, Modellbeziehungen und Ausschlüsse, ASIN-Konflikte, Packungs- und Vorratsgrenzen, unbekannte Kosten, Affiliate-Ziele, gemeinsame Kostenberechnung, Merchant-Refresh, Fehlerisolierung, bestehende Amazon-Preise, GPS-Logik und Privacy-Regeln. Der Production-Build umfasst **336 Seiten**; das finale Privacy-Gate prüft **6311 Dateien**, darunter **389 Textartefakte**, ohne Verstoß.

Der tatsächliche Browser wurde ausschließlich **headless** verwendet: 1440 × 900, 390 × 844 und kleine mobile Breite 320 px, jeweils hell/dunkel. Sechs Finder-Zustände, 16 Produktseitenansichten, alle 65 neuen Zubehörseiten bei 320 px und ein frischer Einstieg ohne JavaScript bestehen. Suche, Modellwechsel, Typ-/Originalfilter, tatsächliche Drittanbieter, Bedingungen, unbekannte Zuordnungen, mehrere Packungen, fehlende Preise, Kaufmengen und Händlerlinks wurden geprüft. Keine Laufzeitfehler, fehlgeschlagenen Ressourcen oder externen Browserabrufe. [Browsernachweis](browser/results.json).

Zusätzlich bestehen die vorhandenen Produktionsregressionen: **18 GPS-Ansichten**, **12 Futterautomaten mit Preis-/Händlerabgleich**, **36 Kategorieansichten** und sechs Kategorieeinstiege ohne JavaScript. Der ältere GPS-Designprototyp-Test 36.5.1 verwendet einen überholten Angebotscontainer-Selektor; für die aktuelle Produktionsoberfläche wurde die passende Regression 36.5.2 verwendet. Die Prototypimplementierung wurde nicht wiederhergestellt.

Repräsentative visuell betrachtete Screenshots:

- [Desktop, dunkel](browser/finder-1440-dark-entry.png).
- [Mobil, ausgewähltes Gerät](browser/finder-390-light-dog6.png).
- [Mobil, bedingte Alternative](browser/finder-390-dark-conditional.png).
- [320 px, Vorrat und Kaufzahlungen](browser/finder-320-light-costs.png).
- [Zubehördetail ohne erfundenen Preis](browser/catit-pixi-trinkbrunnenfilter-1440-light.png).

Die visuelle Prüfung führte zu konkreten Korrekturen: Dunkelmodus-Kaufbuttons, kompakter bestätigter Gerätebereich auf Mobilgeräten, Entfernung doppelter Texte/Artikelnummern und Reservierung des Steuerungsbereichs vor JavaScript-Initialisierung. Die fehlenden echten Zubehörfotos bleiben eine sichtbare gestalterische Einschränkung.

Mobile Lighthouse-Labormessung: Finder **100 Performance / 100 Accessibility**, LCP etwa **1,21 s**, **CLS 0**, TBT 0. Die exemplarische Zubehörseite erreicht ebenfalls **100/100**, CLS 0. Die bestehende Dockstream-2-Hauptproduktseite bleibt bei **99 Performance / 93 Accessibility**, LCP etwa **1,96 s**, CLS 0; vorher 99/93 und etwa 1,97 s. Der vorhandene Accessibility-Wert der Hauptproduktseite ist damit kein neuer Zubehörfehler. Einzelmessungen unter lokalen Laborbedingungen, keine Feld-Core-Web-Vitals. [Performance-Nachweis](performance.json).

## Bestandsschutz und Gruppenstatus

Der Vergleich gegen den gesicherten abgeschlossenen 36.6-Build erhält alle **270 bisherigen Seiten**, Metadaten, Canonicals, H1 und strukturierten Daten. Bilddateinamen können durch Astro-Fingerprints abweichen; Quelle und Verfügbarkeit wurden normalisiert geprüft. Bestehende Inhaltsdateien und interne Links bleiben erhalten. Die Experiment-Verlinkung bleibt exakt bei **398 vor und nach der Erweiterung**. Alle 66 neuen Sitemap-URLs sind beabsichtigt, ohne defekte neue interne Links oder erfundene Bewertungsdaten. [Bestandsschutz](protection.json).

Sechs geschützte Geschäftslogikmodule einschließlich GPS-, Abo-, Matching- und Angebotsauflösung sind unverändert. Die zwei beabsichtigten Commerce-Änderungen sind separat ausgewiesen und getestet: Herstellerquellen sowie Behandlung manueller Zubehörangebote. Keine Änderung an Google-Authentifizierung, Indexierungsmonitoring, Hauptproduktbewertungen, globalem Header oder Startseiten-Hero. [Geschäftslogik-Abgleich](business-protection.json).

- **Gruppe A – PASS:** Schema, Kompatibilitätsmodell, Finder, gemeinsame Darstellung und Validierung.
- **Gruppe B – PARTIAL:** 16 echte Brunnen-Zubehörprodukte und Filterkosten funktionsfähig; Fotoabdeckung offen, ASIN-Abdeckung begrenzt.
- **Gruppe C – PARTIAL:** 30 echte Futterautomaten-/Toilettenartikel; belegte Teilkosten integriert, offene Paketmengen/Intervalle bleiben unbekannt; Fotoabdeckung offen.
- **Gruppe D – PARTIAL:** 19 echte GPS-/Klappenartikel; Generationen, Seriennummern und Bedingungen umgesetzt; Fotoabdeckung offen.
- **Gruppe E – PASS für Funktion/Technik:** öffentliche Integration, Commerce, URLs, Bestandsschutz und technische Browserabnahme. Die uneingeschränkte gestalterische Gesamtfreigabe bleibt wegen der Bildlücke offen.

Die Entwicklung bleibt lokal. [Maschinenlesbarer Abschluss](acceptance.json) und [Dateimanifest](release-files.json). Bereits vor 36.7 vorhandene Änderungen aus 36.6 und parallele Änderungen wurden nicht zurückgesetzt.
