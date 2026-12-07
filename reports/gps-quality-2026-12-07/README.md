# GPS-Tracker-QA · 07.12.2026

## 1. Management-Zusammenfassung

Die belegten lokalen GPS-Probleme sind korrigiert und zentral abgesichert. Alle 14 Tracker wurden im
Datenbestand, erzeugten Produkt-HTML und per direktem öffentlichem HTTP-Abruf geprüft. Zusätzlich wurden
fünf GPS-Vergleiche und 19 zugehörige Ratgeber-/Übersichtsseiten lokal und öffentlich geprüft.

Die ursprünglichen Akku-/Notstrommeldungen GPS-001 bis GPS-003 sind aktuell auf keiner der drei
Tractive-Seiten sichtbar. GPS-004 bleibt differenziert dargestellt. Die erneute Live-Verifikation
ist keine Behauptung, dass in dieser Arbeit etwas veröffentlicht wurde.

Fünf neue Befundgruppen GPS-005 bis GPS-009 betreffen 23 konkrete Vorkommen: 15 gespeicherte
Fremdtexte, einen sichtbaren Reinigungshinweis, zwei Garmin-Laufzeitdatensätze mit jeweils zwei
Zahlenfeldern, vier PAJ-Vergleichsansichten und einen ausgelassenen Pawfit-Entscheidungshinweis.
Alle 23 Vorkommen sind lokal korrigiert; die fünf neuen Befunde bleiben unveröffentlicht.

## 2. Bestandsaufnahme

- 14 GPS-Geräte, davon 0 unveröffentlicht. Der rekursive Audit berücksichtigt auch Entwürfe und künftige Geräte; keine feste Acht-Produkte-Liste mehr.
- Modelle: Enabot ROLA PetTracker; Garmin Alpha T 20 und TT 25; Invoxia Biotracker 2026; MOVA SureTrack Pro; PAJ PET Finder 4G Mini; Pawfit 3; Prothelis area Pets; SATELLAI Collar Go; Tractive DOG 6, DOG 6 XL und CAT 6 Mini; Weenect XS und XT.
- 14 Produktseiten, fünf Vergleiche, 19 Ratgeber-/Übersichtsseiten: insgesamt 38 tatsächlich erzeugte und direkt öffentlich abgerufene Dokumente, jeweils HTTP 200.
- GPS-Zubehör wird von Geräten getrennt; Zubehör-Tags allein machen kein Produkt zum Tracker.
- Die genaue Inventarliste und Renderprüfung stehen in [audit.json](audit.json), ursprüngliche lokale Daten in [baseline.json](baseline.json).
- Prüfkette: Content-/GPS-Schema → Produktdaten/`comparisonData` → Entscheidungsgenerator/Legacy-Renderer → Produktmodell → Produktdetails/Entscheidungshinweise → Markt-/Vergleichskarten → JSON-LD. Import-/Enrichmentpfad zusätzlich geprüft.
- Wiederverwendete Hauptkomponenten: `ProductExperience2`, `ProductDecisionFacts2`, `ProductDetails2`, `MarketProductCard`, `MarketComparison`, GPS-Präsentationsadapter und Vergleichsdatenplattform.

## 3. Gefundene Fehler

- **GPS-005 / PTE-0016:** 15 gespeicherte `decisionFacts` in sechs Produkten verwenden Portions-, Vorrats-, Stellplatz- oder Stromausfallkontext. Sie waren ungeprüfte, gesperrte Originale; nicht alle waren live sichtbar.
- **GPS-006 / PTE-0017:** Beim TT 25 erscheint live und im lokalen Ausgangs-HTML ein allgemeiner Spülmaschinen-/Pumpenhinweis. Der GPS-Reinigungsfallback ist jetzt kategoriegerecht.
- **GPS-007 / PTE-0018:** Garmin-Zahlenfelder nennen drei Tage statt 68 Stunden. Beide Herstellerhandbücher nennen 68 Stunden mit Standardakku, optional 136 Stunden. Vier Zahlenfelder werden exakt auf `68/24` Tage normalisiert; die sichtbaren Original-Laufzeittexte bleiben erhalten.
- **GPS-008 / PTE-0019:** Vier PAJ-Vergleichskarten verwenden Kapazität statt Laufzeit als primären Akkuwert. Der Adapter übergeht bisher `Akkulaufzeit Energiesparmodus` und weitere Modusfelder. Jetzt bleiben alle vorhandenen Modusangaben erhalten.
- **GPS-009 / PTE-0020:** „Bis zu acht Tage“ beim Pawfit 3 wird bisher nicht als belegte Laufzeit erkannt und deshalb im Entscheidungshinweis ausgelassen. Zahlwörter werden jetzt erkannt.

[Exakte 15 Textänderungen](corrections.json). Die Garmin-Umrechnung stützt sich auf das
[T-20-Handbuch](https://www8.garmin.com/manuals/webhelp/GUID-74035D64-33C8-4CC0-8053-23CB54692716/DE-DE/Alpha_T_20_OM_DE-DE.pdf)
und die [TT-25-Spezifikation](https://www8.garmin.com/manuals/webhelp/GUID-992E9C90-AE40-4ED4-B3C4-9D812BD4DF89/DE-DE/GUID-436F95DA-B7C8-4AAD-AE07-BDC58BB735C2.html).

## 4. Ursachenanalyse

Der Enricher prüft ursprünglich Kapazität/Volumen ohne Kategorie vor Akkumerkmalen und erzeugt damit
Futtertexte für Akkukapazitäten. Allgemeine Stromversorgungs-, Abmessungs- und Reinigungsvorlagen
vermischen anschließend stationäre Geräte und Tracker. Der Laufzeitadapter akzeptiert nur einen
exakten Feldnamen. Die Akkuerkennung erkennt Zeitangaben bisher nur mit Ziffern. Hinzu kommen doppelt
gepflegte GPS-Zahlenfelder und fehlende dauerhafte Prüfungen ihrer Übereinstimmung.

Die historische exakte Codeursache der ursprünglichen Tractive-Fehlausgaben ist **nicht abschließend
belegt**: Der damalige fehlerhafte Live-Body und seine Codeversion sind nicht überliefert. Die vorhandenen
Novemberberichte dokumentieren bereits korrigierte Ausgaben. Eine Suche nach „Notstrom“ im Quellcode
oder ein älterer Suchmaschinenstand beweist keinen aktuellen Live-Fehler. Diese Grenze wird nicht durch
eine rückwirkende Vermutung übergangen.

## 5. Umgesetzte Korrekturen

Gemeinsame technische Semantik trennt Akku-Präsenz, Negation einer Nebeneigenschaft, unbekannte Daten,
Energieeinheiten und Zeiteinheiten. GPS-Texte verwenden keine stationären Netz-/Backup-/Vorratshinweise.
Auch der Legacy-Einstieg und GPS-Enricher verwenden die sicheren Regeln. Die gespeicherten 15 falschen
Konsequenzen wurden gezielt ersetzt; keine neuen technischen Eigenschaften erfunden.

Die vorhandenen Tractive-Akkuentscheidungshinweise sind im Endergebnis wortgleich zum Ausgangsstand.
Herstellerangaben, Fremdtests und eigene redaktionelle Einordnung bleiben getrennt. Scores, Teilratings,
Quellen, Preise, Produkt-URLs, SEO-Felder und Markdown-Artikel der 14 Tracker wurden nicht geändert.
Nur vier Garmin-Laufzeitzahlen und die 15 dokumentierten Konsequenzen ändern persistierte Produktdaten.

Geänderte Implementierungsdateien im App-Verzeichnis:

- `src/domain/productExperience/technicalSemantics.mjs` (neu), `decisionQuality.mjs`, `legacyConsequences.ts`, `model.ts`.
- `src/domain/market/buildGpsMarketProduct.mjs`, `src/domain/comparison/comparisonDataPlatform.ts`.
- `src/content/schema/product.ts`, `scripts/product-standard-3/enrich.mjs`, `scripts/audit-gps-cluster.mjs`, `package.json`.
- Sechs Produktdateien: Garmin T 20/TT 25, PAJ PET Finder 4G Mini, Tractive DOG 6 XL, Weenect XS/XT.
- `scripts/product-evidence/check-findings.mjs`, `research/editorial-findings.json`, `docs/editorial-findings.md` und die Fortschreibung des vorhandenen geräteübergreifenden Fehlerberichts.

Die zusätzlichen Auditdateien liegen ausschließlich in diesem Berichtverzeichnis. Automatisch von
Bestandstests überschriebene fremde Auditberichte werden nicht als fachliche Änderungen übernommen.

## 6. Automatisierte Absicherung

Elf neue Tests in `test/gps-quality.test.mjs` prüfen semantische Kategorien-/Einheitenregeln,
Dokumentationslücken, Negationen, Energie-vs.-Zeit, deutsche Zahlwörter, GPS-/Abo-/Vergleichsdatenkonflikte,
den echten Astro-Schemapfad, Entwürfe, Legacy-Einstieg, genehmigte Originaltexte, PAJ-Modi und alle
finalen HTML-Dokumente. DOM-/JSON-LD-Mutationen belegen, dass fehlerhafte sichtbare Werte und falsche
Produktidentität auffallen. Tests prüfen Datenprojektion und Fehlercodes statt nur einzelne Textsätze.

`prebuild` prüft alle GPS-Quellen; der reguläre Build prüft nach Astro und Public-Privacy die erzeugten
Produktseiten und zugehörigen Dokumente. Schemaprüfungen stoppen auch spätere fehlerhafte Importe.
Fehlende GPS-Funktionsfelder werden nicht länger durch `false` ersetzt.

Zwei vorhandene Tests wurden fachlich fortgeschrieben: Der Akku-Negationstest erwartet für GPS keinen
stationären Notstromfallback; die historische Originaltextprüfung akzeptiert ausschließlich die
15 exakten dokumentierten Korrekturen und schützt alle übrigen Originale weiter. Die historische
Baseline wurde nicht umgeschrieben.

## 7. Build- und Testergebnisse

Die endgültigen Zahlen und Befehle stehen in [validation.json](validation.json) und [tests.json](tests.json).
Endlauf: **1.450 Tests, 1.398 bestanden, 52 fehlgeschlagen**; alle 52 bereits im Ausgangslauf fehlgeschlagen, keine neuen fehlgeschlagenen Testnamen. Zwei frühere Preisausgabe-Fehler treten nach dem Neuaufbau nicht mehr auf. **67/67 fokussierte Tests, darunter 11 neue GPS-Tests, sowie 26/26 Affiliate-Core-Tests bestanden.** Vollständige Protokolle: `tests-before.log.gz`, `tests-after.log.gz`, `tests-focused.log.gz`, `tests-affiliate.log.gz` und `build.log.gz`.

Vollständiger PfotenTechnik-Build einschließlich aller Seiten, Asset-Verarbeitung, Public-Privacy und
GPS-HTML-Prüfung wurde ausgeführt; kein Fast-/Teilbuild. Der GPS-Audit meldet keine verbleibenden
Quell- oder HTML-Fehler. Die fokussierte Suite und Affiliate-Core-Suite sind separat aufgeführt.

Der vor Änderungen ausgeführte Gesamtlauf hatte **1.439 Tests, davon 54 fehlgeschlagen**.
Diese Ausgangsfehler betreffen unter anderem historische Hash-/Snapshotprüfungen, Commerce/Verfügbarkeit,
Preisausgabe, Reviews/Score-Einbindung, CSS und SEO. Sie werden nicht als neu verursachte GPS-Regressionen
ausgegeben. Sämtliche Namen und der Vergleich zum Endlauf sind in `tests.json` dokumentiert.

[Integritätsprüfung](integrity.json): Alle 14 GPS-Produktquellen behalten ihre nicht freigegebenen Felder;
alle 38 Canonicals bleiben erhalten. Elf nicht betroffene bisherige Befunde sind unverändert. Eine
separat ausgewiesene Nicht-GPS-Linkabweichung beim Geschenkratgeber bleibt offen; siehe Abschnitt 9.

## 8. Fortgeführte Befundliste

Die maßgebliche Liste bleibt [editorial-findings.json](../../apps/pfotentechnik/research/editorial-findings.json),
mit insgesamt 20 PTE-Einträgen. GPS-001/002 sind Aliasse der bestehenden PTE-0001/0002; GPS-003/004 sind
PTE-0014/0015. GPS-005 bis GPS-009 sind PTE-0016 bis PTE-0020. Vorhandene Historie und Quellen bleiben
vollständig erhalten. Jeder neue GPS-Befund hat Datum, Canonicals, Nachweis, technische Ursache,
Maßnahme, Priorität und Status. Neue lokale Korrekturen werden nicht als live behoben bezeichnet.

[Direkte Live-Belege der Produkte](live.json), [direkte Live-Belege der weiteren 24 Seiten](live-related.json).
Sie enthalten Abrufzeit, HTTP-Status und SHA-256; Suchmaschinenstände sind dafür nicht verwendet worden.

## 9. Offene Risiken

Die bestehenden Fehler der Gesamtsuite sind nicht im Rahmen dieser GPS-Korrektur behoben. Insbesondere
historische Inhaltsfreigaben und pauschale Byte-Snapshots müssen außerhalb dieses Auftrags sauber
fortgeschrieben werden; sie wurden nicht pauschal deaktiviert.

Der vollständige Neuaufbau ändert im vorliegenden Geschenkratgeber zwei **Nicht-GPS**-Vorschaukarten
und damit vier Linkziele gegenüber dem bereits vorhandenen lokalen HTML: zwei Dockstream-Produktlinks
und ihre Händlerlinks werden durch Xiaomi-/Oneisall-Ziele ersetzt. Alle GPS-Linkziele bleiben erhalten.
Der [HEAD-vs.-Arbeitsstand-Abgleich](unrelated-guide-drift.json) zeigt dieselbe Auswahl für denselben
Zeitpunkt mit ursprünglichem und geändertem Code; die Auswahl ist bereits zeitabhängig und der
Ausgangs-Build entspricht insoweit nicht dem aktuellen Quellstand. Kein Geschenkratgeber-/Commerce-Code
oder betroffener Brunnen-Datensatz wurde verändert. Dieser Delta-Befund bleibt ausdrücklich sichtbar;
`verify-integrity.mjs` meldet deshalb einen bekannten Unterschied mit Exitcode 1.

Die Prüfung ist eine vollständige Bestands-/Konsistenzprüfung des GPS-Clusters mit gezielter
Quellenkontrolle, keine neue Laborprüfung oder vollständige Neurecherche jedes unveränderten
Herstellerdetails und Tarifs. Verbleibende Herstellerwidersprüche aus PTE-0013, etwa 2100/2150 mAh beim
XL, werden nicht ohne Auflösung geändert. Die historischen Erstursachen GPS-001 bis GPS-003 bleiben
nur eingeschränkt rekonstruierbar.

Andere Kategorien können von den allgemeinen Kapazitäts-/Strom-/App-Vorlagen im alten Enricher
betroffen sein. Dieser Auftrag belegt keine vollständige Fehlerfreiheit aller Nicht-GPS-Geräte.
Die GPS-spezifischen Regeln sind zentral begrenzt; geschützte Experimentprodukte verwenden ihren
bestehenden Renderer weiter. Keine pauschale Textneufassung anderer Kategorien.

## 10. Veröffentlichungsempfehlung

**NOT READY für eine uneingeschränkte Veröffentlichung des gesamten Builds.** Die GPS-Korrekturen
sind lokal abgeschlossen und geprüft. Die fehlgeschlagenen Bestandstests und die Nicht-GPS-Linkabweichung
müssen vor einer vollständigen Releasefreigabe gesondert beurteilt werden. Ein erfolgreicher
GPS-Audit allein ersetzt diese Entscheidung nicht.

Kein Commit, Push, Deployment, Indexierungsantrag, kostenpflichtiger Dienst oder sichtbares
Browserfenster wurde ausgelöst.

Reproduktion aus dem Repository-Root:

```sh
npm run build:pfotentechnik
npm --workspace apps/pfotentechnik run audit:gps:rendered
npm --workspace apps/pfotentechnik run test:gps
node --test apps/pfotentechnik/test/product-consequences-35.6.test.mjs apps/pfotentechnik/test/editorial-evidence-update-35.6.test.mjs apps/pfotentechnik/test/product-standard-3-enricher-25.4.0.test.mjs
node apps/pfotentechnik/scripts/product-evidence/check-findings.mjs
npm test --workspace apps/pfotentechnik
npm run test:affiliate
node reports/gps-quality-2026-12-07/verify-integrity.mjs
node reports/gps-quality-2026-12-07/diagnose-guide-drift.mjs
```
