# 37.4.2 – gezielte Commerce-Korrektur

## Ergänzung: lokaler Admin und gewünschter Amazon-Abruf

Der Nutzer hat ausdrücklich klargestellt, dass „manuell“ den automatisch ausgeführten Amazon-Preisabruf per Commerce-Button meint. Dieser gewünschte Ablauf ist **nicht wiederhergestellt**; die unten beschriebene Quellenkorrektur erfüllt ihn nicht. Der regelkonforme Amazon-Abruf bleibt durch `AssociateNotEligible` blockiert. Ein HTML-Scraping-Fallback wurde nicht aktiviert.

Der fehlende Astro-Hintergrundserver auf Port 4321 wurde gestartet und der veraltete Admin-Service auf Port 4178 mit aktuellem Quellstand neu gestartet. Cockpit, `/admin/seo/prices/`, gespeicherter Amazon-Status und lesender Commerce-Jobstatus liefern jeweils HTTP 200. Keine Browserfenster geöffnet, keine Amazon-Abfrage ausgelöst und keine Produktpreise geändert. Eine zusätzliche Schutzprüfung verhindert wiederholte automatische Amazon-Versuche bei der bereits belegten Kontosperre auch nach einem Service-Neustart. Der explizite Verbindungstest bleibt für eine spätere tatsächliche Freischaltung erhalten. Dazu bestehen 43 relevante Tests einschließlich zwei neuer Fälle zur Sperre und späteren Wiederfreigabe. Die nachfolgenden Build- und Browsernachweise betreffen die zuvor abgeschlossene öffentliche Quellenkorrektur.

Die Entscheidung über Preisorientierung hängt jetzt von der dokumentierten Preisquelle ab, nicht pauschal vom Amazon-Kauflink. Sechs unabhängige manuell gekennzeichnete Preisstände sind wieder sichtbar: Pawfit 3, PETKIT PuraMax 2, PETKIT Purobot Crystal Duo, PetSnowy Snow+, PetTec Cam 360 und Reolink E1 Zoom. Sie erscheinen als datierte Preisorientierung, nicht als heutiges Amazon-Angebot oder bestätigte UVP. Beträge und ursprüngliche Zeitpunkte bleiben unverändert.

## Tatsächliche Gegenüberstellung

- Produkte mit Gerätepreis auf der Produktdetailseite: **87 vor 37.4.1 → 20 nach 37.4.1 → 26 nach Korrektur**.
- Amazon-Kaufoptionen mit angezeigtem Betrag: **71 → 0 → 0**. Die alte Zahl umfasst auch ursprünglich falsch der Kaufoption zugeordnete unabhängige Preisstände; sie belegt keine 71 zulässigen aktuellen Amazon-Angebote.
- Andere Händleroptionen mit Preis: **20 → 20 → 20**.
- Separat gekennzeichnete unabhängige Preisorientierungen: **0 → 0 → 6**.
- Affiliate-Kaufübergänge in den primären Produkt-Kaufbereichen: **95 → 95 → 95**.
- Der vorhandene Vergleichspilot behält in allen drei Ständen **12 Geräte, fünf bestätigte Preise, einen funktionsfähigen Budgetfilter und vier sinnvolle Obergrenzen**. Seine Amazon-Preise waren bereits vor 37.4.1 aus der aktuellen Preisbasis ausgeschlossen.

Gezählt werden ausschließlich Gerätepreise im primären Kaufbereich der 108 vorhandenen Produktdetailseiten; Abokosten, redaktionelle Fließtextbeträge und verwandte Produktkarten werden nicht mitgezählt. [Vorher](before3741.json), [nach 37.4.1](after3741.json), [nach Korrektur einschließlich Produktwelten](corrected.json).

## Auswirkungen und Grenzen

Die unabhängigen Preisstände werden auf Produktseiten, im Geschenkefinder, in passenden redaktionellen Preisvergleichen und bei Alternativen mit ihrer Herkunft und ihrem Datum dargestellt. Aktuelle Amazon-Angebote bleiben davon getrennt. Auch ein kürzlich dokumentierter unabhängiger Richtwert wird nicht zur aktuellen Händlerbestätigung. Er erfüllt weder eine strenge Budgetgrenze noch eine automatische Vorbelegung des Gesamtkostenrechners; dort bleibt die manuelle Eingabe möglich. Preisbewertung und Marktbandberechnung verwenden diese Referenzbeträge nicht als aktuelle Marktangebote. Neue strukturierte Amazon-`Offer`-Preise entstehen nicht.

Die verbleibende Differenz von 61 Produkten gegenüber dem alten Darstellungsumfang lässt sich aus den vorhandenen Amazon-Händlerpreisen nicht allein durch Umbenennung in „redaktionell“ beheben. Die Programmregeln beschränken die Darstellung von Amazon-Preisen und Verfügbarkeit auf von Amazon ausgelieferte Darstellungen oder regelkonform bezogene API-Daten. Ein manuell kopierter Amazon-Preis und ein HTML-Abruf werden dadurch nicht zulässig. Ein belegter unabhängiger Herstellerpreis ist dagegen als eigene, klar getrennte Orientierung behandelt. Eine UVP wird mangels ausdrücklichen Nachweises nicht behauptet. [Amazon-Programmregeln, Abschnitt 2(b)](https://partnernet.amazon.de/help/operating/policies).

Die kleinste vorhandene Alternative für die betroffenen Amazon-Kaufoptionen bleibt der aktive neutrale Händlerlink. Ein vorhandener verifizierter zusätzlicher Händler mit belastbarem Preis wird weiter genutzt. Weitere unabhängige Preisorientierungen benötigen einen tatsächlich dokumentierten Betrag mit Quelle und Datum; es werden keine Quellen oder Preise ergänzt. Eine pauschale Wiederherstellung der alten automatischen Amazon-HTML-Abrufe erfolgt nicht.

Der Button **Commerce-Daten aktualisieren**, Haupt-/Zusatzangebote, Fehlerisolierung, Bestätigung unveränderter gültiger Händlerpreise und die bestehende Creators-Anbindung bleiben erhalten. Credentials, OAuth-Verfahren, SDK-konforme Requests, Batch-/Retry-/Cachelogik und `AssociateNotEligible` wurden nicht zurückgesetzt. Es gab keinen weiteren Amazon-Verbindungstest. Keine neue öffentliche API, kein Cloudflare-Dienst und keine kostenpflichtige Infrastruktur wurden angelegt.

## Abnahme

**110 relevante Tests bestanden**, öffentlicher Production-Build mit 270 Seiten und Privacy-Gate über 6090 Dateien ohne Verletzung. Die neue Quellenprüfung testet auch frische Referenzpreise, falsche Amazon-Umetikettierung, unveränderte Zeitstempel, Budget/TCO-Ausschluss und erhaltene Links. Vier Headless-Browseransichten auf 390×844 und 1440×900 in Hell/Dunkel bestehen. Die frühere Gesamtregressionssammlung ist dadurch nicht pauschal als fehlerfrei erklärt; historische Belege und alte Hash-Sollwerte bleiben unangetastet.

Status: **READY WITH KNOWN ISSUES** – zulässige unabhängige Preisorientierung wiederhergestellt; aktuelle Amazon-Preisabdeckung weiterhin durch fehlende Katalogberechtigung und fehlende zulässige Auslieferungsform begrenzt. [Messwerte und Status](acceptance.json). Die Arbeiten 36.3/36.4 werden darauf aufgebaut; es gab keine Commits, Pushes oder Deployments. Veröffentlichung und Live-Verifikation sind nicht erfolgt.
