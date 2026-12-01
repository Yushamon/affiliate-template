# 36.8A — Evergreen Content Expansion & Editorial Image Quality

**Lokale Abnahme: PASS. Nicht veröffentlicht. Keine Commits, Pushes, Deployments oder Indexierungsanträge.**

## Tatsächlich umgesetzt

15 vollständige neue öffentliche Markdown-Ratgeber in der bestehenden Knowledge-/Premium-Block-Architektur. Zwei gleichwertig abgedeckte Themen erhalten gezielte lokale Rechner auf der vorhandenen URL. Alle 325 vorherigen Markdown-Dateien bleiben bytegleich. Die neuen Seiten sind im vorhandenen Wissenshub und in der Sitemap erreichbar; der öffentliche Build umfasst 351 statt 336 Seiten.

- **E01, Gruppe A:** [katzentrinkbrunnen-pumpe-laeuft-nicht.md](../../src/content/pages/katzentrinkbrunnen-pumpe-laeuft-nicht.md) → `/katzentrinkbrunnen-pumpe-laeuft-nicht/`.
- **E02, Gruppe A:** [katzenklappe-in-glas-einbauen.md](../../src/content/pages/katzenklappe-in-glas-einbauen.md) → `/katzenklappe-in-glas-einbauen/`.
- **E04, Gruppe A:** [katzentrinkbrunnen-filter-richtig-einsetzen.md](../../src/content/pages/katzentrinkbrunnen-filter-richtig-einsetzen.md) → `/katzentrinkbrunnen-filter-richtig-einsetzen/`.
- **E05, Gruppe A:** [katzentrinkbrunnen-stromverbrauch.md](../../src/content/pages/katzentrinkbrunnen-stromverbrauch.md) → `/katzentrinkbrunnen-stromverbrauch/`.
- **E06, Gruppe B:** [futterautomat-gibt-kein-futter-aus.md](../../src/content/pages/futterautomat-gibt-kein-futter-aus.md) → `/futterautomat-gibt-kein-futter-aus/`.
- **E08, Gruppe B:** [katzenklappe-in-metalltuer-einbauen.md](../../src/content/pages/katzenklappe-in-metalltuer-einbauen.md) → `/katzenklappe-in-metalltuer-einbauen/`.
- **E09, Gruppe B:** [gps-tracker-akku-schnell-leer.md](../../src/content/pages/gps-tracker-akku-schnell-leer.md) → `/gps-tracker-akku-schnell-leer/`.
- **E10, Gruppe B:** [katzentrinkbrunnen-verliert-wasser.md](../../src/content/pages/katzentrinkbrunnen-verliert-wasser.md) → `/katzentrinkbrunnen-verliert-wasser/`.
- **E11, Gruppe B:** [katzenklappe-erkennt-chip-nicht.md](../../src/content/pages/katzenklappe-erkennt-chip-nicht.md) → `/katzenklappe-erkennt-chip-nicht/`.
- **E12, Gruppe B:** [automatische-katzentoilette-laufende-kosten.md](../../src/content/pages/automatische-katzentoilette-laufende-kosten.md) → `/automatische-katzentoilette-laufende-kosten/`.
- **E13, Gruppe C:** [gps-tracker-im-ausland.md](../../src/content/pages/gps-tracker-im-ausland.md) → `/gps-tracker-im-ausland/`.
- **E14, Gruppe C:** [haustiergeraete-mit-24-ghz-wlan-verbinden.md](../../src/content/pages/haustiergeraete-mit-24-ghz-wlan-verbinden.md) → `/haustiergeraete-mit-24-ghz-wlan-verbinden/`.
- **E15, Gruppe C:** [futterautomat-und-sommerzeit.md](../../src/content/pages/futterautomat-und-sommerzeit.md) → `/futterautomat-und-sommerzeit/`.
- **E16, Gruppe C:** [automatische-katzentoilette-ohne-spezialstreu.md](../../src/content/pages/automatische-katzentoilette-ohne-spezialstreu.md) → `/automatische-katzentoilette-ohne-spezialstreu/`.
- **E17, Gruppe C:** [gps-tracker-richtig-laden.md](../../src/content/pages/gps-tracker-richtig-laden.md) → `/gps-tracker-richtig-laden/`.

## Bestehende Seiten und Werkzeuge

- **E03:** `/futtermenge-katze/` erhält nach dem bestehenden Artikel einen lokalen Energieumrechner: vorgegebene Tagesenergie, kcal/100 g, Nassfutter-Energieanteil und eingeplante Snacks → Gramm beider Futtersorten und Gesamtenergie. Keine Ableitung eines medizinischen Energiebedarfs.
- **E07:** `/welche-portionsgroesse-ist-richtig/` erhält eine lokale Wäge-Kalibrierung mit Mittelwert, Minimum, Maximum, positiver ganzer Gerätestufe, Abweichung und Nachbareinstellungen. Leere Ausgaben und Zielmengen unter einer Geräteportion werden ausdrücklich markiert.
- **E05:** Tages-, Monats- und Jahresverbrauch sowie Stromkosten; nutzt die vorhandene Kostenengine. Keine Netzteil-Nennleistung als Messwert.
- **E12:** Vorhandene Gesamtkostenlogik über 1/3/5 Jahre, unvollständige Angaben bleiben Teilsummen. Das Zubehörbeispiel für Luma trennt Verbrauchsanteile, ganze Packungskäufe und Zahlungen. Kein neuer Commerce-Datenabruf.
- **E01/E06:** Zwei native aufklappbare Diagnosebäume. Text und Diagnose bleiben ohne JavaScript nutzbar; Rechnerfelder sind ohne JavaScript deaktiviert und erläutert.

Alle Eingaben werden nur lokal verarbeitet, ohne Speicherung und ohne Übertragung. Die vorhandenen H1, Titles, Canonicals, Veröffentlichungsdaten und Artikeltexte der ergänzten Seiten bleiben erhalten; ein Sprunglink erschließt die zusätzliche Rechenhilfe.

## Bilder und visuelle Abnahme

15 individuelle Hero-SVGs (960 × 720) und 15 erklärende SVGs (600 × 440), insgesamt **50624 Byte** für die 30 Originalbilder. Eigene Codezeichnungen für PfotenTechnik, keine übernommenen Herstellerbilder und keine als Fotos ausgegebenen Modellabbildungen. Die Diagramme im Public-Verzeichnis sind identische Exporte der Source-Dateien, keine weiteren 15 Motive. [Rechte-/Dateiliste](../../research/evergreen-36.8a/images.json), [technische Bildprüfung](content-quality.json).

Die tatsächliche Browserprüfung deckt 1440 × 900, 390 × 844 und 320 × 844 jeweils in Hell und Dunkel ab: **90 Artikelzustände, 24 Rechnerzustände, vier frische Prüfungen ohne JavaScript**. Alle 30 Bilder laden, alle neuen Artikel ohne horizontalen Seitenüberlauf. 109 echte Headless-Browser-Screenshots liegen in `browser/`; keine sichtbaren Browserfenster geöffnet.

Die Sichtprüfung hat einen starken Zuschnitt technischer Heroes und unruhige Langwortumbrüche im bisherigen Standardlayout aufgedeckt. Ausschließlich die neuen illustrierten Ratgeber erhalten deshalb vollständig eingepasste Grafiken, ruhigere H1-Größen und ein lesbares Inhaltsverzeichnis. Nachgelagerte Zeichnungen nutzen die verfügbare Artikelbreite. Technische Informationen stehen zusätzlich im Text.

- [katzentrinkbrunnen-pumpe-laeuft-nicht-1440-light-hero](browser/katzentrinkbrunnen-pumpe-laeuft-nicht-1440-light-hero.png)
- [katzenklappe-in-glas-einbauen-390-light-hero-image](browser/katzenklappe-in-glas-einbauen-390-light-hero-image.png)
- [katzenklappe-in-glas-einbauen-1440-light-diagram](browser/katzenklappe-in-glas-einbauen-1440-light-diagram.png)
- [katzentrinkbrunnen-pumpe-laeuft-nicht-320-dark-hero](browser/katzentrinkbrunnen-pumpe-laeuft-nicht-320-dark-hero.png)
- [tool-mixed-390-dark](browser/tool-mixed-390-dark.png)
- [tool-portion-320-light](browser/tool-portion-320-light.png)
- [tool-power-1440-light](browser/tool-power-1440-light.png)
- [tool-ownership-390-dark](browser/tool-ownership-390-dark.png)

## Quellen, Nachfrage und Themenentscheidungen

24 unterschiedliche Primär-/Fachquellen werden direkt in den neuen Artikeln belegt: PETLIBRO-Support, Sure-Petcare-Support und Originalhandbücher 97/112, PetSafe Seascape/Six Meal, Catit, Tractive, PETKIT-Handbücher Pura Max 2/Crystal Duo und Verbraucherzentrale Energieberatung. WSAVA wurde für die Abgrenzung des Energieumrechners berücksichtigt; die bestehende Ernährungsseite enthält bereits ihre Ernährungsquellen. [Quellenregister mit Aussagegrenzen](../../research/evergreen-36.8a/sources.json). Quellen wurden geöffnet; Modellgrenzen werden nicht auf andere Geräte übertragen. Keine eigenen Messungen behauptet.

Die tatsächlichen drei Bing-CSV-Dateien vom 30.11.2026 wurden verwendet: 113 Seitenzeilen, 769 Keywordzeilen, 91 Tageszeilen. Beispielsweise sind für die bestehende Futtermengenseite 1048 Impressionen und 36 Klicks belegt; eigenständig beobachtete Abfragen enthalten unter anderem Pumpendefekt, Isolierglas und Filterrichtung. **Keyword- und Seitenzeilen wurden nicht verbunden.** Neue URLs besitzen dadurch keine behauptete historische Nachfrage oder Traffic-Prognose. [Seitendaten](../../research/evergreen-36.8a/bing-evidence.json), [unabhängige Keyword-Belege](../../research/evergreen-36.8a/keyword-evidence.json). Google und Bing bleiben getrennt.

[Konkrete Abgrenzung aller Pflicht- und weiteren Kandidaten](cannibalization.md): E03/E07 wiederverwenden, zehn übrige Pflichtaufgaben eigenständig, fünf zusätzliche klar getrennte Aufgaben. Weitere Themen wurden wegen bestehender Abdeckung oder fehlender ausreichend spezifischer Belege nicht künstlich als neue URLs angelegt.

Produkt- und Kaufübergänge führen in bestehende Vergleiche, passende Produktchecks und den Zubehörfinder. Explizite bestätigte Beispiele umfassen Cat-Mate-/Oneisall-Ersatzpumpen, getrennte PETKIT-Filteridentitäten, DOG-6-/CAT-6-Mini-Ladezubehör und Luma-Verbrauchsmaterial. Problemlösung geht vor Neukauf; keine Änderungen an Preisen, Affiliate-Regeln, Commerce oder Authentifizierung.

## Schutz und technische Nachweise

- [136 relevante Tests](tests.log): **136 PASS, 0 FAIL**. Rechnergrenzen, Inhalts-/Frontmatter-Verträge sowie bestehende Ratgeber-, Zubehör-, Kategorie-, Vergleichs- und Kostenfunktionen. Keine vollständige Repository-Testsuite behauptet.
- [Production-Build und Privacy-Gate](build.log): **351 Seiten, PASS**, keine Datenschutzverletzung im öffentlichen Artefakt.
- [Inhalts-, Bild-, Hub- und Linkprüfung](content-quality.json): **15/15 Seiten, 30/30 Bilder, PASS**. Individuelle Canonicals, H1, Titles, Beschreibungen, Article-Schema, SSR-Hauptinhalt, Bilddimensionen und Lazy Loading. Keine neuen Review-Schemata.
- [Bestandsschutz](protection.json): **336/336 alte Seiten erhalten**, keine fachlichen Metadaten-/Schemaabweichungen, keine entfernten alten Links, keine entfernten Sitemap-URLs, Robots unverändert. Bei 16 bestehenden Bildreferenzen änderten sich Cache-Dateifingerprints; derselbe Quellbildfingerprint und vorhandene Zieldateien sind gesondert geprüft.
- **325/325 bestehende Markdown-Dateien bytegleich**, einschließlich Gewinnern und Experimentseiten. [SHA256-Snapshot](existing-markdown-sha256.json).
- **Experimentlinks exakt 398 → 398**, keine Änderung der geschützten eingehenden Links. Neue Seiten werden nicht automatisch im gesamten Altbestand empfohlen; auf den neuen Seiten sind die B-Ziele von automatischen nächsten Schritten ausgeschlossen. Generische automatische Fußempfehlungen werden dort nicht erzeugt.
- [Neun zusätzliche Quellhashes aus der unmittelbar vorherigen 36.7-Abnahme](commerce-source-protection.json): unverändert; dies ist eine ergänzende begrenzte Quellprüfung, kein neuer API- oder Commerce-Livetest.
- [Browser-Ergebnisse](browser/results.json): keine JavaScript-Ausnahme und keine fehlgeschlagene lokale Ressource.

### Mobile Labormessungen

- before `/futtermenge-katze/`: Performance 100, Accessibility 100, LCP 1.36 s, CLS 0, TBT 0 ms.
- after `/futtermenge-katze/`: Performance 100, Accessibility 100, LCP 1.36 s, CLS 0, TBT 0 ms.
- after `/katzenklappe-in-glas-einbauen/`: Performance 100, Accessibility 100, LCP 1.21 s, CLS 0, TBT 0 ms.
- after `/katzentrinkbrunnen-stromverbrauch/`: Performance 100, Accessibility 100, LCP 1.21 s, CLS 0, TBT 0 ms.

Lighthouse 13.6.0, lokale Einzelmessungen. Die vorhandene Futtermengenseite wurde vor/nach verglichen; neue Seiten besitzen keinen Vorherwert. Keine Aussage über echte Core Web Vitals im Feld. [Messwerte](performance.json).

## Freigabe und spätere Erfolgsmessung

**Gruppe A: PASS** — vier neue Ratgeber plus E03 auf vorhandener URL.

**Gruppe B: PASS** — sechs neue Ratgeber plus E07 auf vorhandener URL.

**Gruppe C: PASS** — fünf zusätzliche eigenständige Ratgeber.

**Gruppe D: PASS** — zwei gezielte Rechnerergänzungen, keine Umschreibung der bestehenden Markdown-Inhalte.

**Veröffentlichungsstatus: nicht veröffentlicht.** Das [Kohortenregister](../../research/evergreen-36.8a/cohort.json) enthält je URL Suchaufgabe, Cluster, tatsächlichen Nachfragehinweis beziehungsweise dessen Fehlen, Bilder, Mehrwert und interne Übergänge. Das tatsächliche Veröffentlichungsdatum bleibt `null`; auch neue Artikel erhalten kein rückdatiertes Standard-Veröffentlichungsdatum. Bei einer später genehmigten Veröffentlichung tatsächliche Daten eintragen, `publicationPending` entsprechend beenden und erst dann die Fenster 14/28/56/90 Tage starten. Bing-Impressionen/-Klicks/-CTR, Google-Impressionen/-Klicks/-Indexierung und vorhandene Händlerklicks bleiben getrennte Größen. Keine neue Tracking-Infrastruktur.

[Maschinenlesbare Abnahme](acceptance.json) · [Dateimanifest](release-files.json). Das Manifest grenzt 36.8A von den bereits zuvor vorhandenen Änderungen ab. Kein Git-Reset und keine Veröffentlichung durchgeführt.
