# Einzelklassifizierung der ursprünglichen 52 Testfehler

Primärkategorien: A 3 · B 0 · C 26 · D 10 · E 0 · F 13 · G 0. Vollständige Assertiontexte und konkrete Teständerungen: classification.json und expectation-register.json.

## TEST-001 · F

**exact known pack calculates 1/3/5 using the existing evidence-checked engine**

Datei: `test/accessory-finder-36.7.test.mjs:13:1`.

Bisherige Erwartung: exact known pack calculates 1/3/5 using the existing evidence-checked engine. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Kosten-Unitfixtures verwenden den 01.12., während aktuelle Zubehörangebote bereits am 04.12. bestätigt wurden. Die Zukunftssperre arbeitet korrekt.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Feste, eigene Testzeit und ausdrücklich synthetische Kostenangebote; echter Katalog bleibt separat validiert.

Begründung: Kosten-Unitfixtures verwenden den 01.12., während aktuelle Zubehörangebote bereits am 04.12. bestätigt wurden. Die Zukunftssperre arbeitet korrekt.

Nachweis: src/domain/accessories.mjs; test/accessory-finder-36.7.test.mjs. Exakter Diff: [test-diffs/test__accessory-finder-36.7.test.mjs.diff](test-diffs/test__accessory-finder-36.7.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-002 · F

**stock affects full pack cash, never amortized product consumption**

Datei: `test/accessory-finder-36.7.test.mjs:14:1`.

Bisherige Erwartung: stock affects full pack cash, never amortized product consumption. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: TypeError: Cannot read properties of null (reading 'packsLow')

Technische Ursache: Kosten-Unitfixtures verwenden den 01.12., während aktuelle Zubehörangebote bereits am 04.12. bestätigt wurden. Die Zukunftssperre arbeitet korrekt.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Feste, eigene Testzeit und ausdrücklich synthetische Kostenangebote; echter Katalog bleibt separat validiert.

Begründung: Kosten-Unitfixtures verwenden den 01.12., während aktuelle Zubehörangebote bereits am 04.12. bestätigt wurden. Die Zukunftssperre arbeitet korrekt.

Nachweis: src/domain/accessories.mjs; test/accessory-finder-36.7.test.mjs. Exakter Diff: [test-diffs/test__accessory-finder-36.7.test.mjs.diff](test-diffs/test__accessory-finder-36.7.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-003 · F

**repair parts do not become recurring TCO; catalog quotes integrate into category adapter**

Datei: `test/accessory-finder-36.7.test.mjs:19:1`.

Bisherige Erwartung: repair parts do not become recurring TCO; catalog quotes integrate into category adapter. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The expression evaluated to a falsy value:

Technische Ursache: Kosten-Unitfixtures verwenden den 01.12., während aktuelle Zubehörangebote bereits am 04.12. bestätigt wurden. Die Zukunftssperre arbeitet korrekt.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Feste, eigene Testzeit und ausdrücklich synthetische Kostenangebote; echter Katalog bleibt separat validiert.

Begründung: Kosten-Unitfixtures verwenden den 01.12., während aktuelle Zubehörangebote bereits am 04.12. bestätigt wurden. Die Zukunftssperre arbeitet korrekt.

Nachweis: src/domain/accessories.mjs; test/accessory-finder-36.7.test.mjs. Exakter Diff: [test-diffs/test__accessory-finder-36.7.test.mjs.diff](test-diffs/test__accessory-finder-36.7.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-004 · C

**Amazon CTA remains visible with unknown availability**

Datei: `test/amazon-cta-hotfix.test.mjs:13:3`.

Bisherige Erwartung: Amazon CTA remains visible with unknown availability. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Aktuellen bestätigten Betrag prüfen, Kaufbarkeit ausschließlich bei available; neutrale CTA bei allen Zuständen erhalten.

Begründung: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nachweis: src/domain/commerceOffers.mjs; test/amazon-refresh-eligibility-37.4.2.test.mjs. Exakter Diff: [test-diffs/test__amazon-cta-hotfix.test.mjs.diff](test-diffs/test__amazon-cta-hotfix.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-005 · C

**Amazon CTA remains visible with unverified availability**

Datei: `test/amazon-cta-hotfix.test.mjs:13:3`.

Bisherige Erwartung: Amazon CTA remains visible with unverified availability. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Aktuellen bestätigten Betrag prüfen, Kaufbarkeit ausschließlich bei available; neutrale CTA bei allen Zuständen erhalten.

Begründung: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nachweis: src/domain/commerceOffers.mjs; test/amazon-refresh-eligibility-37.4.2.test.mjs. Exakter Diff: [test-diffs/test__amazon-cta-hotfix.test.mjs.diff](test-diffs/test__amazon-cta-hotfix.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-006 · C

**Amazon CTA remains visible with available availability**

Datei: `test/amazon-cta-hotfix.test.mjs:13:3`.

Bisherige Erwartung: Amazon CTA remains visible with available availability. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Aktuellen bestätigten Betrag prüfen, Kaufbarkeit ausschließlich bei available; neutrale CTA bei allen Zuständen erhalten.

Begründung: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nachweis: src/domain/commerceOffers.mjs; test/amazon-refresh-eligibility-37.4.2.test.mjs. Exakter Diff: [test-diffs/test__amazon-cta-hotfix.test.mjs.diff](test-diffs/test__amazon-cta-hotfix.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-007 · C

**Amazon CTA remains visible with out-of-stock availability**

Datei: `test/amazon-cta-hotfix.test.mjs:13:3`.

Bisherige Erwartung: Amazon CTA remains visible with out-of-stock availability. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Aktuellen bestätigten Betrag prüfen, Kaufbarkeit ausschließlich bei available; neutrale CTA bei allen Zuständen erhalten.

Begründung: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nachweis: src/domain/commerceOffers.mjs; test/amazon-refresh-eligibility-37.4.2.test.mjs. Exakter Diff: [test-diffs/test__amazon-cta-hotfix.test.mjs.diff](test-diffs/test__amazon-cta-hotfix.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-008 · C

**Amazon CTA remains visible with discontinued availability**

Datei: `test/amazon-cta-hotfix.test.mjs:13:3`.

Bisherige Erwartung: Amazon CTA remains visible with discontinued availability. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Aktuellen bestätigten Betrag prüfen, Kaufbarkeit ausschließlich bei available; neutrale CTA bei allen Zuständen erhalten.

Begründung: Alte Amazon-Pauschalsperre widerspricht der inzwischen vorhandenen Unterscheidung zwischen aktuellem bestätigtem Preis, neutralem Link und explizitem Lagerstatus.

Nachweis: src/domain/commerceOffers.mjs; test/amazon-refresh-eligibility-37.4.2.test.mjs. Exakter Diff: [test-diffs/test__amazon-cta-hotfix.test.mjs.diff](test-diffs/test__amazon-cta-hotfix.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-009 · C

**ungetestete Produkte erzeugen keine falschen Bewertungs-Signale**

Datei: `test/cat-flaps-core-cluster-26.0.0.test.mjs:34:1`.

Bisherige Erwartung: ungetestete Produkte erzeugen keine falschen Bewertungs-Signale. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The input did not match the regular expression /rating: undefined/. Input:

Technische Ursache: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Unveränderte Score-, Review-, CSS- und Journey-Assertions an der tatsächlichen Geräteimplementierung ausführen.

Begründung: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nachweis: src/pages/produkt/[product].astro; src/pages/produkt/_DevicePage.astro. Exakter Diff: [test-diffs/test__cat-flaps-core-cluster-26.0.0.test.mjs.diff](test-diffs/test__cat-flaps-core-cluster-26.0.0.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-010 · C

**all built product pages retain exact merchant URLs, metadata hooks and safe public price states**

Datei: `test/compact-product-purchase.test.mjs:148:1`.

Bisherige Erwartung: all built product pages retain exact merchant URLs, metadata hooks and safe public price states. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: catit-pixi-trinkbrunnenfilter

Technische Ursache: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Geräte- und Zubehörverträge getrennt prüfen: richtige Ansicht, eindeutige H1, gültige Händlerziele und keine Zubehör-Scores; bedingte Gerätepflichten beibehalten.

Begründung: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nachweis: src/content/schema/product.ts; src/components/accessories/AccessoryProductPage.astro. Exakter Diff: [test-diffs/test__compact-product-purchase.test.mjs.diff](test-diffs/test__compact-product-purchase.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-011 · C

**all built heroes keep complete product names, source-backed chips and the secondary comparison link**

Datei: `test/compact-product-purchase.test.mjs:173:1`.

Bisherige Erwartung: all built heroes keep complete product names, source-backed chips and the secondary comparison link. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: TypeError: Cannot read properties of undefined (reading 'childNodes')

Technische Ursache: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Geräte- und Zubehörverträge getrennt prüfen: richtige Ansicht, eindeutige H1, gültige Händlerziele und keine Zubehör-Scores; bedingte Gerätepflichten beibehalten.

Begründung: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nachweis: src/content/schema/product.ts; src/components/accessories/AccessoryProductPage.astro. Exakter Diff: [test-diffs/test__compact-product-purchase.test.mjs.diff](test-diffs/test__compact-product-purchase.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-012 · D

**35.9: alle 110 Dateien, Scores, Preise, Affiliate-Ziele und Originale bytegenau erhalten**

Datei: `test/decision-consequences-35.9.test.mjs:21:1`.

Bisherige Erwartung: 35.9: alle 110 Dateien, Scores, Preise, Affiliate-Ziele und Originale bytegenau erhalten. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: aqara-smart-pet-feeder-c1

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__decision-consequences-35.9.test.mjs.diff](test-diffs/test__decision-consequences-35.9.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-013 · A

**35.9: alle 20 Experimentseiten und 205 eingehenden Linkkanten unverändert**

Datei: `test/decision-consequences-35.9.test.mjs:140:1`.

Bisherige Erwartung: 35.9: alle 20 Experimentseiten und 205 eingehenden Linkkanten unverändert. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/brook-glass-pet-fountain.md: Änderung entspricht nicht dem geprüften Umfang

Technische Ursache: Zusätzlich zum veralteten historischen Vollvergleich fehlen drei geschützte eingehende Alternative-Links. Die bestehende Schutzabbildung commerceExperimentProtection.mjs weicht von den archivierten 205 Zugängen ab (FEELNEEDY, PetSafe und Philips auf ONEISALL 3,5 L).

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Drei redaktionelle Alternativenlisten im bestehenden zentralen Schutzmodul exakt auf die archivierten Ziele und ihre Reihenfolge zurückführen. Alle 205 historischen Kanten samt Häufigkeit strikt weiter prüfen, zusätzliche Zugänge erlauben.

Begründung: Nachgewiesene Verletzung des ausdrücklich zu erhaltenden Experiment-Linkgraphen. Dies wird im Produktcode repariert; keine Freigabe über geänderte Baseline.

Nachweis: historical-link-repair.json; src/domain/commerceExperimentProtection.mjs; assertProtectedIncomingEdges(). Exakter Diff: [test-diffs/test__decision-consequences-35.9.test.mjs.diff](test-diffs/test__decision-consequences-35.9.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-014 · D

**35.9: vollständiger Vorher-Nachher-Report ist reproduzierbar**

Datei: `test/decision-consequences-35.9.test.mjs:144:1`.

Bisherige Erwartung: 35.9: vollständiger Vorher-Nachher-Report ist reproduzierbar. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Command failed: /opt/homebrew/Cellar/node/26.3.0/bin/node scripts/decision-consequences/report.mjs --check

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__decision-consequences-35.9.test.mjs.diff](test-diffs/test__decision-consequences-35.9.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-015 · C

**vollständiger Qualitätsreport ist reproduzierbar und erteilt keine Freigaben**

Datei: `test/decision-facts-rendered-35.7.test.mjs:55:1`.

Bisherige Erwartung: vollständiger Qualitätsreport ist reproduzierbar und erteilt keine Freigaben. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:

Technische Ursache: Der gespeicherte 35.7-Qualitätsbericht enthält die ursprünglichen falschen GPS-Konsequenzen. Ein unveränderlicher historischer Bericht kann nicht zugleich den korrigierten heutigen Datenbestand darstellen.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Aktuellen Qualitätsbericht in einem eigenen temporären Ziel erzeugen und unverändert erneut prüfen; alle 437 Hinweise und die leere Freigabeliste weiter absichern. Historischen Bericht nicht überschreiben.

Begründung: Der gespeicherte 35.7-Qualitätsbericht enthält die ursprünglichen falschen GPS-Konsequenzen. Ein unveränderlicher historischer Bericht kann nicht zugleich den korrigierten heutigen Datenbestand darstellen.

Nachweis: scripts/product-experience/audit-decision-facts.mjs --output. Exakter Diff: [test-diffs/test__decision-facts-rendered-35.7.test.mjs.diff](test-diffs/test__decision-facts-rendered-35.7.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-016 · C

**current experiences expose a contextual next-step journey**

Datei: `test/decision-journey.test.mjs:24:1`.

Bisherige Erwartung: current experiences expose a contextual next-step journey. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The input did not match the regular expression /import DecisionNextSteps/. Input:

Technische Ursache: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Unveränderte Score-, Review-, CSS- und Journey-Assertions an der tatsächlichen Geräteimplementierung ausführen.

Begründung: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nachweis: src/pages/produkt/[product].astro; src/pages/produkt/_DevicePage.astro. Exakter Diff: [test-diffs/test__decision-journey.test.mjs.diff](test-diffs/test__decision-journey.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-017 · C

**redaktionelle Ratings und Scores werden durch den Patch nicht entfernt**

Datei: `test/external-evidence-methodology-normalization-33.8.26.test.mjs:61:1`.

Bisherige Erwartung: redaktionelle Ratings und Scores werden durch den Patch nicht entfernt. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:

Technische Ursache: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Geräte- und Zubehörverträge getrennt prüfen: richtige Ansicht, eindeutige H1, gültige Händlerziele und keine Zubehör-Scores; bedingte Gerätepflichten beibehalten.

Begründung: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nachweis: src/content/schema/product.ts; src/components/accessories/AccessoryProductPage.astro. Exakter Diff: [test-diffs/test__external-evidence-methodology-normalization-33.8.26.test.mjs.diff](test-diffs/test__external-evidence-methodology-normalization-33.8.26.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-018 · D

**all 110 product sources remain byte-identical, including original decisionFacts**

Datei: `test/gift-guide-37.0.test.mjs:23:1`.

Bisherige Erwartung: all 110 product sources remain byte-identical, including original decisionFacts. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/aqara-smart-pet-feeder-c1.md

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__gift-guide-37.0.test.mjs.diff](test-diffs/test__gift-guide-37.0.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-019 · C

**built canonical prices and derived totals are current; ratings, destinations and technical hints remain protected**

Datei: `test/gift-guide-37.1.test.mjs:15:1`.

Bisherige Erwartung: built canonical prices and derived totals are current; ratings, destinations and technical hints remain protected. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/petlibro-granary-camera-feeder.md: unreviewed revision

Technische Ursache: Historischer Katalog friert gewählten Händler und GPS-Hinweise ein. Bei dokumentiertem HTTP-429-Fehler der offiziellen Quelle wird ein unabhängig nutzbarer Amazon-Link ausgewählt; GPS-Hinweise wurden ausdrücklich korrigiert.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Gewählten Händler und Preise gegen aktuelle kanonische Commerce-Auswahl zum Buildzeitpunkt prüfen; Scores unverändert und sonstige geschützte Texte mit archiviertem Stand abgleichen.

Begründung: Historischer Katalog friert gewählten Händler und GPS-Hinweise ein. Bei dokumentiertem HTTP-429-Fehler der offiziellen Quelle wird ein unabhängig nutzbarer Amazon-Link ausgewählt; GPS-Hinweise wurden ausdrücklich korrigiert.

Nachweis: test/gift-guide-37.1.test.mjs; src/domain/gift-guide/catalog.ts; src/domain/commerceOffers.mjs. Exakter Diff: [test-diffs/test__gift-guide-37.1.test.mjs.diff](test-diffs/test__gift-guide-37.1.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-020 · C

**Amazon prices remain suppressed and ambiguous cross-model ASINs are quarantined**

Datei: `test/growth-36.2.test.mjs:50:1`.

Bisherige Erwartung: Amazon prices remain suppressed and ambiguous cross-model ASINs are quarantined. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Tests setzen voraus, dass jeder Legacy-Amazon-Link ungeprüft und jeder Amazon-Preis unterdrückt ist. Der Bestandsdatensatz besitzt inzwischen eine aufgelöste konkrete ASIN und bestätigte Preisbeobachtung.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Neutrale/unverifizierte Fälle mit eigenen fehlenden Preisen bzw. ungelöstem Shortlink herstellen; echte ASIN-Konflikte, Tag und sichere CTA weiterhin prüfen.

Begründung: Tests setzen voraus, dass jeder Legacy-Amazon-Link ungeprüft und jeder Amazon-Preis unterdrückt ist. Der Bestandsdatensatz besitzt inzwischen eine aufgelöste konkrete ASIN und bestätigte Preisbeobachtung.

Nachweis: test/growth-36.2.test.mjs; src/config/amazon-short-links.json; src/domain/market/buildMarketProduct.mjs. Exakter Diff: [test-diffs/test__growth-36.2.test.mjs.diff](test-diffs/test__growth-36.2.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-021 · C

**Legacy Amazon mapping is not independently verified for new public cards**

Datei: `test/growth-36.2.test.mjs:60:1`.

Bisherige Erwartung: Legacy Amazon mapping is not independently verified for new public cards. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Tests setzen voraus, dass jeder Legacy-Amazon-Link ungeprüft und jeder Amazon-Preis unterdrückt ist. Der Bestandsdatensatz besitzt inzwischen eine aufgelöste konkrete ASIN und bestätigte Preisbeobachtung.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Neutrale/unverifizierte Fälle mit eigenen fehlenden Preisen bzw. ungelöstem Shortlink herstellen; echte ASIN-Konflikte, Tag und sichere CTA weiterhin prüfen.

Begründung: Tests setzen voraus, dass jeder Legacy-Amazon-Link ungeprüft und jeder Amazon-Preis unterdrückt ist. Der Bestandsdatensatz besitzt inzwischen eine aufgelöste konkrete ASIN und bestätigte Preisbeobachtung.

Nachweis: test/growth-36.2.test.mjs; src/config/amazon-short-links.json; src/domain/market/buildMarketProduct.mjs. Exakter Diff: [test-diffs/test__growth-36.2.test.mjs.diff](test-diffs/test__growth-36.2.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-022 · D

**36.1: alle 110 Produktdateien und 20 geschützten Seiten bleiben erhalten**

Datei: `test/indexation-improvements-36.1.test.mjs:35:1`.

Bisherige Erwartung: 36.1: alle 110 Produktdateien und 20 geschützten Seiten bleiben erhalten. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/aqara-smart-pet-feeder-c1.md

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__indexation-improvements-36.1.test.mjs.diff](test-diffs/test__indexation-improvements-36.1.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-023 · C

**36.1: alle Canonicals behalten Robots/Sitemap, Status und serverseitigen Hauptinhalt**

Datei: `test/indexation-improvements-36.1.test.mjs:51:1`.

Bisherige Erwartung: 36.1: alle Canonicals behalten Robots/Sitemap, Status und serverseitigen Hauptinhalt. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Anzahl nicht öffentlich nachgemessener URLs ist nach neuen Zubehör-/Ratgeberständen 82 statt eins. HTTP_NOT_CHECKED beschreibt fehlenden Nachweis und keinen erfundenen aktuellen HTTP-Fehler.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Fehlende HTTP-Belege dynamisch aus Seiten ohne Empfangsbeleg ableiten, Status unbekannt lassen; sämtliche lokalen Canonicals, Robots, Sitemap und JSON-LD weiterhin prüfen.

Begründung: Anzahl nicht öffentlich nachgemessener URLs ist nach neuen Zubehör-/Ratgeberständen 82 statt eins. HTTP_NOT_CHECKED beschreibt fehlenden Nachweis und keinen erfundenen aktuellen HTTP-Fehler.

Nachweis: scripts/indexation/model.mjs; test/indexation-improvements-36.1.test.mjs. Exakter Diff: [test-diffs/test__indexation-improvements-36.1.test.mjs.diff](test-diffs/test__indexation-improvements-36.1.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-024 · D

**36.1: Report und Änderungen sind reproduzierbar, Baseline wird nicht überschrieben**

Datei: `test/indexation-improvements-36.1.test.mjs:79:1`.

Bisherige Erwartung: 36.1: Report und Änderungen sind reproduzierbar, Baseline wird nicht überschrieben. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Command failed: /opt/homebrew/Cellar/node/26.3.0/bin/node scripts/indexation/report.mjs --check

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__indexation-improvements-36.1.test.mjs.diff](test-diffs/test__indexation-improvements-36.1.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-025 · C

**runtime cleanup is static and the release gate contains one performance phase**

Datei: `test/performance-audit.test.mjs:98:1`.

Bisherige Erwartung: runtime cleanup is static and the release gate contains one performance phase. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The input did not match the regular expression /pfotentechnik-product-mobile-premium\.css/. Input:

Technische Ursache: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Unveränderte Score-, Review-, CSS- und Journey-Assertions an der tatsächlichen Geräteimplementierung ausführen.

Begründung: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nachweis: src/pages/produkt/[product].astro; src/pages/produkt/_DevicePage.astro. Exakter Diff: [test-diffs/test__performance-audit.test.mjs.diff](test-diffs/test__performance-audit.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-026 · F

**retailer stock https://schema.org/InStock persists independently of price**

Datei: `test/price-availability-integrity.test.mjs:44:3`.

Bisherige Erwartung: retailer stock https://schema.org/InStock persists independently of price. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Allgemeine Händler-/Lagerzustandstests verwenden einen eigenen generischen Händler mit passendem Antwortziel. Amazon-Identitäts- und Redirect-Sperren bleiben aktiv.

Begründung: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs; src/lib/price-intelligence/extract-offer.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-027 · F

**retailer stock https://schema.org/OutOfStock persists independently of price**

Datei: `test/price-availability-integrity.test.mjs:44:3`.

Bisherige Erwartung: retailer stock https://schema.org/OutOfStock persists independently of price. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Allgemeine Händler-/Lagerzustandstests verwenden einen eigenen generischen Händler mit passendem Antwortziel. Amazon-Identitäts- und Redirect-Sperren bleiben aktiv.

Begründung: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs; src/lib/price-intelligence/extract-offer.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-028 · F

**retailer stock https://schema.org/Discontinued persists independently of price**

Datei: `test/price-availability-integrity.test.mjs:44:3`.

Bisherige Erwartung: retailer stock https://schema.org/Discontinued persists independently of price. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Allgemeine Händler-/Lagerzustandstests verwenden einen eigenen generischen Händler mit passendem Antwortziel. Amazon-Identitäts- und Redirect-Sperren bleiben aktiv.

Begründung: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs; src/lib/price-intelligence/extract-offer.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-029 · F

**retailer stock undefined persists independently of price**

Datei: `test/price-availability-integrity.test.mjs:44:3`.

Bisherige Erwartung: retailer stock undefined persists independently of price. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Allgemeine Händler-/Lagerzustandstests verwenden einen eigenen generischen Händler mit passendem Antwortziel. Amazon-Identitäts- und Redirect-Sperren bleiben aktiv.

Begründung: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs; src/lib/price-intelligence/extract-offer.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-030 · F

**retailer stock NotAStockValue persists independently of price**

Datei: `test/price-availability-integrity.test.mjs:44:3`.

Bisherige Erwartung: retailer stock NotAStockValue persists independently of price. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Allgemeine Händler-/Lagerzustandstests verwenden einen eigenen generischen Händler mit passendem Antwortziel. Amazon-Identitäts- und Redirect-Sperren bleiben aktiv.

Begründung: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs; src/lib/price-intelligence/extract-offer.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-031 · C

**neutral Amazon link remains usable when PETLIBRO is unresolved or fetch fails**

Datei: `test/price-availability-integrity.test.mjs:62:1`.

Bisherige Erwartung: neutral Amazon link remains usable when PETLIBRO is unresolved or fetch fails. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

Technische Ursache: Ein fehlgeschlagener zusätzlicher PETLIBRO-Abruf löscht den zuvor explizit bestätigten Lagerstatus und nutzbaren unabhängigen Amazon-Kanal nicht. Alte Erwartung fordert dennoch Nicht-Kaufbarkeit.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Bestätigten Status und nutzbare unabhängige Kaufoption erhalten; Fehlversuch des zusätzlichen Angebots weiterhin separat nachweisen.

Begründung: Ein fehlgeschlagener zusätzlicher PETLIBRO-Abruf löscht den zuvor explizit bestätigten Lagerstatus und nutzbaren unabhängigen Amazon-Kanal nicht. Alte Erwartung fordert dennoch Nicht-Kaufbarkeit.

Nachweis: test/price-availability-integrity.test.mjs; src/lib/product-operations/policy.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-032 · F

**USD price and US InStock never confirm Germany or appear in domestic comparison prices**

Datei: `test/price-availability-integrity.test.mjs:69:1`.

Bisherige Erwartung: USD price and US InStock never confirm Germany or appear in domestic comparison prices. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Allgemeine Händler-/Lagerzustandstests verwenden einen eigenen generischen Händler mit passendem Antwortziel. Amazon-Identitäts- und Redirect-Sperren bleiben aktiv.

Begründung: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs; src/lib/price-intelligence/extract-offer.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-033 · F

**successful price-only response preserves a prior manual stock confirmation and its date**

Datei: `test/price-availability-integrity.test.mjs:83:1`.

Bisherige Erwartung: successful price-only response preserves a prior manual stock confirmation and its date. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Allgemeine Händler-/Lagerzustandstests verwenden einen eigenen generischen Händler mit passendem Antwortziel. Amazon-Identitäts- und Redirect-Sperren bleiben aktiv.

Begründung: Mock eines Amazon-Abrufs leitet auf einen fremden Shop um und liefert generisches JSON-LD ohne exakte ASIN-/Kaufformular-Evidenz. Neue Sicherheitsprüfung weist dies korrekt ab.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs; src/lib/price-intelligence/extract-offer.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-034 · C

**foreign shop InStock with an EUR price cannot establish German availability**

Datei: `test/price-availability-integrity.test.mjs:120:1`.

Bisherige Erwartung: foreign shop InStock with an EUR price cannot establish German availability. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Amazon-Abruf gesperrt oder unerwartetes Ziel; keine Preisbestätigung.

Technische Ursache: Unerwartete Weiterleitung einer Amazon-Produktquelle zu einem fremden Shop wird inzwischen vollständig abgewiesen, bevor überhaupt Daten gespeichert werden.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Reject und bytegenau unveränderte temporäre Produktdatei prüfen; keine fremde EUR-/Lagerbeobachtung übernehmen.

Begründung: Unerwartete Weiterleitung einer Amazon-Produktquelle zu einem fremden Shop wird inzwischen vollständig abgewiesen, bevor überhaupt Daten gespeichert werden.

Nachweis: src/lib/price-intelligence/commerce-refresh.mjs. Exakter Diff: [test-diffs/test__price-availability-integrity.test.mjs.diff](test-diffs/test__price-availability-integrity.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-035 · D

**35.6.1: only five exact evidenced revisions bridge historical snapshots**

Datei: `test/product-evidence-release-35.6.1.test.mjs:22:1`.

Bisherige Erwartung: 35.6.1: only five exact evidenced revisions bridge historical snapshots. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/petlibro-granary-camera-feeder.md: unreviewed revision

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__product-evidence-release-35.6.1.test.mjs.diff](test-diffs/test__product-evidence-release-35.6.1.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-036 · C

**35.6.1: historical apply refuses to overwrite newer evidence before any write**

Datei: `test/product-evidence-release-35.6.1.test.mjs:50:1`.

Bisherige Erwartung: 35.6.1: historical apply refuses to overwrite newer evidence before any write. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The input did not match the regular expression /spätere Evidenzänderung/. Input:

Technische Ursache: Schreibschutz verweigert bereits die neuere Revision, aber eine vorgelagerte historische Hashprüfung liefert einen anderen Fehlertext. Es erfolgte kein Schreibzugriff.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Frühzeitigen vollständigen Preflight auf spätere Änderungen ausführen, klare Ablehnungsursache und unveränderte Quelldateien prüfen.

Begründung: Schreibschutz verweigert bereits die neuere Revision, aber eine vorgelagerte historische Hashprüfung liefert einen anderen Fehlertext. Es erfolgte kein Schreibzugriff.

Nachweis: scripts/product-freshness/apply.mjs. Exakter Diff: [test-diffs/test__product-evidence-release-35.6.1.test.mjs.diff](test-diffs/test__product-evidence-release-35.6.1.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-037 · F

**36.0: selektive Änderungen reproduzierbar, keine pauschale Neufassung**

Datei: `test/product-freshness-36.0.test.mjs:35:1`.

Bisherige Erwartung: 36.0: selektive Änderungen reproduzierbar, keine pauschale Neufassung. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: brook-glass-pet-fountain: Ausgangsdatei inzwischen geändert

Technische Ursache: Historische Freshness-Reproduktion liest aktuelle, später aktualisierte Quellen statt ihres gesicherten Originalzustands.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Readonly-Replay mit explizit injizierten archivierten Originalen, exakten resultierenden Änderungsdatensätzen und gesperrtem Schreibmodus für Fixture-Eingaben.

Begründung: Historische Freshness-Reproduktion liest aktuelle, später aktualisierte Quellen statt ihres gesicherten Originalzustands.

Nachweis: scripts/product-freshness/apply.mjs; research/product-freshness-36.0/originals.json. Exakter Diff: [test-diffs/test__product-freshness-36.0.test.mjs.diff](test-diffs/test__product-freshness-36.0.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-038 · D

**36.0: alle URLs, SEO-Felder, Kaufziele, Preise und 437 Originalhinweise geschützt**

Datei: `test/product-freshness-36.0.test.mjs:42:1`.

Bisherige Erwartung: 36.0: alle URLs, SEO-Felder, Kaufziele, Preise und 437 Originalhinweise geschützt. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: aqara-smart-pet-feeder-c1: unverändertes Bestandsfeld price

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__product-freshness-36.0.test.mjs.diff](test-diffs/test__product-freshness-36.0.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-039 · A

**36.0: 35.5-Seiten und 205 Linkzugänge exakt erhalten; Vergleichsauswahl mindestens zehn**

Datei: `test/product-freshness-36.0.test.mjs:100:1`.

Bisherige Erwartung: 36.0: 35.5-Seiten und 205 Linkzugänge exakt erhalten; Vergleichsauswahl mindestens zehn. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/brook-glass-pet-fountain.md: Änderung entspricht nicht dem geprüften Umfang

Technische Ursache: Zusätzlich zum veralteten historischen Vollvergleich fehlen drei geschützte eingehende Alternative-Links. Die bestehende Schutzabbildung commerceExperimentProtection.mjs weicht von den archivierten 205 Zugängen ab (FEELNEEDY, PetSafe und Philips auf ONEISALL 3,5 L).

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Drei redaktionelle Alternativenlisten im bestehenden zentralen Schutzmodul exakt auf die archivierten Ziele und ihre Reihenfolge zurückführen. Alle 205 historischen Kanten samt Häufigkeit strikt weiter prüfen, zusätzliche Zugänge erlauben.

Begründung: Nachgewiesene Verletzung des ausdrücklich zu erhaltenden Experiment-Linkgraphen. Dies wird im Produktcode repariert; keine Freigabe über geänderte Baseline.

Nachweis: historical-link-repair.json; src/domain/commerceExperimentProtection.mjs; assertProtectedIncomingEdges(). Exakter Diff: [test-diffs/test__product-freshness-36.0.test.mjs.diff](test-diffs/test__product-freshness-36.0.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-040 · C

**35.8.1: keine neuen Produkte, alle 437 gesperrten Originalhinweise bytegetreu erhalten**

Datei: `test/product-integration-35.8.1.test.mjs:31:1`.

Bisherige Erwartung: 35.8.1: keine neuen Produkte, alle 437 gesperrten Originalhinweise bytegetreu erhalten. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:

Technische Ursache: Gesamtproduktliste umfasst nach Zubehörintegration mehr als die ursprünglichen 110 Geräte; zudem müssen die 15 belegten GPS-Konsequenzen erhalten bleiben.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 110 ursprüngliche Geräte, separat unrated Zubehör und weiterhin 73/437 Originalhinweise mit genau dokumentierter GPS-Korrekturprojektion absichern.

Begründung: Gesamtproduktliste umfasst nach Zubehörintegration mehr als die ursprünglichen 110 Geräte; zudem müssen die 15 belegten GPS-Konsequenzen erhalten bleiben.

Nachweis: scripts/release-readiness/current-contract.mjs. Exakter Diff: [test-diffs/test__product-integration-35.8.1.test.mjs.diff](test-diffs/test__product-integration-35.8.1.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-041 · A

**regulärer Build schützt Entwürfe, Experiment-Zugänge und Vergleichsmitgliedschaft**

Datei: `test/product-integration-rendered-35.8.test.mjs:12:1`.

Bisherige Erwartung: regulärer Build schützt Entwürfe, Experiment-Zugänge und Vergleichsmitgliedschaft. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/brook-glass-pet-fountain.md: Änderung entspricht nicht dem geprüften Umfang

Technische Ursache: Zusätzlich zum veralteten historischen Vollvergleich fehlen drei geschützte eingehende Alternative-Links. Die bestehende Schutzabbildung commerceExperimentProtection.mjs weicht von den archivierten 205 Zugängen ab (FEELNEEDY, PetSafe und Philips auf ONEISALL 3,5 L).

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Drei redaktionelle Alternativenlisten im bestehenden zentralen Schutzmodul exakt auf die archivierten Ziele und ihre Reihenfolge zurückführen. Alle 205 historischen Kanten samt Häufigkeit strikt weiter prüfen, zusätzliche Zugänge erlauben.

Begründung: Nachgewiesene Verletzung des ausdrücklich zu erhaltenden Experiment-Linkgraphen. Dies wird im Produktcode repariert; keine Freigabe über geänderte Baseline.

Nachweis: historical-link-repair.json; src/domain/commerceExperimentProtection.mjs; assertProtectedIncomingEdges(). Exakter Diff: [test-diffs/test__product-integration-rendered-35.8.test.mjs.diff](test-diffs/test__product-integration-rendered-35.8.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-042 · D

**bestehende Scores, Teilbewertungen, SEO-Metadaten und decisionFacts bleiben exakt erhalten**

Datei: `test/product-integration-rendered-35.8.test.mjs:26:1`.

Bisherige Erwartung: bestehende Scores, Teilbewertungen, SEO-Metadaten und decisionFacts bleiben exakt erhalten. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/brook-glass-pet-fountain.md: Änderung entspricht nicht dem geprüften Umfang

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__product-integration-rendered-35.8.test.mjs.diff](test-diffs/test__product-integration-rendered-35.8.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-043 · D

**35.8-Abschlussreport ist aus dem finalen Build reproduzierbar**

Datei: `test/product-integration-rendered-35.8.test.mjs:49:1`.

Bisherige Erwartung: 35.8-Abschlussreport ist aus dem finalen Build reproduzierbar. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: Error: Command failed: /opt/homebrew/Cellar/node/26.3.0/bin/node /Users/boris.buckowitz/ExtensionQA/affiliate-template/apps/pfotentechnik/scripts/product-integration/report.mjs --check

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__product-integration-rendered-35.8.test.mjs.diff](test-diffs/test__product-integration-rendered-35.8.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-044 · C

**Route und Modell verwenden die zentrale Score-Berechnung**

Datei: `test/product-rating-calculation-28.2.0.test.mjs:89:1`.

Bisherige Erwartung: Route und Modell verwenden die zentrale Score-Berechnung. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The input did not match the regular expression /calculateProductScore\(contentProduct\)/. Input:

Technische Ursache: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Unveränderte Score-, Review-, CSS- und Journey-Assertions an der tatsächlichen Geräteimplementierung ausführen.

Begründung: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nachweis: src/pages/produkt/[product].astro; src/pages/produkt/_DevicePage.astro. Exakter Diff: [test-diffs/test__product-rating-calculation-28.2.0.test.mjs.diff](test-diffs/test__product-rating-calculation-28.2.0.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-045 · C

**product route gates Review through the tested policy and renderer exposes its basis**

Datei: `test/product-review-indexing.test.mjs:46:1`.

Bisherige Erwartung: product route gates Review through the tested policy and renderer exposes its basis. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The input did not match the regular expression /reviewAssessment\.eligible\s*&&\s*productScore100/. Input:

Technische Ursache: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Unveränderte Score-, Review-, CSS- und Journey-Assertions an der tatsächlichen Geräteimplementierung ausführen.

Begründung: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nachweis: src/pages/produkt/[product].astro; src/pages/produkt/_DevicePage.astro. Exakter Diff: [test-diffs/test__product-review-indexing.test.mjs.diff](test-diffs/test__product-review-indexing.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-046 · C

**34.4 loads one final production Foundation contract**

Datei: `test/production-cleanup-34.4.test.mjs:23:1`.

Bisherige Erwartung: 34.4 loads one final production Foundation contract. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: The input did not match the regular expression /foundation=\{true\}/. Input:

Technische Ursache: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Unveränderte Score-, Review-, CSS- und Journey-Assertions an der tatsächlichen Geräteimplementierung ausführen.

Begründung: Die Geräteimplementierung wurde aus [product].astro nach _DevicePage.astro extrahiert. Der öffentliche Dispatcher delegiert korrekt; Quelltextassertion untersucht die falsche Datei.

Nachweis: src/pages/produkt/[product].astro; src/pages/produkt/_DevicePage.astro. Exakter Diff: [test-diffs/test__production-cleanup-34.4.test.mjs.diff](test-diffs/test__production-cleanup-34.4.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-047 · C

**37.4: sitemap equals every public canonical; internal foundation stays outside the public build**

Datei: `test/release-gate-37.4.test.mjs:36:1`.

Bisherige Erwartung: 37.4: sitemap equals every public canonical; internal foundation stays outside the public build. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: Expected values to be strictly deep-equal:

Technische Ursache: Absichtlich nicht indexierbare Zubehörseiten dürfen außerhalb der Sitemap liegen. Der alte Test fordert dagegen Sitemap-Mitgliedschaft für jede öffentliche HTML-Seite.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Sitemap exakt mit indexierbaren Canonicals vergleichen; Noindex-Seiten müssen weiterhin eindeutig kanonisch sein und außerhalb der Sitemap bleiben.

Begründung: Absichtlich nicht indexierbare Zubehörseiten dürfen außerhalb der Sitemap liegen. Der alte Test fordert dagegen Sitemap-Mitgliedschaft für jede öffentliche HTML-Seite.

Nachweis: astro.config.mjs; test/release-gate-37.4.test.mjs. Exakter Diff: [test-diffs/test__release-gate-37.4.test.mjs.diff](test-diffs/test__release-gate-37.4.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-048 · D

**37.4: historical baselines and all existing product files are byte-identical to the pre-cleanup inventory**

Datei: `test/release-gate-37.4.test.mjs:50:1`.

Bisherige Erwartung: 37.4: historical baselines and all existing product files are byte-identical to the pre-cleanup inventory. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: src/content/products/aqara-smart-pet-feeder-c1.md

Technische Ursache: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: 85 historische Evidenzarchive unverändert lassen. Aktuelle Quellen gegen den übernommenen Stand schützen, alle 110 Geräteidentitäten, Scores, technische Daten und genau 15 GPS-Textkorrekturen prüfen; 20 geschützte Inhalte außerhalb dynamischer Commerce-Slots mit historischem HTML vergleichen und aktuelle Preise/Ziele separat validieren.

Begründung: Historischer Byte-/Gesamtberichtvergleich setzt alte Commerce- und Inhaltsstände mit der heutigen Veröffentlichung gleich. Spätere dokumentierte Preis-/Angebots-/GPS-Korrekturen verletzen diesen zeitlosen Hashvertrag.

Nachweis: scripts/release-readiness/current-contract.mjs; historical-archives.json; reports/gps-quality-2026-12-07/corrections.json. Exakter Diff: [test-diffs/test__release-gate-37.4.test.mjs.diff](test-diffs/test__release-gate-37.4.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-049 · F

**37.3A: authorized current alternative prices preserve all model, score and link guards**

Datei: `test/release-gate-37.4.test.mjs:55:1`.

Bisherige Erwartung: 37.3A: authorized current alternative prices preserve all model, score and link guards. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: petlibro-granary-camera-feeder: current alternative price

Technische Ursache: Historische Preisfixtures übernehmen heutige Prüf-/Fehlerzustände oder zwei Händler, bauen aber HTML nur für einen Händler und mit heutigen statt historischen Alterslabels.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Fixtures besitzen ihren eigenen Preiszeitpunkt, Erfolgsstatus und Händlerumfang. Historisches HTML mit historischem Preiszustand erzeugen; negative Markup-/Score-/Zielmutationen beibehalten.

Begründung: Historische Preisfixtures übernehmen heutige Prüf-/Fehlerzustände oder zwei Händler, bauen aber HTML nur für einen Händler und mit heutigen statt historischen Alterslabels.

Nachweis: test/release-gate-37.4.test.mjs. Exakter Diff: [test-diffs/test__release-gate-37.4.test.mjs.diff](test-diffs/test__release-gate-37.4.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-050 · F

**37.3A: HTML price projection retains scores, script fields and markup**

Datei: `test/release-gate-37.4.test.mjs:73:1`.

Bisherige Erwartung: 37.3A: HTML price projection retains scores, script fields and markup. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: TypeError: Cannot read properties of undefined (reading 'label')

Technische Ursache: Historische Preisfixtures übernehmen heutige Prüf-/Fehlerzustände oder zwei Händler, bauen aber HTML nur für einen Händler und mit heutigen statt historischen Alterslabels.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Fixtures besitzen ihren eigenen Preiszeitpunkt, Erfolgsstatus und Händlerumfang. Historisches HTML mit historischem Preiszustand erzeugen; negative Markup-/Score-/Zielmutationen beibehalten.

Begründung: Historische Preisfixtures übernehmen heutige Prüf-/Fehlerzustände oder zwei Händler, bauen aber HTML nur für einen Händler und mit heutigen statt historischen Alterslabels.

Nachweis: test/release-gate-37.4.test.mjs. Exakter Diff: [test-diffs/test__release-gate-37.4.test.mjs.diff](test-diffs/test__release-gate-37.4.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-051 · C

**Produktschema wird dynamisch erkannt und besitzt Pflichtfelder**

Datei: `test/seo-copilot.test.mjs:157:1`.

Bisherige Erwartung: Produktschema wird dynamisch erkannt und besitzt Pflichtfelder. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: images

Technische Ursache: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nutzerrelevanz: Korrekte Produktdarstellung, dokumentierte Inhalte und Schutz bestehender Daten. SEO-Relevanz: Canonical-/Indexierungs-/Schema-Vertrag direkt betroffen.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Geräte- und Zubehörverträge getrennt prüfen: richtige Ansicht, eindeutige H1, gültige Händlerziele und keine Zubehör-Scores; bedingte Gerätepflichten beibehalten.

Begründung: 65 Zubehörartikel haben bewusst keine erfundenen Testnoten und verwenden eine eigene Produktansicht. Bilder/Rating sind nur für Hauptgeräte verpflichtend.

Nachweis: src/content/schema/product.ts; src/components/accessories/AccessoryProductPage.astro. Exakter Diff: [test-diffs/test__seo-copilot.test.mjs.diff](test-diffs/test__seo-copilot.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).

## TEST-052 · C

**gebaute Vergleiche zeigen neue Produkte samt aktuellen Preisen ohne Duplikate**

Datei: `test/three-fountains-price-refresh.test.mjs:65:1`.

Bisherige Erwartung: gebaute Vergleiche zeigen neue Produkte samt aktuellen Preisen ohne Duplikate. Der konkrete alte Assertiontext und vollständige Testvertrag stehen im JSON-Eintrag.

Tatsächliches Verhalten: AssertionError [ERR_ASSERTION]: beste-trinkbrunnen-fuer-hunde: brook-glass-pet-fountain erscheint passend und genau einmal.

Technische Ursache: Der Vergleich ist redaktionell kuratiert und kein vollständiger Top-N-Katalog. Technisch zugeordnete Modelle müssen nicht alle eine sichtbare Entscheidungskarte erhalten, bleiben aber intern erreichbar.

Nutzerrelevanz: Preis, Verfügbarkeit und Kaufziele. SEO-Relevanz: Indirekt: konsistente serverseitige Inhalte und interne Ziele.

Release-Relevanz: Aufgelöst und im vollständigen Abschlusslauf bestanden; Details in validation.json.

Maßnahme / neue Erwartung: Keine doppelten sichtbaren Karten, gültige Zuordnung und tatsächliche interne Erreichbarkeit prüfen; Preise der tatsächlich sichtbaren Karten mit Quelldaten abgleichen.

Begründung: Der Vergleich ist redaktionell kuratiert und kein vollständiger Top-N-Katalog. Technisch zugeordnete Modelle müssen nicht alle eine sichtbare Entscheidungskarte erhalten, bleiben aber intern erreichbar.

Nachweis: docs/COMPARISON_PRODUCT_VISIBILITY_POLICY.md; test/three-fountains-price-refresh.test.mjs. Exakter Diff: [test-diffs/test__three-fountains-price-refresh.test.mjs.diff](test-diffs/test__three-fountains-price-refresh.test.mjs.diff).

Status: Bestanden im vollständigen Abschlusslauf (1.458/1.458, keine Skips).
