# PfotenTechnik 37.2 – technische und redaktionelle Produktqualität

Abnahme: 07.12.2026. Vergleichszeitpunkt: **2026-12-07T14:00:00.000Z**. Lokaler Arbeitsstand, unveröffentlicht.

## 1. Management-Zusammenfassung

**READY WITH KNOWN ISSUES.** Die vollständige Suite besteht mit **1.468/1.468 Tests**, ohne Fehler und ohne übersprungene Tests. Affiliate-Core: **26/26**, GPS: a **11/11**, neue Kategorienprüfungen separat: **10/10**. Zwei vollständige Produktionsbuilds desselben endgültigen Quellstands stimmen über alle **355 öffentlichen HTML-/XML-/JSON-Dokumente fachlich überein**.

Die Prüfung unterscheidet ausdrücklich Bestandskonsistenz von unabhängiger Produktverifikation. Alle 175 Produktquellen wurden dynamisch berücksichtigt; 96 Nicht-GPS-Hauptprodukte und 65 Zubehörartikel wurden auf die beschriebenen Konsistenz- und Generierungsregeln geprüft. Die 14 GPS-Produkte bleiben vollständig in Source-/HTML- und Regressionstests. Nur der konkrete Solo-2-Quellenkonflikt wurde zusätzlich gezielt öffentlich nachgeprüft.

Ergebniszahlen, ohne Gleichsetzung verschiedener Ebenen:

- **175 erfasste Produkte:** 110 Hauptprodukte und 65 Zubehörartikel; 108 Hauptprodukte veröffentlicht, zwei Entwürfe.
- **92 Hauptprodukte mit mindestens einer korrigierten Daten- oder Ableitungsstelle.** Das bedeutet nicht 92 unabhängig widerlegte Herstellerangaben. Insbesondere wurden unbelegt konkrete Beratungsmerkmale auf „unbekannt“ begrenzt. Keine nachgewiesene neue Zubehör- oder GPS-Sachkorrektur.
- **43 gespeicherte Feldkorrekturen in 36 Produktdateien:** 41 Entscheidungskonsequenzen und zwei Vergleichswerte. Labels, Zahlen, technische Spezifikationen, Scores und Bewertungen wurden dabei nicht geändert.
- **23 korrigierte generierte Hinweise** bei 13 Produkten, darunter **18 einzeln freigegebene Konsequenzänderungen** auf geschützten Experimentseiten.
- **186 korrigierte Profilfelder** bei 88 Nicht-GPS-Produkten; **drei korrigierte Vergleichszellen** bei zwei Produkten.
- Das sind **255 konkrete Schichtvorkommen** (43 + 23 + 186 + 3). Dieselbe sachliche Korrektur kann dabei in Quelle, Generator und Profil erscheinen; diese Zahl ist keine Zahl unabhängiger Produktmängel.
- **Sechs gemeinsame technische Ursachen, sieben korrigierte Befundgruppen.** Vier noch offene Herstellerfragen sind in **einer weiteren Befundgruppe** zentral dokumentiert.

Die vom Nutzer während der Arbeit bestätigte abgeschlossene Preisaktualisierung wurde erhalten. Sie betrifft 113 Produktdateien und ist separat von meinen technischen Korrekturen dokumentiert. Ich habe keine Preise festgelegt oder aktualisiert.

## 2. Vollständiges Produktinventar

[inventory.json](inventory.json) enthält jedes Produkt mit Quelle, URL, Kategorie, Veröffentlichungsstatus, technischen Feldern, Zubehörrelationen und vorhandenen Evidenzquellen. Die Zahlen werden aus den aktuellen Dateien ermittelt, nicht aus Referenzkonstanten.

Hauptkategorien: Futterautomaten **40**, Trinkbrunnen **27**, smarte Katzentüren/Katzenklappen **10**, automatische Katzentoiletten **11**, Haustierkameras **8**, GPS-Tracker **14**. Mikrochip-/RFID-Futtergeräte sind ein zusätzlich geprüftes technisches Teilsegment der Futterautomaten, keine erfundene neue Inhaltskategorie. SureFeed Standard und Connect werden von tatsächlich automatisch dosierenden RFID-Modellen getrennt behandelt.

Entwürfe: `petlibro-granary-2-vision-duo` und `petlibro-granary-2`. Beide bleiben unveröffentlicht und werden trotzdem als Quelldaten/Generatorinputs geprüft.

Die 65 Zubehörartikel verteilen sich nach zugehöriger Gerätegruppe auf Futterautomaten **21**, Trinkbrunnen **16**, GPS **12**, Katzentüren **7** und Katzentoiletten **9**. Alle 17 vorhandenen Zubehörtypen stehen mit ihren Anzahlen im Inventar; darunter Filter, Näpfe, Pumpen, Kühlakkus, Trockenmittel, Tags, Einbauadapter, Tunnel und Ladezubehör.

[html-inventory.json](html-inventory.json) erfasst **351 erzeugte HTML-Seiten**: 350 reguläre Canonical-Seiten plus die 404-Seite. Darunter sind **173 veröffentlichte Produktseiten**, **28 Vergleiche** und **45 Ratgeber-/Beraterseiten mit Produktbezug im Hauptinhalt**. „Produktbezug“ umfasst auch Verlinkungen; nicht jede dieser 45 Seiten enthält einen dynamischen technischen Datensatz. Das Quellinventar weist zusätzlich direkte Markdown-Einbindungen aus. Insgesamt enthalten 285 reguläre Seiten Produktverweise im Hauptinhalt, einschließlich Produkt-, Hersteller- und Vergleichsseiten.

## 3. Prüfungsumfang je Kategorie

- **40 Futterautomaten:** Volumen, Gewicht, Portionseinheiten und Mahlzeiten getrennt betrachtet; Futterarten/Krokettengrenzen, manuelle Mikrochip-Näpfe gegenüber Dosierautomaten, Kühlung, Backup, gespeicherte Pläne, App/Internet, Reinigung und evidenzabhängige Kosten. Keine Liter-zu-Gramm- oder Futtertage-Umrechnung ergänzt.
- **27 Trinkbrunnen:** Tank-/Nutzvolumen, Energie gegenüber Laufzeit, Betriebsmodi, kabellose Pumpe gegenüber Akkubetrieb, Stromversorgung, Spülmaschinenfreigaben, Filter/Pumpe, Material- und App-Angaben sowie belegte Verbrauchskosten. Die vorhandenen Betriebsbedingungen und Herstellermaxima bleiben erhalten.
- **10 Katzentüren:** Implantat-Mikrochip gegenüber RFID-Anhänger und Kamera-KI, dokumentierte Zugangsrichtungen, Hub/App/Offline-Grenzen, Stromquelle sowie typed Einbau-, Ausschnitt- und Durchgangsdaten. Einbauarten werden nicht mehr aus beliebigen Teilwörtern in Produkttexten abgeleitet.
- **11 automatische Katzentoiletten:** vorhandene Streu-/Partikelgrenzen, Alters-/Gewichtsgrenzen, Sensor- und Zyklusangaben, Reinigung, Kamera/Cloud, Abfallbehälter und Ersatzmaterialien anhand der bestehenden strukturierten Modelle und ihrer Darstellung. Hersteller-Schutzfunktionen werden weiterhin nicht als Sicherheitsgarantie dargestellt.
- **8 Kameras:** dokumentierte Kamera-/Speicher-/App-Funktionen, bewegliche gegenüber stationären Geräten, Nachtfunktionen, Stromversorgung und optionale Cloud-/KI-Dienste. Keine Mikrochip- oder Installationsmerkmale aus beiläufigen Begriffen übertragen.
- **65 Zubehörartikel:** alle Modellrelationen, Generationen-/Variantenidentitäten, Packungsgrößen und Einheiten, Quellen-/Wechselintervallpflichten, Geräteziele, ASIN-Kollisionen und fehlende Kostenbasis geprüft. Keine Gerätebewertungen hinzugefügt, keine universelle Kompatibilität erzeugt. Kosten bleiben bei fehlender Grundlage unbekannt statt null Euro.
- **14 GPS-Produkte:** bestehende Source-/HTML-Regeln und alle elf bisherigen Regressionstests einschließlich Akku-/Laufzeitsemantik und Testeinordnung. Keine neue vollständige redaktionelle GPS-Recherche.

Die Prüfung ist eine vollständige Anwendung der beschriebenen Regeln auf den Bestand. Sie ist keine Garantie, jede natürliche Formulierung oder jede Herstellerangabe unabhängig verifiziert zu haben.

## 4. Fehler nach Kategorie und Priorität

Die verbindlichen Befunde stehen ausschließlich im zentralen Register `apps/pfotentechnik/research/editorial-findings.json`:

- **PTE-0024, P1:** 16 gespeicherte Krokettengrößen-Konsequenzen bei 14 Produkten bezogen sich auf Körpergröße/Stellplatz.
- **PTE-0025, P1:** 23 gespeicherte Wasser-/Energiekapazitäts-Konsequenzen bei 21 Produkten verwendeten Futterreichweite oder Portionsgrößen.
- **PTE-0026, P1:** Die manuell befüllten SureFeed-Näpfe erhielten generierte Hinweise zu automatischen Ausgaben. Eine zusätzliche gespeicherte Standard-SureFeed-Konsequenz wurde berichtigt. Ein automatisch dosierender RFID-Automat bleibt ausdrücklich ein anderer Fall.
- **PTE-0027, P1:** Negierte/unbekannte Eigenschaften begründeten fremde Funktionen: unter anderem Fernsteuerung trotz verneintem WLAN, Protokolle trotz bloß fehlender Kamera und Backup aus unbekannten Batteriedaten. Gespeicherte und geschützte generierte Vorkommen sind einzeln belegt.
- **PTE-0028, P1:** Unbelegte Beratungsprofile: App wurde als WLAN behandelt, fehlendes WLAN als Offline-Nachweis, Begriffe in fremden Sätzen als Chip-/Kamera-/Mehrtiereigenschaften. Ein Teilwort in „Temperatur“ konnte sogar einen Türeinbau erzeugen. Die 186 geänderten Felder umfassen WLAN 51, Offline 42, Mehrtiereignung 33, Akku 27, Einbauarten 12, Mikrochip 11 und Kamera 10.
- **PTE-0029, P1:** Zwei veraltete Solo-2-Vergleichswerte behaupteten Akkubetrieb beziehungsweise Spülmaschineneignung entgegen den spezifischen Produktdaten und der Hersteller-FAQ. Bestehender PTE-0011 bleibt unverändert; dies ist die bislang verbliebene Vergleichsprojektion.
- **PTE-0030, P2:** Offline-Zeitplan war über Backup-/Batterie-Aliase aufgelöst. In drei vorhandenen Vergleichszellen fehlten tatsächlich dokumentierte Offline-Pläne. Ein Negativtest verhindert außerdem die unbelegte Ableitung eines Plans allein aus Backup. Es wird nicht behauptet, alle drei bisherigen Zellen hätten ausdrücklich falsche Backup-Texte gezeigt; sie enthielten „–“.
- **PTE-0031, P1, offen:** vier bereits im Bestand gekennzeichnete Herstellerkonflikte; siehe Abschnitt 13.

Kein neuer P0-Fall wurde nachgewiesen. Die 454 anfänglichen automatischen Prüfkandidaten waren ausdrücklich keine 454 bestätigten Fehler. Allgemeine Formulierungen, Dopplungen und abweichender Wortlaut wurden nicht allein deshalb umgeschrieben. [initial-rule-candidates.json](initial-rule-candidates.json) und [comparison-wording-candidates.json](comparison-wording-candidates.json) bewahren die Kandidaten getrennt von den belegten Korrekturen.

## 5. Betroffene Produkte und URLs

Vollständige Einzelbelege:

- [approved-changes.json](approved-changes.json): alle 43 gespeicherten Felder mit Produkt, Pfad, altem/neuem Wert, Ursache und Beleg.
- [source-change-proof.json](source-change-proof.json): exakte Quellhashes der 36 technischen Korrekturdateien; ausschließlich die freigegebenen Sachfelder plus separat erfasste parallele Commerce-Änderungen.
- [generated-fact-corrections.json](generated-fact-corrections.json): alle 23 generierten Konsequenzen, einschließlich manueller Näpfe und der Abgrenzung von Mahlzeiten pro Tag gegenüber Portionseinheiten.
- [rendered-text-corrections.json](rendered-text-corrections.json): die 18 notwendigen Änderungen geschützter Konsequenzen. Labels, Werte, Reihenfolge und Anzahl bleiben unverändert.
- [profile-corrections.json](profile-corrections.json): alle 186 Profilfelder mit altem/neuem Wert; „unbekannt“ wird als JSON null erhalten.
- [comparison-offline-corrections.json](comparison-offline-corrections.json): die drei konkreten Vergleichszeilen.

Produkt-URLs stehen für jeden Slug im Inventar und für jede Befundgruppe im zentralen Register. Die 92 betroffenen Hauptprodukte sind die Vereinigungsmenge dieser Korrekturbelege, keine Summe über mehrfach betroffene Modelle.

## 6. Gemeinsame technische Ursachen

1. Feldbedeutungen wurden anhand ähnlicher Wörter statt technischer Rollen ausgewählt: Größe, Kapazität und Portionierung.
2. Feature-Negationen beziehungsweise Dokumentationslücken wurden nicht sauber auf die betroffene Eigenschaft begrenzt.
3. Das Produktmodell suchte in zusammengefügten Texten und setzte daraus scheinbar konkrete Capability-Werte zusammen.
4. Ein separater Enricher besaß eigene unsichere Vorlagen statt denselben fachlichen Inspector zu verwenden.
5. Veraltete `comparisonData.custom`-Werte überdeckten spezifische dokumentierte Produktdaten.
6. Vergleichs-Aliase vermischten Stromreserve und Offline-Zeitplan.

Diese sechs Ursachen erklären die sieben korrigierten Befundgruppen. Die Herstellerkonflikte sind davon getrennte Quellenfragen.

## 7. Umgesetzte lokale Korrekturen

Die bestehende `technicalSemantics.mjs` wurde erweitert, nicht durch ein konkurrierendes Regelwerk ersetzt. Feldbezogene Präsenz, dokumentierter Akkubetrieb, Offline-Verhalten und Offline-Zeitpläne bleiben getrennt. Bestehende GPS-Semantik bleibt auf ihrem bisherigen Pfad. Ja/Nein mit unbekannten Zusatzdetails bleibt eine bekannte Aussage; „nicht dokumentiert, ob …“ bleibt unbekannt.

Legacy- und aktueller Generator nutzen begrenzte gemeinsame Konsequenzen für nachgewiesene Fehlerfamilien. Bei geschützten Legacy-Seiten wurden keine zusätzlichen Fakten eingeschoben: Auswahl, Zahl, Labels, Werte und Reihenfolge sind gleich. Das aktuelle Modell behandelt manuelles Befüllen und echte Dosierung getrennt. Mahlzeiten pro Tag werden nicht als Portionseinheiten interpretiert.

Der Enricher verwendet für Hauptprodukte denselben Decision-Inspector; Zubehör wird ausgespart. Die alte unabhängige `consequenceFor`-/`buildFacts`-Vorlage wurde entfernt. Der Schema-Refinement-Hook prüft kategorienübergreifend und umfasst Entwürfe. Der Build behält den GPS-Gate und ergänzt den dynamischen allgemeinen Source-/HTML-Gate.

Die neuen Quellkorrekturen betreffen ausschließlich die 43 ausgewiesenen Felder. Scores, Teilbewertungen, SEO, Produktidentitäten, technische Zahlen, Markdown-Haupttexte, vorhandene Testeinordnungen und Quellen wurden nicht pauschal überarbeitet. **113 parallele Commerce-Aktualisierungen wurden nach Bestätigung des Nutzers erhalten:** [parallel-commerce-all.json](parallel-commerce-all.json). Sie sind nicht als technische Korrekturen dieses Auftrags gezählt.

[changed-files.json](changed-files.json) trennt technische Änderungen, parallele Commerce-Dateien, weitere erhaltene/automatisch aktualisierte SEO-Artefakte und Abnahmebelege. Der Ausgangsstand bleibt über `starting-files.json` nachvollziehbar.

## 8. Quellen und Evidenz

Die meisten Korrekturen folgen aus belegbaren inneren Widersprüchen beziehungsweise unzulässigen Ableitungen: Futtermaß ist kein Stellplatzmaß; manuelles Befüllen ist keine automatische Ausgabe; App belegt kein bestimmtes Funkprotokoll; fehlende Kamera belegt keine Protokolle. Dafür wurden keine neuen Hardwareeigenschaften erfunden.

Für Solo 2 bestätigt die modellspezifische Hersteller-FAQ die dauerhafte Stromverbindung zum Pumpen und die fehlende Spülmaschineneignung. Das Handbuch nennt USB-Stromversorgung und Bluetooth; „Wireless Pump“ beschreibt die Pumpe. [PETKIT Produkt-FAQ](https://www.petkit.com/products/eversweet-solo-2), [Herstellerhandbuch P4114](https://instructions.petkit.com/CT-W2_V1.2_20220729%2Bmanual%20.pdf). Der gezielte Abgleich ist in [external-evidence.json](external-evidence.json) dokumentiert.

Herstellerangaben und vorhandene Handbuchbelege bleiben Herstellerbelege. Redaktionelle Konsequenzen sind keine Messungen. Es wurden weder eigene Nutzungserfahrungen noch unabhängige Praxistests, Preise oder Messwerte erfunden. Die differenzierte bestehende GPS-Praxisevidenz wurde unverändert erhalten.

## 9. Automatisierte Absicherung

Zehn neue Tests prüfen dynamisch vorhandene Kategorien, künftige Entwürfe und unbekannte Eigenschaften, scoped Negationen, zusammengesetzte Felder, deutsche Zahlwörter, Kapazität/Laufzeit, manuelle Näpfe, RFID gegenüber Mikrochip, Stromreserve gegenüber Offline-Plan und Kompatibilitäts-/Kostenunsicherheit.

Gezielte Daten-/DOM-Mutationen müssen Fehler auslösen: Energie als Laufzeit, Krokettengröße im Tiermaß-Kontext, positive Funktionen bei verneinter Quelle, veraltete Reinigung/Stromversorgung, falsche Produktidentität in JSON-LD und erfundener Akku im eingebetteten Profil. Die tatsächliche `<dt><span>/<strong>`- und `<dd>`-Struktur wird geprüft; nur die dokumentierte Großschreibung des Satzanfangs wird toleriert.

Der neue HTML-Audit vergleicht alle veröffentlichten Geräte mit der gemeinsamen Generierung und quellengestützten Profilmerkmalen. Zubehör bleibt ohne Review-/Score-Erfindung. Bereits vorhandene Kosten-, Varianten-, Affiliate-, GPS-, Vergleichs- und Strukturprüfungen laufen zusätzlich. Es wurden keine Tests entfernt oder übersprungen.

Zwei historische Testverträge wurden **gezielt** angepasst: exakte Projektion der 41 zusätzlichen gespeicherten Konsequenzen und 18 geschützten Renderänderungen; technische Geschenk-Hinweise nur für die 13 nachgewiesen betroffenen Generatorprodukte. Alle übrigen historischen Hinweise bleiben exakt geschützt. Keine historische Baseline wurde aktualisiert. [protection-contract-changes.json](protection-contract-changes.json) dokumentiert diese Anpassungen.

## 10. Vollständige Testergebnisse

Vorher 37.1: 1.458/1.458 Tests. Nachher: **1.468/1.468**, **0 Fehler**, **0 übersprungen**. Affiliate-Core **26/26**, GPS **11/11**, neue Kategorieprüfungen separat **10/10**. Die zehn neuen Tests sind zusätzlich Bestandteil der vollständigen Suite.

Alle 15 Abnahmekommandos bestehen, darunter Public Privacy, GPS-HTML, allgemeiner Kategorien-HTML-Audit, strenger Build-/URL-/Linkaudit, Vergleichsschema, technischer SEO-Source-Audit, aktuelle Integrität, Befundvalidierung und Diff-Prüfung. Befehle, Exitcodes, Zeitprofil und komprimierte vollständige Protokolle stehen in [validation.json](validation.json) und `logs/`.

Entwicklungszwischenstände sind nicht als Abnahme ausgegeben. Ein anfänglicher HTML-Prüfer las den Wert irrtümlich aus `<dd>` statt `<dt><strong>`; das wurde korrigiert, die Prüfung bleibt exakt. Nach einem nicht abgeschlossenen Build konnte die alte 10-Uhr-Metadatei keinen neuen 14-Uhr-Build bestätigen; die endgültigen Builds besitzen ihren eigenen erfolgreichen Referenz-/Quellnachweis. Ein späterer vollständiger Zwischenlauf mit 1.466/1.468 scheiterte ausschließlich an den beiden oben beschriebenen, noch nicht gezielt projizierten historischen Verträgen. Dieser Lauf bleibt unter `attempts/historical-contracts/` erhalten; die endgültige Abnahme besteht.

## 11. Build- und Integritätsergebnisse

Die endgültigen vollständigen Astro-Builds sind **Build 3 und Build 4**, jeweils 351 Seiten. Build 3 verwendet den vorhandenen Content-Store; für Build 4 wurde nur der Content-Store vorübergehend entfernt und neu erzeugt. Der Bildtransformationscache blieb warm. Frühere Entwicklungsbuilds sind keine Freigabebelege.

Beide finalen Builds verwenden denselben aktuellen Quell-/Datenstand und `2026-12-07T14:00:00.000Z`. Der Zeitpunkt liegt nach der bestätigten Preisaktualisierung und verhindert, dass deren neue Beobachtungen gegenüber der alten 10-Uhr-Referenz scheinbar aus der Zukunft stammen. Die zentrale Commerce-Zeitlogik aus 37.1 bleibt erhalten. Der Build prüft zusätzlich den Quellfingerabdruck vor und nach seiner Ausführung und protokolliert ihn erst nach erfolgreichen Gates.

Ergebnis: **355 fachlich identische öffentliche Dokumente**, bei **111 lediglich byteverschiedenen Dokumenten** durch nachgewiesen identische Bildbytes beziehungsweise äquivalente Attribut-/JSON-Schlüsselreihenfolge. Preise, Scores, Texte, Seiten-/Händlerlinks, DOM-Struktur und JSON-Arrayreihenfolge werden nicht ausgeblendet. Asset-Digests werden je vollständigem Build direkt erfasst. [reproducibility.json](reproducibility.json), [image-alias-proof.json](image-alias-proof.json), `build-final-a.json*`, `build-final-b.json*`. Kein Ergebnis aus 37.1 wurde für den geänderten Quellstand übernommen.

Die Integrität besteht: **85 historische Evidenzarchive bytegleich**, **alle 23 übernommenen Befunde samt Historie exakt erhalten**, **205 historische Linkzugänge einschließlich Häufigkeit**, **20 geschützte Experimentseiten**, **14 GPS-Produkte**, **38 bisherige Canonicals**. Der statische Text der 20 Seiten bleibt außerhalb der 18 exakt belegten Konsequenzänderungen und der bereits definierten dynamischen Commerce-Slots erhalten. Quelle und HTML schützen weiterhin die redaktionell begründeten Bewertungen und Testeinordnungen. [integrity.json](integrity.json).

Weitere Nachweise: vollständiger Generierungspfad mit 13 Schichten in [pipeline.json](pipeline.json); kompletter tatsächlicher Produkt-HTML-Audit in [audit-rendered.json](audit-rendered.json).

## 12. Aktualisierte Befundliste

**31 zentrale Einträge:** die bisherigen 23 unverändert; PTE-0024 bis PTE-0030 lokal korrigiert und unveröffentlicht; PTE-0031 als bestätigter Quellenkonflikt mit vier offenen Einzelfragen. Kategorie, Erstfeststellung, Modelle, URLs, Nachweise, technische Ursache, Maßnahme, Nutzer-/SEO-Relevanz, Priorität und Status sind enthalten.

Die Korrekturbelege in diesem Report sind keine zweite Befundverwaltung. Verbindlich bleiben `research/editorial-findings.json` und die zugehörige Dokumentation. Keine neue Live-Verifikation und kein Commit werden behauptet.

## 13. Verbleibende Risiken

Vier ausdrücklich offene Herstellerfragen, bereits im übernommenen Produkttext eingeschränkt:

- Devoko 90L: widersprüchliche Zahl der Sicherheitssensoren; keine Zahl vereinheitlicht und keine Sicherheitsgarantie abgeleitet.
- Flappie: WPA2 bestätigt, WPA3 widersprüchlich; WPA3 bleibt ungesichert.
- ONEISALL 2-in-1: widersprüchliche Spülmaschinenangaben; die restriktive Anleitung bleibt maßgeblich.
- WOPET Patrol F07 Pro: minimale Krokettengröße 2 oder 5 mm je Herstellerangabe; keine willkürliche Auswahl und kein Mittelwert.

[unresolved-source-questions.json](unresolved-source-questions.json) und PTE-0031 halten diese Fragen zentral nachverfolgbar. Es gibt keine ungeklärte fehlgeschlagene Abnahmeprüfung.

Die früheren Grenzen bleiben sichtbar: Astro-Ausgabe ist fachlich, nicht vollständig byteidentisch; kein vollständig kalter Bildcache wurde getestet; 82 URLs besitzen im bisherigen historischen HTTP-Register keinen eigenen Messbeleg. Das ist keine neue Live-Verfügbarkeitsbehauptung. Die Arbeit enthält weder eine neue sichtbare Browser-/Gestaltungsabnahme noch eine vollständige externe Verifikation sämtlicher Produkteigenschaften. Heuristische Sprachregeln ersetzen keine gezielte Redaktion bei künftig unbekannten Formulierungen.

## 14. Veröffentlichungsempfehlung

**READY WITH KNOWN ISSUES.** Vollständige Tests, beide vollständigen Builds, tatsächliche öffentliche HTML-Artefakte, Privacy, GPS, Canonical-/Indexierungs-/Schema-/SEO-Prüfungen, interne Links, Evidenzarchive, bestehende Befunde und fachliche Reproduzierbarkeit bestehen. Bekannte Herstellerunsicherheiten werden nicht als Gewissheit ausgegeben; sie bleiben die vier ausgewiesenen offenen Sachfragen.

Kein Commit, Push, Deployment oder Indexierungsantrag. Keine neuen Produkte/Ratgeber, Zugangsdaten, kostenpflichtigen Dienste oder sichtbaren Browserfenster. Keine Neugestaltung und keine Rücksetzung paralleler Änderungen.

Lokale Wiederholung aus dem Repository-Root:

```sh
PFOTENTECHNIK_BUILD_AT=2026-12-07T14:00:00.000Z npm run build:pfotentechnik
node apps/pfotentechnik/scripts/release-readiness/acceptance.mjs --report-dir reports/product-quality-37.2
```

Für einen neuen Reproduzierbarkeitsvergleich einen **neuen** Dateinamen mit `reproducibility.mjs --report-dir reports/product-quality-37.2 --record --baseline NAME.json` verwenden, danach vollständig erneut bauen und ohne `--record` vergleichen. Bestehende Eingabemanifeste werden nicht überschrieben; ein fremder Quellfingerabdruck wird abgelehnt.
