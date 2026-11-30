# 35.11 – Integrated Release & Regression Check

Stand: **30.11.2026**. **INTEGRATED RELEASE READY: FAIL.** Ein konkreter Commerce-Integrationsfehler wurde lokal behoben; 17 Schutzkonflikte, eine öffentliche Admin-Datenexposition und Abweichungen vom Experiment-Freeze verhindern die Gesamtfreigabe.

## Referenzstand und Abgrenzung

Branch **main**, geprüfter HEAD **6dcee4a1511d8ea6b271bc25b92514aa717caf5d**. Der lesend abgefragte Remote `origin/main` zeigt denselben Commit. HEAD enthält 128 geänderte Dateien: GSC/Inspection, Abnahmedokumentation und weitere vorherige Arbeiten wurden zusammen committed. Der Commit allein belegt weder grüne Integration noch den veröffentlichten Stand.

Zu Beginn lagen **35.6.2** (Befundliste und zwei neue Recherche-/Berichtsordner) noch uncommittiert vor. Diese Änderungen wurden erhalten. Die App-Suite wurde sowohl auf einem isolierten echten HEAD-Checkout ohne diese lokalen Änderungen als auch im gemeinsamen Arbeitsstand ausgeführt: beide Male dieselben 17 Fehler. Nach der Korrektur erneut vollständige App-Suite und Build.

Während der Prüfung wurde über den bestehenden Admin-Service ein erfolgreicher Google-Search-Analytics-Sync um **10:26 MEZ** protokolliert. Dieser Prüfablauf startete keinen Sync. Die vier dadurch aktualisierten Dashboarddateien und die privaten Analytics-Archive wurden erhalten und in der finalen Build-Prüfung berücksichtigt. Keine Inspection-Baseline ersetzt. Der Verursacher des parallelen Aufrufs ist aus dieser Prüfung nicht ableitbar.

Der Endstand umfasst somit HEAD plus die fünf unten genannten Code-/Testkorrekturen, die vorherigen 35.6.2-Dateien und vier parallele Dashboardaktualisierungen. Git-Index unverändert; kein Add, Commit, Push oder Deployment durch diesen Auftrag. Details: [acceptance.json](acceptance.json), [integrity.json](integrity.json), [integration-streams.json](integration-streams.json).

## Vollständige Regression und konkrete Korrektur

- Isolierter committed HEAD: **1.251/1.268 PASS, 17 FAIL**.
- Gesamter Arbeitsstand vor und nach Korrektur: jeweils **1.251/1.268 PASS, 17 FAIL**; keine neuen Fehler.
- Core: **26/26 PASS**.
- Gezielte Commerce-Regression: **69/69 PASS**.
- Search-Plattform/Google/Bing, Inspection, OAuth und Refresh-Jobs gemeinsam: **64/64 PASS** (32 Search, 26 Inspection/Persistenz, 3 OAuth, 3 Jobs).
- Production Build nach Korrektur: **PASS, 391 HTML-Seiten**.

Bereichssuiten überlappen die vollständige App-Suite und werden nicht zu einer künstlichen Gesamtsumme addiert. Vollständige Protokolle lokal unter `.search/integrated-release-35.11/`: `head-app.log`, `app.log`, `app-final.log`, `core.log`, `commerce-fix.log`, `search-monitoring-jobs.log`, `build.log`, `build-final.log`.

**Behoben:** Die bestehende Commerce-Implementierung führte `changedAt` nur bei Betragsänderungen fort, während `checkedAt` auch Bestätigungen datierte. Das widersprach der ausdrücklich geforderten einheitlichen Preisaktualisierungslogik. Hauptpreis, HTML-Zusatzangebot, Shopify-Angebot und manuelle Preisbestätigung verwenden jetzt dasselbe Bestätigungsdatum. Erfolgreicher unveränderter Preis erneuert es ebenfalls; Fehlschläge behalten Preis und bisheriges Datum. Das separate Legacy-Feld wird bei einer folgenden erfolgreichen Preisbestätigung nicht mehr neu persistiert. Vorhandene historische Produktdateien und Legacy-Lesbarkeit bleiben erhalten; keine Migration und kein produktiver Preisabruf.

Geänderte Dateien: `frontmatter-price.mjs`, `commerce-refresh.mjs`, `service.mjs`, `commerce-price-confirmation.test.mjs`, `product-operations-recovery-37.3a.test.mjs`. Die zwei bisherigen Tests der getrennten Datumssemantik wurden ausdrücklich auf die vorgegebene gemeinsame Semantik umgestellt und durch Assertions auf das fehlende separate Feld verstärkt. Fehlgeschlagene Quellen behalten auch alte Legacy-Felder byte-/wertgleich. Scores, redaktionelle Aussagen, Affiliate-Identität und Quellen bleiben in kontrollierten Fixtures geschützt. Keine Tests deaktiviert oder historische Schutz-Assertions abgeschwächt.

**Die 17 historischen Konflikte sind nicht behoben.** [historical-conflicts.json](historical-conflicts.json) führt alle Titel samt Ursache auf. Es sind exakt die zuvor dokumentierten Fehler, jetzt zusätzlich auf dem committed gemeinsamen HEAD belegt. Historische Quell-/Preisverträge, spätere Commerce-Revisionen und unveränderlich aufbewahrte Reports widersprechen einander. Ein Freigeben beliebiger Preisfelder oder Neuschreiben alter Reports würde die Schutzanforderungen verändern. Diese fachliche Entscheidung wurde nicht verdeckt als Testreparatur vorgenommen.

## Admin, Cockpit und Search

Zehn gezielte HTTP-Funktionsprüfungen sind bestanden: echte gespeicherte 269/69/200-Baseline und Historie, Produkt-/Commerce- und redaktionelles Lesen, manuelle Preisaktion ausschließlich in Wegwerfdaten, Schutz von Scores/Redaktion, Origin-/Host-/MIME-/Aktionsfehler sowie Persistenz nach tatsächlichem Neustart. Der eigene Testservice lief isoliert auf localhost:4180 mit kopierten Messläufen und einer Produktfixture; keine Zugangsdaten kopiert oder externen Provideraktionen ausgeführt. [admin-api.json](admin-api.json)

Die frühere Browser-Abnahme des Monitorings ist für den aktuellen Stand übernommen: **27/27 Implementierungshashes identisch**, damals 17 interaktive Prüfbereiche bestanden. Kein neues Browserfenster und keine neue Browser-Abnahme behauptet. Die geänderten Commerce-Schreibpfade sind durch kontrollierte Regressionen und aktuelle API-Prüfung abgedeckt. [browser-and-manifests.json](browser-and-manifests.json)

Lokaler Google-Status: konfiguriert, verbunden, Property `sc-domain:pfotentechnik.de`; letzter expliziter Verbindungstest 24.11., gespeicherter erfolgreicher Analytics-Sync 30.11. Kein neuer eigener Google-/Bing-Livetest. **Bing ist auf diesem Laptop nicht konfiguriert**; Mock-/Providerprüfungen bestanden, historische CSV-Daten erhalten. Kein Live-Bing-Erfolg behauptet. Redaktionelle Befundverwaltung ist die vorhandene JSON-Datei mit Validator; keine zusätzliche Admin-Oberfläche vorausgesetzt oder entwickelt.

## Historische Evidenz und redaktioneller Schutz

**558/558 bereits zuvor gehashte private Evidenzdateien unverändert**, zusätzlich keine Veränderung an den vor Auftragsbeginn gesicherten historischen Reports oder Recherchedateien. Run **684f5581-1696-4903-989a-30499b051914** bleibt `complete`: 269/269 erfolgreich, Messung 24.11.2026, 10:39–10:43 MEZ. Alle individuellen Roh-/Normalbefunde und Inventare, der 90er-Vergleich, die 38 negativen Fälle, 20 Experimentbefunde und frühere Runs sind erhalten. Weitere private Analytics-Archive wurden ergänzt und erhalten, nicht in öffentliche Rohdaten umgewandelt.

Keine Produkt-, Hersteller-, Score-, Quellen- oder Experimentquelldatei durch 35.11 geändert. Die zu Beginn vorhandene redaktionelle Befundliste blieb bytegleich; ihre zwölf alten Befunde plus PTE-0013 wurden nicht zurückgesetzt. Schutz historischer Evidenz bedeutet hier Erhalt der Originale; er ist ausdrücklich **keine** Aussage, dass aktuelle Produktdaten die alten Schutzverträge bestehen.

## Experiment 35.5 – drei getrennte Bewertungen

[experiment.json](experiment.json) vergleicht die ursprüngliche Definition und vorhandene Archive, ohne Neuzuteilung oder nachträglichen T0:

- Alle **10 Treatment- und 10 Kontrollseiten** sowie die Gruppenzuordnung bestehen; alle 20 werden gebaut.
- **12/20** Quellen entsprechen noch exakt dem eingefrorenen Sollstand. Acht Produktquellen weichen ab: Preis-/Angebotsdaten, bei einer Kontrolle auch Verfügbarkeits-/Empfehlungs-/Pflegezustand. Die bereits vorgesehenen Treatment-Änderungen werden bei der Interpretation von Vorher-Differenzen gesondert berücksichtigt.
- Alle Kontroll-Fließtexte und sämtliche dokumentierten Treatment-Ergänzungen sind erhalten. Daraus wird keine vollständige Bytegleichheit abgeleitet.
- Link-Freeze verletzt: **206 statt 205** geschützte eingehende Kanten, **fünf abweichende Verbindungen** (drei hinzu, zwei entfallen). Die nach Originalverfahren gezählten Kanten stehen einzeln im Beleg. Content-Graph-Quelldatei unverändert bedeutet daher nicht automatisch unveränderte gerenderte Linkexposition.

Technische Erreichbarkeit/Zuordnung bestehen; strikter Quell-/Linkschutz besteht nicht. Wissenschaftliche Vergleichbarkeit: **NOT DETERMINABLE**, da belastbarer Veröffentlichungszeitpunkt/T0 nicht nachgewiesen und zusätzliche Änderungen mögliche Mitursachen sind. Keine kausale Erfolgsbewertung und kein Zurückschreiben aktueller Geschäftsdaten auf alte Werte.

## Sicherheit und veröffentlichter Stand

Drei tatsächlich vorhandene geheime Werte wurden ausschließlich im Speicher gegen **3.351 versionierte Textdateien** und die öffentlichen Build-Textartefakte geprüft: **keine Treffer**. Keine getrackten Credential-Dateien, privaten Search-Verzeichnisse oder URL-Inspection-Rohantworten im Build gefunden. Keine Zugangsdaten im Bericht.

**Konkreter Sicherheitsblocker:** `https://pfotentechnik.de/admin/seo/cockpit/` antwortet ohne Anmeldung mit HTTP 200 und eingebettetem Search-Analytics-Payload (**149.612 Zeichen** im abgerufenen HTML); der lokale Build exportiert denselben Datentyp. `noindex,nofollow` ist vorhanden, stellt aber keinen Zugriffsschutz dar. Öffentliche Admin-API antwortet 404; das verhindert nicht die statische Datenexposition. Eine neue Authentifizierungs-/Hostingarchitektur wurde nicht im Rahmen einer Regression eingeführt. Die passende Zugriffssperre oder der Ausschluss privater Admin-Artefakte aus dem öffentlichen Veröffentlichungsumfang muss vor Freigabe verbindlich festgelegt und auf dem Hosting wirksam umgesetzt werden. Ohne Deployment ist die aktuelle öffentliche Exposition hier nicht behoben. [security.json](security.json), [HTTP-Belege](public-http.json)

Ein geplanter Abruf eines möglichen Credential-Endpunkts wurde von der automatischen Freigabeprüfung **vor Ausführung** wegen möglicher Geheimniserfassung abgelehnt. Dieser Abruf entfiel; die sichere Alternative prüfte lokale Dateien/Build-Artefakte. Kein Token wurde über einen solchen Endpunkt abgerufen. Das ist keine vollständige Aussage über sämtliche denkbaren Hostingpfade.

Lokale und aktuell direkt abgerufene öffentliche Sitemap enthalten **identisch 269 Canonicals**. Keine neue/entfernte URL, keine lokale Canonical-Abweichung und kein unerwartet indexierbarer Buildpfad außerhalb der Sitemap. Zwei bestehende Produktentwürfe und der Adventure-Entwurf bleiben außerhalb öffentlicher Produktseiten/Sitemap. Robots-/Redirect-Quelldateien wurden nicht geändert; Homepage und geprüfte Produktseite behalten Index-/Canonical-Signale, Cockpit noindex. Das veröffentlichte Cockpit enthält Monitoring-Markup; ein exakter Deployment-Commit ist nicht ausgewiesen. Lokaler HEAD = Remote-HEAD ist deshalb **kein** Nachweis desselben Live-Releases.

## Konsolidierte offene Arbeiten

Alle tatsächlichen Aufgaben stehen nur in [open-items.json](open-items.json), mit Priorität und Belegen:

- **P0:** 17 historische Schutzkonflikte fachlich auflösen, ohne Originale oder Anforderungen pauschal anzupassen.
- **P0:** öffentliche Cockpit-Analytics vor unberechtigtem Abruf schützen und Veröffentlichungsgrenze festlegen.
- **P1:** dokumentierte 35.5-Abweichungen bei der weiteren deskriptiven Auswertung verbindlich berücksichtigen; keine rückwirkende Experimentneudefinition.
- **P1:** separat freizugebende 35.6.2-Vorbereitung und noch fehlende Live-Statusnachweise vorhandener lokaler Korrekturen abstimmen; keine bereits erledigte Recherche wiederholen.
- **P1:** den bereits bestehenden offenen Modellidentitätsbefund PTE-0011 klären; hier keine neue Recherche begonnen.
- **Beobachtung:** Bing lokal unkonfiguriert; bestehender Wochenworkflow für die nächste reguläre Google-Messung am 01.12. bleibt bestehen.

Abgeschlossene Akku-Verifikation, verworfene PETKIT-Releaseableitung, historischer Cloudvorfall und bestätigte SureFeed-Modelltrennung wurden nicht als neue Fehler eröffnet. Der alte 35.8.2-Dateimanifest-Hash eines inzwischen committed geänderten Abschlussdokuments weicht ab; alle 27 Implementierungshashes stimmen. Alte Berichte/Manifeste bleiben unverändert, der aktuelle Stand ist im neuen [Release-Manifest](release-files.json) eindeutig gehasht.

## Freigabestatus

- **REPOSITORY CONSISTENCY: FAIL**
- **FULL TEST SUITE: FAIL**
- **COMMERCE COMPATIBILITY: PASS**
- **SEARCH PLATFORM: PASS**
- **HISTORICAL EVIDENCE PROTECTION: PASS**
- **EDITORIAL PROTECTION: PASS**
- **EXPERIMENT PROTECTION: FAIL**
- **EXPERIMENT COMPARABILITY: NOT DETERMINABLE**
- **SECURITY: FAIL**
- **PRODUCTION BUILD: PASS**
- **INTEGRATED RELEASE READY: FAIL**

PASS für Commerce/Search gilt für den geprüften lokalen Endstand und die beschriebenen Kontrollprüfungen. Er überträgt sich nicht auf den unveränderten HEAD oder auf unbestätigte Live-Konfigurationen. Keine vollständige integrierte Freigabe, kein Commit, Push oder Deployment.
