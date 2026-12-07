import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import yaml from 'js-yaml';
import {selectProducts,matchProduct,evaluateRequirement,relaxationOptions}from '../src/domain/market/smartMatch.mjs';
import {buildMarketProduct,amazonConflictSlugs}from '../src/domain/market/buildMarketProduct.mjs';
const p=(slug,facts={},extra={})=>({slug,facts,editorialOrder:Number(slug)||0,purchase:null,minimum12:null,mealSort:null,...extra});
const read=slug=>yaml.load(fs.readFileSync(new URL(`../src/content/products/${slug}.md`,import.meta.url),'utf8').split('---')[1]);
test('Required unknown, partial and false fail; preferences never exclude a product',()=>{
 for(const value of [null,false,'limited'])assert.equal(matchProduct(p('0',{separation:value}),{separation:'yes'}).passes,false);
 assert.equal(matchProduct(p('0',{separation:true}),{separation:'yes'}).passes,true);
 assert.equal(matchProduct(p('0'),{},{separation:'yes'}).passes,true);
 assert.equal(matchProduct(p('0'),{},{separation:'yes'}).preferenceMatches,0);
});
test('Optional suitability is independent of editorial rank and score',()=>{
 const rows=selectProducts([p('0',{withoutApp:false},{score:99}),p('1',{withoutApp:true},{score:70})],{},{withoutApp:'yes'},'fit');assert.equal(rows[0].product.slug,'1');
 assert.equal(selectProducts(rows.map(r=>r.product),{},{},'editorial')[0].product.slug,'0');
});
test('Food, access, meals, capacity and budget are conjunctive hard requirements',()=>{
 const product=p('0',{food:['dry'],meals:10,capacity:5,identification:false},{purchase:100});
 assert.equal(matchProduct(product,{food:'dry',meals:'4',capacity:'3',budget:'120'}).passes,true);
 assert.equal(matchProduct(product,{food:'wet',meals:'4'}).passes,false);
 assert.equal(evaluateRequirement(product,'identification','yes'),'failed');
 assert.equal(evaluateRequirement(p('0'),'budget','150'),'unknown');
});
test('Relaxations change only the explicitly removed requirement',()=>{
 const products=[p('0',{food:['wet'],camera:false}),p('1',{food:['dry'],camera:true})];
 const req={food:'wet',camera:'yes'};assert.equal(selectProducts(products,req).length,0);
 assert.deepEqual(relaxationOptions(products,req),[{key:'food',count:1},{key:'camera',count:1}]);assert.deepEqual(req,{food:'wet',camera:'yes'});
});
test('Unknown prices and incomplete minimums sort last without fabricated totals',()=>{
 const products=[p('0',{}, {purchase:null,minimum12:null}),p('1',{}, {purchase:80,minimum12:null}),p('2',{}, {purchase:100,minimum12:130})];
 assert.deepEqual(selectProducts(products,{},{},'price').map(r=>r.product.slug),['1','2','0']);
 assert.deepEqual(selectProducts(products,{},{},'minimum').map(r=>r.product.slug),['2','0','1']);
});
test('Meal sort retains unknown values last',()=>{
 const products=[p('0',{}, {mealSort:null}),p('1',{}, {mealSort:4}),p('2',{}, {mealSort:10})];
 assert.deepEqual(selectProducts(products,{},{},'meals').map(r=>r.product.slug),['2','1','0']);
});
test('Existing experiment product cannot enter new interactive cards',()=>{assert.equal(buildMarketProduct(read('cat-mate-c500')),null)});
test('Existing model fields are reused without inventing quantities, offline behaviour or subscription',()=>{
 const r=buildMarketProduct(read('petlibro-granary-wifi-feeder'));assert.deepEqual(r.facts.food,['dry']);assert.equal(r.facts.meals,10);assert.equal(r.facts.capacity,5);assert.equal(r.facts.offline,null);assert.equal(r.minimum12,null);assert.equal(r.costsComplete,false);assert.match(r.serviceLabel,/nicht ausreichend/);
});
test('App presence does not imply mandatory app use; vague variant remains unknown',()=>{
 assert.equal(buildMarketProduct(read('oneisall-5l-automatic-cat-feeder')).facts.withoutApp,null);
 assert.equal(buildMarketProduct(read('oneisall-2-in-1-feeder-water')).facts.withoutApp,true);
 assert.equal(buildMarketProduct(read('petlibro-granary-wifi-feeder')).facts.withoutApp,null);
});
test('Documented local schedule and microchip access remain separate functions',()=>{
 assert.equal(buildMarketProduct(read('petlibro-air-wifi-feeder')).facts.offline,true);
 const r=buildMarketProduct(read('surefeed-microchip-pet-feeder-connect'));assert.equal(r.facts.identification,true);assert.equal(r.facts.separation,true);assert.equal(r.facts.meals,null);
});
test('Amazon prices remain suppressed and ambiguous cross-model ASINs are quarantined',()=>{
 const raw=read('petkit-fresh-element-solo');const clone={...raw,slug:'different-model'};const conflicts=amazonConflictSlugs([raw,clone]);assert.ok(conflicts.has(raw.slug));
 const r=buildMarketProduct(raw,{amazonConflicts:conflicts});assert.ok(!r.offers.some(o=>o.amazon));
 const neutral=structuredClone(raw);neutral.price={...neutral.price,current:null};neutral.offers=[];const normal=buildMarketProduct(neutral);for(const offer of normal.offers.filter(o=>o.amazon)){assert.equal(offer.price,null);assert.equal(offer.cta,'Preis bei Amazon prüfen');assert.match(offer.rel,/noopener/);assert.match(offer.rel,/sponsored/);}
});
test('No new tracking payload includes form inputs, referrer paths or price figures',()=>{
 const source=fs.readFileSync(new URL('../src/components/market/marketClient.ts',import.meta.url),'utf8');const fn=source.slice(source.indexOf('export function marketEvent'),source.indexOf('for(const root'));
 assert.ok(!/fetch\(|sendBeacon|localStorage|sessionStorage|FormData|requirements/.test(fn));assert.match(fn,/referrerProvider:source/);assert.match(fn,/CustomEvent/);
});

test('Legacy Amazon mapping is not independently verified for new public cards',()=>{const source=read('petkit-fresh-element-solo');const p=buildMarketProduct({...source,affiliate:{...source.affiliate,url:'https://amzn.to/unverified-fixture'},offers:[]});assert.equal(p.offers.filter(o=>o.amazon).length,0);});
test('A battery alone is not proof of continuing feeding; explicit statements can qualify',()=>{
 const air=buildMarketProduct(read('petlibro-air-wifi-feeder'));assert.equal(air.facts.backup,true);
 const base=read('petlibro-granary-wifi-feeder');base.comparisonData.custom.notstrom='4 AA-Batterien';assert.equal(buildMarketProduct(base).facts.backup,null);
});
test('Negative or unclear food and RFID statements never become positive facts',()=>{
 const base=read('petlibro-granary-wifi-feeder');base.comparisonData.custom.futterart='Nicht für Nassfutter geeignet';base.comparisonData.custom.zugangskontrolle='Ohne RFID';
 const result=buildMarketProduct(base);assert.equal(result.facts.food,null);assert.equal(result.facts.identification,false);
});
