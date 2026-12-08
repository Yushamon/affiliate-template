import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import yaml from 'js-yaml';
import {buildSync} from 'esbuild';
const alternativeCode=buildSync({entryPoints:[fileURLToPath(new URL('../../src/domain/productAlternatives/index.ts',import.meta.url))],bundle:true,write:false,platform:'node',format:'esm'}).outputFiles[0].text;
const {getAlternativeRecommendations}=await import('data:text/javascript;base64,'+Buffer.from(alternativeCode).toString('base64'));
const modelCode=buildSync({entryPoints:[fileURLToPath(new URL('../../src/domain/productExperience/model.ts',import.meta.url))],bundle:true,write:false,platform:'node',format:'esm',define:{'import.meta.env.PROD':'true','import.meta.env.DEV':'false'}}).outputFiles[0].text;
const {buildProductExperienceModel}=await import('data:text/javascript;base64,'+Buffer.from(modelCode).toString('base64'));
import {gunzipSync} from 'node:zlib';
import {buildPriceIndex} from '../../src/domain/price/engine.ts';
import {preserveExperimentCommerceLinks} from '../../src/domain/commerceExperimentProtection.mjs';
import {publicCommerceProduct,resolveCommerceOffers} from '../../src/domain/commerceOffers.mjs';
import {parse} from 'parse5';
import {calculateProductScore} from '../../src/domain/productScore.ts';
import {auditGps,nodesOf,attr,textOf} from '../audit-gps-cluster.mjs';
export const app=fileURLToPath(new URL('../../',import.meta.url));
const root=path.resolve(app,'../..'),report=path.join(root,'reports/release-readiness-37.1');
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const starting=read(path.join(report,'starting-worktree.json'));
const legacy=read(path.join(app,'research/decision-consequences-35.9/baseline.json'));
const corrections=read(path.join(root,'reports/gps-quality-2026-12-07/corrections.json'));
const categoryQuality=path.join(root,'reports/product-quality-37.2');
const technicalCorrections=read(path.join(categoryQuality,'approved-changes.json'));
const acceptedSources=read(path.join(categoryQuality,'source-baseline.json')).files;
const renderedCorrections=read(path.join(categoryQuality,'rendered-text-corrections.json'));
const sha=value=>createHash('sha256').update(value).digest('hex');
export function approvedDecisionFacts(slug,original){
 const facts=structuredClone(original??[]);
 for(const c of corrections.filter(c=>c.slug===slug)){assert.equal(facts[c.path[1]].consequence,c.old,slug+': exact prior GPS consequence');facts[c.path[1]].consequence=c.new;}
 for(const c of technicalCorrections.filter(c=>c.slug===slug&&c.path[0]==='decisionFacts')){assert.equal(facts[c.path[1]].consequence,c.old,slug+': exact pre-37.2 consequence');facts[c.path[1]].consequence=c.new;}
 return facts;
}
const expectedHashes=new Map();
export function assertCurrentSources(){
 let devices=0,accessories=0;
 const products=[];
 for(const name of fs.readdirSync(path.join(app,'src/content/products')).filter(n=>/\.mdx?$/.test(n))){
  const file='apps/pfotentechnik/src/content/products/'+name,source=fs.readFileSync(path.join(root,file),'utf8');
  if(!expectedHashes.has(file))expectedHashes.set(file,acceptedSources[file]??starting[file]??sha(execFileSync('git',['show','HEAD:'+file],{cwd:root})));
  const before=expectedHashes.get(file);
  assert.equal(sha(source),before,file+': only recorded 37.2 corrections and user-confirmed parallel Commerce input are accepted');
  const data=yaml.load(source.match(/^---\s*\n([\s\S]*?)\n---/)[1],{schema:yaml.JSON_SCHEMA});products.push(data);
  if(data.accessory){accessories++;assert.equal(data.rating,undefined,data.slug);assert.equal(data.score,undefined,data.slug);assert.ok(data.accessory.relations.length,data.slug);continue;}
  devices++;
  const prior=legacy.products.find(p=>p.slug===data.slug);assert.ok(prior,data.slug+': no new device');
  for(const key of ['slug','title','productUrl','category','manufacturer','seo','rating','ratings','score','specs','subscription'])assert.deepEqual(data[key],prior.data[key],data.slug+': protected '+key);
  assert.deepEqual(data.decisionFacts??[],approvedDecisionFacts(data.slug,prior.data.decisionFacts),data.slug+': only fifteen evidenced GPS text corrections');
  for(const evidence of data.evidenceSources??[])assert.equal(new URL(evidence.url).protocol,'https:',data.slug);
 }
 assert.equal(devices,legacy.products.length,'no missing devices');
 assert.ok(accessories>0,'accessories have a distinct unrated contract');
 return {devices,accessories,products};
}
export function assertHistoricalArchives(){
 const archive=read(path.join(report,'historical-archives.json'));
 for(const [file,hash]of Object.entries(archive))assert.equal(sha(fs.readFileSync(path.join(root,file))),hash,file+': historical archive must never be rewritten');
 const prior=read(path.join(report,'before-findings.json')),current=read(path.join(app,'research/editorial-findings.json'));
 for(const f of [...prior.findings,...read(path.join(categoryQuality,'before-findings.json')).findings])assert.deepEqual(current.findings.find(n=>n.id===f.id),f,f.id+': prior GPS/editorial finding preserved');
 return Object.keys(archive).length;
}
export function assertProtectedContent() {
 const before=JSON.parse(gunzipSync(fs.readFileSync(path.join(app,'research/indexation-improvements-36.1/baseline.json.gz'))));
 const skip=node=>['script','style','noscript','template'].includes(node.tagName)||attr(node,'id')==='alternativen'||/(?:^| )(?:px2-price|alternatives__meta)(?: |$)/.test(attr(node,'class')??'');
 const visible=node=>skip(node)?'':node.nodeName==='#text'?node.value:(node.childNodes??[]).map(visible).join(' ');
 const normalize=value=>value.replaceAll('PfotenTechnik-Bewertung','').replaceAll('Redaktionelle Produktbewertung','Redaktionelle Eignungsbewertung').replace(/\s+/g,' ').trim();
 const sources=assertCurrentSources().products,map=new Map(sources.map(p=>[p.slug,p]));
 let entries;
 const clockFile=path.join(app,'.astro-cache/build-reference.json');
 const at=fs.existsSync(clockFile)?read(clockFile).referenceAt:new Date(fs.statSync(path.join(app,'dist/index.html')).mtime).toISOString();
 const index=buildPriceIndex(sources.map(data=>({id:data.slug,data})),undefined,new Date(at));
 entries=sources.filter(p=>!p.accessory&&p.publicationStatus!=='draft'&&!p.publicationBlockers?.length).map(data=>({id:data.slug,data:publicCommerceProduct(preserveExperimentCommerceLinks(data),{now:Date.parse(at)})}));
 for(const [route,html] of Object.entries(before.protectedHtml)){
  const file=path.join(app,'dist',route,'index.html'),current=parse(fs.readFileSync(file,'utf8')),prior=parse(html);
  // 37.3 explicitly adds a model-specific finder entry to four protected fountains.
  // Validate that exact additive block before comparing every pre-existing word.
  const additions=[...nodesOf(current)].filter(n=>attr(n,'data-purchase-journey')==='finder');
  const finderSlugs=['oneisall-3-5l-cordless-fountain','petlibro-dockstream-cordless','petkit-eversweet-solo-2-fountain','petkit-eversweet-solo-se'];
  const finderSlug=route.split('/')[2];
  assert.equal(additions.length,finderSlugs.includes(finderSlug)?1:0,route+': only authorized finder addition');
  for(const node of additions){
   const product=map.get(finderSlug);
   assert.equal(normalize(visible(node)),normalize('Filter und Ersatzteile für dieses Modell Die Auswahl bezieht sich auf die genaue Modell-ID. Fehlen bestätigte Zuordnungen, bleibt die Ergebnisliste leer. Passende Filter und Ersatzteile →'));
   const links=[...nodesOf(node)].filter(n=>n.tagName==='a');assert.equal(links.length,1);
   assert.equal(attr(links[0],'href'),'/zubehoer/#geraet='+product.slug);
   node.parentNode.childNodes=node.parentNode.childNodes.filter(n=>n!==node);
  }
  let expectedText=normalize(visible(prior));
  for(const c of renderedCorrections.filter(c=>c.route===route)){assert.ok(expectedText.includes(c.old),route+': exact old rendered correction');expectedText=expectedText.replace(c.old,c.new);}
  assert.equal(normalize(visible(current)),expectedText,route+': protected editorial content with exact documented 37.2 implications only');
  const nodes=[...nodesOf(current)],alternatives=nodes.find(n=>attr(n,'id')==='alternativen');
  if(route.startsWith('/produkt/')){
   const entry=entries.find(e=>e.id===route.split('/')[2]);
   const priorClock=process.env.PFOTENTECHNIK_BUILD_AT;process.env.PFOTENTECHNIK_BUILD_AT=at;let expected;
   try{expected=buildProductExperienceModel({currentEntry:entry,allProducts:entries,alternativeRecommendations:getAlternativeRecommendations(entry,entries,3)}).alternatives.slice(0,3).map(p=>p.href)}finally{if(priorClock===undefined)delete process.env.PFOTENTECHNIK_BUILD_AT;else process.env.PFOTENTECHNIK_BUILD_AT=priorClock;}
   const actual=[...nodesOf(alternatives)].filter(n=>n.tagName==='article').map(card=>attr([...nodesOf(card)].find(n=>n.tagName==='a'),'href'));
   assert.deepEqual(actual,expected,route+': exact current alternative ranking, no blanket dynamic exclusion');
  }
  for(const card of [...nodesOf(alternatives)].filter(n=>n.tagName==='article')){
   const children=[...nodesOf(card)],href=attr(children.find(n=>n.tagName==='a'),'href'),slug=href?.match(/^\/produkt\/([^/]+)\/$/)?.[1];
   assert.ok(map.has(slug),route+': alternative identity');
   const slot=children.find(n=>(attr(n,'class')??'').split(' ').includes('alternatives__meta'));
   const amount=[...nodesOf(slot)].find(n=>n.tagName==='b'),price=index.bySlug.get(slug);
   if(amount){assert.ok(price?.formattedCurrent,slug+': no invented alternative price');assert.ok(textOf(amount).replace(/\s/g,'').includes(price.formattedCurrent.replace(/\s/g,'')),slug+': canonical alternative price');}
  }
  if(route.startsWith('/produkt/')){
   const data=map.get(route.split('/')[2]),expected=resolveCommerceOffers(data,{}, {now:Date.parse(at)}).filter(o=>o.canLink).map(o=>o.affiliateUrl).sort();
   const actual=nodes.filter(n=>n.tagName==='a'&&(attr(n,'class')??'').split(' ').includes('px2-price__cta')).map(n=>attr(n,'href')).sort();assert.deepEqual(actual,expected,route+': exact current merchant destinations');
  }
 }
 return Object.keys(before.protectedHtml).length;
}
export function assertProtectedIncomingEdges(){
 const baseline=read(path.join(app,'research/product-integration-35.8/baseline.json')),incoming={};
 for(const edge of Object.keys(baseline.incomingLinks)){
  const [route,target]=edge.split(' -> '),file=path.join(app,'dist',route,'index.html');
  assert.ok(fs.existsSync(file),route+': historical incoming source exists');
  const nodes=[...nodesOf(parse(fs.readFileSync(file,'utf8')))];
  incoming[edge]=nodes.filter(n=>n.tagName==='a'&&attr(n,'href')===target).length;
 }
 assert.deepEqual(incoming,baseline.incomingLinks,'All 205 historical incoming edges and multiplicities remain intact; new edges may be added');
 return Object.keys(incoming).length;
}
export function assertCurrentRelease({html=true}={}){
 const {products,...counts}=assertCurrentSources();const archives=assertHistoricalArchives();
 const gps=auditGps({rendered:html});assert.deepEqual(gps.errors,[]);
 if(html)for(const d of products.filter(p=>!p.accessory)){
  if(d.publicationStatus==='draft'||d.publicationBlockers?.length){assert.ok(!fs.existsSync(path.join(app,'dist',d.productUrl??`/produkt/${d.slug}/`,'index.html')),d.slug+': draft must remain unpublished');continue;}
  const route=d.productUrl??`/produkt/${d.slug}/`,file=path.join(app,'dist',route,'index.html');assert.ok(fs.existsSync(file),route);
  const nodes=[...nodesOf(parse(fs.readFileSync(file,'utf8')))];
  assert.equal(attr(nodes.find(n=>n.tagName==='link'&&attr(n,'rel')==='canonical'),'href'),'https://pfotentechnik.de'+route,route);
  assert.equal(nodes.filter(n=>n.tagName==='h1').length,1,route);
  const schemas=nodes.filter(n=>n.tagName==='script'&&attr(n,'type')==='application/ld+json').flatMap(n=>JSON.parse((n.childNodes??[]).map(n=>n.value??'').join('')));
  const product=schemas.find(s=>s['@type']==='Product');assert.ok(product,route);
  if(product.review)assert.equal(product.review.reviewRating.ratingValue,calculateProductScore(d).score,route+': schema score');
 }
 if(html)for(const slug of ['beste-gps-tracker-fuer-hunde','beste-trinkbrunnen-fuer-katzen','beste-automatische-katzentoiletten']){
  const file=path.join(app,'dist/vergleiche',slug,'index.html'),nodes=[...nodesOf(parse(fs.readFileSync(file,'utf8')))];
  const visible=new Set(nodes.filter(n=>attr(n,'data-picker-card')).map(n=>attr(n,'data-picker-card')));
  assert.ok(visible.size>=10,slug+': at least ten visible comparison members');
  const activePublished=new Set(products.filter(p=>!p.accessory&&p.productStatus!=='discontinued'&&p.publicationStatus!=='draft'&&!p.publicationBlockers?.length).map(p=>p.slug));
  assert.ok([...visible].filter(s=>activePublished.has(s)).length>=10,slug+': at least ten active published comparison members');
 }
 return {...counts,archives,protectedIncomingEdges:html?assertProtectedIncomingEdges():0,protectedPages:html?assertProtectedContent():0,gpsProducts:gps.products.length,canonicals:gps.renderedPages.length+gps.relatedRendered.length};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))console.log(JSON.stringify(assertCurrentRelease(),null,2));
