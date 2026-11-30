# 36.0 – Öffentlicher Nutzen und Messkonzept

Stand: 30.11.2026. Prioritäten und Aufwand sind redaktionelle/technische Einschätzungen, keine Nachfrage- oder Umsatzmessungen.

## Funktionale Prioritäten

1. **A – Gesamtkostenrechner: implementiert.** Bestehende Preisfrische aus `commerceOffers.mjs`, Abo-/Prepaid-Rechnung aus `subscriptionCosts.ts` und modellgenaue Filterrechnung aus `consumableCosts.mjs` werden zusammengeführt. Ein eigener Adapter liefert ausschließlich veröffentlichte Produktdaten. Die bestehende Kaufberatung bleibt bestehen; darunter steht der Rechner unter `/kaufberatung/#gesamtkosten`. Hoher eigenständiger Nutzwert durch transparente Lücken und vergleichbare Zeithorizonte, mittlerer Aufwand, kein weiteres Datenpflegesystem. Ein Rechneraufruf ist noch kein Nachweis organischer Nachfrage.
2. **D – Kaufberater präzisieren: nächster kleiner Ausbau.** `decisionQuestions.ts` behandelt bei GPS Tierart, Mindestgewicht, Abo und Akku/Live-/Aktivitätspräferenzen; bei Brunnen Mehrtierbedarf, Material, Spülmaschinenteile, Filterkosten und kabellosen Betrieb. Der Futterberater und die bestehenden Entscheidungspfade bleiben separat erhalten. Lücken: tatsächlich belegtes Verhalten bei Internet-/Cloud-/Stromausfall, Reinigungsarbeit jenseits der Spülmaschineneignung und nachgewiesene Ersatzteilversorgung. Zunächst bekannte/unbekannte Modellfelder vereinheitlichen und in vorhandene Fragen einhängen; Unbekanntes darf nicht als „nein“ gewertet werden. Keine neue Universalbewertung. Der Kostenrechner schließt bereits einen Teil der Kostenlücke.
3. **B – direkter Produktvergleich: vorhandene Plattform ausbauen.** `comparisonDataPlatform.ts`, veröffentlichte Vergleiche und Kaufberaterdaten weiterverwenden. Zwei ausgewählte, veröffentlichte Geräte nach den drei bis fünf entscheidenden Unterschieden gegenüberstellen: Tierzugang statt Kamera bei Futterdiebstahl, tatsächliche Stromversorgung statt „wireless“, Gewicht/Passung statt größter Akku. Preise nur bei aktueller EUR-Händlerbestätigung; Folgekosten und Unbekanntes separat. Für 36.0 erfüllt die gezielte SureFeed-/One-RFID-Tabelle bereits einen konkreten Teilbedarf. Ein beliebiger Paarvergleich würde zusätzliche Normalisierung, Konfliktdarstellung und URL-Regeln brauchen; nicht als weitere Funktion implementiert.
4. **C – Ersatzteilfinder: separat vorbereiteter Auftrag.** Hoher konkreter Kaufnutzen, aber Kompatibilität ist die Engstelle. Bestehende Consumables-/Accessory-Schemata und `research/fountain-cost-35.0b.json` wiederverwenden. MVP: Gerät/Generation wählen, ausschließlich explizit diesem Slug zugeordnete Filter/Pumpen/Halterungen zeigen, Beleg/Teilenummer/Prüfdatum und bekannte Einschränkungen anzeigen. Kein Treffer bedeutet „Zuordnung nicht belegt“, nicht „kein Ersatzteil erhältlich“. Unklare Modellcodes, ähnliche Stecker oder Markennamen begründen keine Kompatibilität. Vor Umsetzung: 10–15 konkrete Geräte samt Primärbelegen kuratieren, Generationen/Aliasregeln prüfen, dann vorhandene Zubehörkarten filtern. Abnahme: keine falschen positiven Zuordnungen, Stale-/Unknown-Zustände und Händlerzielprüfung. Größerer redaktioneller Pflegeaufwand; derzeit kein zweiter öffentlicher Teilekatalog.

## Rechenumfang und Grenzen

- Anschaffung einmalig, editierbar. Automatische Übernahme nur aus bestehender aktueller EUR-Preisauswahl; ein fehlender/früherer Preis wird nicht als aktuell ausgegeben.
- Abo über echte Abrechnungsperioden inklusive Vorauszahlung und bereits enthaltener Monate. Bestehende 120-Tage-Regel bleibt erhalten; 36/60 Monate ergänzen 12/24 Monate. Kein Umrechnen fremder Währungen in vermeintliche EUR-Preise.
- Optionale Dienste bleiben standardmäßig ausgeschaltet und werden so beschriftet. Bei Einschalten ohne belegten Preis bleibt der Dienst offen. Eigene jährliche Dienstkosten sind eine ausdrückliche Nutzerannahme, keine Herstellerpreisbehauptung.
- Filter automatisch nur bei einer eindeutigen Filterart, gültigem Intervall, passendem Modell, ausgewähltem frischen EUR-Angebot; bestehende 30-Tage-Regel und Kostenbandbreite. Verbrauchskosten sind anteilig, keine aufgerundeten Packungskäufe.
- Batterien, regelmäßige Ersatzteile und fehlende Filterkosten benötigen eine eigene Jahresannahme. Reparaturen ohne regelmäßiges Intervall werden nicht erfunden. Leere Felder bleiben unbekannt; ausdrücklich 0 ist möglich.
- Strom aus durchschnittlichen Watt × Stunden/Tag × 365 × Tarif ÷ 1.000. Netzteil-Nennleistung ist kein gemessener Verbrauch. Unbekannte Leistungsaufnahme wird nicht vorausgefüllt.
- Konstante Preise/Nutzung, gleich teurer Anschlussvertrag nach Ablauf. Kein Futter/Tierarzt/Versand/unvorhersehbarer Defekt. Ergebnisse sind Szenarien, keine verbindlichen Angebote. Unvollständige Ergebnisse heißen ausdrücklich **Teilsumme**, keine Gesamtkostenrangliste.
- Reine Browserberechnung; keine neuen Speicher-, Tracking-, API- oder OAuth-Funktionen. Kein Import von GSC-/Admin-Daten in die öffentliche Komponente. Ohne JavaScript bleibt der vorhandene Inhalt mit erklärendem Hinweis nutzbar.

Die verfügbaren automatischen Preise/Filterspannen sind in `browser.json` gezählt. Insbesondere alte Filterbelege werden bewusst nicht durch eine neue Datumsangabe scheinaktuell gemacht. Ein dünner Datenbestand ist eine sichtbare Einschränkung, keine Nullkostenannahme.

## Warum diese drei Inhalte zuerst?

1. **Solo 2: P01/P25.** Vorhandene Modellnachfrage, konkrete Seite im 12-Monats-Fenster mit 26 Impressionen, einem Klick und Position 8,2. Ziel: App-/Kamera-/Futterausfall nicht verwechseln, bevor Nutzer unnötig zurücksetzen oder auf Fernfütterung vertrauen. Modellgenaue Herstellerquellen vorhanden. Die bestehende Freigabeoption `showEditorialContent` wird für dieses Produkt aktiviert, damit die überprüfte Markdown-Kaufhilfe tatsächlich erscheint; kein Produkt-Template wird parallel entwickelt.
2. **Zwei Katzen: P02/P10/C01.** Verwandte Mehrkatzen-/Chip-Queries vorhanden, konkrete aktuelle Vergleichs-URL mit 12 Impressionen, keinem Klick, Position 50 im 12-Monats-Fenster. Eigenständige Kaufentscheidung: implantierter Chip versus Halsbandtag, befüllter Schutznapf versus zeitgesteuerte Vorratsausgabe, Connect-Waage versus Standard. Keine zusätzliche Vergleichs-URL und keine neue Rangliste.
3. **Pumpe: P03/P11/P23.** Konkrete Seite mit 11 Impressionen, keinem Klick, Position 8 im selben Fenster; passende Frage nach Plätschern/Pumpenreinigung und Supportfälle. Fehlerbaum, Baureihenunterschied und exakte Teileprüfung bieten mehr als ein generischer Geräuschratgeber. Erst Diagnose, dann Ersatzkauf.

Seiten- und Query-Metriken werden nicht summiert. Historische Aliaspfade wie `/beste-futterautomaten-fuer-zwei-katzen/` oder `/produkt/petkit-yumshare-solo/` sind keine zusätzliche aktuelle Canonical-Nachfrage und werden nicht mit den heutigen Seitenwerten vermischt. GSC-Positionen sind historische Mittelwerte, keine aktuellen Live-Rankings. Die Priorisierung verspricht keine konkrete Steigerung.

## Neue und geänderte URLs

Keine neue indexierbare URL. Geändert und für spätere Auswertung festzuhalten:

- `/produkt/petkit-yumshare-solo-2/`
- `/vergleiche/beste-futterautomaten-fuer-zwei-katzen/`
- `/katzentrinkbrunnen-laut-pumpe/`
- `/kaufberatung/` mit neuem Anker `#gesamtkosten`.

Das bestehende Canonical-/Sitemap-Inventar bleibt bei 269. Der gemeinsame Abo-Helfer wirkt außerdem in bestehenden Produkt-/Vergleichsverbrauchern; deren 12/24-Monats-Verhalten ist durch bestehende Tests geschützt. Kein weiterer Seiteninhalt, Score oder Commercepreis wird dafür verändert.

## Messplan ab tatsächlicher Veröffentlichung

**T0: PENDING.** Lokal erstellte Dateien, `updatedAt` oder Buildzeitpunkt sind kein belegtes Veröffentlichungsdatum. Nach autorisiertem Deployment Commit/Manifest, öffentliche URL, HTTP-Status, Inhaltshash und tatsächlichen Zeitpunkt festhalten und erst dann den Beobachtungszeitraum starten.

1. Die bestehende reguläre Search-/Indexation-Pipeline weiterverwenden. Kein zweiter Google-Lauf aus dem Rechner, keine Indexierungsanträge und keine Bing-Neukonfiguration. Als historische Ausgangslage dienen die gespeicherten GSC-Daten vom 30.11. und die echte Inspection vom 24.11.; keine Behauptung, dass diese den späteren T0 exakt abbilden.
2. Nach Veröffentlichung jede der vier URLs auf sichtbare neue Inhalte/Funktion und unverändertes Canonical prüfen. Das ist **Live-Verifikation PENDING**, kein lokaler Testfehler. Bei der nächsten regulären Inspection pro URL Status, Google-Canonical und letzten Crawl beobachten; ein Nicht-Indexiert-Status ist weder Textbewertung noch Implementierungsfehler.
3. Nach 28 Tagen erste deskriptive Prüfung, nach 56–84 Tagen bei genügend Beobachtungen erneut bewerten: Klicks, Impressionen, CTR und Position je heutiger URL und klar benanntem Query-Cluster, gleiche Fenster/Provider vergleichen, Aliaswerte getrennt. Bei weiter sehr kleinen Fallzahlen als nicht entscheidbar kennzeichnen. Crawldatum und belegtes T0 als notwendige Einordnung dokumentieren.
4. Funktional zunächst die überprüfbaren Nutzeraufgaben beobachten: Modell finden, 1/3/5-Jahres-Szenario vollständig oder bewusst teilweise ausfüllen, passende Produktdaten erreichen. Keine Nutzungs- oder Affiliate-Conversion behaupten: Es wurde kein neues Analytics-Event eingebaut. Bestehende datenschutzkonforme Affiliate-Auswertung darf später getrennt herangezogen werden; ohne Zuordnung bleibt der Rechnerbeitrag unbekannt.
5. Kein kausaler SEO-Erfolgsnachweis allein aus Vorher/Nachher. Saison, Indexierungsänderungen, Preis-/Commerceupdates und andere Veröffentlichungen mitnotieren. Die 20 Experimentseiten aus 35.5 bleiben unberührt; das alte fehlende T0 und die dort dokumentierten früheren Abweichungen werden nicht rückwirkend repariert oder neu definiert.

## Nächste konkrete Arbeiten

- Vor Gesamtdeployment den bereits dokumentierten öffentlichen Zugriff auf Cockpit-Analytics beheben und dessen Veröffentlichungsgrenze separat abnehmen. Keine OAuth-Autorisierung zurücksetzen.
- Anschließend die vier URL-Änderungen mit Manifest freigeben, veröffentlichen und T0/Live-Prüfung protokollieren. Bis dahin kein organischer Erfolgsbericht.
- Als nächste kleine Inhalte P04/P07/P08 mit hardwaregenauen Hersteller-Supportbelegen und vorhandenen Ledgerbefunden vorbereiten; keine pauschalen Firmwarevorgaben.
- Für bessere automatische Kostenabdeckung zuerst aktuelle deutsche Tarif-/Filter-/Batteriebelege gezielt beschaffen. Keine historischen Preisquellen umdatieren und kein bestehendes Monitoring überschreiben.
- Geschützte Paarvergleiche C08–C11 erst nach expliziter Entscheidung über den Experimentschutz bearbeiten; ansonsten zunächst C03/C13 auf bestehenden Vergleichsseiten ausbauen.
