# 37.4 – Amazon Creators API: lokale Einrichtung und nächste Abnahme

Stand: 30.11.2026. Marktplatz ausschließlich Deutschland. **Noch keine reale API-Verbindung bestätigt.** Die eingerichtete Vorbereitung verwendet kontrollierte Tests und einen lokalen Lese-Modus; sie ist keine bereits abgeschlossene produktive Amazon-Preisveröffentlichung.

## Erforderlicher manueller Schritt

1. Als **Hauptkontoinhaber** bei [Amazon PartnerNet Deutschland](https://partnernet.amazon.de/) anmelden. Der Agent öffnet keine Browserfenster und benötigt weder Kontokennwort noch E-Mail-Zugang.
2. **Tools → Creators API** öffnen. Amazon nennt ein endgültig akzeptiertes Partnerkonto, mindestens **zehn qualifizierte Verkäufe in den vergangenen 30 Tagen**, Registrierung und API-Credentials als Voraussetzungen. „Mehrere Verkäufe“ beweist weder die Zahl qualifizierter Verkäufe noch die Freischaltung. Falls der Menüpunkt die Einrichtung verweigert, den genauen Status ohne personenbezogene Daten mitteilen; kein wiederholtes Authentifizieren erzwingen.
3. Wenn möglich eine Anwendung für PfotenTechnik erstellen und **Credential ID, Secret und Version** erzeugen. Kein bestehendes Credential widerrufen. Aktuelle EU-Credentials verwenden laut Dokumentation Version **3.2**; die tatsächlich erzeugte Version eintragen. Unterstützt sind die dokumentierten LwA-Versionen 3.1/3.2/3.3 mit ihrer jeweiligen Token-Region; der Katalogmarktplatz bleibt Deutschland.
4. Die bereits angelegte Datei `apps/pfotentechnik/.search/amazon-creators.json` ausschließlich lokal im Editor ausfüllen:

   ```json
   {
     "credentialId": "",
     "credentialSecret": "",
     "version": "",
     "partnerTag": ""
   }
   ```

   Die Datei ist Git-ignoriert und wurde mit Modus 0600 angelegt. Keine Werte im Chat, Bericht, Screenshot oder Git ablegen. `partnerTag` darf leer bleiben, um die bestehende Projekt-Tracking-ID zu verwenden. Sie muss dem freigeschalteten deutschen Partnerkonto zugeordnet sein. Das Vorhandensein einer Projekt-ID allein bestätigt diese Zuordnung nicht. Google-OAuth-Dateien sind dafür ungeeignet und bleiben unverändert.
5. Alternativ die Variablen aus `.env.example` **nur serverseitig/lokal** setzen: `AMAZON_CREATORS_CREDENTIAL_ID`, `AMAZON_CREATORS_CREDENTIAL_SECRET`, `AMAZON_CREATORS_CREDENTIAL_VERSION`, optional `AMAZON_PARTNER_TAG`. Das bestehende Backend lädt die lokale App-`.env`; keine `PUBLIC_`-Variablen dafür verwenden. Eine aus PartnerNet heruntergeladene Credential-CSV nicht ins Repository kopieren.
6. Danach im Repository-Root einmal gezielt testen:

   ```sh
   npm --workspace apps/pfotentechnik run amazon:test
   ```

   Oder im aktuellen lokalen Admin-Service den Testbutton unter Produktpflege verwenden. Ein bereits vor der Codeänderung gestarteter Service muss für die neuen Routen neu gestartet werden; keine laufenden Commerce-Jobs unterbrechen und keine Autorisierung zurücksetzen. `amazon:status` liest nur Konfiguration und lokalen Status, ohne externen Abruf.

Dieser echte Ersttest ist erst nach vorhandenen Credentials möglich. Die aktuelle Meldung `credentials-missing` ist **kein Nachweis fehlender Verkaufsqualifikation**. Die vorbereitete Konfiguration enthält keine echten Amazon-Zugangsdaten.

## Vorhandene Architektur und implementierter Umfang

- Kein zweites Commerce-System: bestehende Angebotsauflösung, Shortlink-/ASIN-Zuordnung, globale Refresh-Queue, Produktprüfung und Produktpflege werden weiterverwendet.
- Der bestehende Button **Commerce-Daten aktualisieren** bereitet Amazon-Requests in Gruppen bis zehn ASINs vor. Vor einer größeren Gruppe muss zunächst ein einzelnes Produkt erfolgreich gelesen werden. Der gemeinsame Client serialisiert Abfragen, wartet mindestens 1,1 Sekunden zwischen Katalogrequests und dedupliziert/cachet identische ASINs.
- Neue Amazon-Abfragen erfolgen über `https://creatorsapi.amazon/catalog/v1/getItems`; OAuth-Token werden serverseitig per Client-Credentials geholt und wiederverwendet. Alte PA-API-/AWS-Signaturverfahren werden nicht neu angebunden. Keine API-Schlüssel im Browser und kein retailseitiger HTML-Fallback für Amazon. Andere Händler behalten ihren bisherigen Updatepfad.
- Fehlerklassen unterscheiden fehlende/ungültige Credentials, nicht unterstützte Version/Region, explizites `AssociateNotEligible`, erforderliche Aktivierung/Tag-Zuordnung, unbestimmte Zugriffsverweigerung, Produkt-/Identitätsprobleme, Rate Limit und temporäre Fehler. Generisches 403 wird nicht als fehlende Verkäufe interpretiert.
- Höchstens ein kontrollierter Wiederholungsversuch bei geeigneten temporären Fehlern oder abgelaufenem Token. Größeres `Retry-After` wird als Cooldown respektiert, ohne minutenlang blockierend zu schlafen. Fehlerhafte Credentials lösen keine fortlaufenden Hintergrundversuche aus; ein ausdrücklicher erneuter Verbindungstest ist möglich.
- Der kompakte Status liegt ausschließlich im lokalen Admin. Er zeigt Konfiguration, Verbindung, Einordnung der Berechtigung, letzte erfolgreiche API-Abfrage, sicheren Fehlercode, Produktlesezähler und unbekannte Quota als unbekannt. Zähler sind **keine dauerhaft aktualisierten Angebote**. API-Antworten, Tokens und Secrets werden nicht an die öffentliche Website geliefert.

## Bewusste Grenze: zunächst ohne Produktpersistierung

API-Content liegt nur in einem privaten Prozesscache mit Ablauf spätestens nach 24 Stunden; ein Neustart verwirft ihn. Bilder werden nicht heruntergeladen, Bild-URLs nicht dauerhaft gespeichert. Persistiert werden ausschließlich ungefährliche Statusdaten, Zähler und Zeitpunkte unter `.search/amazon-creators-status.json`.

**Preis, Verfügbarkeit, Affiliate-Link, Titel, Bilder oder Modellinformationen aus der API werden derzeit nicht in Markdown, versionierte Dateien, öffentliche JSONs, statische HTMLs oder strukturierte Produktdaten übernommen.** Ein identischer neu bestätigter API-Preis erhält im Prozesscache einen neuen Abrufzeitpunkt; ein Cachetreffer ist dagegen keine neue Preisbestätigung. Bei Fehlern bleiben noch gültige Cachewerte bis zum Ablauf intern erhalten, veraltete Daten sind danach nicht mehr verfügbar. Es entstehen keine getrennten Preisänderungs-/Bestätigungsdaten in Produktquellen.

Grund: Die öffentliche Website wird statisch gebaut. Ein Buildzeitpunkt oder eine spätere clientseitige Ausblendung garantiert keine vollständige Entfernung abgelaufener API-Daten aus HTML, JSON-LD, Cache oder Build-Artefakten. Ohne funktionierenden Ablauf-/Auslieferungsmechanismus wäre eine dauerhafte YAML-Persistierung nicht belastbar lizenzkonform. Deshalb ist die Produktivpreis-Auslieferung **noch nicht freigegeben**. Die bestehende redaktionelle Preisbasis wird weder gelöscht noch als frisch aus der API bestätigt ausgegeben.

Auch bestehende öffentliche Amazon-Preisstände sind damit **nicht pauschal auf Compliance geprüft/freigegeben**: Die aktuellen Programmregeln beschränken die Darstellung auf von Amazon bereitgestellte Darstellungen oder regelkonform bezogene API-Preise/-Verfügbarkeit. Eine frühere HTML-Preisbestätigung reicht dafür nicht als neue Freigabe. Vor produktivem Amazon-Preis-Rollout muss die Ablauf-/Anzeigegrenze gelöst sein; andernfalls dürfen nur zulässige Affiliate-Links ohne solche Preis-/Verfügbarkeitsangaben verwendet werden. Es wurde keine parallele öffentliche API oder neue Hosting-Infrastruktur improvisiert.

## Reale Abnahme nach Freischaltung

1. `amazon:test`: genau ein vorhandenes, formal konfliktfreies ASIN-Ziel; Authentifizierung und echte Produktantwort prüfen. Ausgegeben werden sichere Metadaten, keine Rohantworten oder Credentials.
2. Danach eine kleine repräsentative Gruppe mit geprüften Modellzuordnungen lesen. Produktidentität, DE/EUR, tatsächliche Angebotsbedingungen, Verfügbarkeit und unveränderte vollständige API-Linkparameter bestätigen. Kein Parent-/Child-/Generationswechsel durch Namenähnlichkeit.
3. Unveränderten Preis durch einen tatsächlichen erneuten Abruf bestätigen; Cachetreffer nicht als Aktualisierung zählen. Kontrollierte Fehlerfälle sind bereits durch Fixtures geprüft.
4. Erst bei erfolgreicher kleiner Abnahme und ausreichender tatsächlicher Quota die formal konfliktfreien Amazon-Ziele vollständig lesen: `npm --workspace apps/pfotentechnik run amazon:read-only`. Der Befehl persistiert keine API-Produktdaten und startet keine fremden Händlerupdates.
5. Zwei konfliktbehaftete ASIN-Paare zuerst manuell fachlich prüfen: Granary Dual versus Granary WiFi sowie SureFeed Standard versus Connect. Zwölf Angebote ohne auflösbare ASIN und ein abweichender Marktplatz werden nicht per ähnlichem Namen zugeordnet. 74 formal abfragbare ASINs sind **keine 74 neu verifizierten Modellidentitäten**.
6. Öffentliche Preisveröffentlichung erst nach separater technischer Ablauf-/Lizenzabnahme aktivieren. Scores, Kaufempfehlungen, Spezifikationen und redaktionelle Quellen bleiben unter eigener Kontrolle. Die 20 Experimentquellen werden nicht automatisch umgeschrieben.

## Maßgebliche offizielle Quellen

- [Aktuelle Creators API und Zugangsvoraussetzungen](https://partnernet.amazon.de/creatorsapi/docs/en-us/introduction)
- [Registrierung als Hauptkontoinhaber](https://partnernet.amazon.de/creatorsapi/docs/en-us/onboarding/register-for-creators-api)
- [OAuth, Tokenregionen und direkter HTTP-Aufruf](https://partnernet.amazon.de/creatorsapi/docs/en-us/get-started/using-curl)
- [DE-Marktplatz, PartnerTag und Header](https://partnernet.amazon.de/creatorsapi/docs/en-us/concepts/common-request-headers-and-parameters)
- [GetItems und Batchgrenze](https://partnernet.amazon.de/creatorsapi/docs/en-us/api-reference/operations/get-items)
- [Angebotsfelder](https://partnernet.amazon.de/creatorsapi/docs/en-us/api-reference/resources/offersV2)
- [Aktuelle Limits](https://partnernet.amazon.de/creatorsapi/docs/en-us/concepts/api-rates)
- [Fehlergründe](https://partnernet.amazon.de/creatorsapi/docs/en-us/troubleshooting/error-codes-and-messages)
- [Aktuelle Programmregeln einschließlich Creators API](https://partnernet.amazon.de/help/operating/policies)
- [Von Amazon für DE verlinkte IP-Lizenz](https://partnernet.amazon.de/help/operating/license)
- [PA-API-5-Ablösung](https://affiliate-program.amazon.com/creatorsapi/docs/en-us/paapiv5-deprecation)

Die Rate-Dokumentation nennt anfänglich maximal 1 TPS/8.640 TPD für 30 Tage, danach umsatzabhängige Zuteilung. Die konkrete Accountquota ist ohne reale Antwort unbekannt; die Implementierung erfindet keine verbleibende Quote. Originalantworten und API-Inhalte werden nicht als historische Rohdaten archiviert.
