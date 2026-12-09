# Verfügbare Google-Daten und konkrete Restlücken

Datenstand der neuen Abfragen: **08.12.2026**. Die Analyse verwendet fest datierte Beobachtungen, keine behauptete Liveprüfung an einem späteren Tag. Es wurden bestehende OAuth-Zugangsdaten ausschließlich lesend verwendet. Kein neues Login, keine neue Property, keine Indexierungsanforderung und kein Überschreiben des Cockpits.

## Bereits erschlossen

- Korrekte **Domain-Property `sc-domain:pfotentechnik.de`**, API-Berechtigung `siteOwner`. Keine zusätzlich zugängliche PfotenTechnik-URL-Präfix-Property wurde geliefert. Domain-Property umfasst Protokolle und Subdomains. Öffentliche HTTP-/www-Aufrufe endeten auf HTTPS non-www.
- Neue API-Abfragen **ohne Länder-, Geräte-, Seiten- oder Queryfilter**, Suchtyp Web, `dataState=all`. Die ursprünglichen 28-Tage-Werte wurden exakt reproduziert. Länder- und Gerätetabellen sind zusätzliche Gruppierungen, keine Einschränkung der Gesamtsumme.
- Beantragtes 16-Monats-Fenster **08.08.2025–06.12.2026**, Tageswerte, Seiten und Queries; 90 Tage und Vorperiode; 28 Tage und Vorperiode. Erste positive Tageszeile am 09.07.2026. Das ist keine unabhängige Bestätigung des ersten Livegangs.
- 16-Monats-Webgesamt: **20 Klicks, 791 Impressionen**. Die Querydimension liefert 121 Zeilen mit zusammen 229 Impressionen und 0 zuordenbaren Klicks. Die Seitendimension liefert 169 Zeilen mit 1.033 Impressionen und 21 Klicks. Diese Gruppen sind **nicht** dieselbe Aggregation wie der Propertygesamtwert und werden nicht passend gerechnet. Seltene/anonymisierte Queries fehlen. [Google erläutert Anonymisierung und unterschiedliche Aggregation.](https://support.google.com/webmasters/answer/17010575)
- Andere Suchtypen separat: Bildersuche **30 Impressionen, 0 Klicks**; Video, News, Discover und Google News jeweils explizite API-Nullwerte im angefragten Zeitraum. Keine fehlende Datenantwort als Null erfunden.
- Länder: insgesamt 41 Zeilen; 16 Monate Deutschland 13 Klicks/532 Impressionen, Österreich 4/69, Schweiz 2/58. Letzte feste 28 Tage: Deutschland 0/7, USA 0/2, Nordmazedonien 0/1. Geräte über 16 Monate: Mobil 14/445, Desktop 5/329, Tablet 1/17.
- **351 neue URL-Inspection-Abfragen**: 350 öffentliche Inhalts-Canonicals und die zusätzliche, nicht öffentliche Canonical-Adresse `/404/` des Fehlerdokuments. Alle Antworten erfolgreich. Die 404-Datei `/404.html` bleibt separat; ihr Zustand wurde nicht aus einer anderen URL übertragen. Google-Inspection zeigt die gespeicherte Indexsicht, keinen aktuellen Render-/Livestest.
- Historische URL-Inspection: fünf vollständige/kleine Läufe vom 24.11., zusammen 543 Anfragen; für den Vergleich wird nur die jeweils neueste exakte URL-Beobachtung verwendet. Kein Summieren über Wiederholungen.
- Sitemap-API: Index am 09.07. eingereicht, zuletzt am **05.12.** geladen, 347 eingereichte Web-URLs, 0 Fehler/0 Warnungen. Das Feld `contents[].indexed=0` ist **veraltet und nicht verwendbar**; es widerspricht den 68 positiven URL-Inspections nicht. [Offizielle Feldbeschreibung.](https://developers.google.com/webmaster-tools/v1/sitemaps)
- Zusätzliche vorhandene Originalexporte in Downloads: Coverage 23.11. mit Diagramm bis **16.11.** (70 indexiert, 351 nicht indexiert; inklusive Alt-/Alternativ-/Weiterleitungs-URLs), Performance 23.11. sowie **Crawling-Statistiken vom 03.11.** für 05.08.–31.10. mit 1.506 Anfragen an 88 Tagen. Beide Hosts meldeten damals „Keine Probleme“. Das ersetzt keine aktuelle Crawlstatistik.
- Ältere Coverage-/Performancequellen, API-Archive und bisherige Analysen sind im Katalog erfasst. Überlappende Zeiträume und Kopien werden nicht addiert. Frühere umgeschriebene GSC-Snapshots bleiben als historische Originale ausgeschlossen.

Das vollständige Metadateninventar steht in `google-data-inventory.json`. 900 katalogisierte Dateien/Belege sind keine 900 unabhängigen Google-Exporte. Es werden weder Tokens noch Client-Secrets kopiert.

## Jetzt manuell benötigt

1. **Indexierung → Seiten:** aktueller Gesamtbericht für „Alle bekannten Seiten“, einschließlich Zeitreihe, Gründen und allen verfügbaren Beispiel-URL-Exporten je Grund. Zusätzlich die aktuelle positive URL-Liste, soweit die Oberfläche sie anbietet. Property, Filter und Exportdatum mitliefern. Damit lassen sich Alt-/Weiterleitungs-/Duplikatbestände außerhalb der 350 aktuellen Canonicals abgrenzen. UI-Exports haben eigene Beispiel-/Zeilenlimits; keine Vollständigkeit außerhalb dieser Limits behaupten.
2. **Einstellungen → Crawling-Statistiken:** letzter verfügbarer 90-Tage-Bericht mit Diagramm, Hosts, Antwortcodes, Dateitypen, Crawlzweck und Googlebot-Typen. Der vorhandene Bericht endet am 31.10. Erforderlich ist besonders die Phase nach Zubehör-/Produktbestandserweiterungen.
3. **Server-/CDN-Zugriffsprotokolle**, falls vorhanden: Googlebot-Verifikation, Datum/URL/Status und Antwortzeit für die geplanten zwölf Experiment-URLs. Keine Besucher-IP-Daten in öffentliche Berichte übernehmen. Es wurde kein neuer Loggingdienst eingerichtet.
4. **Links:** externe Top-verweisende Websites, Top-verlinkte Seiten und Linktexte, verfügbare Gesamt-/Stichprobenzahlen; interne Links separat. Ein Export von Suchtreffern oder unseren eigenen ausgehenden Quellenlinks ersetzt keinen Backlinkbericht.
5. **Manuelle Maßnahmen:** datierter Screenshot/PDF oder Export der tatsächlichen Propertyansicht, auch wenn dort ausdrücklich keine Maßnahmen genannt werden. Ohne Ansicht ist der Status **unbekannt**.
6. **Sicherheitsprobleme:** ebenso datierter tatsächlicher Befund. Erfolgreiches HTTP und funktionierende API belegen nicht, dass Google keine Sicherheitsmeldung führt.
7. **Veröffentlichungshistorie:** bestätigte Deployment-/Live-Abnahmezeiten und Artefakt-/Commitzuordnung. Git-Commit, Contentdatum, Lastmod und ein Releasevorbereitungsbericht sind keine verifizierten Livegangzeiten.
8. **Wirtschaftliche Daten:** bereits vorhandene qualifizierte Händlerklicks sowie Partnerberichte mit Bestellungen, Erlösen und Stornos, Zeitraum/Quelle/Attributionsgrenzen. Fehlende Daten werden nicht als 0 Einnahmen ausgewiesen. Technisch gültige Affiliate-Links belegen keine Nutzung oder Verkäufe.

Die API-Suchanfragen-Vorperioden sind in diesem Auftrag **neu erschlossen**; die frühere 37.3-Lücke besteht dafür nicht mehr. Die Querylisten bleiben dennoch durch Google-Anonymisierung unvollständig. Ein neuer kostenpflichtiger Dienst, neue Zugangsdaten, BigQuery-Billing oder eine Neuautorisierung sind keine Voraussetzung dieses Berichts.

## Grenzen der externen Recherche

64 protokollierte deutschsprachige Suchanfragen über `web.search_query` decken acht Themenbereiche ab. Das Werkzeug legt Suchanbieter, Standort und Personalisierung nicht hinreichend offen. Die Ergebnisse sind eine echte verfügbare Suchstichprobe, **keine vollständige deutsche Google-Top-10**. Deshalb enthalten die CSVs keine erfundenen Google-Ränge, Suchvolumina oder Domain-Ratings. Direkter Browserzugriff auf die Search-Console-Oberfläche war technisch nicht verfügbar; daraus folgt kein negatives Kontobefund.
