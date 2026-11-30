import test from 'node:test';import assert from 'node:assert/strict';
import {independentPriceReference} from '../src/domain/price/sourcePolicy.mjs';
import {resolveCommerceOffers,publicCommerceProduct,selectCommercePrice} from '../src/domain/commerceOffers.mjs';
import {buildPriceIndex} from '../src/domain/price/engine.ts';
import {giftPricePresentation} from '../src/domain/gift-guide/presentation.ts';
import {ownershipCostProduct} from '../src/domain/advisor/ownershipCostProduct.mjs';
const at='2026-11-30T12:00:00Z',now=Date.parse(at);
const p={slug:'reference',title:'Fixture',category:{key:'haustierkameras'},affiliate:{provider:'amazon',url:'https://www.amazon.de/dp/B012345678'},price:{current:99.99,currency:'EUR',checkedAt:at,source:{type:'manual',id:'manual',label:'Fixture manufacturer'}},priceState:'available',availability:'available'};
test('independent source survives an Amazon purchase destination without a false current offer',()=>{
 const original=JSON.stringify(p),v=publicCommerceProduct(p),selected=selectCommercePrice(v,{now});
 assert.equal(v.price.current,99.99);assert.equal(v.price.checkedAt,at);assert.equal(v.priceState,'stale');assert.equal(v.availability,'unknown');assert.equal(JSON.stringify(p),original);
 assert.equal(selected.referenceOnly,true);assert.equal(selected.storedCurrent,99.99);assert.equal(selected.current,null);
 assert.equal(resolveCommerceOffers(v,{}, {now})[0].current,null);assert.ok(resolveCommerceOffers(v,{}, {now})[0].canLink);
});
test('even a fresh independent reference is not a budget, cost-calculator or price-ranking confirmation',()=>{
 const v=publicCommerceProduct(p),index=buildPriceIndex([{data:v}],undefined,new Date(now)),insight=index.bySlug.get('reference');
 assert.equal(insight.referenceOnly,true);assert.equal(insight.isStale,true);assert.equal(insight.assessment,'unknown');assert.equal(insight.range,null);
 assert.equal(ownershipCostProduct(v,null,new Date(now)).purchase,null);
 const gift=giftPricePresentation(selectCommercePrice(v,{now}),{now});assert.equal(gift.price,null);assert.equal(gift.historicalPrice,99.99);
});
test('manual/editorial relabelling cannot turn an Amazon source into an independent reference',()=>{
 for(const source of [{type:'manual',label:'Amazon Deutschland'},{type:'editorial',label:'Hersteller',url:'https://www.amazon.de/dp/B012345678'},{type:'merchant',label:'amazon.de'},{type:'manual',label:'amzn.to'}]){
  const price={...p.price,source};assert.equal(independentPriceReference(price,now),null);assert.equal(publicCommerceProduct({...p,price}).price.current,99.99);
 }
});
test('unknown, future, zero and non-EUR references cannot produce amounts',()=>{
 for(const change of [{checkedAt:undefined},{checkedAt:'2027-01-01'},{current:0},{current:NaN},{currency:'USD'}])assert.equal(independentPriceReference({...p.price,...change},now),null);
});
