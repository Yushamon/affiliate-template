import {parse} from 'parse5';
import {nodesOf,attr} from '../scripts/audit-gps-cluster.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {referenceTime} from '../src/domain/buildClock.mjs';
import {resolveCommerceOffers,publicCommerceProduct} from '../src/domain/commerceOffers.mjs';
import {buildGiftCatalog} from '../src/domain/gift-guide/catalog.ts';
import {selectGifts} from '../src/domain/gift-guide/selection.ts';
import {sourceInventory} from '../scripts/indexation/scan.mjs';
import {assertCurrentRelease} from '../scripts/release-readiness/current-contract.mjs';
const at='2026-12-07T10:00:00.000Z';
const controlled=(time,fn)=>{const prior=process.env.PFOTENTECHNIK_BUILD_AT;process.env.PFOTENTECHNIK_BUILD_AT=time;try{return fn()}finally{if(prior===undefined)delete process.env.PFOTENTECHNIK_BUILD_AT;else process.env.PFOTENTECHNIK_BUILD_AT=prior}};

test('release clock is explicit, validated and does not change the process clock',()=>{
 const wall=Date.now();controlled(at,()=>assert.equal(referenceTime(),Date.parse(at)));assert.ok(Date.now()>=wall);
 controlled('invalid',()=>assert.throws(()=>referenceTime(),/Invalid PFOTENTECHNIK_BUILD_AT/));
});
test('public Commerce projection respects its explicit clock instead of borrowing wall time',()=>{
 const data={slug:'fixture',affiliate:{url:'https://www.amazon.de/dp/B012345678'},priceState:'available',availability:'available',price:{current:99,currency:'EUR',checkedAt:'2026-12-06',source:{type:'editorial',label:'Independent reference'}}};
 controlled('2030-01-01',()=>{
  assert.equal(publicCommerceProduct(data,{now:Date.parse('2026-12-01')}).priceState,'available');
  assert.equal(publicCommerceProduct(data,{now:Date.parse(at)}).priceState,'stale');
 });
 assert.equal(data.priceState,'available','projection must not mutate evidence');
});
test('freshness boundaries are reproducible for identical source and reference input',()=>{
 const data={slug:'fixture',affiliate:{url:'https://www.amazon.de/dp/B012345678'},priceState:'available',availability:'unknown',price:{current:99,currency:'EUR',checkedAt:'2026-11-23T10:00:00Z'}};
 controlled(at,()=>assert.deepEqual(resolveCommerceOffers(data),resolveCommerceOffers(data,{}, {now:Date.parse(at)})));
 const boundary=Date.parse(data.price.checkedAt)+15*86400000;
 assert.equal(resolveCommerceOffers(data,{}, {now:boundary-1})[0].current,99);
 assert.equal(resolveCommerceOffers(data,{}, {now:boundary})[0].current,null);
 assert.equal(resolveCommerceOffers(data,{}, {now:Date.parse('2026-11-01')})[0].current,null,'future evidence must not become current');
});
test('gift choices preserve deterministic identity and tie breaking across input order and ambient clocks',()=>{
 const entries=sourceInventory().filter(s=>s.collection==='products').map(s=>({id:s.data.slug,data:s.data}));
 const choose=(input)=>{const catalog=buildGiftCatalog(input,{now:Date.parse(at)}).products;return selectGifts(catalog,{animal:'both',goal:'open',budget:'open',food:'unknown',weight:null,subscription:'any'}).matches.map(m=>m.product.slug)};
 const before=JSON.stringify(entries),expected=controlled('2026-12-01',()=>choose(entries));
 assert.deepEqual(controlled('2030-01-01',()=>choose([...entries].reverse())),expected);assert.equal(JSON.stringify(entries),before);
});
test('all legacy source data, 85 archives, twenty protected pages and GPS outcomes retain their separate contracts',()=>{
 const result=assertCurrentRelease();assert.equal(result.devices,110);assert.equal(result.archives,85);assert.equal(result.protectedPages,20);assert.equal(result.gpsProducts,14);assert.equal(result.canonicals,38);
});

test('cold and warm collection completion order cannot change canonical tie ordering or mutate entries',async()=>{
 const {stableContentEntries}=await import('../src/domain/content/stableOrder.mjs');
 const warm=[{id:'z',data:{slug:'last'}},{id:'a',data:{slug:'first'}},{id:'m',data:{slug:'middle'}}],before=JSON.stringify(warm);
 assert.deepEqual(stableContentEntries(warm),stableContentEntries([...warm].reverse()));
 assert.deepEqual(stableContentEntries(warm).map(e=>e.data.slug),['first','last','middle']);assert.equal(JSON.stringify(warm),before);
 const evidence=JSON.parse(fs.readFileSync(new URL('../../../reports/release-readiness-37.1/collection-order-before.json',import.meta.url)));
 assert.equal(evidence.sameIdentities,true);assert.equal(evidence.sameOrder,true,'collection order was checked and excluded as the initial cache-difference cause');
});
test('accessory detail images never reload their own canonical while catalog images retain navigation',()=>{
 const dir=new URL('../dist/produkt/',import.meta.url),evidence=JSON.parse(fs.readFileSync(new URL('../../../reports/release-readiness-37.1/links-before.json',import.meta.url)));
 for(const row of evidence.findings.filter(f=>f.code==='SELF_LINK')){
  const html=fs.readFileSync(new URL(row.sourceRoute.replace('/produkt/','')+'index.html',dir),'utf8');
  assert.ok(![...nodesOf(parse(html))].some(n=>n.tagName==='a'&&attr(n,'href')===row.sourceRoute&&(attr(n,'class')??'').split(' ').includes('accessory-card__image')),row.sourceRoute);
 }
 const index=fs.readFileSync(new URL('../dist/zubehoer/index.html',import.meta.url),'utf8');assert.ok([...nodesOf(parse(index))].some(n=>n.tagName==='a'&&(attr(n,'class')??'').split(' ').includes('accessory-card__image')));
});


test('reproducibility ignores only equivalent DOM attribute and JSON key order, never semantic mutations',async()=>{
 const {semanticHtml}=await import('../scripts/release-readiness/reproducibility.mjs');
 const a='<main id="content" class="page"><a href="/produkt/model/">Model</a><script type="application/json">{"score":87,"prices":[10,20]}</script></main>';
 const reordered='<main class="page" id="content"><a href="/produkt/model/">Model</a><script type="application/json">{"prices":[10,20],"score":87}</script></main>';
 assert.equal(semanticHtml(a),semanticHtml(reordered));
 for(const changed of [a.replace('87','88'),a.replace('[10,20]','[20,10]'),a.replace('/produkt/model/','/produkt/other/'),a.replace('Model','Other'),a.replace('<a ','<span ').replace('</a>','</span>')])assert.notEqual(semanticHtml(a),semanticHtml(changed));
});
