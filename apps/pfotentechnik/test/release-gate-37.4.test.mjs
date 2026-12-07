import {assertCurrentRelease,assertCurrentSources,assertHistoricalArchives,assertProtectedContent} from '../scripts/release-readiness/current-contract.mjs';
import {readBeforeEvidence} from '../scripts/product-evidence/approved-changes.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {parse} from 'parse5';
import {readProductDocument} from '../src/lib/price-intelligence/frontmatter-price.mjs';
import {pricePresentationAt,protectedSnapshotAt,snapshotNodes,snapshotText} from '../scripts/product-integration/protected-snapshots.mjs';
import {scanBuild,sourceInventory,sha,app,origin} from '../scripts/indexation/scan.mjs';
const oldClock='2026-11-16T12:00:00.000Z',newClock='2026-11-17T12:00:00.000Z';
// Unit tests own their price clock: a later authorized Commerce refresh must not
// accidentally turn these synthetic historical price states into future checks.
const priceFixture=async (slug,{legacy=false}={})=>{const data=(await readProductDocument(path.join(app,'src/content/products',slug+'.md'))).data;if(legacy)data.offers=[];data.price.checkedAt=oldClock;data.priceState='available';if(!data.offers?.length){data.price.checkedAt='2026-11-02T12:00:00.000Z';data.priceUpdated=data.price.checkedAt;}for(const offer of data.offers||[])if(offer.price){delete offer.error;offer.priceState='available';offer.price.checkedAt=oldClock;offer.lastAttemptAt=oldClock;offer.availabilityUpdated=oldClock;}return data;};
const fixtureDom=state=>parse(`<main><p>Geschützter Originaltext</p><article data-merchant="${state.merchant}"><dl class="px2-price__purchase"><dt>${state.label}</dt><dd>${state.price}</dd><small>${state.badge}</small></dl><a href="https://example.com/unchanged">Kaufen</a></article></main>`);
for(const slug of ['pawsync-smart-pet-feeder','petlibro-dockstream-cordless']){
 test(`37.4: ${slug} has deterministic historical/current price states without source edits`,async()=>{
  const data=await priceFixture(slug,{legacy:true}),before=JSON.stringify(data),historical=pricePresentationAt(data,oldClock)[0],current=pricePresentationAt(data,newClock)[0];
  assert.equal(historical.badge,'Hinterlegter Preis');assert.equal(current.badge,'Veralteter Preisstand');assert.equal(current.price,historical.price);assert.equal(JSON.stringify(data),before);
  const boundary=Date.parse(data.price.checkedAt)+15*86400000;
  assert.equal(pricePresentationAt(data,boundary-1)[0].badge,'Hinterlegter Preis');assert.equal(pricePresentationAt(data,boundary)[0].badge,'Veralteter Preisstand');
  const dom=fixtureDom(current),original=snapshotText(dom),projected=protectedSnapshotAt(dom,{data,snapshotAt:oldClock,renderedAt:newClock});
  assert.deepEqual(projected,protectedSnapshotAt(fixtureDom(historical),{data,snapshotAt:oldClock,renderedAt:oldClock}));assert.equal(snapshotText(dom),original,'Projection must not mutate production DOM');
 });
}
test('37.4: projection rejects false fresh badges, changed amounts, markup and invalid clocks',async()=>{
 const data=await priceFixture('pawsync-smart-pet-feeder'),current=pricePresentationAt(data,newClock)[0],options={data,snapshotAt:oldClock,renderedAt:newClock};
 for(const patch of [{badge:'Hinterlegter Preis'},{price:'1,00 €'},{label:'Passend gemacht'}])assert.throws(()=>protectedSnapshotAt(fixtureDom({...current,...patch}),options));
 const markup=fixtureDom(current),label=[...snapshotNodes(markup)].find(n=>n.tagName==='dt');label.childNodes.push({nodeName:'#text',value:'Unzulässiger Zusatz',parentNode:label});assert.throws(()=>protectedSnapshotAt(markup,options));
 assert.throws(()=>pricePresentationAt(data,'invalid'));
});
test('37.4: the whole historical snapshot still detects changed content and affiliate URLs',async()=>{
 const data=await priceFixture('pawsync-smart-pet-feeder'),current=pricePresentationAt(data,newClock)[0],options={data,snapshotAt:oldClock,renderedAt:newClock},expected=protectedSnapshotAt(fixtureDom(current),options);
 const changedText=fixtureDom(current),node=[...snapshotNodes(changedText)].find(n=>n.nodeName==='#text'&&n.value==='Geschützter Originaltext');node.value='Nicht genehmigte Inhaltsänderung';assert.notDeepEqual(protectedSnapshotAt(changedText,options),expected);
 const changedLink=fixtureDom(current),a=[...snapshotNodes(changedLink)].find(n=>n.tagName==='a');a.attrs.find(a=>a.name==='href').value='https://example.com/replaced-affiliate';assert.notDeepEqual(protectedSnapshotAt(changedLink,options),expected);
});
test('37.4: sitemap equals every public canonical; internal foundation stays outside the public build',()=>{
 const scan=scanBuild(),indexable=scan.pages.filter(p=>!p.robots.split(/[\s,]+/).includes('noindex'));
 assert.deepEqual(indexable.map(p=>p.url).sort(),scan.sitemap);
 const missing=indexable.filter(p=>!scan.sitemap.includes(p.url));assert.deepEqual(missing,[]);assert.ok(!scan.pages.some(p=>p.route==='/foundation/'));
 for(const page of scan.pages){assert.deepEqual(page.canonical,[origin+page.route]);assert.deepEqual(page.schemaErrors,[],page.route);assert.equal(page.h1.filter(Boolean).length,1,page.route)}
 assert.ok(indexable.some(p=>p.route==='/ratgeber/technikgeschenke-haustiere/'));
 assert.ok(scan.sitemap.every(url=>!['/admin/','/api/','/foundation/'].some(prefix=>new URL(url).pathname.startsWith(prefix))));
});
test('37.4: two post-20 active models come from approved integration, with publication and tariff evidence',()=>{
 const all=sourceInventory().filter(p=>p.collection==='products'),baseline=JSON.parse(fs.readFileSync(path.join(app,'research/product-integration-35.8/baseline.json'))),manifest=JSON.parse(fs.readFileSync(path.join(app,'research/product-integration-35.8/manifest.json')));
 const active=all.filter(p=>p.data.productStatus==='active'&&['gps-tracker','haustierkameras'].includes(p.data.category?.key)),added=active.filter(p=>!Object.hasOwn(baseline.sources,p.file));
 assert.deepEqual(added.map(p=>p.data.slug).sort(),['mova-suretrack-pro','satellai-collar-go']);
 for(const p of added){assert.ok(manifest.candidateSlugs.includes(p.data.slug));assert.equal(p.data.publicationStatus,'published');assert.deepEqual(p.data.publicationBlockers,[]);assert.ok(p.data.evidenceSources.length>0);assert.equal(p.data.subscription.status,'required-subscription');assert.equal(new URL(p.data.subscription.source).protocol,'https:')}
});
test("37.4: historical baselines and all existing product files are byte-identical to the pre-cleanup inventory · archivierter Stand und aktueller semantischer Vertrag",()=>{
 // Historical bytes stay archived. Later evidenced Commerce/GPS revisions are checked by the current semantic contract.
 assertHistoricalArchives();assertCurrentSources();
});

test('37.3A: authorized current alternative prices preserve all model, score and link guards',async()=>{
 const source=await priceFixture('petlibro-granary-camera-feeder');
 // This projection unit case owns its amount as well as its clock.
 source.price.current=120.99;for(const offer of source.offers||[])if(offer.price)offer.price.current=120.99;
 const {buildPriceIndex}=await import('../src/domain/price/engine.ts');
 const current=buildPriceIndex([{id:source.slug,data:source}],undefined,new Date(newClock)).bySlug.get(source.slug).formattedCurrent;
 const markup=price=>parse(`<section id="alternativen"><article><h3>Protected model</h3><span>87</span><div class="alternatives__meta"><b>${price}</b></div><a href="/produkt/${source.slug}/">Alternative ansehen</a></article></section>`);
 const options={products:[source],snapshotAt:oldClock,renderedAt:newClock},expected=protectedSnapshotAt(markup(current),options);
 assert.match(expected.text,/120,99/);
 assert.throws(()=>protectedSnapshotAt(markup('1,00 €'),options),/current alternative price/);
 for(const [from,to] of [['Protected model','Changed model'],['87','88'],['Alternative ansehen','Changed link label']]){
  const changed=parse((await import('parse5')).serialize(markup(current)).replace(from,to));
  assert.notDeepEqual(protectedSnapshotAt(changed,options),expected);
 }
 const changedLink=parse((await import('parse5')).serialize(markup(current)).replace(`/produkt/${source.slug}/`,'/produkt/other/'));
 assert.throws(()=>protectedSnapshotAt(changedLink,options),/source/);
});

test('37.3A: HTML price projection retains scores, script fields and markup',async()=>{
 const {protectedHtmlAt}=await import('../scripts/product-integration/protected-snapshots.mjs');
 const {buildPriceIndex}=await import('../src/domain/price/engine.ts');
 const source=await priceFixture('petlibro-granary-camera-feeder',{legacy:true}),price=buildPriceIndex([{id:source.slug,data:source}],undefined,new Date(newClock)).bySlug.get(source.slug);
 const state=pricePresentationAt(source,newClock)[0];
 const html=(tier,stateOverride=state)=>{const state=stateOverride;return `<main data-protected="yes"><p>Original</p><dl class="px2-price__purchase"><dt>${state.label}</dt><dd>${state.price}</dd><small>${state.badge}</small></dl><script type="application/json" data-fit-profile>{"priceTier":"${tier}","score":87}</script></main>`;};
 const old=html('unknown',pricePresentationAt(source,oldClock)[0]),options={data:source,products:[source],snapshotAt:oldClock,renderedAt:newClock},projected=protectedHtmlAt(html(price.tier),old,options);
 assert.equal(projected.current,projected.baseline);
 assert.throws(()=>protectedHtmlAt(html('wrong-tier'),old,options),/canonical fit price tier/);
 for(const changed of [html(price.tier).replace('87','88'),html(price.tier).replace('data-protected="yes"','data-protected="no"')]){const p=protectedHtmlAt(changed,old,options);assert.notEqual(p.current,p.baseline)}
});
