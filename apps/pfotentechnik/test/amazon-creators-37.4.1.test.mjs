import test from 'node:test';
import assert from 'node:assert/strict';
import {publicCommerceProduct, resolveCommerceOffers, selectCommercePrice, compareCommerceOffers} from '../src/domain/commerceOffers.mjs';
import {contentPriceAdapter} from '../src/domain/price/adapters/contentPriceAdapter.ts';
import {calculateProductScore} from '../src/domain/productScore.ts';
import {createAmazonClient,normalizeAmazonItem} from '../src/lib/price-intelligence/amazon/client.mjs';
import {createCommerceRefreshJob} from '../src/lib/price-intelligence/commerce-refresh-job.mjs';
import {amazonClient} from '../src/lib/price-intelligence/amazon/runtime.mjs';
import {preserveExperimentCommerceLinks} from '../src/domain/commerceExperimentProtection.mjs';
const now=Date.parse('2026-11-30T12:00:00Z');
const price={current:123.45,currency:'EUR',checkedAt:new Date(now).toISOString(),status:'fair'};
const amazon={slug:'synthetic',title:'Synthetic fixture',score:82,ratings:{quality:4},price,priceState:'available',availability:'available',affiliate:{provider:'amazon',url:'https://www.amazon.de/dp/B012345678'},conversion:{currentPrice:123.45,price:123.45},decision:{bestFor:['Fixture']}};
test('implicit test-runner client cannot use laptop credentials or issue real requests',async()=>{
 const c=amazonClient();assert.equal(c.status().configured,false);
 await assert.rejects(c.getItems(['B012345678']),{code:'credentials-missing'});assert.equal(c.status().requestsThisProcess,0);
});
test('price suppression keeps the protected experiment model links without inventing a price or overriding reviewed alternatives',()=>{
 const source={slug:'aqara-smart-pet-feeder-c1',score:82};const p=preserveExperimentCommerceLinks(source);
 assert.equal(p.reviewedAlternatives[0].slug,'pawsync-smart-pet-feeder');assert.equal(source.reviewedAlternatives,undefined);assert.equal(p.score,82);
 assert.equal(JSON.stringify(p.reviewedAlternatives).includes('current'),false);
 const reviewed={...source,reviewedAlternatives:[{slug:'editorial-choice',reason:'Reviewed'}]};assert.equal(preserveExperimentCommerceLinks(reviewed),reviewed);
 const ordinary={slug:'unrelated'};assert.equal(preserveExperimentCommerceLinks(ordinary),ordinary);
});
test('public projection preserves merchant observations without retimestamping or changing scores',()=>{
 const before=JSON.stringify(amazon),p=publicCommerceProduct(amazon);
 assert.equal(p.price.current,123.45);assert.equal(p.price.checkedAt,price.checkedAt);
 assert.equal(JSON.stringify(amazon),before);assert.deepEqual(calculateProductScore(p),calculateProductScore(amazon));
 assert.equal(p.affiliate.url,amazon.affiliate.url);
 const resolved=resolveCommerceOffers(p,{}, {now});assert.ok(resolved[0].canLink);assert.equal(resolved[0].current,123.45);
});
test('non-Amazon product commerce is preserved by the public boundary',()=>{
 const p={...amazon,affiliate:{provider:'official',url:'https://shop.example.de/device'}};
 assert.equal(publicCommerceProduct(p),p);assert.equal(contentPriceAdapter.read(p,{now:new Date(now)}).current,123.45);
});
test('additional Amazon offer keeps its original merchant observation and destination',()=>{
 const p={...amazon,affiliate:{provider:'official',url:'https://shop.example.de/device'},offers:[{id:'amazon',merchant:'amazon',network:'partnernet',officialProductUrl:amazon.affiliate.url,price,priceState:'available',availability:'available',mappingStatus:'verified'}]};
 const result=publicCommerceProduct(p);assert.equal(result.price.current,123.45);assert.equal(result.offers[0].price.current,123.45);
 assert.equal(result.offers[0].officialProductUrl,amazon.affiliate.url);
});
test('content price adapter uses confirmed Amazon observations with unchanged dates',()=>{
 assert.equal(contentPriceAdapter.read(amazon,{now:new Date(now)}).current,123.45);
 assert.equal(selectCommercePrice(amazon,{now}).current,123.45);
 assert.equal(compareCommerceOffers(resolveCommerceOffers(amazon,{}, {now})).cheapestId,null);
});
test('OAuth token success is distinguished from AssociateNotEligible and cannot trigger batch escalation',async t=>{
 const calls=[];const c=createAmazonClient({config:{credentialId:'SYNTHETIC',credentialSecret:'SYNTHETIC',version:'3.2',partnerTag:'fixture-21'},now:()=>now,sleep:async()=>{},fetchImpl:async(url,opts)=>{
  calls.push({url,opts});return url.includes('/auth/o2/token')?Response.json({access_token:'SYNTHETIC',token_type:'bearer',expires_in:3600}):Response.json({type:'AccessDeniedException',reason:'AssociateNotEligible'},{status:403});
 }});t.after(()=>c.close());
 await assert.rejects(c.getItems(['B012345678']),{code:'account-not-eligible'});
 assert.equal(c.status().authenticated,true);assert.equal(c.status().connected,false);assert.equal(c.status().successfulProducts,0);
 assert.deepEqual(Object.keys(JSON.parse(calls[1].opts.body)).sort(),['condition','currencyOfPreference','itemIds','partnerTag','resources']);
 await assert.rejects(c.getItems(['B012345678','B012345679']),{code:'account-not-eligible'});assert.equal(calls.length,2);
 assert.equal(JSON.stringify(c.status()).includes('SYNTHETIC'),false);
});
test('one failing merchant is isolated inside the existing commerce job and later products still run',async()=>{
 const seen=[];const job=createCommerceRefreshJob({listDocuments:async()=>[{slug:'amazon'},{slug:'other'}],prepare:async()=>{},check:async slug=>{seen.push(slug);if(slug==='amazon')throw Error('Amazon Creators API: account-not-eligible');return {ok:true};}});
 job.start();for(let i=0;i<50&&job.get().status==='running';i++)await new Promise(r=>setTimeout(r,1));
 assert.deepEqual(seen,['amazon','other']);assert.equal(job.get().status,'completed');assert.equal(job.get().failed,1);assert.equal(job.get().succeeded,1);
});
test('SDK identity fields preserve exact identifiers; an unpriced product is read once and never confirmed as a price',async t=>{
 const asin='B012345678',value={asin,detailPageURL:`https://www.amazon.de/dp/${asin}?tag=fixture-21`,itemInfo:{title:{displayValue:'Synthetic'},byLineInfo:{manufacturer:{displayValue:'Fixture maker'}},manufactureInfo:{model:{displayValue:'Exact C1'},itemPartNumber:{displayValue:'C1-02'}},externalIds:{eans:{displayValues:['0012345678901','invalid']},upcs:{displayValues:['012345678901']}}}};
 assert.deepEqual(normalizeAmazonItem(value,asin,'fixture-21',now).identity,{brand:null,manufacturer:'Fixture maker',model:'Exact C1',partNumber:'C1-02',eans:['0012345678901'],upcs:['012345678901'],color:null,size:null});
 let requests=0;const c=createAmazonClient({config:{credentialId:'SYNTHETIC',credentialSecret:'SYNTHETIC',version:'3.2',partnerTag:'fixture-21'},now:()=>now,sleep:async()=>{},fetchImpl:async url=>{
  if(url.includes('/auth/o2/token'))return Response.json({access_token:'SYNTHETIC',token_type:'bearer',expires_in:3600});requests++;return Response.json({itemsResult:{items:[value]}});
 }});t.after(()=>c.close());
 const first=(await c.getItems([asin]))[0];assert.equal(first.productRead,true);assert.equal(first.ok,false);assert.equal(first.error,'missing-price');assert.equal(c.status().connected,true);assert.equal(c.status().productsRead,1);assert.equal(c.status().successfulProducts,0);
 const second=(await c.getItems([asin]))[0];assert.equal(second.cached,true);assert.equal(second.ok,false);assert.equal(requests,1);assert.equal(c.status().productsRead,1);
 assert.equal(Date.parse(second.value.expiresAt)-now,5*60*1000);
});
