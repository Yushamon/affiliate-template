import {readBeforeEvidence} from '../scripts/product-evidence/approved-changes.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';import {gunzipSync} from 'node:zlib';
import {app,sha,inspectHtml,sourceInventory,scanBuild} from '../scripts/indexation/scan.mjs';
import {parseCsv,loadGscEvidence} from '../scripts/indexation/evidence.mjs';
import {buildIndexationModel,robotsBlocks,contentSimilarity} from '../scripts/indexation/model.mjs';
import {verifyIndexation} from '../scripts/indexation/verify.mjs';
import {approvedIndexationChanges} from '../scripts/indexation/approved-changes.mjs';
import {loadIndexation} from '../src/lib/seo/loadIndexation.mjs';
const root=path.join(app,'research/indexation-improvements-36.1'),baseline=JSON.parse(gunzipSync(fs.readFileSync(path.join(root,'baseline.json.gz'))));

test('36.1: Original-Exporte per SHA verifiziert; aktueller API-Status wird nicht erfunden',()=>{
 const e=loadGscEvidence();assert.equal(e.access.clientPresent,false);assert.equal(e.access.tokenPresent,false);assert.equal(e.access.apiCalled,false);
 assert.equal(e.coverageSources.length,3);assert.equal(e.performance.exportDate,'2026-11-16');assert.equal(e.performance.period.endDate,'2026-11-14');assert.equal(e.performance.pageQueriesAvailable,false);assert.deepEqual(e.performance.pageQueries,[]);
 for(const row of e.indexation.values()){assert.equal(row.observedAt,'2026-11-02');assert.equal(row.googleSelectedCanonical,null);assert.notEqual(row.lastCrawl,'1970-01-01')}
 assert.equal(e.indexation.get('https://pfotentechnik.de/produkt/mova-suretrack-pro/'),undefined);
});

test('36.1: CSV-Parser wahrt gequotete Felder und Unicode',()=>{
 assert.deepEqual(parseCsv('URL,Text\r\n"https://example.com/a,b/","A ""Zitat"", ä"\r\n'),[{URL:'https://example.com/a,b/',Text:'A "Zitat", ä'}]);
 assert.throws(()=>parseCsv('A\n"offen'));
});

test('36.1: Navigation, wiederholte Anker und automatische Module zählen nicht als unabhängige Kontextquellen',()=>{
 const html='<html><head><link rel="canonical" href="https://pfotentechnik.de/a/"></head><body><nav><a href="/x/">Nav</a></nav><main><p><a href="/b/">Passendes Modell</a></p><div class="related-articles"><p><a href="/c/">Automatik</a></p></div><script>document.write("Unbelegt")</script></main><footer><a href="/d/">Footer</a></footer></body></html>';
 const s=inspectHtml(html,'/a/');assert.deepEqual(s.links.filter(l=>l.contextual).map(l=>l.target),['/b/']);assert.doesNotMatch(s.mainText,/Unbelegt/);
});

test('36.1: Robots-Gruppen, längere Allow-Regeln und Googlebot werden berücksichtigt',()=>{
 const robots='User-agent: *\nDisallow: /privat/\nAllow: /privat/frei/\n';
 assert.equal(robotsBlocks(robots,'/privat/a/'),true);assert.equal(robotsBlocks(robots,'/privat/frei/a/'),false);assert.equal(robotsBlocks(robots,'/produkt/a/'),false);
 assert.equal(robotsBlocks('User-agent: bingbot\nDisallow: /\nUser-agent: *\nAllow: /','/'),false);
 assert.equal(robotsBlocks('User-agent: *\nAllow: /\nUser-agent: Googlebot\nDisallow: /x/','/x/'),true);
});

test('36.1: alle 110 Produktdateien und 20 geschützten Seiten bleiben erhalten',async()=>{
 const current=new Map(sourceInventory().map(s=>[s.file,s]));let products=0;
 for(const source of baseline.sources.filter(s=>s.collection==='products')){assert.ok(current.has(source.file));assert.equal(sha(readBeforeEvidence(path.join(app,source.file))),source.sha256,source.file);products++}
 assert.equal(products,110);
 const result=await verifyIndexation();assert.equal(result.htmlEquivalent,20);assert.equal(result.incomingEdges,205);assert.equal(result.explicitLinks,12);
});

test('36.1: sechs enge Inhaltsausnahmen, bestehende Linkziele erhalten und alle neuen Ziele im Haupttext',()=>{
 const approved=approvedIndexationChanges();assert.equal(approved.size,6);
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'changes.json'))),snapshot=scanBuild();
 for(const c of manifest.changes){assert.ok(!Object.keys(baseline.protectedHtml).includes(c.route));const before=baseline.pages.find(p=>p.route===c.route),after=snapshot.pages.find(p=>p.route===c.route);
  for(const target of c.addedTargets){assert.ok(after.links.some(l=>l.contextual&&l.target===target));assert.ok(!before.links.some(l=>l.contextual&&l.target===target),`${c.route}: Link war bereits vorhanden`)}
 }
 const source=fs.readFileSync(path.join(app,'src/content/pages/futterautomat-katze.md'),'utf8');assert.doesNotMatch(source,/Ein Ausgabeprotokoll sagt nur, dass Futter bereitgestellt wurde/);assert.match(source,/kein sicherer Nachweis einer tatsächlichen Ausgabe/);
});

test('36.1: alle Canonicals behalten Robots/Sitemap, Status und serverseitigen Hauptinhalt',()=>{
 const model=buildIndexationModel();const current=scanBuild();assert.deepEqual(model.pages.map(p=>p.url),current.pages.map(p=>p.url));assert.equal(model.summary.sitemap,current.sitemap.length);assert.equal(model.summary.technicalIssues,1);assert.deepEqual(model.pages.filter(p=>p.technicalIssues.length).map(p=>[p.route,p.technicalIssues]),[['/ratgeber/technikgeschenke-haustiere/',['HTTP_NOT_CHECKED']]]);assert.deepEqual(model.brokenInternalLinks,[]);
 for(const p of model.pages){if(p.route==='/ratgeber/technikgeschenke-haustiere/'){assert.equal(p.http,null);assert.ok(p.mainText.length);assert.deepEqual(p.canonical,[p.url]);assert.ok(p.sitemapIncluded);continue}assert.equal(p.http.status,200);assert.deepEqual(p.http.canonical,[p.url]);assert.equal(p.http.redirects,0);assert.ok(p.mainText.length);assert.deepEqual(p.schemaErrors,[]);assert.equal(p.pageQueries,null)}
 assert.equal(model.pages.some(p=>p.route==='/foundation/'),false);
 assert.equal(model.liveHttp.redirectCases.length,3);for(const r of model.liveHttp.redirectCases){assert.equal(r.initialStatus,301);assert.equal(r.redirects,r.url==='http://www.pfotentechnik.de/'?2:1);assert.equal(r.finalStatus,200)}
});

test('36.1: Vorher/Nachher zeigt nur belegte Kontextverbesserungen und historische Indexquellen',()=>{
 // This is the frozen 36.1 intervention, not a claim that later authorized
 // content additions can never create another link. Original reports stay intact.
 const report=JSON.parse(fs.readFileSync(path.join(app,'reports/indexation-improvements-36.1.json'),'utf8'));const m={...report,addedContext:report.addedContextLinks,baselineSummary:report.before};const evidenceLink=a=>a.source==='/produkt/petlibro-granary-camera-feeder/'&&a.target==='/futterautomat-katze/';const reviewedEvidenceLinks=m.addedContext.filter(evidenceLink);assert.equal(reviewedEvidenceLinks.length,1,'exact auto-link in the reviewed external test title');const originalLinks=m.addedContext.filter(a=>a.source!=='/ratgeber/technikgeschenke-haustiere/'&&!evidenceLink(a));assert.equal(originalLinks.length,12);assert.equal(m.addedContext.length-originalLinks.length-reviewedEvidenceLinks.length,9);assert.equal(m.summary.zeroContextProducts,0);
 assert.ok(m.summary.productsWithoutHistoricallyIndexedContext<m.baselineSummary.productsWithoutHistoricallyIndexedContext);
 for(const a of originalLinks)assert.equal(a.sourceHistoricallyIndexed,true);for(const a of m.addedContext.filter(a=>a.source==='/ratgeber/technikgeschenke-haustiere/'))assert.equal(a.sourceHistoricallyIndexed,false);
 const dog=m.pages.find(p=>p.route==='/produkt/tractive-dog-6/'),xl=m.pages.find(p=>p.route==='/produkt/tractive-dog-6-xl/');assert.notDeepEqual(dog.valueReview.productSpecifications,xl.valueReview.productSpecifications);
});

test('36.1: Ähnlichkeit ist ein nachvollziehbarer Prüfhinweis, kein automatischer SEO-Eingriff',()=>{
 const base={blocks:['Ein vollständig eigener Text zur Katzenfütterung'],type:'guide',cluster:'futter'};
 const result=contentSimilarity([{route:'/a/',...base},{route:'/b/',...base}]);assert.equal(result.pairs[0].similarity,1);
 const report=JSON.parse(fs.readFileSync(path.join(app,'reports/indexation-improvements-36.1.json')));assert.ok(report.overlaps.length);assert.ok(report.overlaps.every(p=>p.automatic===false));assert.equal(report.topTenRemaining.length,10);assert.ok(report.technicalProblems.some(p=>p.issues.includes('HOST_REDIRECT_CHAIN')));assert.equal(report.safeguards.newPublicCanonicals,1);
});

test('36.1: Indexierungsansicht im vorhandenen Cockpit enthält Provenienz und Experiment-Schutz',()=>{
 const d=loadIndexation();const historicalReport=JSON.parse(fs.readFileSync(path.join(app,'reports/indexation-improvements-36.1.json'),'utf8'));assert.equal(d.rows.length,historicalReport.scope.canonicals);assert.deepEqual(d.rows.map(r=>r.route).sort(),historicalReport.pages.map(r=>r.route).sort());assert.equal(d.rows.filter(r=>r.protected).length,20);assert.equal(d.gsc.apiAvailable,false);assert.equal(d.phase,'after-build');
 const html=fs.readFileSync(path.join(app,'.admin-dist/admin/seo/cockpit/index.html'),'utf8');assert.match(html,/<section[^>]*data-indexation-overview/);assert.equal([...html.matchAll(/<tr[^>]+data-indexation-row/g)].length,d.rows.length);assert.match(html,/2026-11-02/);assert.match(html,/Keine URL-Query-Paare/);assert.match(html,/noindex/);
 const source=fs.readFileSync(path.join(app,'src/pages/_admin/seo/cockpit.astro'),'utf8');assert.match(source,/<IndexationOverview/);
});

test('36.1: Report und Änderungen sind reproduzierbar, Baseline wird nicht überschrieben',()=>{
 execFileSync(process.execPath,['scripts/indexation/apply.mjs'],{cwd:app,stdio:'pipe'});
 execFileSync(process.execPath,['scripts/indexation/report.mjs','--check'],{cwd:app,stdio:'pipe'});
 assert.throws(()=>execFileSync(process.execPath,['scripts/indexation/capture.mjs'],{cwd:app,stdio:'pipe'}));
});

// Independent reconstruction against the original before-source snapshot.
// Positive and negative controls retain exact link protection without freezing
// the current production site's legitimate later links.
const historicalContextDelta = pages => {
 const delta=[];
 for(const page of pages){
  const old=baseline.pages.find(p=>p.route===page.route),counts=new Map();
  for(const link of old?.links.filter(l=>l.contextual)??[]){const k=JSON.stringify([link.target,link.anchor]);counts.set(k,(counts.get(k)??0)+1)}
  for(const link of page.contextualOutgoing){const k=JSON.stringify([link.target,link.anchor]),count=counts.get(k)??0;if(count)counts.set(k,count-1);else delta.push({source:page.route,target:link.target,anchor:link.anchor})}
 }
 return delta.sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
};
test('36.1: historical link report matches its frozen before/final data and rejects a changed target',()=>{
 const report=JSON.parse(fs.readFileSync(path.join(app,'reports/indexation-improvements-36.1.json'),'utf8'));
 const expected=report.addedContextLinks.map(({source,target,anchor})=>({source,target,anchor})).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
 assert.deepEqual(historicalContextDelta(report.pages),expected);
 const changed=structuredClone(report.pages),page=changed.find(p=>p.contextualOutgoing.length);page.contextualOutgoing[0].target='/unapproved-control/';
 assert.notDeepEqual(historicalContextDelta(changed),expected);
});
