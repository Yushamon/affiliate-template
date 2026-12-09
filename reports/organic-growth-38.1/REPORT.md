# 38.1 – Warum PfotenTechnik kaum Google-Sichtbarkeit besitzt

**Beobachtungsstand: 08.12.2026. Analyseauftrag, keine Implementierung.** Grundlage sind neue autorisierte Google-API-Abfragen, sämtliche erreichbaren öffentlichen HTML-Seiten, historische Originalexporte, 64 Suchstichproben und die inhaltliche Prüfung von 36 öffentlichen Seiten. Die Ergebnisse sind Momentaufnahmen mit exakten Quellenzeiten; keine Liveprüfung an einem späteren Tag wird behauptet.

## Managemententscheidung

**Der unmittelbar belegte Engpass ist eine sehr kleine Google-Index- und Ausspielungsbasis.** Von 347 live indexierbaren Canonicals sind 68 indexiert (**19,6 %**). Weitere 117 sind bereits gecrawlt, aber nicht aufgenommen, 45 nur gefunden und 117 Google unbekannt. Drei zusätzliche, absichtlich nicht indexierbare Zubehör-Canonicals sind ebenfalls unbekannt; zusammen ergibt das 350 öffentliche Inhalts-Canonicals. Die separate 404-Datei erklärt die 351 HTML-Dokumente.

Eine falsche Property oder ein unbemerkter Standardfilter erklärt die niedrigen Gesamtwerte nicht. Ein vollständiger Crawl-Stopp oder eine derzeit belegte siteweite technische Zugriffssperre passt ebenfalls nicht zu den Daten. **Welche konkrete interne Qualitäts-/Priorisierungsentscheidung Google bei jeder ausgeschlossenen Seite trifft, ist nicht nachgewiesen.** Keine Penalty-, KI- oder Affiliate-Abstrafung wird diagnostiziert.

Die redaktionelle Untersuchung zeigt jedoch konkrete Wettbewerbsnachteile: viele aus Daten generierte Urteile ohne eigene vergleichbare Beobachtungen, wiederholte Entscheidungsblöcke, teilweise nicht gleichwertige Alternativen und unpassende Weiterempfehlungen. Das ist eine belegte Produkt-/Redaktionslücke, aber kein kausaler Nachweis für Googles einzelne Ausschlussentscheidung. Nützliche Kompatibilitäts- und Kostenarbeit ist bereits vorhanden. Sie rechtfertigt einen kleinen Wirkungsversuch, keinen weiteren breiten Ausbau.

**Empfehlung:** sechs bestehende Trinkbrunnenseiten gezielt mit überprüfbaren Pflege-/Kompatibilitätsbelegen verbessern und gegen sechs Referenzen beobachten. Neue Kategorien, weitere ähnliche Produktprofile und eine große zweite Affiliate-Website bis zur Auswertung nachrangig behandeln. PfotenTechnik ist bislang **keine wirtschaftlich validierte Blaupause**.

## 1. Was die Google-Daten tatsächlich sagen

Neue API-Abfragen bestätigen die korrekte Domain-Property **`sc-domain:pfotentechnik.de`**, Inhaberzugriff, Websuche, alle Länder und Geräte, ohne Query-/Seitenfilter. Eine Domain-Property erfasst Protokolle und Subdomains. Der 28-Tage-Ausgangsexport wurde exakt reproduziert.

- **09.11.–06.12.:** 10 Impressionen, 0 Klicks, Position 18,1.
- **12.10.–08.11.:** 18 Impressionen, 0 Klicks, Position 10,3.
- **08.09.–06.12. (90 Tage):** 54 Impressionen, 0 Klicks.
- **10.06.–07.09. (Vorperiode):** 737 Impressionen, 20 Klicks.
- **Angefragte 16 Monate, 08.08.2025–06.12.2026:** 791 Impressionen, 20 Klicks. Alle Klicks liegen im Juli. Monatsimpressionen: Juli 675, August 55, September 29, Oktober 18, November 13, Dezember bis 06.12. eine. Erste positive Tageszeile am 09.07.; kein Nachweis eines früheren/ersten tatsächlichen Livegangs.

Die Reichweite war auch vor dem Rückgang klein. Ein Rückgang der absoluten Ausspielung ist belegt; aus den winzigen Monats-/28-Tage-Zahlen folgt keine belastbare CTR- oder positionsbereinigte Rankingdiagnose. Die scheinbar gute mittlere Position einzelner später Monate basiert auf sehr wenigen, teils anderen Suchanfragen.

Im 28-Tage-Fenster entfallen sieben Impressionen auf Deutschland, zwei auf die USA und eine auf Nordmazedonien. Die niedrigen Werte sind somit nicht das Ergebnis eines unbemerkten Deutschlandfilters. Bildersuche liefert im 16-Monats-Fenster 30 weitere Impressionen und 0 Klicks; die übrigen abgefragten Suchtypen explizite Nullwerte.

Die API lieferte 121 sichtbare Queryzeilen, 169 Seitenzeilen sowie Länder-/Gerätegruppen. Queryzeilen enthalten zusammen 229 Impressionen und 0 zuordenbare Klicks, die Propertysumme aber 791/20. Die Seitengruppe enthält 1.033/21. **Nicht passend rechnen oder aufsummieren:** Anonymisierung, interne Zeilenauswahl und Property-/Seitenaggregation unterscheiden sich. [Google erklärt diese Abweichungen.](https://support.google.com/webmasters/answer/17010575) Einzelne offengelegte Queries enthalten Suchoperatoren; sie sind kein sauberer Nachfragenachweis typischer Käufer. Wer diese Suchen ausgelöst hat, ist nicht belegt.

Details: [Google-Dateninventar](google-data-inventory.json), [Rohabfragen](evidence/google-api-export.json), [Datenlücken](google-data-gaps.md).

## 2. Entdeckung, Crawling, Indexierung und Ausspielung getrennt

Die öffentliche Erhebung fand **351 HTML-Antworten**, 350 selbstkanonische Inhaltsseiten und **347 Sitemap-URLs**. Die drei bewusst ausgeschlossenen Zubehörseiten und die Fehlerdatei sind getrennt dokumentiert. Alle erfassten HTML-Abrufe lieferten HTTP 200; die Fehlerdatei ist eine direkt abrufbare Datei, kein getesteter Beweis für den Status beliebiger fehlender URLs. Robots erlaubt Crawling. HTTP-/www-Einstiege endeten beim HTTPS-Haupthost.

351 neue URL-Inspections prüften 350 öffentliche Inhalts-Canonicals sowie zusätzlich `/404/`, das Canonical-Ziel der nicht indexierbaren Fehlerdatei. Dieses zusätzliche Ziel zählt nicht zum öffentlichen Inhaltsbestand. Alle Abfragen waren erfolgreich und blieben unter den bekannten API-Limits. Sie sind Index-Snapshots, keine Indexierungsanträge oder Live-Renderprüfungen.

Der **öffentliche Canonicalbestand von 350** verteilt sich auf:

- 68 indexiert;
- 117 gecrawlt, zurzeit nicht indexiert;
- 45 gefunden, zurzeit nicht indexiert;
- 120 laut Inspection Google unbekannt, darunter die drei live mit Noindex versehenen Seiten.

Ein live vorhandenes Noindex ist nicht automatisch ein von Google schon verarbeiteter Ausschlussgrund. Die CSV führt deshalb aktuelle HTML-Direktiven und Google-Status separat. Alternative-/Duplikat-/Soft-404-/Weiterleitungszustände sind für diese aktuelle Canonicalstichprobe nicht als Googlebefund vorhanden; historische Gesamtberichte enthalten solche Klassen für andere URL-Mengen.

**Seitentypen unterscheiden sich deutlich:**

- Vergleiche: 18 von 28 indexiert.
- Hauptprodukte: 15 von 108 indexiert.
- Zubehör: **0 von 65** indexiert; 13 nur gefunden, 52 unbekannt.
- Ratgeber/sonstige Nutzseiten: 18 von 97 indexiert.
- Herstellerseiten: sechs von 37 indexiert.
- Kategoriehubs: drei von sechs indexiert; zwei unbekannt, einer nur gefunden.

Google kennt also die Website und einen erheblichen Teil ihrer URLs. 230 der 350 aktuellen Canonicals haben einen positiven oder konkreten gefunden/gecrawlt-Status. Das ist **nicht** der vollständige Google bekannte URL-Bestand inklusive Altpfaden und Varianten. Die ältere Coverage-Datei weist zum 16.11. 70 indexierte und 351 nicht indexierte **alle bekannten URLs** aus; dieser andere Nenner darf nicht mit 350 heutigen Canonicals verglichen werden.

185 aktuelle Canonicals haben ein letztes Google-Crawldatum, das jüngste vom 08.12. In dieser selektiven Gruppe liegt der Median etwa 48 Tage zurück; 41 haben einen Crawl seit ungefähr 08.11. Das zeigt unterschiedliche Aktualität, nicht die Besuchsfrequenz je URL. Ein vorhandener Crawl-Statistikexport enthält 1.506 Anfragen an 88 Tagen vom 05.08.–31.10., überwiegend Aktualisierung; er umfasst auch Ressourcen. Eine **aktuelle** Crawlrate und echte Googlebot-URL-Verläufe fehlen.

In 181 verfügbaren Google-/User-Canonicalpaaren gibt es keinen Unterschied. Für den Rest fehlt eine auswertbare Googleauswahl. Ein gegenwärtiger systematischer Canonicalfehler ist damit nicht belegt; vollständige historische Fehlerfreiheit ebenfalls nicht. Die Sitemap wurde laut API am 05.12. verarbeitet, mit 347 eingereichten URLs, ohne Fehler/Warnungen. Ihr API-Feld `indexed=0` ist veraltet und **kein Indexierungsbefund**. [Offizielle Dokumentation.](https://developers.google.com/webmaster-tools/v1/sitemaps)

Auch Indexierung allein reicht nicht: Von den 68 aktuell indexierten Seiten haben 39 keine zurückgegebene 90-Tage-Seitenzeile. Das belegt geringe beobachtete Ausspielung, aber nicht zwingend einen exakten Nullwert für jede fehlende Zeile.

Vollständiger öffentlicher Bestand mit Seitentyp, Kategorie, Datumsbeleg, Sitemap, Eingangskanten, Klicktiefe, Googlezustand, Canonical, letztem Crawl und verfügbaren Leistungszeilen: [URL-Inventar](url-indexation-inventory.csv). Fehlende Werte bleiben leer und sind erklärt.

## 3. Historischer Zusammenhang – was sich nicht seriös behaupten lässt

Die vorhandene Forensik dokumentiert frühere www-/Soft-404-/Alias- und Canonicalfehler sowie zahlreiche parallele Inhalts-/Architekturänderungen. Der erste Performance-Einbruch am 25.07. lag vor dem fehlerhaften Canonicalrewrite vom 27.07. Der historische Coverage-Höchststand lag Mitte August bei 198 gemeldeten URLs, im Novemberbericht bei 70. Dies sind unterschiedlich zusammengesetzte Gesamtbestände, keine vollständige Wiederholungsmessung identischer Inhalte.

Für die **269 exakt überlappenden URLs** der Inspections vom 24.11. und 08.12. ist der Vergleich sauberer: 65 blieben indexiert, vier vormals indexierte stehen jetzt auf gecrawlt/nicht indexiert, drei vormals negative sind jetzt indexiert. Der positive Bestand geht netto von 69 auf 68 zurück. Es gibt keinen Beleg, dass allein die damalige Migration den gesamten fortgesetzten Zustand erklärt.

81 heute öffentliche Canonicals fehlen im Prüfbestand vom 24.11.; davon ist keiner indexiert, 66 sind unbekannt und 15 nur gefunden. **Nicht als exakt 81 neu veröffentlichte Seiten in 14 Tagen ausgeben:** der frühere Lauf verwendete ein damaliges lokales Inventar, keine vollständige Liveinventur, und verifizierte Veröffentlichungszeitpunkte fehlen. Unzureichende Entdeckung und möglicherweise zu breite Expansion sind dennoch gezielte Prüfgegenstände.

Quellen: `apps/pfotentechnik/reports/index-migration-forensics-35.3b/`, damalige Original-Exports sowie neue exakte URL-Inspections. Git-Zeitpunkt, Contentdatum, Sitemap-Lastmod und ein Releasevorbereitungsbericht sind keine verifizierten Livegangzeiten. Die lokalen 37.3-Ergänzungen waren am 08.12. im erfassten HTML nicht vorhanden und bekommen keine Google-Wirkung zugeschrieben.

## 4. Redaktion und Architektur: der konkrete Wettbewerbsnachteil

**36 öffentliche Seiten wurden inhaltlich geprüft**, verteilt über alle sechs Produktwelten, Vergleiche, Hauptprodukte, Zubehör, Ratgeber, Finder/Berater sowie Methodik, Impressum und Affiliateoffenlegung. Gelesen wurden Einstiege, modellspezifische Daten/Entscheidungen, Quellen-/Methodikabschnitte und Weiterwege. Keine alleinige Wortzahl- oder Keywordbewertung. Details: [Einzelbefunde](editorial-quality-audit.json).

Beispiele mit unmittelbarer Kaufrelevanz:

- Der Zwei-Katzen-Vergleich stellt YumShare Dual-Hopper 2 und Granary WiFi als Finalisten heraus, während sein Kurzurteil für getrennte Rationen SureFeed nennt. Die Unterscheidung ist richtig, die mehrfache Entscheidungslinie inkonsistent.
- Die Polar-Nassfutterseite nennt einen Trockenfutterautomaten als günstigere Alternative. Preisähnlichkeit ersetzt keine gleiche Kernaufgabe. Eine allgemeine Dosierfolge passt ebenfalls nur begrenzt zu vorbefüllten Fächern.
- Furbo wird in den nächsten Schritten einem Hunde-Futterautomatenvergleich statt der Kameraentscheidung zugeführt.
- Auf Produktseiten wiederholen sich allgemeine Folgesätze, die nicht immer genau zum konkreten Gerät passen. Connect-Zielgruppen enthalten rohe Datenetiketten. Solche Ausgaben können technisch gültig und redaktionell dennoch schwach sein.
- Die allgemeine Methodik trennt Prüfarten und Provisionen nachvollziehbar. Warum ein einzelnes Produkt exakt einen bestimmten Score erhält, wird dadurch aber noch nicht unabhängig rekonstruierbar. In den geprüften Produktchecks ist fehlende eigene Praxis offen gekennzeichnet; das ist ehrlich, ersetzt jedoch keine originäre Beobachtung.

**Gegenbelege gegen eine pauschale Abwertung des Ansatzes:** Die Filterseiten unterscheiden Modellcodes, Formen, EAN/Packung, bedingte Kompatibilität, unbekannten Versand sowie Verbrauch und tatsächliche Packungskäufe. Die GPS-Texte trennen Position und Übertragung, die Quellen nennen echte externe Fachreviews. Der Devoko-Sensorkonflikt ist im Livecheck transparent und ohne Sicherheitsgarantie dargestellt. Diese Arbeit ist nützlich; nicht jede datenbankgestützte Seite ist austauschbar.

Die interne Struktur hat **keine verwaisten Canonicals**. Alle 350 sind im erfassten Linkgraphen in höchstens drei Klicks erreichbar: 22 in Tiefe 1, 217 in Tiefe 2, 110 in Tiefe 3 plus Startseite. Es gibt 9.244 eindeutige gerichtete Seitenverbindungen, davon 3.435 mit Link im Hauptinhalt. Das sind HTML-Kanten, keine gemessenen Google-Gewichte; eingeklappte Bereiche sind enthalten.

Die Priorisierung ist trotzdem unscharf: **193 Hauptinhalt-Quellseiten verlinken den Hersteller Flappie**, auch aus sachfremden Themen. Der Finder besitzt bereits 105 Hauptinhalt-Eingangsquellen und ist dennoch Google unbekannt. „Einfach mehr interne Links“ ist daher keine begründete Hauptmaßnahme. Kategoriehubs sind echte strukturierte Einstiege, sollten aber klare engere Entscheidungen bündeln statt weitere gleichrangige Unterseiten zu erzeugen.

238 von 350 Seiten sind nach Seitentyp direkt produkt-/zubehör-/vergleichs-/herstellerorientiert (68 %; eigene Klassifikation). Das ist kein Regelverstoß, zeigt aber die redaktionelle Last einer sehr breiten kommerziellen Fläche. Die übrigen Gruppen und Einschränkungen stehen in [internal-link-analysis.json](internal-link-analysis.json).

## 5. Wettbewerb und bisheriges Geschäftsmodell

Die 64 Suchstichproben zeigen Hersteller, Händler, große Redaktionen, kleine Spezialseiten, Handbücher, Foren/Reddit und YouTube. Die Suchquelle ist **keine vollständige deutsche Google-SERP**; keine tatsächlichen Google-Ränge oder Suchvolumina werden erfunden.

Kleine Angebote liefern durchaus konkrete Konkurrenz: [Testberichter.net](https://www.testberichter.net/futterautomat-test-surefeed-mikrochip/) beschreibt eine als eigene mehrwöchige SureFeed-Nutzung dargestellte Erfahrung; [tierkamera.com](https://www.tierkamera.com/haustierkamera-ohne-abo/) bündelt modellbezogene Funktionen und Abo-/Speicherkosten. Das sind beobachtete Darstellungs-/Nutzwertvorteile, keine gemessenen Rankingursachen oder verifizierten Umsatzvorteile. PfotenTechnik muss nicht die nächste Datenbank eines bekannten Produkts liefern, sondern eine verbleibende Unsicherheit konkreter lösen. Mehr dazu: [Wettbewerbsanalyse](competitor-analysis.md), [64 Suchchancen](search-opportunities.csv).

Es fehlen belastbare Link-/Mentionmetriken und wirtschaftliche Exporte. Deshalb sind „keine Backlinks“, „kein Umsatz“ oder „zu wenig Nachfrage“ **nicht bewiesen**. Ein eigener Kandidat ohne Impressionen misst nicht die gesamte Marktnachfrage. Für neue Seiten ist ein eigenständiges Bedürfnis mit eigenem Zusatznutzen erforderlich; der Bericht beauftragt keine.

## 6. Die fünf Maßnahmen mit dem größten begründbaren Potenzial

1. **Eigenständige Pflege-/Kompatibilitätsevidenz auf sechs Bestandsseiten.** Zwei reale, dokumentierte Gerätesituationen mit Originalfotos/Methodik bzw. saubere Quellenmatrix ohne Testbehauptung; dazu konkrete Packungsrechnung und Generationsabgrenzung. Nutzerwert und Differenzierung sind plausibel, Index-/Rankingeffekt bleibt zu messen. Planungsaufwand 3–5 Redaktionstage bei vorhandenem Gerätezugang, sonst kleinere reine Quellenarbeit.
2. **Kaufaufgabe und Empfehlung vereinheitlichen.** Spätere kleine Fütterungsphase: Zwei-Katzen-Vergleich, Polar und SureFeed Connect. Eine klare Aufgabe je Empfehlung, gleichwertige Alternativen oder expliziter Aufgabenwechsel. Keine neue allgemeine Umschreibungsrunde. Planungsaufwand 1–2 Redaktionstage plus Fachprüfung.
3. **Vorhandene präzise Kaufwege nutzbar machen.** Lokales 37.3 separat kontrolliert abnehmen/veröffentlichen, wenn freigegeben; danach nur nachgewiesen sachfremde Empfehlungen im Pilotpfad ersetzen. Keine blanket Linksteigerung und keine neue Architektur. Vor dem Experiment baselinen, damit Kontrollen nicht gleichzeitig verändert werden.
4. **Zitierfähige Originalarbeit statt bloßer Angebotssammlung.** Kleinen datierten Kompatibilitäts-/Kostenbestand oder ein echtes reproduzierbares Prüfprotokoll auf vorhandener URL bereitstellen. Freiwillige fachliche Referenzen ermöglichen; eine spätere Ansprache braucht eigenen Auftrag. Kein Linkkauf oder Spam. Ohne echte Daten kein angebliches Forschungsprojekt.
5. **Geschäftswirkung messbar machen.** Vorhandene Partner-/Hostingdaten erschließen; qualifizierte organische Händlerklicks, passende Varianten und tatsächlich zuordenbare Erlöse/Stornos von eigenen Tests trennen. Falls Messung fehlt, eine minimale gesonderte Umsetzung planen. Dies verbessert nicht direkt Rankings, verhindert aber die nächste wirtschaftlich unbelegte Investition.

Vollständige Maßnahmen mit URLs, Belegen, Nutzer-/SEO-/Geschäftsnutzen, Aufwand, Abhängigkeiten, Kriterien, Zeitfenster und Risiken: [priority-actions.csv](priority-actions.csv). Aufwände sind **Planungsschätzungen**, keine gemessenen Arbeitszeiten oder Umsatzprognosen. Aktuelle manuelle Google-/Crawldaten schließen die verbleibenden Diagnoselücken; sie sind kein Vorwand für eine neue breite Entwicklungsrunde.

## 7. Welche Seiten zuerst, und wie messen wir?

**Erste Phase: sechs URLs**, keine erzwungenen 20:

- `/vergleiche/beste-trinkbrunnen-fuer-katzen/`
- `/filter-im-katzentrinkbrunnen-wechseln/`
- `/produkt/oneisall-3-2l-cordless-fountain/`
- `/produkt/petkit-eversweet-solo-2-fountain/`
- `/produkt/petkit-petkit-filter-unit-3-0-5-pcs/`
- `/produkt/petkit-petkit-filter-unit-rect/`

Vier weitere nachgeordnete Kandidaten: Zwei-Katzen-Vergleich, Polar, SureFeed Connect und Stromausfallratgeber. Auswahl und aktuelle Zustände: `evidence/optimization-shortlist.json`. Kontrollseiten sind ausdrücklich **keine** weiteren Optimierungsziele.

Der [38.2-Versuchsplan](growth-experiment.md) ordnet sechs möglichst ähnliche unveränderte Referenzen nach Seitentyp und Ausgangsindexierung zu. T0 ist ein belegter Livezeitpunkt, nicht ein Git-Commit. Beobachtungen nach **14, 28, 56 und 90 Tagen**: Google-Entdeckung, Crawl nach Veröffentlichung, Indexierung, relevante Queries, Impressionen, Klicks, qualifizierte Händleraktionen sowie Erlöse, falls verfügbar. Geringe Fallzahlen, Anonymisierung, unterschiedliche Produkte und gemeinsame Links begrenzen kausale/statistische Aussagen. Ohne erneuten Crawl kann die Indexentscheidung noch nicht die neuen Inhalte bewerten.

## 8. Was reduzieren – und was bedeutet das für Wassertechnik?

Vorerst reduzieren: neue breite Gerätekategorien, ähnliche Datenblatt-/Herstellerseiten, weitere allgemeine Bestenlisten, wiederholte pauschale Text-/Score-/Titel-/Architekturrunden und neue Tools ohne Nutzungsnachweis. Sachliche Preis-, Sicherheits- und Fehlerpflege sowie angemessene QA bleiben erforderlich. Kein automatisches Löschen, Zusammenlegen oder Noindex des Bestands.

**Technische Komponenten sind wiederverwendbar. Redaktionelle Einzelleistungen sind teils nützlich. Wirtschaftlich validiert ist das Modell noch nicht.** Für Wassertechnik braucht es zuerst einen engen Nachfrage-/Mehrwertnachweis, echte fachliche Evidenz, saubere Live-/Google-/Händlerklickmessung und plausible Pflegekosten/Erträge – oder ein bewusst begrenztes Lernbudget mit offenem Geschäftsrisiko. Details: [affiliate-network-lessons.md](affiliate-network-lessons.md).

## Verbleibende Ungewissheit und Abschlusskontrolle

Aktuelle manuelle Maßnahmen, Sicherheitsprobleme, externe/interne GSC-Linkberichte, neue Crawlstatistik, verifizierte Deploymentzeiten und echte Partnererlöse fehlen. Nicht vorhandene Daten sind keine Null-/Negativbefunde. [Konkrete Exportliste](google-data-gaps.md). Die [Ursachenmatrix](root-cause-matrix.json) trennt Bestätigung, starke Stützung, Plausibilität, Nichtbewertbarkeit und Widerlegung mit Gegenbelegen.

In 38.1 wurden **keine Anwendungscodes, Produktdaten, Titles, Canonicals oder Indexierungsdirektiven geändert**, keine neuen Produkte/Seiten erzeugt, keine Seiten gelöscht, kein Commit/Push/Deployment und kein Indexierungsantrag ausgeführt. Vorhandene Abnahmeberichte bleiben erhalten. Die Dateien in diesem Reportverzeichnis sind Diagnoseartefakte. Die abschließende Prüfung vergleicht ihre Mengen und Quelldaten, CSV-Rundläufe sowie die Hashes des vorherigen Repositorybestands.

**Abschlussprüfung bestanden:** Alle zwölf Pflichtdateien liegen vor. 23 Konsistenzprüfungen bestätigen unter anderem URL-/Statusmengen, Quellenzuordnung, CSV-Inhalte und Versuchsgruppen. Die Hashes von 4.121 zuvor erfassten Repositorydateien stimmen unverändert überein; Git zeigt ausschließlich das neue Diagnoseverzeichnis. Für diesen Analyseauftrag wurden keine neuen Anwendungsbuilds oder Anwendungstests ausgeführt. [Prüfprotokoll mit Dateihashes](evidence/verification.json).
