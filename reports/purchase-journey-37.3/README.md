# 37.3 – Kaufentscheidung, Zubehör und Google

Lokale Umsetzung des neuen Auftrags vom 07.12.2026. Dieser Auftrag trägt dieselbe Nummer wie die frühere finale Veröffentlichungsabnahme; deren Berichte unter `reports/final-release-37.3/` bleiben unverändert. Basis ist der vorhandene integrierte Arbeitsstand, dokumentiert in `starting-state.json`.

## Konkrete Verbesserungen

- `/`, `/trinkbrunnen/`, `/vergleiche/beste-trinkbrunnen-fuer-katzen/` und `/filter-im-katzentrinkbrunnen-wechseln/` führen sichtbar und inhaltlich zum bestehenden Zubehörfinder.
- 27 Trinkbrunnen-Produktchecks enthalten „Passende Filter und Ersatzteile“ mit der exakten veröffentlichten Modell-ID. Auch der ältere PETKIT Eversweet 5 Mini wird über seine Kategorie erfasst. Unbekannte Identitäten führen neutral zum Finder; Zubehörseiten bekommen keine solchen Selbstlinks.
- Der Finder unterstützt weiterhin teilbare `#geraet=…`-Links und jetzt auch die Navigation zwischen bestätigten Modellzuständen mit Zurück/Vorwärts. Ungültige Modell-IDs erhalten einen ausdrücklichen Hinweis. Eine leere Ergebnisliste bleibt leer, statt ähnliche Modelle als kompatibel auszugeben. ONEISALL 3,2 l erhält keine nur für 3,5 l bestätigten Filter; „Anderes Gerät auswählen“ löst leere Auswahlen auf.
- Ausschließlich der Katzenbrunnen-Vergleich erhält drei Bedarfseinstiege vor der Produktliste: entnehmbare Pumpe, Akkubetrieb und neutraler Einstieg zu Filterkosten. Die beiden Gerätebeispiele stammen aus dokumentierten Eigenschaften in der bestehenden redaktionellen Reihenfolge und zeigen jeweils einen konkreten Nachteil. Keine pauschale Empfehlung „günstig im Unterhalt“. Aktive Filter blenden widersprechende Beispiele aus; Sortierung und Vergleichsauswahl bleiben nutzbar.
- Vergleich und Filterratgeber zeigen dieselben zwei datenbasierten Kostenbeispiele: PETKIT Filter Unit 3.0 und PETLIBRO Dockstream-Ersatzfilter. Enthalten sind Packungsgröße, tatsächlicher Preisstand, Herstellerintervall, Rechenweg, Verbrauchsanteil und Zahlungen für ganze Packungen. Versand bleibt ausdrücklich zusätzlich und unbeziffert. Beispiele werden nur bei einer belastbaren Quote ausgegeben; Preise wurden nicht redaktionell überschrieben.

Alle 175 Produktquelldateien einschließlich Preise, Affiliate-Ziele, Packungsvarianten und Kompatibilitäten sind unverändert. Die vier Herstellerkonflikte und sonstigen früheren Sachfragen wurden in diesem Auftrag nicht erneut recherchiert oder stillschweigend geschlossen.

## Abnahme

**Lokal abgenommen, keine nachgewiesenen Releaseblocker in diesem Auftrag.**

- Vollständige PfotenTechnik-Suite: **1473/1473**, davon fünf neue Regressionstests; keine ausgelassenen Tests.
- Affiliate-Core: **26/26**, GPS: **11/11**, Kategorien: **10/10**.
- Etablierte Releaseabnahme: **15/15 Prüfkommandos erfolgreich**, einschließlich HTML-, SEO-, Link-, Schema-, Datenschutz-, Befund- und Integritätsprüfungen. Nachweis: `validation.json` und `logs/`.
- Zwei vollständige finale Produktionsbuilds mit identischen Eingaben: **355 fachlich identische öffentliche Dokumente**. 150 reine Byteabweichungen sind durch gleichwertige Attribut-/Objektreihenfolge beziehungsweise SHA256-belegte identische Bilddateien erklärt; keine Text-, Preis- oder Linkabweichung. Nachweise: `build-release-one.log`, `build-release-two.log`, `build-release.json`, `reproducibility.json`, `image-alias-proof.json`.
- Browser: **66/66 Prüfungen**, **34/34 lokale HTTP-Abrufe**, keine JavaScript-Ausnahmen und kein horizontaler Seitenüberlauf bei 360, 390 und 1440 Pixeln. Der Akkufilter reduziert den aktuellen Datenbestand von 13 auf 3 Geräte; beide Zahlen werden aus den Daten geprüft, nicht im Produkt hart codiert.

**READY WITH KNOWN ISSUES** für eine separat kontrollierte Veröffentlichung: eigene Reinigungsmessungen, vollständiger Suchanfragenvergleich und aktueller Google-Indexierungsnachweis bleiben offen. Frühere fachliche Restfragen bleiben dokumentiert. Live-Veröffentlichung und Wirkung sind damit nicht nachgewiesen.

Die bisherige Textschutzprüfung vergleicht weiterhin sämtliche alten Inhalte. Bei genau vier bereits geschützten Trinkbrunnen prüft sie zunächst den Wortlaut und den exakten Modelllink des ausdrücklich beauftragten zusätzlichen Finderblocks und vergleicht danach den kompletten bisherigen Text unverändert. Keine alten Snapshots oder Produktdaten wurden an neue Erwartungen angepasst.

Die abschließende Linkprüfung fand zwei Selbstverweise im neuen gemeinsamen Kostenblock. Sie wurden ausschließlich auf der jeweils eigenen Seite entfernt; die unveränderte Linkprüfung wird erneut ausgeführt. Der fehlgeschlagene Versuch ist unter `attempts/self-link-check/` archiviert.

Ein früher Entwicklungsbuild fand einen Datums-Typfehler in der neuen Kostenanzeige; er wurde korrigiert. Ein vorzeitig parallel zum Build gestarteter Testlauf konnte noch nicht erzeugte HTML-Dateien nicht lesen. Diese Versuche gelten nicht als Abnahmen. Die finalen Nachweise verwenden ausschließlich abgeschlossene Builds mit übereinstimmenden Quellen. Unterbrochene Zwischenstände und der frühere, noch ausführlichere Kartenentwurf sind keine freigegebenen Referenzen.

## Nachweise und Grenzen

- `seo-review.json`: 32 unmittelbar betroffene URLs mit Canonical, Robots, Sitemap, neuen Links und HTML-Prüfsummen; zusätzlich Prüfung der bisherigen Canonical- und Indexierungsdirektiven aller 351 HTML-Seiten. Zubehör-Hashzustände erzeugen keine eigenen Dokumente oder Sitemap-Einträge.
- `headless-review.json`, `browser.log`, `screenshots/`: echter lokaler Headless-Chrome bei 360, 390 und 1440 Pixeln, einschließlich Produktcheck → exaktes Zubehörmodell, aktiver Filter, Trefferzahl, Vergleichsauswahl und Browserhistorie. Screenshots wurden visuell geprüft.
- `GOOGLE.md` und `google-28-days.json`: vorhandener Search-Console-Export vom 07.12.2026; 09.11.–06.12. gegenüber 12.10.–08.11.: 0/0 Klicks, 10/18 Impressionen, 0/0 % CTR und Position 18,1/10,3. Aktuelle Suchanfragen und beide Seitenperioden sind vorhanden; Vorperioden-Suchanfragen fehlen. Die sehr geringe Datenmenge erlaubt keine belastbare CTR- oder Wirkungsdiagnose. Fehlende Zeilen beweisen keine fehlende Indexierung.
- `MESSPROTOKOLL.md`: ausfüllbarer Redaktionsplan für identische Reinigungsbedingungen und wiederholte Zeitmessungen. Keine neuen eigenen Messungen, Testfotos oder Praxiserfahrungen erfunden.
- `LIVE-PRUEFPLAN.md`: konkrete spätere HTTP-, HTML-, SEO-, Affiliate- und Kaufwegprüfung. Die Live-Seite wurde nicht geändert. Frühere Live-Stichproben oder gecachte Webabrufe belegen keine Veröffentlichung dieser Änderungen.

Kein Commit, Push, Deployment, Indexierungsantrag, neuer Zugang oder kostenpflichtiger Dienst. Keine neuen Seiten, Produkte oder Funktionen außerhalb der beauftragten Navigation und Vergleichseinstiege. Das Muster wurde nicht auf weitere Kategorien ausgerollt.
