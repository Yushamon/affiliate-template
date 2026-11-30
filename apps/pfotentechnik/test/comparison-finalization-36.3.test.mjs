import test from 'node:test';import assert from 'node:assert/strict';
import {feederFeatureRows} from '../src/domain/market/presentation.mjs';
test('Unknown feeder fields keep all five stable comparison slots without positive assertions',()=>{
 const unknown=feederFeatureRows({facts:{}});const known=feederFeatureRows({facts:{food:['wet'],meals:2,capacity:1,withoutApp:true,accessLabel:'Offener Napf'}});
 assert.deepEqual(unknown.map(r=>r.label),known.map(r=>r.label));assert.equal(unknown.length,5);assert.ok(unknown.every(r=>r.known===false));assert.ok(known.every(r=>r.known===true));
});
test('A feeder without timed dispensing is distinguishable from an unknown meal count',()=>{
 assert.equal(feederFeatureRows({facts:{timedFeeding:false}})[2].value,'Keine Zeitsteuerung');assert.equal(feederFeatureRows({facts:{}})[2].known,false);
});

test('Confirmed merchant without publishable price stays a link-only offer, never a zero or legacy price',async()=>{
 const {detailMarketProducts}=await import('../src/domain/market/presentation.mjs');
 const [result]=detailMarketProducts([{slug:'example',price:{kind:'value-only',snapshot:{amount:199}},affiliate:{url:'https://example.com/old'}}],[{slug:'example',offers:[{href:'https://example.com/verified',cta:'Preis beim Händler prüfen',rel:'nofollow noopener',target:'_blank',price:null}],purchase:null}]);
 assert.equal(result.price.kind,'link-only');assert.equal(result.price.link.url,'https://example.com/verified');assert.equal(result.price.snapshot,undefined);
});

test('Editorial recommendation, existing score and household wishes sort independently; unknown scores and prices stay last',async()=>{
 const {selectProducts}=await import('../src/domain/market/smartMatch.mjs');
 const rows=[{slug:'editorial',editorialOrder:0,score:82,purchase:90,facts:{withoutApp:true}},{slug:'score',editorialOrder:1,score:92,purchase:150,facts:{withoutApp:false}},{slug:'unknown',editorialOrder:2,score:null,purchase:null,facts:{withoutApp:null}}];const frozen=JSON.stringify(rows);
 const ids=sort=>selectProducts(rows,{}, {},sort).map(r=>r.product.slug);
 assert.deepEqual(ids('editorial'),['editorial','score','unknown']);assert.deepEqual(ids('score'),['score','editorial','unknown']);assert.deepEqual(ids('price-desc'),['score','editorial','unknown']);assert.deepEqual(ids('price'),['editorial','score','unknown']);
 assert.deepEqual(selectProducts(rows,{}, {withoutApp:'yes'},'fit').map(r=>r.product.slug),['editorial','score','unknown']);assert.deepEqual(selectProducts(rows,{withoutApp:'yes'}, {},'score').map(r=>r.product.slug),['editorial']);assert.equal(JSON.stringify(rows),frozen);
});
