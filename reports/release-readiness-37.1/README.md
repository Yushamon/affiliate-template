# PfotenTechnik 37.1 – lokale Releaseabnahme

Stand: 07.12.2026. Referenzzeit: `2026-12-07T10:00:00.000Z`.

## 1. Management-Zusammenfassung

Die ursprünglichen 52 Fehler wurden einzeln untersucht und fachlich aufgelöst. Drei tatsächliche Fehler wurden im Produkt-/Buildcode behoben: ein inkonsistent weitergereichter Commerce-Zeitpunkt, 15 Zubehör-Selbstlinks und drei fehlende historische Alternative-Linkzugänge. Die vorhandenen GPS-Korrekturen bleiben erhalten.

Die abschließenden Ergebnisse und die Veröffentlichungsempfehlung stehen in `validation.json`, `integrity.json` und Abschnitt 12. Diese Abnahme bezieht sich auf den lokalen vollständigen öffentlichen Build; sie behauptet keine neue Live-Veröffentlichung oder produktionsweite HTTP-Messung.

## 2. Klassifizierung aller 52 ursprünglichen Fehler

Jeder Fehler hat eine stabile ID TEST-001 bis TEST-052. [classification.md](classification.md) enthält den lesbaren Einzelbericht; [classification.json](classification.json) enthält zusätzlich die vollständigen alten Fehlermeldungen, konkrete alte und neue Testverträge und Belege. [original-failures.json](original-failures.json) bewahrt die ursprünglichen Fehlerdetails.

Primärklassifizierung nach vollständiger Untersuchung: A = 3, B = 0, C = 26, D = 10, E = 0, F = 13, G = 0. Die drei A-Fälle TEST-013, TEST-039 und TEST-041 enthalten zugleich historische Gesamtvergleiche; dahinter wurde eine echte Verletzung des geschützten Linkgraphen nachgewiesen und behoben. Kein ungeklärter Fall wurde als veraltete Erwartung freigegeben.

Das sind 52 aufgelöste ursprüngliche Testfälle und **drei verschiedene tatsächliche Fehlerursachen**. Die Zahlen sind nicht gleichzusetzen. Bei 49 ursprünglichen Fällen lag die primäre Ursache in alten Erwartungen, fragilen Vergleichen oder ungeeigneten Fixtures. Die beiden weiteren funktionalen Ursachen wurden während der erweiterten Abnahme entdeckt.

## 3. Gemeinsame Ursachen

- Preis-/Verfügbarkeitsfixtures kombinierten historische Testzeiten mit später bestätigten echten Angeboten, fremden Redirect-Zielen oder dem falschen Händlerumfang. Zukunftssperren, ASIN-/Händlerabgleich und unabhängige Lagerstatusprüfung arbeiteten dabei korrekt.
- Alte Quelltexttests untersuchten den inzwischen delegierenden Produktdispatcher statt der ausgelagerten Geräteimplementierung.
- Gerätepflichten und erfundene Bewertungsannahmen wurden fälschlich auf 65 bewusst unbewertete Zubehörartikel übertragen.
- Historische Gesamt-Hashes sollten zugleich alte Evidenz einfrieren und spätere freigegebene Commerce-/GPS-Korrekturen akzeptieren. Diese Verträge werden getrennt geprüft; historische Daten werden nicht umgeschrieben.
- Unbekannte HTTP-Nachmessungen und bewusst nicht indexierbare Zubehörseiten wurden mit falschen festen Anzahlen beziehungsweise Sitemap-Pflichten verglichen.
- Kuratierte Vergleichskarten wurden fälschlich als vollständiger Katalog aller technisch zugeordneten Produkte behandelt. Die bestehende redaktionelle Sichtbarkeitspolitik bleibt maßgeblich; Erreichbarkeit, Zuordnung und sichtbare Preise bleiben geprüft.

## 4. Behobene tatsächliche Fehler

1. **Commerce-Zeitpunkt:** `publicCommerceProduct` gab seinen expliziten Zeitpunkt nicht an die unabhängige Preisreferenz weiter; der Geschenkkatalog mischte so explizite und ambient ermittelte Zeit. Ein zentraler Build-Zeitgeber wird nun durch Preis-, Commerce-, Kosten-, Berater- und Katalogprojektionen gereicht. Kein Preisbeobachtungsdatum und kein Betrag wurde geändert.
2. **15 Selbstlinks:** `AccessoryCard` verlinkte sein Bild auch im Detailkontext auf die eigene Canonical-Seite. Dort wird ein neutraler Wrapper verwendet; im Katalog bleibt der Bildlink erhalten. HTML-Regressionsprüfung und strenger Linkaudit decken beide Kontexte ab.
3. **Drei historische Zugänge:** Die bestehende Experiment-Schutzliste verlor Zugänge von FEELNEEDY FN-W18, PetSafe Streamside und Philips PAW3210-02 auf ONEISALL 3,5 L. Die Listen wurden anhand der archivierten Linkbelege in exakt archivierter Zielreihenfolge berichtigt. [historical-link-repair.json](historical-link-repair.json) enthält Vorher-Zustand, Ziele und Belegpfade. Alle 205 historischen Kanten einschließlich ihrer Häufigkeiten werden wieder strikt geprüft.

## 5. Korrigierte Testerwartungen und Begründung

[expectation-register.json](expectation-register.json) dokumentiert für jeden ursprünglichen Fehler bisherige und neue Erwartung, Änderungsgrund, fachlichen Beleg und weiterhin geschützte Eigenschaften. Bei parametrisierten Tests enthält der verlinkte Dateidiff die vollständige Schleife und gemeinsame Fixture. [additional-expectation-changes.json](additional-expectation-changes.json) erfasst weitere veränderte Callback-Texte einschließlich parametrischer Aliase. Sämtliche betroffenen Testdateien haben vollständige Vorher-/Nachher-Diffs unter `test-diffs/`.

15 historische Callback-Körper wurden auf den aktuellen semantischen Vertrag umgestellt; die ursprünglichen Körper bleiben zusätzlich in [expectation-changes.json](expectation-changes.json) erhalten. Das ist kein Aktualisieren historischer Baselines: **85 historische Evidenzdateien werden bytegenau geschützt**. Die redaktionelle Befundliste ist ein fortgeschriebenes Register, kein eingefrorenes Archiv; ihre vorherigen 20 Einträge bleiben einzeln exakt unverändert.

Der aktuelle Vertrag schützt sämtliche 175 übernommenen Produktquelldateien gegen Änderungen in diesem Auftrag. Für die 110 Geräte prüft er zusätzlich historische Identität, Titel, Canonical-Pfad, Hersteller, Kategorie, SEO, Scores, Teilbewertungen, technische Daten und Abonnements; genau die 15 belegten GPS-Konsequenzkorrekturen werden auf die alten Originalhinweise projiziert. 73 Geräte mit insgesamt 437 Hinweisen und die leere Sonderfreigabeliste bleiben abgesichert.

20 geschützte Experimentseiten behalten ihren statischen redaktionellen Text. Dynamische Commerce-Slots erhalten eigene Prüfungen für aktuelle Beträge und exakte Händlerziele. Alternativen werden gegen das aktuelle Modell einschließlich vorhandener redaktioneller Schutzlisten geprüft. Alle 205 ursprünglichen Linkzugänge samt Häufigkeit bleiben erhalten; zusätzliche Zugänge werden zugelassen. Entwürfe bleiben aus dem öffentlichen Build ausgeschlossen, und die drei historisch geschützten Kernvergleiche behalten mindestens zehn sichtbare Produkte.

Es wurden keine Tests entfernt oder übersprungen. Aussagekräftige Negativprüfungen für abweichende Scores, Kaufziele, Markup, Einheiten, unbekannte Preise, ASIN-Konflikte und GPS-Semantik bleiben bestehen.

## 6. Build-Reproduzierbarkeit

Der vollständige Build erfasst genau einen validierten Zeitpunkt. Er akzeptiert `PFOTENTECHNIK_BUILD_AT`, setzt für das Footer-Jahr zusätzlich den Standard `SOURCE_DATE_EPOCH` und schreibt die Referenz ausschließlich außerhalb des öffentlichen Builds nach `.astro-cache/build-reference.json`. Ohne explizite Referenz wird beim Buildstart einmal die aktuelle Zeit erfasst. Interaktive Funktionen behalten ihre laufende Zeitlogik.

Untersucht wurden Angebotsalter (einschließlich 15-Tage-Grenze und Zukunftssperre), Quellenfehler, Verfügbarkeit, explizite/ambient Zeit, Eingabereihenfolge, gleiche Rankings und Cache-Zustände. Die Geschenkauswahl hat bereits einen Slug-Tiebreaker; sie verwendet keine Zufallsauswahl und lädt ihren Produktkatalog nicht von extern nach. Alle Quelldaten bleiben lokal. Externe Preis-/Händlerprüfungen sind separate Vorgänge und wurden für diese Builds nicht ausgelöst.

Warmer und kalter Content-Store enthielten bei der Diagnose dieselben 175 Identitäten, Werte **und dieselbe Reihenfolge**: [collection-order-before.json](collection-order-before.json). Damit ist eine veränderte Collection-Reihenfolge als beobachtete Ursache ausgeschlossen. Die zusätzlich eingeführte stabile Sortierung ist eine Vorsorge, keine behauptete Diagnoseursache.

Die anfänglichen vollständigen Hashvergleiche schlugen fehl. Es wurden wechselnde Astro-Aliase identischer Bilder und äquivalente Serialisierungsreihenfolgen nachgewiesen. Die Fehlversuche bleiben in `reproducibility-initial.json` und `reproducibility-before-asset-proof.json` erhalten. Eine ältere Aliasauflösung reichte für einzelne nicht mehr vorhandene Dateien als Beweis nicht aus; darauf wurde keine Freigabe gestützt. Stattdessen erfassen die abschließenden Builds **jeweils die SHA256-Digests ihrer tatsächlich erzeugten Assets**, bevor der nächste Build startet.

Die finale Prüfung vergleicht alle öffentlichen HTML-, XML- und JSON-Dokumente bei identischem Quellfingerabdruck, Referenzzeitpunkt und Laufzeitumfeld. Sie normalisiert ausschließlich DOM-Attributreihenfolge, JSON-Objektschlüsselreihenfolge und nachgewiesen bytegleiche Bildaliase. Texte, Preise, Scores, JSON-Arrayreihenfolge, DOM-Struktur, Skripte und Seiten-/Händlerlinks bleiben Vergleichsgegenstand. Eigene Negativtests verlangen Unterschiede bei geänderten Scores, Arrays, Texten, Zielen und Tags.

Die finalen vollständigen Builds sind Build 7 (warmer Content-Store) und Build 8 (Content-Store entfernt, neu erzeugt; Transformationscache für Bilder weiterhin warm). Es ist kein vollständig geleerter Bildcache-Test. Eingabemanifeste und komprimierte öffentliche Dokumente liegen als `build-seven-with-assets.json*` und `build-eight-with-assets.json*` vor. Die tatsächlichen Bildbytebelege stehen in `image-alias-proof.json`; Ergebnis in `reproducibility.json`.

Die alte Geschenkratgeber-Abweichung verglich ein historisches Artefakt ohne identischen dokumentierten Zeit-/Katalogeingang mit einem neuen Build. Ihre damalige konkrete Vier-Link-Abweichung wird nicht nachträglich als alleinige Folge einer bestimmten Uhrzeit ausgegeben. Nachgewiesen und korrigiert ist die gemischte Zeitweitergabe; bei festem aktuellem Eingang sind Auswahl und Links reproduzierbar. Die aktuelle SSR-Auswahl muss exakt der Auswahl aus dem eingebetteten Katalog entsprechen. Historische Abweichungen bleiben in `integrity.json` sichtbar.

## 7. Geänderte Dateien

[changed-files.json](changed-files.json) listet die Änderungen dieses Auftrags gegenüber dem übernommenen Arbeitsstand. Es berücksichtigt die bereits vorhandenen lokalen GPS-Änderungen und setzt sie nicht zurück. `starting-worktree.json` hält deren Ausgangshashes fest.

Die Implementierung betrifft den zentralen Build-Zeitgeber und seine Verbraucher, stabile Collection-Reihenfolge, den Detailbild-Wrapper, die bestehende Experiment-Linkschutzliste, gezielte Testfixtures/-verträge, die Prüfskripte, Befundregister und diese Abnahmebelege. Der Affiliate-Core-Footer berücksichtigt einen optionalen Standard-Buildzeitpunkt. Preise, Scores, technische Produktwerte und Markdown-Produkttexte wurden in 37.1 nicht geändert. Die sechs schon vorher lokal korrigierten GPS-Quelldateien bleiben unverändert gegenüber dem übernommenen Stand.

## 8. Vollständige Testergebnisse vorher/nachher

Vorher: 1.450 Tests, 1.398 bestanden, 52 fehlgeschlagen; fokussiert 67/67; Affiliate-Core 26/26. Der damalige Produktionsbuild war erfolgreich, die Freigabe war NOT READY.

Nachher: **1.458 Tests, 1.458 bestanden, 0 fehlgeschlagen, 0 übersprungen**. Affiliate-Core 26/26; GPS separat 11/11. Alle 13 aufgeführten Prüfkommandos bestehen.

Die maschinenlesbare endgültige Abnahme mit Exitcodes, Testzahlen, vollständigen Befehlen und komprimierten Protokollen steht in [validation.json](validation.json). Die vollständige Suite enthält acht zusätzliche Regressionstests für Referenzzeit, Commerce-Zeitweitergabe, Frischegrenzen, Geschenk-Tiebreaking, Integrität, Collection-Sortierung, Zubehörlinks und den semantischen Buildvergleich. GPS wird zusätzlich separat geprüft.

Ein Zwischen-Abnahmelauf erbte irrtümlich den festen Build-Zeitpunkt vom Orchestrator. Neun interaktive Tests erzeugten dagegen eigene Fixtures mit `Date.now()`; die korrekte Zukunftssperre unterdrückte deren später liegende Preise. Der Starter entfernt nun die Build-Overrides für Unit-/Editor-Tests; explizite Clock-Tests und SSR-Verträge verwenden weiter eigene festgelegte Zeitpunkte. An den neun Assertions/Fixtures wurde dafür nichts geändert. Der Fehlversuch mit 1.449/1.458 und Ursache bleibt unter `attempts/ambient-build-clock/` erhalten.

Der gesamte neue Quellstand wird vollständig mit Astro gebaut. Ein Fast-/Teilbuild ersetzt keine Prüfung. Die finalen öffentlichen HTML-Artefakte werden von Privacy-, GPS-, Canonical-/Indexierungs-/Schema- und Linkprüfungen untersucht.

## 9. Integritätsprüfung

[Endgültiges Ergebnis: integrity.json](integrity.json) prüft 110 Geräte, 65 Zubehörartikel, 85 unveränderte Archive, 20 geschützte Seiten, 205 historische Linkzugänge, alle 14 GPS-Produkte und sämtliche 38 bisherigen Canonicals. Die vorherigen 20 Befunde einschließlich GPS-001 bis GPS-009 und PTE-0016 bis PTE-0020 bleiben exakt erhalten. Die bestehenden elf GPS-Regressionstests bleiben unverändert und werden zusätzlich ausgeführt.

Auf GPS-/Vergleichs-/Ratgeberseiten werden die alten Linkziele weiterhin geprüft. Der historische Geschenkratgeber wird separat mit sichtbarer Alt-Differenz und striktem aktuellem Auswahlvertrag behandelt. Aktuelle Reproduzierbarkeit muss zum endgültigen Quellfingerabdruck gehören.

Alte historische `--check`-Berichte werden nicht auf den heutigen Inhalt umgeschrieben. Ein solcher Vergleich kann für den archivierten Auftrag weiterhin abweichen; er ist keine aktuelle Releasefreigabe. Der neue Integritätsvertrag bewahrt die historischen Belege und prüft die fachlichen Eigenschaften des aktuellen Artefakts ausdrücklich.

## 10. Verbleibende Risiken und Grenzen

- Astro kann für identische Bildbytes verschiedene Aliasnamen und äquivalente Serialisierungsreihenfolgen ausgeben. Fachliche Reproduzierbarkeit wird nachgewiesen; vollständige Byteidentität der HTML-Dateien wird nicht behauptet.
- Angebote altern weiter. Ein späterer bewusst gewählter Referenzzeitpunkt kann fachlich korrekt andere Preiszustände, Hinweise und Empfehlungen erzeugen. Das ist kein gleicher Eingabesatz.
- 82 Seiten haben im bestehenden historischen HTTP-Register keinen eigenen Messbeleg. Das wird als unbekannt behandelt; die Abnahme erfindet keine HTTP-200-Nachweise. Die frühere GPS-Live-QA bleibt historisch erhalten, wurde hier aber nicht als neue Vollmessung ausgegeben.
- Diese Abnahme umfasst keinen sichtbaren Browser, keine neue visuelle Gestaltungsabnahme und keinen Lauf mit vollständig entferntem Bildtransformationscache. Es gab keine Neugestaltung; CSS-/Darstellungs- und Strukturtests bleiben aktiv.
- Historische Prüf-CLIs und ihre archivierten Berichte bleiben historische Werkzeuge; für die aktuelle Abnahme ist der dokumentierte aktuelle Integritätsvertrag maßgeblich.

## 11. Aktualisierte redaktionelle Befundliste

23 Einträge insgesamt. Alle 20 übernommenen Einträge bleiben exakt unverändert. Neu: PTE-0021 (Commerce-Referenzzeit), PTE-0022 (15 Zubehör-Selbstlinks), PTE-0023 (drei historische Alternative-Linkzugänge). Alle drei stehen auf **„Korrigiert, aber unveröffentlicht“**, ohne Commitkennung und ohne behaupteten Live-Nachweis. Die zentrale Befundvalidierung prüft das Register erneut.

## 12. Veröffentlichungsempfehlung

**READY WITH KNOWN ISSUES – lokale Abnahme bestanden.**

- Vollständige PfotenTechnik-Suite: **1.458/1.458**, 0 Fehler, 0 übersprungen (vorher 1.398/1.450 mit 52 Fehlern).
- Affiliate-Core: **26/26**; GPS separat: **11/11**.
- Zwei vollständige Produktionsbuilds des endgültigen Quellstands erfolgreich: jeweils **351 Seiten**; Vergleich von **355 öffentlichen HTML-/XML-/JSON-Dokumenten** fachlich identisch. 145 Dokumente unterscheiden sich ausschließlich in den beschriebenen äquivalenten Serialisierungen/Bildaliasen.
- Public Privacy, GPS-HTML, aktueller Integritätsvertrag, strenge Build-/URL-/Linkaudits, Vergleichsschema, technischer SEO-Source-Audit, Befundvalidierung und Diff-Prüfung: jeweils Exitcode 0.
- 14 GPS-Produkte, 38 Canonicals, 20 geschützte Experimentseiten, 205 historische Linkzugänge und 85 Evidenzarchive geschützt. 23 Befunde, davon die bisherigen 20 unverändert.

Die verbleibenden bekannten Grenzen sind die fehlende Byteidentität der Astro-Alias-/Serialisierungsausgabe sowie die bereits unbekannten HTTP-Messstände für 82 Seiten. Es gibt keinen verbleibenden fehlgeschlagenen Test oder ungeklärten fachlichen Buildunterschied. Die Entscheidung erlaubt eine lokale Releasevorbereitung; sie ersetzt keine nach einem späteren Deployment erforderliche Live-Prüfung.

Es wurden kein Commit, Push, Deployment oder Indexierungsantrag und keine kostenpflichtige Dienstnutzung ausgeführt. Es wurden keine Zugangsdaten eingerichtet, Produkte/Ratgeber ergänzt oder sichtbaren Browserfenster geöffnet.

### Lokale Wiederholung

```sh
PFOTENTECHNIK_BUILD_AT=2026-12-07T10:00:00.000Z npm run build:pfotentechnik
node apps/pfotentechnik/scripts/release-readiness/acceptance.mjs
```

Für einen neuen Reproduzierbarkeitsnachweis vor dem zweiten vollständigen Build `reproducibility.mjs --record --baseline EIN_NEUER_NAME.json` ausführen und danach mit `--baseline EIN_NEUER_NAME.json` vergleichen. Bestehende Eingabemanifeste werden nicht überschrieben. Nach einem geänderten Quellstand ist ein neuer Vergleich erforderlich; die Integritätsprüfung lehnt ein Ergebnis mit altem Quellfingerabdruck ab.
