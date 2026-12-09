# Vorschlag für 38.2: sechs Bestandsseiten, sechs Referenzseiten

**Noch kein gestartetes Experiment, kein Releaseauftrag.** Auswahlgrundlage sind öffentliche HTMLs und Google-Inspection vom 08.12.2026. Vor T0 sind Zustände und Leistungswerte erneut festzuhalten. Die Paare stehen maschinenlesbar in `evidence/experiment-pairs.json`; Ausgangs-HTML und Prüfsummen in `url-indexation-inventory.csv` und `evidence/live/`.

## Frage und begrenzte Hypothese

Erzeugen konkrete eigene Pflegebeobachtungen und belegte Modell-/Filterkostenentscheidungen auf vorhandenen Trinkbrunnenseiten eher Entdeckung, Indexaufnahme und qualifizierte Nutzung als weitere allgemeine Datenblatttexte? Die Hypothese betrifft den Nutzen eines kleinen Maßnahmenpakets, nicht die Behauptung, Googles Algorithmus isoliert zu erklären.

## Vorher einen stabilen Veröffentlichungsstand herstellen

Die lokalen 37.3-Bedarfseinstiege, Modelllinks und Kostenbeispiele fehlen im erfassten Live-HTML. Sie sind **keine neue 38.2-Idee** und haben noch keine nachgewiesene Google-Wirkung. Wenn ihre Veröffentlichung separat freigegeben wird, zuerst als eigenes Release live verifizieren und einfrieren. Für eine saubere Vorperiode idealerweise 28 Tage ab diesem stabilen Stand erfassen. Wird früher begonnen, die kürzere Vorperiode und den vorherigen Release ausdrücklich als Einschränkung registrieren.

Kein globales Link-/Template-/Navigationsupdate und keine weiteren Produkte, Scoresysteme oder Tools gleichzeitig mit der Treatment-Veröffentlichung. Kontrollseiten dürfen nicht versehentlich neue globale Module bekommen. Bestehende sicherheits- oder sachlich notwendige Korrekturen bleiben möglich, werden aber mit Datum als Störung des Versuchs protokolliert.

## Treatment und Kontrolle

1. Treatment `/vergleiche/beste-trinkbrunnen-fuer-katzen/` – Kontrolle `/vergleiche/beste-trinkbrunnen-fuer-hunde/`. Beide aktuell indexiert, Tiefe 2; unterschiedliche Tiere sind ein bekannter Unterschied.
2. Treatment `/filter-im-katzentrinkbrunnen-wechseln/` – Kontrolle `/biofilm-im-katzentrinkbrunnen/`. Beide indexiert, Tiefe 2; verwandte, nicht identische Pflegeintention.
3. Treatment `/produkt/oneisall-3-2l-cordless-fountain/` – Kontrolle `/produkt/xiaomi-smart-pet-fountain-2/`. Beide indexiert, Tiefe 3; unterschiedliche Marke/Hardware.
4. Treatment `/produkt/petkit-eversweet-solo-2-fountain/` – Kontrolle `/produkt/petlibro-dockstream-2-smart-cordless/`. Beide gecrawlt/nicht indexiert, Tiefe 2; Betriebsart und Marke unterscheiden sich.
5. Treatment `/produkt/petkit-petkit-filter-unit-3-0-5-pcs/` – Kontrolle `/produkt/catit-pixi-trinkbrunnenfilter/`. Beide gefunden/nicht indexiert, Tiefe 3.
6. Treatment `/produkt/petkit-petkit-filter-unit-rect/` – Kontrolle `/produkt/oneisall-oneisall-3-5l-cordless-water-fountain-6pcs-carbon-filters-replacement/`. Beide Google unbekannt, Tiefe 3.

Damit sind auf beiden Seiten drei indexierte Seiten sowie je ein gecrawlter, gefundener und unbekannter Fall vertreten. Es ist **keine randomisierte Studie**. Kleine Gruppen, unterschiedliche Produkte, gemeinsamer Themencluster und mögliche Link-Spillover erlauben keine scheinpräzise Kausalschätzung. Die Kontrollen sollen gemeinsame zeitliche Bewegungen sichtbar machen.

## Konkretes redaktionelles Paket

- Wenn reale Geräte verfügbar sind: identische Bedingungen für Pumpenausbau, Reinigung und Zusammenbau, drei Wiederholungen, Einzelwerte und Median, Originalfotos, genaue Revision, Datum und Versuchsgrenzen. Das bereits vorhandene `reports/purchase-journey-37.3/MESSPROTOKOLL.md` ist eine Vorlage, **kein Messergebnis**. Ohne Gerätezugang stattdessen klar gekennzeichnete Quellen-/Konstruktionsanalyse; keine erfundenen Zeiten, Fotos oder Hygiene-/Sicherheitsversprechen.
- Im Katzenvergleich nur die daraus tatsächlich belegbaren Vor-/Nachteile verwenden. Keine Auswahl nach Provision. Filter und Vergleichsauswahl behalten.
- Filterratgeber: Packung, belegtes Intervall, Preisdatum, Formel, Verbrauchsanteil und aufgerundete Packungszahlung sowie Versandgrenze. Nicht noch einmal die bereits lokal vorhandene 37.3-Rechnung als neue Forschung ausgeben.
- Zwei Filterseiten: kurze Formen-/Generations-/Modellmatrix mit positiven und ausgeschlossenen bzw. unbekannten Zuordnungen; Quellen und Erhebungsstand pro konkreter Relation. Keine bisher unbestätigte Kompatibilität ergänzen. 3,2-l-ONEISALL bleibt insbesondere von nur für 3,5 l belegten Filtern getrennt.
- Belegbare Verweise innerhalb des Treatment-Kaufwegs, keine pauschale Linkmengenerhöhung oder neue Seiten. Canonicals und bestehende URLs beibehalten.

## Ausgangszustand dokumentieren

Vorab festschreiben: Treatment-/Kontrollliste, HTML/Quellfingerabdruck, tatsächlich ausgelieferte Version, Zeitpunkt der Live-Abnahme, Google-Inspectionstatus/Crawlzeit/Canonical, Sitemap, interne Eingangskanten und 28-/90-Tage-GSC-Werte. Fehlende Leistungszeile bleibt fehlend; sie wird nicht auf 0 gesetzt. Die Übersicht eines alten Releasevorbereitungsstands ersetzt diesen Liveanker nicht.

Zusätzlich eine feste, kleine Liste fachlich passender Querygruppen registrieren: konkretes Modell + Filter, Filter 3.0 versus RECT, Pumpenreinigung/-ausbau, Kosten pro Jahr. Die 64 Diagnosequeries sind kein zu erzwingendes Keywordset für sechs Seiten. Eigene Recherche-/Testklicks sowie offensichtliche Suchoperator-Anfragen getrennt kennzeichnen. Google-Anonymisierung kann Queryzahlen unvollständig machen.

## Messpunkte und Entscheidung

- **T0:** Veröffentlichung nur nach gesonderter Freigabe; alle zwölf URLs live prüfen, HTML sichern, keine Indexierungsanträge erforderlich. Tatsächlichen Zeitpunkt protokollieren.
- **Tag 14:** kennt Google alle Treatment-URLs, hat sich der Crawlzeitpunkt nach T0 bewegt, sind Fetch/Canonical/Robots plausibel? Ohne neuen Crawl noch keine Aussage über Googles Bewertung der neuen Inhalte.
- **Tag 28:** Statusübergänge der drei anfangs nicht indexierten Treatmentfälle gegen ihre Vergleichsfälle berichten. Neu gefundene relevante Queryzeilen, Impressionen und organische Klicks exakt nennen. Noch keine flächige Übertragung des Musters.
- **Tag 56:** Als vorab festgelegtes **operatives Lernziel**, keine Prognose: mindestens zwei der drei anfänglich nicht indexierten Treatmentseiten werden aufgenommen, ohne Verlust der drei indexierten Treatmentseiten. Zusätzlich erste fachlich passende Ausspielungen und nachvollziehbare qualifizierte Händlerklicks suchen. Ein erreichtes Ziel beweist wegen der kleinen, nicht randomisierten Gruppen noch keine Kausalität.
- **Tag 90:** Nutzenbelege, Indexierungs-/Ausspielungsverlauf, organische Zugänge, passende Händlerklicks, zuordenbare Bestellungen/Erlöse und tatsächliche redaktionelle Pflegekosten zusammen beurteilen. Fehlen Erlöse oder Attribution, bleibt Wirtschaftlichkeit unbekannt. Kein Umsatz aus Links, technischen Events oder einem einzelnen Klick hochrechnen.

Qualifizierter Händlerklick bedeutet hier: realer Besucher aus dokumentierter organischer Sitzung öffnet nach einer fachlich passenden Modellentscheidung das dazu passende Angebot; Bots, eigene Tests, wiederholte technische Klicks und falsche Varianten separat ausschließen. Welche Messung bestehende Hosting-/Partnerberichte tragen, ist vor T0 zu prüfen. Es wurde in 38.1 kein Tracking implementiert oder neuer Dienst eingerichtet.

## Fortsetzen, begrenzen oder stoppen

Bei technischem Fehler gezielt reparieren und Messanker dokumentieren. Bei fehlendem Crawl zuerst Entdeckung/aktuelle Logs prüfen, nicht immer neue Texte veröffentlichen. Bei neuem Crawl ohne Aufnahme nach 56/90 Tagen Originalnutzen und Intent nochmals an den sechs Fällen prüfen; kein automatisches Löschen oder Noindex. Bei Impressionen ohne Klicks erst mit hinreichender, relevanter Stichprobe das Snippet bewerten. Bei Klicks ohne passende Händleraktionen Entscheidungshilfe und Angebotspassung untersuchen.

Eine zweite Affiliate-Website erst dann wirtschaftlich freigeben, wenn wiederholbare organische Nutzung und ein plausibler Kosten-/Ertragszusammenhang belegt sind – oder der Eigentümer bewusst ein begrenztes Lernbudget mit offenem Geschäftsrisiko beschließt. Dieses Experiment verspricht keine Rankings und ist bei der Ausgangslage wahrscheinlich eher eine Mechanismen- und Nutzungsprüfung als eine statistisch belastbare Conversionstudie.
