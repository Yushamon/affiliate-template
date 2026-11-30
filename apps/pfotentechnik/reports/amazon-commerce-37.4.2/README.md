# 37.4.2 – Amazon-Preisabruf wiederhergestellt

**LOCAL VERIFIED.** Auf ausdrücklichen Nutzerwunsch ist der bestehende automatische HTML-Preisabruf über den zentralen Button **Commerce-Daten aktualisieren** wieder aktiv. Die vorangegangene API-Pflicht und pauschale öffentliche Amazon-Preisunterdrückung sind zurückgenommen. Dies ist eine technische Abnahme und keine Bestätigung der Einhaltung von Amazon-Programmregeln. Der frühere Zwischenstand mit ausschließlich unabhängigen Referenzpreisen ist in `independent-reference-stage.md` dokumentiert und beschreibt nicht mehr die aktuelle Funktion.

## Bestehender Ablauf

Im [lokalen Commerce-Admin](http://localhost:4321/admin/seo/prices/) den vorhandenen Button verwenden. Hauptangebote und Zusatzangebote laufen durch denselben bestehenden Aktualisierungsprozess. Für Amazon wird das primäre Kaufformular mit exakter ASIN und EUR-Preis ausgewertet. Preisbestätigung und Verfügbarkeit bleiben getrennt. Unveränderte erfolgreich gelesene Preise erhalten einen neuen echten Bestätigungszeitpunkt. Fehlgeschlagene Abrufe verändern weder den gespeicherten Betrag noch seine Bestätigung. Redaktionell gesperrte Hauptquellen bleiben gesperrt.

Keine Creators-API-Abfrage findet beim regulären Commerce-Lauf statt. Die bestehende Creators-Anbindung mit Credentials, separatem Verbindungstest, ASIN-Inventar, OAuth, Batch-/Retry-/Cachelogik bleibt erhalten; ihr zuletzt belegter Status ist weiterhin `AssociateNotEligible`. Keine Zugangsdaten geändert. Kein zweiter Aktualisierungsbutton oder neue öffentliche API.

HTTP-Fehler, CAPTCHA-/Robot-Seiten, unerwartete Ziele, abweichende direkte Ziel-ASINs, uneindeutige Preise und falsche Währungen bestätigen keinen Preis. Es gibt keine Umgehung von Sperren, Proxyrotation oder Login-Automation. Die bestehenden Netzwerk-, Redirect-, Größen- und Zeitlimits bleiben erhalten.

## Tatsächliche Preisabdeckung

Gemessen an den primären Gerätepreisbereichen von 108 Produktdetailseiten:

- Produkte mit öffentlichem Gerätepreis: **87 vor 37.4.1 → 20 nach 37.4.1 → 87 jetzt**.
- Amazon-Kaufoptionen mit Betrag: **71 → 0 → 65**. Die übrigen sechs früher zugeordneten Beträge sind unabhängige datierte Hersteller-/Redaktionsreferenzen und werden separat angezeigt.
- Andere Händlerangebote mit Betrag: **20 → 20 → 20**.
- Separate unabhängige Preisorientierungen: **0 → 0 → 6**.
- Affiliate-Kaufübergänge im primären Kaufbereich: **95 → 95 → 95**.
- Vergleichspilot: weiterhin **12 Produkte, fünf bestätigte Preise, funktionsfähiger Budgetfilter, vier Preisobergrenzen**.

Die Zahlen bedeuten keine vollständige frische Amazon-Messung aller Geräte. Alte Preisstände bleiben alt; aktuelle Budget-, Sortier- und Kostenrechnerwerte verwenden die bestehende Aktualitätsprüfung. Unabhängige Referenzbeträge werden nicht als aktuelles Amazon-Angebot oder bestätigte UVP dargestellt. Manuelle Gesamtkosteneingabe bleibt möglich. Drei zuvor unterdrückte Amazon-Preis-Schemadarstellungen sind mit der allgemeinen Preisfunktion wieder vorhanden; es wurden keine Bewertungs-Scores oder Review-Strukturdaten erfunden.

## Echte Funktionsnachweise

1. Lesender Einzelabruf Cat Mate C500: **43,99 EUR**, Methode `amazon-buybox`, 30.11.2026 um **20:46:30 MEZ**. Keine Preisdatei geändert, keine Verfügbarkeit aus dem bloßen Preis abgeleitet. Siehe `html-live-check.json`.
2. Bestehender lokaler Admin-Endpunkt, Furbo-360-Katzenkamera: **HTTP 200, erfolgreich**, Methode `amazon-buybox`, **139,00 EUR** mit echtem Zeitpunkt **20:48:59 MEZ** gespeichert. Siehe `admin-html-single-check.json`.

Ein zwischenzeitlicher Nutzerlauf mit altem Dienststand war bereits abgeschlossen: 110 Produkte, 21 erfolgreich, 89 fehlgeschlagen. Seine Commerce-Änderungen wurden erhalten; der neue HTML-Weg wurde danach aktiviert. Es wurde kein zweiter vollständiger Händlerlauf angestoßen.

## Prüfung und Grenzen

**147 relevante Tests bestanden.** Production-Build: **270 Seiten**, Public-Privacy-Gate **6090 Dateien, null Verletzungen**. Kein weiterer Preisdateiwechsel während des finalen Builds. Acht tatsächliche Headless-Browseransichten für Amazon-Preis und unabhängigen Referenzpreis auf 390×844 und 1440×900 in Hell/Dunkel bestehen; Stichproben wurden visuell betrachtet. Keine sichtbaren Browserfenster geöffnet.

Der gezielte Schutzvergleich bestätigt unveränderte H1, Titel, Metaangaben, Canonicals, Sitemap, Robots sowie sämtliche **398 geschützten eingehenden Experiment-Verlinkungen** einschließlich mehrfacher Links. Die 29 inzwischen geänderten Produktquellen betreffen ausschließlich Commerce-Felder; redaktionelle Texte bleiben unverändert. Dazu gehören die erhaltenen Nutzeraktualisierungen und die ausdrücklich durchgeführte Furbo-Einzelbestätigung. Eine neue vollständige SEO-Prüfung wurde nicht ausgeführt. Zugangsdaten bleiben lokal Git-ignoriert mit Modus 0600; keine Treffer im öffentlichen Build oder in versionierten Dateien.

Die gesamte historische Testsuite wurde hierfür nicht erneut ausgeführt und wird nicht als fehlerfrei erklärt. Kein Commit, Push oder Deployment. Der lokale Admin läuft; öffentliche Veröffentlichung steht weiterhin aus. Die allgemeine Landingpage-Arbeit 36.4 ist durch diese Commerce-Abnahme nicht als abgeschlossen erklärt.

Messwerte: `corrected.json`, `acceptance.json`, `html-protection.json`, `concurrent-commerce-source-changes.json`, `html-browser/results.json`.
