import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
import {sourceFingerprint} from '../../apps/pfotentechnik/scripts/release-readiness/reproducibility.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),read=name=>JSON.parse(fs.readFileSync(path.join(dir,name))),v=read('validation.json'),r=read('reproducibility.json'),b=read('headless-review.json'),s=read('seo-review.json');
assert.ok(v.passed&&r.passed&&b.passed&&s.passed);assert.equal(r.sourceFingerprint,sourceFingerprint());assert.equal(read('build-release.json').sourceFingerprint,r.sourceFingerprint);assert.equal(b.sourceFingerprint,r.sourceFingerprint);assert.equal(v.checks.length,15);
const counts=name=>v.checks.find(c=>c.name===name).counts;for(const name of ['tests','affiliate','gps','category-tests']){assert.equal(counts(name).fail,0);assert.equal(counts(name).skipped,0);assert.equal(counts(name).pass,counts(name).tests);}
assert.ok(b.interactions.every(c=>c.passed)&&b.httpChecks.every(c=>c.passed));assert.equal(s.unchangedProductSources,175);
let md=fs.readFileSync(path.join(dir,'README.md'),'utf8');
const summary=`**Lokal abgenommen, keine nachgewiesenen Releaseblocker in diesem Auftrag.**

- Vollständige PfotenTechnik-Suite: **${counts('tests').pass}/${counts('tests').tests}**, davon fünf neue Regressionstests; keine ausgelassenen Tests.
- Affiliate-Core: **${counts('affiliate').pass}/${counts('affiliate').tests}**, GPS: **${counts('gps').pass}/${counts('gps').tests}**, Kategorien: **${counts('category-tests').pass}/${counts('category-tests').tests}**.
- Etablierte Releaseabnahme: **15/15 Prüfkommandos erfolgreich**, einschließlich HTML-, SEO-, Link-, Schema-, Datenschutz-, Befund- und Integritätsprüfungen. Nachweis: \`validation.json\` und \`logs/\`.
- Zwei vollständige finale Produktionsbuilds mit identischen Eingaben: **${r.documents} fachlich identische öffentliche Dokumente**. ${r.byteDifferences.length} reine Byteabweichungen sind durch gleichwertige Attribut-/Objektreihenfolge beziehungsweise SHA256-belegte identische Bilddateien erklärt; keine Text-, Preis- oder Linkabweichung. Nachweise: \`build-release-one.log\`, \`build-release-two.log\`, \`build-release.json\`, \`reproducibility.json\`, \`image-alias-proof.json\`.
- Browser: **${b.interactions.length}/${b.interactions.length} Prüfungen**, **${b.httpChecks.length}/${b.httpChecks.length} lokale HTTP-Abrufe**, keine JavaScript-Ausnahmen und kein horizontaler Seitenüberlauf bei 360, 390 und 1440 Pixeln. Der Akkufilter reduziert den aktuellen Datenbestand von 13 auf 3 Geräte; beide Zahlen werden aus den Daten geprüft, nicht im Produkt hart codiert.

**READY WITH KNOWN ISSUES** für eine separat kontrollierte Veröffentlichung: eigene Reinigungsmessungen, vollständiger Suchanfragenvergleich und aktueller Google-Indexierungsnachweis bleiben offen. Frühere fachliche Restfragen bleiben dokumentiert. Live-Veröffentlichung und Wirkung sind damit nicht nachgewiesen.`;
md=md.replace(/ABSCHLUSSPRUEFUNG_AUSSTEHEND/,summary);fs.writeFileSync(path.join(dir,'README.md'),md);
const result={sourceFingerprint:r.sourceFingerprint,checks:v.checks.length,tests:counts('tests'),publicDocuments:r.documents,reproducible:r.passed,browser:b.passed,seo:s.passed,featureUrls:s.rows.length,fountainProductPages:s.fountainProductPages,decision:'READY WITH KNOWN ISSUES',published:false,passed:true};fs.writeFileSync(path.join(dir,'final-check.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
