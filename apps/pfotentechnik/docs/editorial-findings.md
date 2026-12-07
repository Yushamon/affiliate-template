# Redaktionelle Befundverwaltung

Die versionierte Arbeitsdatei ist `research/editorial-findings.json`. Die Berichte unter
`reports/product-evidence-update-35.6/` bewahren die Erstprüfung. Für neue Wochenprüfungen neue
Quellenbelege ablegen und die bestehende ID weiterverwenden; eine erledigte Meldung nicht duplizieren.

Jeder Datensatz trennt Behauptung, vorhandenen Website-Text, vorgeschlagene Maßnahme und tatsächliche
Umsetzung. `firstKnown: null` bedeutet, dass das erste Bekanntwerden nicht datierbar ist.
`firstRecorded` ist der Beginn der strukturierten Erfassung. `gitCommit: null` bedeutet uncommittiert
oder nicht ermittelt. Der Ausgangscommit des Audits ist kein Korrekturcommit.

Zulässige Statuswerte sind „Neu“, „Bestätigt“, „Zur Korrektur vorgesehen“,
„Korrigiert, aber unveröffentlicht“, „Live verifiziert“ und „Verworfen“.
Jede Änderung braucht einen neuen `history`-Eintrag mit Datum und konkretem Evidenzverweis.
Keine automatischen Statuswechsel aus Alter, fehlendem Suchtreffer oder erfolgreichem Build ableiten.

„Bestätigt“ bestätigt den konkreten Sachverhalt, nicht automatisch einen Website-Fehler.
`kind` unterscheidet redaktionelle Probleme, ergänzte Evidenz, Releasebeobachtungen, Verifikationen und
abgeschlossene Ereignisse. Beim PETKIT-Release wurde die Ableitung eines Feeder-Updates verworfen,
nicht die Existenz des App-Releases. Ein abgeschlossener Cloudvorfall bleibt als Ereignis erhalten.

Für „Live verifiziert“ sind je betroffenem Canonical ein tatsächlicher HTTP-200-Abruf,
Prüfdatum, Body-Prüfsumme und eine inhaltliche Beobachtung erforderlich. Die angegebene Quelle muss
den Abruf nachvollziehbar machen. Ein lokaler Fix bleibt bis zur erneuten Live-Prüfung unveröffentlicht.
Nach einem separat autorisierten Release Commit und Live-Belege nachtragen; diese Verwaltung
veröffentlicht nichts selbst.

Prüfung aus dem Repository-Root:

```sh
node apps/pfotentechnik/scripts/product-evidence/check-findings.mjs
node --test apps/pfotentechnik/test/editorial-evidence-update-35.6.test.mjs
```

Die Prüfung validiert die Aufzeichnung und erkennt fehlende Live-Belege. Sie ersetzt keine
inhaltliche Quellenprüfung. Kontroll- und Testseiten aus 35.5 vor jeder Änderung separat abgleichen.

## GPS-Qualitätssicherung vom 07.12.2026

Die Wochenrecherche-IDs werden als eindeutige `aliases` in derselben Arbeitsdatei geführt,
nicht als zweite Befundverwaltung. Die gesamte bisherige Historie bleibt erhalten:

- GPS-001 → PTE-0001: DOG 6, erneut direkt live verifiziert.
- GPS-002 → PTE-0002: CAT 6 Mini, erneut direkt live verifiziert.
- GPS-003 → PTE-0014: DOG 6 XL, aktueller Akku-/Notstromtext direkt live verifiziert; älterer Suchstand separat behandelt.
- GPS-004 → PTE-0015: differenzierte CAT-6-Mini-Praxisevidenz live verifiziert und erhalten.
- GPS-005 → PTE-0016: 15 gespeicherte Fremdtexte in sechs GPS-Produkten lokal korrigiert.
- GPS-006 → PTE-0017: Garmin-TT-25-Reinigung ohne Pumpen-/Spülmaschinenvorlage lokal korrigiert.
- GPS-007 → PTE-0018: Garmin-Laufzeitzahlen 68/24 statt drei Tage lokal korrigiert.
- GPS-008 → PTE-0019: PAJ-Laufzeitzuordnung in vier Vergleichsansichten lokal korrigiert.
- GPS-009 → PTE-0020: ausgeschriebene Pawfit-Laufzeit wird im Entscheidungshinweis erkannt.

Die fünf neuen Korrekturen bleiben „Korrigiert, aber unveröffentlicht“. Die Schreibweise mit
Komma ist der bestehende Statuswert der Registry und entspricht „Korrigiert aber unveröffentlicht“.
GPS-Aliasse werden zusätzlich auf Eindeutigkeit und dokumentierte technische Ursache geprüft.

[Abnahmebericht und Reproduktion](../../../reports/gps-quality-2026-12-07/README.md).
Die Live-Nachweise enthalten HTTP-Status, Prüfzeitpunkt, Body-SHA-256 und extrahierten Text.
Die historische Erstursache der ursprünglichen Tractive-Fehlausgaben ist mangels damaligem
Live-Body/Code nicht abschließend belegt. Aktuell reproduzierbare Generatorfehler sind davon getrennt.

## Releasefähigkeit 37.1 vom 07.12.2026

PTE-0021 dokumentiert die lokal korrigierte Mischung aus explizitem Auswahlzeitpunkt und
Umgebungsuhr. Der Status bleibt „Korrigiert, aber unveröffentlicht“. Die bestehenden 20 Befunde,
GPS-001 bis GPS-009 einschließlich ihrer Quellen und Statushistorien, bleiben unverändert.
Die getrennte Abnahme von Testschuld, historischen Archiven und reproduzierbarem vollständigem
Build steht im [Releasebericht 37.1](../../../reports/release-readiness-37.1/README.md).

PTE-0022 erfasst zusätzlich 15 lokale Selbstlinks auf Zubehör-Detailbildern. Die geteilte
Kartenkomponente unterscheidet jetzt Detailansicht und Katalognavigation. Auch dieser Befund
bleibt „Korrigiert, aber unveröffentlicht“; Produkt- und Bewertungsdaten sind unverändert.

### PTE-0023 – Drei historische Alternative-Linkzugänge

Die vorhandene Experiment-Schutzliste wurde anhand unveränderter archivierter Linkbelege berichtigt. FEELNEEDY, PetSafe Streamside und Philips PAW3210-02 verlinken wieder in archivierter Reihenfolge auf ihre drei Vergleichsmodelle, darunter ONEISALL 3,5 L. Alle 205 historischen Zugänge einschließlich ihrer Häufigkeiten bleiben strikte Abnahmekriterien. Lokal korrigiert, unveröffentlicht; kein Live-Nachweis. Belege: `../../reports/release-readiness-37.1/historical-link-repair.json`.

## Kategorienübergreifende Produktqualität 37.2 – 07.12.2026

Die bisherigen 23 Einträge einschließlich ihrer Historie bleiben unverändert. Neue Generator-/Projektionsbefunde sind von bereits korrigierten Herstellerdaten getrennt; PTE-0026 verweist auf PTE-0012, PTE-0029 auf PTE-0011.

### PTE-0024 – Futterabmessungen wurden als Tier- oder Stellplatzmaße erklärt

P1 · Korrigiert, aber unveröffentlicht. Einheiten und Feldrollen wurden durch generische Größen-Schlüsselwörter übergangen. Krokettengröße und Futterfreigabe getrennt von Außenmaßen behandeln; nur die belegten Konsequenzen ändern.

Betroffene Modelle: aqara-smart-pet-feeder-c1, catit-pixi-vision-smart-feeder, oneisall-2-in-1-feeder-water, pawsync-smart-pet-feeder, petkit-fresh-element-solo, petkit-yumshare-dual-hopper, petlibro-air-wifi-feeder, petlibro-granary-2-vision, petlibro-granary-dual-feeder, petlibro-granary-wifi-feeder, petlibro-space-smart-feeder, petsafe-healthy-pet-simply-feed, wopet-patrol-f07-pro, xiaomi-smart-pet-food-feeder-2. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.

### PTE-0025 – Wasser- und Akkukapazität wurden als Futterreichweite erklärt

P1 · Korrigiert, aber unveröffentlicht. Ein allgemeiner Kapazitätszweig ignorierte Wasser-, Futter- und Energiemengen. Wasserinhalt ohne Futterportionen erläutern; Akkukapazität von Zeit und Betriebsmodus trennen.

Betroffene Modelle: cat-mate-335-pet-fountain, cat-mate-shell-fountain, oneisall-2-2l-cordless-fountain, oneisall-3-2l-cordless-fountain, oneisall-3-5l-cordless-fountain, oneisall-7l-dog-water-fountain, petkit-eversweet-3-pro-uvc, petkit-eversweet-5-mini, petkit-eversweet-max-2-uvc, petkit-eversweet-max-cordless, petkit-eversweet-solo-2-fountain, petkit-eversweet-solo-se, petkit-eversweet-ultra, petlibro-capsule-dog-fountain, petlibro-dockstream-2-smart, petlibro-dockstream-2-smart-cordless, petlibro-dockstream-cordless, petlibro-dockstream-rfid-smart, petlibro-glacier-ultrafiltration, petlibro-stainless-steel-fountain, xiaomi-smart-pet-fountain-2. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.

### PTE-0026 – Manuelle Mikrochip-Näpfe erhielten automatische Ausgabehinweise

P1 · Korrigiert, aber unveröffentlicht. Die Portionierungsregel behandelte manuelles Befüllen wie eine automatische Ausgabeeinheit. Manuelles Befüllen und Zugangsschutz ausdrücklich von automatischer Dosierung und Zeitplänen trennen; echten RFID-Dosierautomaten nicht pauschal ausschließen.

Betroffene Modelle: surefeed-microchip-pet-feeder, surefeed-microchip-pet-feeder-connect. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.

### PTE-0027 – Negierte oder unbekannte Merkmale begründeten fremde Funktionen

P1 · Korrigiert, aber unveröffentlicht. Feature-Erkennung und Legacy-Konsequenzen übertrugen App, Kamera und Batterie auf Fernzugriff, Protokolle oder Backup ohne passenden Nachweis. Feldbezogene Ja-/Nein-/Unbekannt-Erkennung; keine Protokolle aus Kameralosigkeit, kein Fernzugriff aus negiertem WLAN, kein Backup aus fehlenden Batteriedaten.

Betroffene Modelle: aqara-smart-pet-feeder-c1, cat-mate-c200, cat-mate-c500, catit-pixi-smart-6-meal-feeder, pawsync-smart-pet-feeder, petkit-eversweet-solo-se, petlibro-dockstream-cordless, petlibro-polar-wet-food-feeder, surefeed-microchip-pet-feeder. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.

### PTE-0028 – Beratungsprofile enthielten unbelegte positive und negative Technikmerkmale

P1 · Korrigiert, aber unveröffentlicht. Unbeschränkte Teilwortsuche in zusammengefügten Produkttexten sowie Rückschlüsse von App auf WLAN und von fehlendem WLAN auf Offline-Betrieb. Merkmal, Feld und Kontext gemeinsam auswerten. Mikrochip von RFID-Anhängern unterscheiden; Einbauarten nur für Türen anhand dokumentierter Einbaudaten ableiten. Unbekannt nicht als false behandeln.

Betroffene Modelle: aqara-smart-pet-feeder-c1, brook-glass-pet-fountain, cat-mate-335-pet-fountain, cat-mate-c200, cat-mate-c300, cat-mate-c500, cat-mate-elite-355w, cat-mate-shell-fountain, catit-pixi-smart-6-meal-feeder, catit-pixi-smart-trinkbrunnen, catit-pixi-standard-trinkbrunnen, catit-pixi-vision-smart-feeder, devoko-90l-automatisches-katzenklo, enabot-ebo-air-2, enabot-rola-mini, feelneedy-fn-w18-8l-katzenbrunnen, flappie, furbo-360-hundekamera, furbo-360-katzenkamera, furbo-mini-360, honeyguardian-a305d, honeyguardian-a68, honeyguardian-smart-pet-feeder-s305d, imipaw-3l-automatic-cat-feeder, litter-robot-4, neakasa-m1-plus, neakasa-riko, oneisall-2-2l-cordless-fountain, oneisall-2-in-1-feeder-water, oneisall-3-2l-cordless-fountain, oneisall-3-5l-cordless-fountain, oneisall-5l-automatic-cat-feeder, oneisall-7l-dog-water-fountain, onlycat-mikrochip-katzenklappe, pawbby-smart-pet-feeder, pawsync-smart-pet-feeder, petkit-eversweet-3-pro-uvc, petkit-eversweet-5-mini, petkit-eversweet-max-2-uvc, petkit-eversweet-max-cordless, petkit-eversweet-solo-2-fountain, petkit-eversweet-solo-se, petkit-eversweet-ultra, petkit-fresh-element-infinity, petkit-fresh-element-solo, petkit-puramax-2, petkit-purobot-crystal-duo, petkit-purobot-max-3, petkit-purobot-max-pro-2, petkit-yumshare-dual-hopper, petkit-yumshare-solo-2, petlibro-air-automatic-feeder, petlibro-capsule-dog-fountain, petlibro-dockstream-2-smart, petlibro-dockstream-2-smart-cordless, petlibro-dockstream-cordless, petlibro-dockstream-rfid-smart, petlibro-glacier-ultrafiltration, petlibro-granary-2, petlibro-granary-2-vision, petlibro-granary-2-vision-duo, petlibro-granary-camera-feeder, petlibro-granary-dual-feeder, petlibro-granary-wifi-feeder, petlibro-one-rfid-smart-feeder, petlibro-polar-wet-food-feeder, petlibro-scout-smart-camera, petlibro-space-smart-feeder, petlibro-stainless-steel-fountain, petsafe-freshfeed-refrigerated-feeder, petsafe-healthy-pet-simply-feed, petsafe-mikrochip-katzenklappe, petsafe-petporte-smart-flap, petsafe-smart-feed-2, petsafe-streamside-trinkbrunnen, pettec-cam-360, petwalk-medium-tiertuer, philips-pet-series-paw3210-02, reolink-e1-zoom, surefeed-microchip-pet-feeder-connect, sureflap-dualscan-mikrochip-katzenklappe, sureflap-mikrochip-katzenklappe, sureflap-mikrochip-katzenklappe-connect, wopet-cube-air-ca10, wopet-heritage-view-camera-feeder, wopet-patrol-f07-pro, wopet-pioneer-f01-plus, zeromouse-2-0. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.

### PTE-0029 – Solo-2-Vergleich widersprach Stromversorgung und Reinigungsvorgaben

P1 · Korrigiert, aber unveröffentlicht. Veraltete comparisonData.custom-Werte überdeckten neuere, belegte Spezifikationen. Zwei konkrete Vergleichswerte berichtigen. Hersteller-FAQ bestätigt dauerhaften Netzbetrieb und fehlende Spülmaschinenfreigabe; kabellose Pumpe bedeutet keinen Akkubrunnen.

Betroffene Modelle: petkit-eversweet-solo-2-fountain. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.

### PTE-0030 – Offline-Zeitplan wurde mit Stromreserve verknüpft

P2 · Korrigiert, aber unveröffentlicht. Vergleichs-Aliase vermischten Backup und Offline-Zeitplan; drei dokumentierte Zeitplanwerte erreichten ihre Vergleichszelle nicht. Offline-Zeitpläne zentral nur aus ihrem eigenen dokumentierten Ausfallverhalten auflösen. Beide Vergleichsimplementierungen verwenden denselben Helfer.

Betroffene Modelle: petkit-fresh-element-solo, petlibro-air-wifi-feeder. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.

### PTE-0031 – Vier bestehende Herstellerkonflikte bleiben gezielt ungeklärt

P1 · Bestätigt. Widersprüchliche Herstellerunterlagen beziehungsweise Angebotsvarianten; keine nachgewiesene neue Generierungsfalschaussage. Keine technischen Werte geraten oder gemittelt. Die bestehenden Einschränkungen bleiben erhalten und sind im zentralen Befundregister nachverfolgbar.

Betroffene Modelle: devoko-90l-automatisches-katzenklo, flappie, oneisall-2-in-1-feeder-water, wopet-patrol-f07-pro. Belege und Einzel-URLs stehen im zentralen JSON-Register und unter `../../reports/product-quality-37.2/`. Kein neuer Live-Nachweis.
