# PfotenTechnik 37.3 – finale integrierte Veröffentlichungsabnahme

**Entscheidung: READY WITH KNOWN ISSUES.** Stand: 07.12.2026. Geprüfter Build-Referenzzeitpunkt: `2026-12-07T14:00:00.000Z`.

## 1. Releaseumfang

Der vollständige lokale Arbeitsstand wurde gemeinsam abgenommen: GPS-QA, 37.1, 37.2, die erhaltene Preisaktualisierung für 113 Produkte, Zubehör, bestehende unveröffentlichte Änderungen und Affiliate-/Commerce-Funktionalität.

Der Build enthält **351 HTML-Seiten**, **355 öffentliche HTML-/XML-/JSON-Dokumente**, **175 Produktquellen** (110 Hauptprodukte, 65 Zubehörartikel), **173 veröffentlichte Produktseiten**, **28 Vergleiche** und **31 Befundgruppen**. Zwei Hauptprodukte bleiben gesperrte Entwürfe.

[integration-review.json](integration-review.json) erfasst 210 geänderte versionierte Dateien und sämtliche unversionierten Dateien; 2.273 Source-/Buildinputs sind mit Hashes gebunden. Die letzte auffindbare SEO-Releasequittung vom 09.09.2026 ist kein verlässlicher Nachweis des zuletzt ausgelieferten Git-Commits. Deshalb wird der vollständige aktuelle Artefaktbestand freigegeben, kein behauptetes Delta zu `HEAD~1`. Alle **258 URLs** jener Quittung sind weiterhin vorhanden oder weitergeleitet. Die **96 Weiterleitungsregeln** besitzen vorhandene Ziele und keine erkannte Schleife.

## 2. Tatsächliche Releaseblocker

**Keine nachgewiesenen technischen Blocker im geprüften vollständigen Build.** Es waren keine Änderungen an Anwendung, Produkten, Scores oder Testerwartungen nötig. 37.3 erzeugt ausschließlich Prüfbelege, Manifest und Live-Prüfplan; vorhandene Änderungen wurden nicht zurückgesetzt.

Veröffentlichungsbedingung: Genau diesen vollständigen Build beziehungsweise seinen vollständigen Quellstand verwenden. Neun benötigte Runtime-/Builddateien sind noch unversioniert; ihre konkreten Pfade stehen in `integration-review.json`. Nur den derzeitigen Git-HEAD zu veröffentlichen würde lokale Änderungen auslassen. Commit, Push und Veröffentlichung wurden nicht ausgeführt.

## 3. Durchgeführte Prüfungen

- Frischer **vollständiger Produktionsbuild**, kein Fast-/Teilbuild, inklusive Public Privacy, GPS- und allgemeinem Produkt-HTML-Gate.
- Alle 351 Seiten: Canonical, Indexierungs-/Sitemap-Konsistenz, H1, JSON-LD, interne Linkziele, lokale Ressourcen und Kennzeichnung getrackter Affiliate-Links. Alle seitenspezifischen Ergebnisse stehen im Manifest.
- **23 repräsentative Routen bei 375 und 1.440 Pixeln**: 46 Headless-Seitenansichten, 15 Interaktionsprüfungen, keine Laufzeitfehler, sichtbaren defekten Bilder oder horizontalen Seitenüberläufe. Erfasst sind sämtliche beauftragten Seitentypen einschließlich aller Kategoriegruppen, Zubehör, Vergleich, Ratgeber, Finder/Berater, Hersteller, Geschenkratgeber, Methodik, Rechtstexte und 404. Navigation, Produkt-Fit, Zubehörwahl/Reset, Vergleichsauswahl, Futterberater und Geschenkfinder wurden tatsächlich bedient. Acht Screenshots wurden zusätzlich visuell kontrolliert.
- PTE-0031: Alle vier Darstellungen im tatsächlichen HTML geprüft. Bei Devoko wird keine Sensorzahl als gesichert ausgewählt. Sichtbar sind die widersprüchlichen Angaben, die Grenzen für Alter/Gewicht/Eingewöhnung und ausdrücklich: „Die dokumentierten Schutzfunktionen sind keine Sicherheitsgarantie.“ Die übrigen Herstellerwidersprüche bleiben begrenzt und transparent. [pte-0031-review.json](pte-0031-review.json).

Die Headless-Prüfung verwendete ausschließlich einen lokalen Server und ein isoliertes, fensterloses Chrome-Profil. Der Prüfer unterschied nach einer korrigierten Testannahme Desktop-Navigation vom mobilen Aufklappverhalten; die Anwendung wurde dafür nicht geändert. Die erste Prüfannahme bleibt unter `attempts/` dokumentiert. Die Rechtstexte wurden technisch auf Erreichbarkeit, Darstellung und Verlinkung geprüft; es fand keine juristische Neubeurteilung statt.

## 4. Testergebnisse und Integrität

**1.468/1.468 PfotenTechnik-Tests**, **26/26 Affiliate-Core**, **11/11 GPS**, **10/10 Kategorienprüfungen**. Keine übersprungenen Tests. Alle **15 etablierten Abnahmekommandos** bestehen. [validation.json](validation.json) und `logs/` enthalten Befehle, Exitcodes und Protokolle.

Erhalten und geprüft: **85 historische Evidenzarchive**, **205 historische Linkzugänge samt Häufigkeit**, **20 geschützte Experimentseiten**, **14 GPS-Produkte**, **38 bisherige Canonicals** und die Befundhistorie. Die bestehenden gezielten Korrekturen und Commerce-Zeitlogik aus 37.1/37.2 bleiben erhalten. [integrity.json](integrity.json).

Der neue Vollbuild wurde gegen den akzeptierten vollständigen 37.2-Referenzbuild verglichen: **355 fachlich identische Dokumente** bei identischem Quellfingerabdruck, Datenstand, Referenzzeitpunkt und Laufzeitumfeld. 135 Dokumente unterscheiden sich nur in nachgewiesen bytegleichen Bildaliasen oder äquivalenter Serialisierung. Fachliche Inhalte, Preise, Scores und Links wurden nicht ausgeblendet. [reproducibility.json](reproducibility.json), [reuse-preflight.json](reuse-preflight.json), `image-alias-proof.json`.

## 5. Verbindliches Veröffentlichungsmanifest

- **[release-manifest.json](release-manifest.json):** alle HTML-URLs, Seitentypen, Canonicals, Indexierung, Sitemap-Zugehörigkeit, Quell-/HTML-Hashes, Inventar, seitenspezifische Prüfungen, Befunde und offene Fragen.
- **[public-urls.csv](public-urls.csv):** kompakte URL-Liste für die Live-Abnahme.
- **[public-files.json](public-files.json):** alle 6.462 Artefaktdateien mit Hashes; davon 6.461 öffentlich vorgesehene Dateien/Adressen und `_redirects` als Hostingkonfiguration.
- **[http-first-verification.json](http-first-verification.json):** exakt die **82 bisher nicht separat HTTP-belegten Canonical-Seiten**.

**347 URLs sind indexierbar und in der Sitemap. Vier Seiten sind bewusst Noindex:** drei konkret ausgewiesene Zubehörseiten und die 404-Seite. Die übrigen Zubehörseiten sind nicht pauschal ausgeschlossen. Die beiden Entwürfe sind keine veröffentlichten HTML-Seiten. Historische HTTP-Belege sind als historische Belege gekennzeichnet; es werden keine neuen Live-Ergebnisse behauptet.

## 6. Verbleibende bekannte Einschränkungen

- Die vier Herstellerfragen aus PTE-0031 bleiben offen: Devoko-Sensoranzahl, Flappie-WPA3, ONEISALL-Spülmaschine und WOPET-Mindestkrokettengröße. Die bestehende restriktive beziehungsweise unsicherheitsbewusste Darstellung verhindert unbelegte Versprechen.
- PTE-0028 umfasst auch die beiden unveröffentlichten Granary-Entwürfe. Ihre URLs müssen 404 liefern. Für veröffentlichte Teilmengen können später Live-Belege gesammelt werden; die gesamte Gruppe darf solange nicht als vollständig live verifiziert markiert werden. Dieser Unterschied ist im Manifest und Prüfplan ausdrücklich hinterlegt.
- Öffentliche Produktion, CDN-/Hostingheader, tatsächliche Händlererreichbarkeit und echte mobile Endgeräte sind durch lokale Tests nicht belegt. Der nachfolgende Live-Abgleich bleibt erforderlich. Die technische Byte-Nichtidentität der Astro-Aliase ist nachgewiesen fachlich äquivalent.

Keine allgemeine Optimierungsrunde wurde begonnen. Etwaige weitere visuelle oder redaktionelle Verfeinerungen gehören in spätere Arbeitspakete und sind keine begründeten Blocker dieser Abnahme.

## 7. Geplante Live-Prüfungen

**[LIVE-PRUEFPLAN.md](LIVE-PRUEFPLAN.md)** beschreibt Reihenfolge, Prüfmerkmale, Belegformat und Abbruchkriterien. **[live-verification-queue.json](live-verification-queue.json)** enthält die konkreten Ziele:

1. Robots, Sitemaps und 96 Weiterleitungen prüfen; danach alle 351 HTML-Adressen, priorisiert um die vier Konfliktfälle und die 82 bisher nicht separat HTTP-belegten Seiten.
2. Tatsächlich ausgelieferte Header und Bodies einschließlich Hashes, Canonical, Noindex, JSON-LD und serverseitiger Inhalte mit dem Manifest abgleichen. Auch alle 6.110 öffentlichen Nicht-HTML-Ressourcen sind erfasst.
3. Fehlende Test-URL und beide Entwürfe auf echte 404-Antworten prüfen; kein Soft-404 akzeptieren.
4. Repräsentative Browser-/Affiliate-/Commerce-Funktionen live wiederholen, ohne Checkout oder Bestellung.
5. Alle **21 lokal korrigierten Befundgruppen** anhand ihrer konkreten Kriterien prüfen; PTE-0028 mit den zwei source-only Entwürfen ausdrücklich nur teilweise live belegen. Keine Statusänderung allein aufgrund von HTTP 200 und keine automatische Schließung offener Herstellerfragen.

Begrenzte Abrufrate, protokollierte Redirects und Wiederholungen nur bei temporären Fehlern sind festgelegt. **Keine Indexierungsanträge vorgesehen.** Der Plan wurde nicht gegen die Produktion ausgeführt.

## 8. Veröffentlichungsempfehlung

**READY WITH KNOWN ISSUES für den exakt manifestierten vollständigen lokalen Release.** Die technische Stabilisierungsphase kann lokal abgeschlossen werden. Nach einer separat kontrollierten Veröffentlichung ist der vorbereitete Live-Abgleich Voraussetzung für entsprechende Live-Verifikationsaussagen.

Kein Commit, Push, Deployment oder Indexierungsantrag. Keine neuen Produkte, Ratgeber, Funktionen, Zugangsdaten oder kostenpflichtigen Dienste. Keine sichtbaren Browserfenster und keine Rücksetzung paralleler Änderungen.
