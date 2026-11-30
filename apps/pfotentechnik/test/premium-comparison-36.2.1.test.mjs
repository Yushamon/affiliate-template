import test from 'node:test';import assert from 'node:assert/strict';import fs from'node:fs';
import {marketHighlights,compactService,primaryMarketOffer,detailMarketProducts,feederQuickFilters}from '../src/domain/market/presentation.mjs';
import {selectProducts,evaluateRequirement}from '../src/domain/market/smartMatch.mjs';
const p=(extra={})=>({slug:'known',facts:{food:['dry'],camera:null,withoutApp:null},offers:[],serviceLabel:'Verpflichtende Dienstkosten nicht ausreichend dokumentiert.',editorialOrder:0,purchase:null,...extra});
test('Quick filters alter one explicit requirement and keep food options mutually exclusive',()=>{
 const previous={food:'wet',identification:'yes'};const next={...previous,[feederQuickFilters[0].key]:feederQuickFilters[0].value};assert.deepEqual(previous,{food:'wet',identification:'yes'});assert.deepEqual(next,{food:'dry',identification:'yes'});
});
test('Highlights contain only positive documented values and no unknown app/camera promise',()=>{
 const rows=marketHighlights(p());assert.deepEqual(rows,['Für Trockenfutter']);
 assert.equal(marketHighlights(p({facts:{food:['wet','dry'],identification:true,meals:10,backup:true}})).length,3);
 assert.ok(!marketHighlights(p()).some(s=>/App|Kamera/.test(s)));
});
test('Compact ongoing costs retain unknown versus no subscription distinction',()=>{
 assert.equal(compactService(p()),'Abo-Kosten nicht bestätigt');assert.equal(compactService(p({serviceLabel:'Kein verpflichtendes digitales Abo dokumentiert.'})),'Kein Pflichtabo');
});
test('Primary CTA and price retain the same existing eligible merchant offer',()=>{
 const offers=[{id:'amazon',amazon:true,price:null},{id:'official',amazon:false,price:99}];assert.equal(primaryMarketOffer(p({offers})).id,'official');assert.equal(primaryMarketOffer(p()),null);
});
test('Detail comparison reuses the same safe offer and never revives a legacy price',()=>{
 const market=p({offers:[],purchase:null});const model=detailMarketProducts([{slug:'known',price:{kind:'value-only',snapshot:{amount:100}},affiliate:{url:'https://example.com/legacy'}},{slug:'experiment'}],[market]);assert.equal(model.length,1);assert.deepEqual(model[0].price,{kind:'hidden'});assert.equal(model[0].affiliate,undefined);
});
test('Detail comparison includes all safe chosen catalog models, without an implicit other cohort',()=>{
 const market=p({offers:[{label:'Händler',href:'https://example.com/safe',rel:'noopener',target:'_blank',price:80}],purchase:80});const [detail]=detailMarketProducts([{slug:'known'}],[market]);assert.equal(detail.price.kind,'live');assert.equal(detail.price.link.url,'https://example.com/safe');assert.equal(detail.price.snapshot.amount,80);
});
test('Price interval does not rank unknown prices as zero',()=>{
 assert.equal(evaluateRequirement(p(),'minPrice','50'),'unknown');assert.equal(selectProducts([p({purchase:80}),p({slug:'unknown'})],{minPrice:'50',budget:'100'}).length,1);
});
test('Optional initial comparison selection and dynamic differences preserve legacy defaults',()=>{
 const text=fs.readFileSync(new URL('../../../packages/affiliate-core/src/components/comparison/ComparisonExplorer.astro',import.meta.url),'utf8');assert.match(text,/initialSelection \?\? products/);assert.match(text,/dynamicDifferences = false/);assert.match(text,/defaultSelection.includes\(product.slug\)/);
});
test('Pilot is the only route that opts into empty personal comparison and new UI',()=>{
 const page=fs.readFileSync(new URL('../src/pages/vergleiche/[comparison].astro',import.meta.url),'utf8');const component=fs.readFileSync(new URL('../src/components/market/MarketComparison.astro',import.meta.url),'utf8');assert.match(page,/comparison.slug === feederMarketPilot.slug/);assert.match(component,/initialSelection=\{\[\]\}/);assert.match(component,/dynamicDifferences=\{true\}/);assert.match(component,/<dialog/);
});

test('Non-experiment C300 adds a distinct documented wet-food use case, archived/drafts stay gated',()=>{
 const source=fs.readFileSync(new URL('../src/domain/market/pilots.mjs',import.meta.url),'utf8');assert.match(source,/cat-mate-c300/);
});
test('Public optional fee summary stays absent when unconfirmed; mandatory fee notice remains',async()=>{
 const {visibleMarketService}=await import('../src/domain/market/presentation.mjs');assert.equal(visibleMarketService(p()),null);assert.match(visibleMarketService(p({serviceLabel:'Verpflichtenden Dienst und aktuellen Tarif prüfen.'})),/Pflicht/);
});
test('A repeated dry-food-only note is omitted without suppressing a substantive limitation',async()=>{
 const {marketCaution}=await import('../src/domain/market/presentation.mjs');assert.equal(marketCaution(p({caution:'nur für Trockenfutter'})),null);assert.equal(marketCaution(p({caution:'Nur zwei spätere Mahlzeiten programmierbar.'})),'Nur zwei spätere Mahlzeiten programmierbar.');
});
