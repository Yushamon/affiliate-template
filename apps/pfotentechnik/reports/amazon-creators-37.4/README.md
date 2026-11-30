# 37.4 – Amazon Affiliate API: Vorbereitung und aktueller Blocker

Stand: **30.11.2026**. **RELEASE STATUS: BLOCKED** für die vollständige produktive Amazon-Anbindung. **API-VERBINDUNG: ZUGANGSDATEN FEHLEN. BERECHTIGUNG: UNBEKANNT. LIVE-ABNAHME: PENDING.**

Die technische Vorbereitung ist mit kontrollierten Antworten getestet und in den vorhandenen Commerce-Prozess eingebunden. Sie ist bewusst ein **lokaler Lese-Modus**, keine fertige öffentliche Preisübernahme. Es wurden **0 reale Amazon-Produktdaten** abgerufen und keine Produktdateien umgeschrieben. Ein mangels Credentials nicht gestarteter Abruf ist weder ein negativer Berechtigungsbeleg noch ein erfolgreicher Verbindungstest.

## Aktueller offizieller Stand

Unterstützter Nachfolger ist die **Amazon Creators API**. Amazon kennzeichnet PA-API 5 als abgelöst und verweist bestehende Integrationen auf den Nachfolger; es wurde kein alter AWS-Signaturadapter aufgebaut. Die deutsche Dokumentation nennt mindestens **zehn qualifizierte Verkäufe in den vergangenen 30 Tagen**, endgültige Partnerkonto-Annahme, Registrierung und Credentials. Nur der Hauptkontoinhaber kann die Registrierung vornehmen. Ob das konkrete Konto diese Voraussetzungen erfüllt, ist ohne Kontofreigabe und echte API-Antwort nicht feststellbar. „Mehrere Verkäufe“ genügt als Beleg nicht.

Authentifizierung: OAuth-Client-Credentials, für neue EU-Credentials laut aktueller Dokumentation Version 3.2 und regionaler LwA-Endpunkt; der Katalogaufruf geht an `creatorsapi.amazon`, Markt `www.amazon.de`. Credential ID, Secret und Version fehlen in den üblichen lokalen Konfigurationspfaden und der Prozessumgebung. Eine Projekt-Tracking-ID ist vorhanden, ihre Kontozuordnung ist erst live prüfbar; ihr Wert wird hier nicht ausgegeben. Google-Zugangsdaten wurden nicht zweckentfremdet oder verändert.

Quellen: [API und Voraussetzungen](https://partnernet.amazon.de/creatorsapi/docs/en-us/introduction), [Registrierung](https://partnernet.amazon.de/creatorsapi/docs/en-us/onboarding/register-for-creators-api), [PA-API-Ablösung](https://affiliate-program.amazon.com/creatorsapi/docs/en-us/paapiv5-deprecation). Weitere ausschließlich offizielle Quellen sind in [official-sources.json](official-sources.json) verlinkt.

## Bestehende Implementierung und Befunde

Vorher vorhanden: zentrale Amazon-Link-/Tag-Auflösung, gespeicherte Shortlink-Ziele, ASIN-Extraktion, Hauptpreis plus zusätzliche Händlerangebote, strukturierte HTML-Auswertung einschließlich Amazon-Kaufformular, Shopify-Quelle, globale Commerce-Queue und einheitliche Preisbestätigung. **Kein offizieller Amazon-API-Adapter und keine dafür konfigurierten Credentials.** Die vorhandene Implementierung wird weiterverwendet; es gibt weder eine zweite Angebotsdatenbank noch einen zweiten Aktualisierungsbutton.

**ASIN-Abdeckung des aktuellen Quellenbestands:**

- **91 Amazon-Angebote**, aktuell sämtlich Haupt-/Legacy-Angebote; keine zusätzlichen Amazon-Angebote im Bestand. Der Dispatcher unterstützt auch zusätzliche Amazon-Angebote und prüft sie in Fixtures.
- **77 unterschiedliche ASINs**, **12 Angebote ohne auflösbare ASIN**.
- **Zwei doppelt verwendete ASINs** mit jeweils zwei Modellzuordnungen: Granary Dual versus Granary WiFi sowie SureFeed Standard versus Connect. Diese vier Angebote sind gesperrt, nicht automatisch umgemappt.
- **Ein abweichender Marktplatz** ist ebenfalls gesperrt.
- Insgesamt **17 Angebote nicht automatisch abfragbar**, **74 formal abfragbare ASINs**. Das bestätigt die technische Zuordnung, nicht eine neue unabhängige Modell-/Generationsprüfung aller 74 Produkte.

[ASIN-Inventar, konkrete Modelle und Sperrgründe](asin-coverage.json). Es wurden keine Namen gesucht, Links live gescrapt oder ASINs anhand ähnlicher Bezeichnungen ersetzt.

## Fertig vorbereitete Integration

- Nativer serverseitiger Creators-API-Client nach offizieller HTTP-Dokumentation; kein neuer SDK-/Hosting-/Datenbank-Unterbau. OAuth-Token wird im Prozess wiederverwendet. Credentials bleiben lokal/serverseitig, keine Browser-API-Aufrufe.
- Exakte ASIN-/Marktplatz-/EUR-/Link-/Tag-Prüfung, keine Umrechnung fremder Währungen oder Übernahme unpassender Angebote. API-Linkparameter werden unverändert erhalten. Fehlende Preise bleiben Fehler/Unbekannt, niemals 0 €.
- Maximal zehn ASINs pro Batch, Deduplizierung, serieller Zugriff mit mindestens 1,1 Sekunden Abstand und Wiederverwendung noch gültiger Ergebnisse. Ein erfolgreicher Einzelabruf ist Voraussetzung für die vorbereitende größere Gruppe. Nach temporären Ausfällen kann ein weiterer Lauf gültige Prozesscache-Ergebnisse nutzen; nach Neustart ist der Cache absichtlich leer.
- Differenzierte sichere Fehlercodes: fehlende/ungültige Credentials, explizite fehlende Berechtigung, Aktivierungs-/Tagproblem, nicht unterstützte Konfiguration, generische Zugriffsverweigerung, Rate Limit, temporärer Fehler und Produkt-/Identitätsproblem. Nur Amazons ausdrückliches `AssociateNotEligible` bestätigt diese Ursache. Kein roher Response-Text in Logs oder UI.
- Ein kontrollierter Retry für geeignete temporäre Fehler oder Tokenablauf. Längeres `Retry-After` führt zu Cooldown statt unkontrollierter Schleife. Tatsächliche Accountquota bleibt unbekannt; lokale Requestzahlen sind keine verbliebene Amazon-Quote. Dokumentation nennt anfänglich maximal 1 TPS/8.640 TPD, später umsatzabhängige Grenzen.
- Vorhandener Commerce-Button erhält eine Vorbereitung für gebündelte Amazon-Abfragen; Haupt- und Zusatzangebote werden über denselben Provider geprüft. **Amazon wird in normalen Aktualisierungspfaden nicht mehr über Retail-HTML abgefragt.** Andere Händler behalten ihre bisherigen Preise-/Persistierungsabläufe.
- Kompakter Status und gezielter Einzeltest in der vorhandenen Produktpflege. Status-/Test-Routen sind auf Loopback-Peer und lokalen Host beschränkt. Die 35.12-Public-Build-Grenze blockiert zusätzlich Amazon-Admin-Marker, Credential-Payloads und transitive Amazon-Clientmodule.

Die 35.11-Logik für persistierbare andere Händler bleibt erhalten: Erfolgreiche identische Preise erneuern die Bestätigung; Fehler behalten Preis und Datum. Beim neuen API-Lesemodus gilt das für den kurzlebigen Prozesscache: Eine echte erneute Bestätigung erhält ein neues Datum, Cachetreffer nicht. Auch eine erfolgreiche HTTP-Antwort ohne Preis überschreibt nicht den vorherigen gültigen Preis/Bestätigungszeitpunkt.

## Lizenz-/Veröffentlichungsgrenze – noch offen

Neue API-Inhalte werden **nur im lokalen Prozesscache, maximal 24 Stunden**, gehalten. Es werden keine Amazon-Bilddateien heruntergeladen und keine API-Titel, Preise, Bild-URLs oder Affiliate-Links dauerhaft in YAML, Reports oder öffentliche Dateien gespeichert. Auf Platte stehen nur ungefährliche Statusdaten/Zähler/Zeitpunkte. ASIN-Zuordnungen bleiben getrennte vorhandene Redaktionsdaten.

Die aktuellen Regeln begrenzen Content-Caching und verlangen unter anderem eine passende Datums-/Zeitkennzeichnung und Preis-/Verfügbarkeitshinweise; Affiliate-Parameter sind zu erhalten. Bilder dürfen nicht als Bilddateien gecacht werden. Bei Preisvergleichen gelten zusätzliche Anforderungen an neue und gegebenenfalls gebrauchte Preise. [Aktuelle Programmregeln](https://partnernet.amazon.de/help/operating/policies), [von Amazon für DE verlinkte Lizenz](https://partnernet.amazon.de/help/operating/license).

**Deshalb fehlt noch die produktive Preis-/Verfügbarkeits-/Bildübernahme in die statische Website.** Eine reine Buildzeit- oder Browser-Ausblendung garantiert nicht, dass abgelaufene Werte aus statischem HTML, JSON-LD und Caches verschwinden. Ohne garantierte Ablauf-/Auslieferungsgrenze werden solche Inhalte nicht veröffentlicht. Der gewählte Buy-Box-Lesewert ist ausdrücklich keine freigegebene Händler-Bestpreisvergleichsdarstellung.

Auch die vorhandenen älteren öffentlichen Amazon-Preisstände werden durch diese Vorbereitung **nicht nachträglich lizenzkonform erklärt**: Für öffentliche Amazon-Preis-/Verfügbarkeitsanzeigen verlangen die aktuellen Regeln von Amazon bereitgestellte Darstellungen oder regelkonforme API-Daten. Eine alte HTML-Preisbestätigung ist dafür kein neuer Freigabebeleg. Vor dem Produktivrollout ist entweder eine zulässige Auslieferung mit Ablauf sicherzustellen oder eine entsprechende Anzeige wegzulassen. Es wurde keine parallele öffentliche API improvisiert und es wurden keine Produkt-/Experimentquellen pauschal gelöscht oder verändert.

## Tatsächliche Abnahme

- **132/132 gezielte Tests bestanden**: Provider/Auth, Fehlergründe, Rate Limit/Retry-After, Batch/Deduplizierung, Cacheablauf, fehlende Preise, unveränderte Preisbestätigung, Mapping-/Linkprüfung, Haupt-/Zusatzangebote, Commerce-Regressionsfälle und Privacy-Grenze.
- **26/26 Affiliate-/Linktests bestanden**.
- **Acht neue Admin-Headless-Prüfungen bestanden**, ausschließlich simulierte API-Antworten: fehlende Credentials, Testbutton, kontrollierter Erfolg, generisches 403 ohne falsche Verkaufsaussage, Offline-Zustand, mobile/weite Darstellung und keine Secret-/JS-Exposition.
- **15 öffentliche Headless-Prüfungen bestanden**, einschließlich bestehendem Berater/Kostenrechner und öffentlichen Inhalts-/Canonical-Stichproben. Keine sichtbaren Browserfenster.
- **Production Build bestanden: 270 Seiten, 269 unveränderte Sitemap-Canonicals**; lokaler Admin-Build 391 Seiten. Public-Gate: **6.045 Dateien, 317 Textartefakte, keine Findings**. Kein neuer Admin-/Amazon-API-Content im öffentlichen Bundle.
- Öffentliche Regression: 270 HTML-Dateien gegenüber dem nachweislich gleichen öffentlichen Inhaltsstand vor 35.12; keine sichtbaren Text-/Link-/Canonical-/Robots-/JSON-LD-Änderungen. Abweichende Bild-Dateinamen nur bei identischem Bild-SHA normalisiert. Der öffentliche Berater-Endpunkt unterscheidet sich nur im Buildzeitpunkt.
- Drei vorhandene geheime Werte zusätzlich gegen versionierte Textdateien und beide Builds geprüft: **keine Treffer**. Neue Amazon-Credentials sind noch nicht vorhanden. Keine Rohantworten, Tokens oder Credentials ausgegeben.
- **3.366 Bestandsdateien geprüft**, keine fehlende Datei. Sämtliche Produktquellen, Scores, redaktionellen Daten, Originalberichte und **565 historischen Monitoring-Dateien unverändert**. Auch keine erneute Überschreibung älterer QA-Bilder.

[Testergebnisse](tests.json) · [Admin-Fixture-Abnahme](admin-browser.json) · [öffentliche Abnahme](public-render/browser.json) · [Public-Scan](public-scan.json) · [öffentliche Regression](public-regression.json) · [Secret-Scan](secret-scan.json) · [Integrität](integrity.json).

Die 17 bekannten historischen Konflikte werden aus dem unveränderten [35.12-Nachweis](../admin-privacy-35.12/tests.json) übernommen. **Keine vollständige Gesamtsuite in 37.4 erneut ausgeführt und keine historische Fehlprüfung als bestanden ausgegeben.** Die relevante aktuelle Testauswahl ist grün; die Altfehler sind nicht der Grund für den Blockierstatus.

## Jetzt erforderlicher Nutzerschritt

Die lokale leere Datei **`apps/pfotentechnik/.search/amazon-creators.json`** wurde Git-ignoriert mit Modus 0600 angelegt. Als Hauptkontoinhaber im PartnerNet **Tools → Creators API** die Freischaltung prüfen und gegebenenfalls Anwendung/Credentials erzeugen. Credential ID, Secret und tatsächliche Version **ausschließlich lokal im Editor** eintragen; keine Werte im Chat. Danach einmal `npm --workspace apps/pfotentechnik run amazon:test` beziehungsweise den Testbutton des aktuellen lokalen Services verwenden.

[Kurze konkrete Einrichtung, offizielle Quellen und anschließende reale Abnahmeschritte](../../docs/amazon-creators-37.4.md).

Erst nach erfolgreichem echten Einzeltest folgen eine kleine repräsentative Gruppe, Identitäts-/Preis-/Linkprüfung und – bei ausreichender tatsächlicher Quota – der vollständige **Leseabruf ohne Persistierung**. Danach kann die noch offene produktive Preis-Auslieferung anhand realer Daten und der Lizenzgrenze abschließend umgesetzt werden. Das ist keine hier bereits erledigte Live-Abnahme.

**BLOCKED für die vollständige produktive Amazon-Anbindung; Vorbereitung lokal geprüft. API-Verbindung nicht hergestellt, Berechtigung unbekannt, Live-Verifikation PENDING.** Kein neuer SEO-Audit, Indexierungsantrag, Commit, Push oder Deployment.

[Abnahme maschinenlesbar](acceptance.json) · [Release-Dateimanifest](release-files.json).
