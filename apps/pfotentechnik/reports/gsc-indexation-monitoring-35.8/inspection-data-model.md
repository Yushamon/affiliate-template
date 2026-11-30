# Datenmodell Version 1

## Run

Ein Run enthält `schemaVersion`, `dataSourceVersion`, UUID, Property, Modus (`single`, `selection`, `full`), optionale Gruppe, Kennzeichnung manueller historischer Prüfung, Start-/Endzeit, vollständiges eingefrorenes Canonical-Inventar inklusive Hash und Build-Zeit, ausgewählte URLs, geplante/abgeschlossene/erfolgreiche/fehlgeschlagene Anfragen, Laufzeit, Status und sicheren Fehlerstatus.

Status: `running`, `complete`, `partial`, `paused`, `interrupted`. `complete` verlangt eine erfolgreiche API-Antwort für jede vorgesehene URL. Ein unklarer Google-Verdict kann trotz erfolgreicher API-Antwort `unknown` bleiben. Ein Einzel- oder Auswahllauf ist kein vollständiger Canonical-Lauf. Nach einem Prozessabbruch wird ein verwaister `running`-Lauf in der Ansicht als unterbrochen angezeigt und kann fortgesetzt werden.

## Beobachtung

Jede Ergebnisdatei enthält eigene Sequenznummer und Run-ID sowie getrennte Felder:

- `raw`: ursprünglicher Google-Antwortkörper, ohne HTTP-Request, OAuth-Client, Header oder Token. Bei einem Fehler null.
- `normalized`: URL, Property, Abfragezeit, Quelle/Version, sicherer Fehler, interner Status, Verdict, Coverage State, Indexing State, Page Fetch State, Robots State, Google-Canonical, User-Canonical, Last Crawl Time, Sitemaps, Referring URLs, Inspection Result Link und Canonical-Abweichung.

Fehlende optionale Einzelwerte bleiben null, fehlende Listen leer. `PASS` wird als indexiert interpretiert, `FAIL`/`NEUTRAL` als nicht indexiert; unbestimmte/fehlende Verdicts bleiben unbekannt. Die Rohantwort bleibt unabhängig von dieser Normalisierung erhalten. Fehlerantworten werden nie als negativer Indexierungsbefund normalisiert.

## Vergleich

Der letzte erfolgreiche Befund derselben exakten URL wird mit der aktuellen Beobachtung verglichen. Alle Beobachtungen werden nach Abfragezeit verarbeitet, auch wenn ein älterer Run erst später fortgesetzt wurde.

Erfasst werden erster Befund, weiter indexiert/nicht indexiert, neu indexiert, erneut indexiert bei früherem positivem API-Befund, deindexiert, unbekannt und aktuelle Prüfung fehlgeschlagen. Ohne vorherigen erfolgreichen Befund ist eine positive Erstprüfung keine belegte Wiederaufnahme. Beim Vergleich werden vorheriger/neuer Status, beide Messzeiten, beide Google-Canonicals, letzte bekannte Crawlzeit, beide Coverage States und das Beobachtungsintervall dokumentiert.

Neue und entfernte Inventar-URLs werden unabhängig davon aus aufeinanderfolgenden Voll-Inventaren ermittelt. Eine entfernte URL wird nie automatisch als deindexiert klassifiziert. Historische Einzelprüfungen außerhalb des aktuellen Inventars werden gespeichert, beeinflussen dessen Kennzahlen aber nicht.

## Kennzahlen und historische Belege

Indexierungsquote = aktuell indexiert / erfolgreich abgefragte aktuelle Canonicals. Fehlgeschlagene und noch nicht geprüfte URLs werden aus dem Nenner ausgeschlossen; erfolgreiche Antworten mit unbestimmtem Verdict werden separat als unbekannt ausgewiesen. Unvollständige Abdeckung wird als Teilmessung markiert. Der letzte erfolgreiche Befund bleibt bei einer aktuellen Fehlprüfung in der Detailansicht sichtbar.

Historische Coverage-Zustände aus 35.7 bleiben eine eigene, datierte Quellenart. Nur exakte aktuelle URLs und ausdrücklich belegte positive/negative Zustände aus den Exporten vom 16.10. und 02.11. werden verglichen. Fehlende Exportzeilen, historische Redirects und Alias-Zustände werden nicht übertragen. Die erste vollständige Inspection erlaubt damit Vergleiche historisch positiv/jetzt negativ, historisch negativ/jetzt positiv oder keine vergleichbare Basis.

Aggregierte Property-Coverage bleibt getrennt von individuellen Canonical-Kennzahlen. Search-Analytics-Zeiträume und Abfragezeitpunkte der Inspection bleiben unabhängig. Fehlende Seiten-/Deutschland-/Vorperiodenzeilen werden als fehlend angezeigt, nicht als null Impressionen.
