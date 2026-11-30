import test from 'node:test';import assert from 'node:assert/strict';
import {buildMarketProduct,amazonConflictSlugs} from '../src/domain/market/buildMarketProduct.mjs';
import {primaryMarketOffer,detailMarketProducts} from '../src/domain/market/presentation.mjs';
const now=new Date('2026-11-30T12:00:00Z');
const p={slug:'synthetic-feeder',title:'Fixture',category:{key:'futterautomaten'},priceState:'available',availability:'available',affiliate:{provider:'amazon',url:'https://www.amazon.de/dp/B012345678'},price:{current:51.4,currency:'EUR',checkedAt:now.toISOString(),source:{type:'merchant',label:'amazon.de'}},subscription:{status:'no-subscription'}};
test('existing Amazon main price reaches comparison, dealer CTA and manual comparison consistently',()=>{
 const product=buildMarketProduct(p,{now});assert.equal(product.purchase,51.4);assert.equal(product.offers.length,1);
 const offer=primaryMarketOffer(product);assert.equal(offer.amazon,true);assert.equal(offer.price,product.purchase);assert.equal(new URL(offer.href).pathname,new URL(p.affiliate.url).pathname);
 const [detail]=detailMarketProducts([{slug:p.slug}],[product]);assert.equal(detail.price.snapshot.amount,51.4);assert.equal(detail.price.link.url,offer.href);
});
test('merchant label and primary price follow the same offer when several merchants exist',()=>{
 const product={primaryOfferId:'amazon',offers:[{id:'amazon',amazon:true,price:50},{id:'other',amazon:false,price:100}]};
 assert.equal(primaryMarketOffer(product).id,'amazon');
});
test('ambiguous cross-model ASIN and stale amounts do not become current comparison prices',()=>{
 const conflict=amazonConflictSlugs([p,{...p,slug:'different-model'}]);assert.equal(buildMarketProduct(p,{now,amazonConflicts:conflict}).purchase,null);
 assert.equal(buildMarketProduct({...p,price:{...p.price,checkedAt:'2026-01-01'}},{now}).purchase,null);
 assert.equal(buildMarketProduct({...p,price:{...p.price,checkedAt:'2027-01-01'}},{now}).purchase,null);
});
