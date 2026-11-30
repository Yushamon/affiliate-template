import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createAmazonClient, classifyAmazonError, normalizeAmazonItem, CONTENT_TTL_MS } from '../src/lib/price-intelligence/amazon/client.mjs';
import { amazonInventory } from '../src/lib/price-intelligence/amazon/inventory.mjs';
import { loadAmazonConfig } from '../src/lib/price-intelligence/amazon/runtime.mjs';
import { checkDocumentPrice, checkProductPrice } from '../src/lib/price-intelligence/service.mjs';
import { createCommerceRefreshJob } from '../src/lib/price-intelligence/commerce-refresh-job.mjs';
import { inspectPublicBuild, publicClientBoundary } from '../scripts/admin-privacy/public-build.mjs';
const config = {credentialId:'SYNTHETIC-ID',credentialSecret:'SYNTHETIC-SECRET',version:'3.2',partnerTag:'fixture-21'};
const asin = 'B012345678';
const item = (id=asin,changes={})=>({asin:id,detailPageURL:`https://www.amazon.de/dp/${id}?tag=fixture-21&linkCode=ogi&th=1&psc=1`,itemInfo:{title:{displayValue:'Synthetic fixture'}},parentASIN:'B000000000',offersV2:{listings:[{condition:{value:'New'},isBuyBoxWinner:true,availability:{type:'IN_STOCK'},price:{money:{amount:99,currency:'EUR'}},merchantInfo:{name:'Fixture merchant'}}]},...changes});
const response=(body,status=200,headers={})=>new Response(JSON.stringify(body),{status,headers});
function fixture(t,handler){const calls=[];let clock=Date.parse('2026-11-30T12:00:00Z');const client=createAmazonClient({config,now:()=>clock,sleep:async ms=>{clock+=ms},fetchImpl:async(url,options)=>{calls.push({url,options});if(url.includes('/auth/o2/token'))return response({access_token:'SYNTHETIC-BEARER',token_type:'bearer',expires_in:3600});return handler?handler(url,options,calls):response({itemsResult:{items:JSON.parse(options.body).itemIds.map(a=>item(a))}})}});t.after(()=>client.close());return {client,calls,advance:ms=>{clock+=ms}};}

test('Creators uses current EU OAuth endpoint, client credentials and exact DE request fields',async t=>{
 const {client,calls}=fixture(t);const r=await client.getItems([asin]);assert.equal(r[0].ok,true);
 assert.equal(calls[0].url,'https://api.amazon.co.uk/auth/o2/token');assert.equal(JSON.parse(calls[0].options.body).grant_type,'client_credentials');
 assert.equal(calls[1].url,'https://creatorsapi.amazon/catalog/v1/getItems');assert.equal(calls[1].options.headers['x-marketplace'],'www.amazon.de');assert.equal(calls[1].options.headers.authorization,'Bearer SYNTHETIC-BEARER');
 assert.equal(calls[1].options.redirect,'error');assert.equal(client.status().connected,true);assert.equal(client.status().quota,null);
 assert.doesNotMatch(JSON.stringify(client.status()),/SYNTHETIC|access_token|credentialSecret/);
});
test('missing credentials cause zero HTTP attempts, not a sales eligibility verdict',async()=>{let n=0;const c=createAmazonClient({config:{},fetchImpl:async()=>{n++}});await assert.rejects(c.getItems([asin]),{code:'credentials-missing'});assert.equal(n,0);assert.notEqual(c.status().access,'account-not-eligible');c.close();});
test('unsupported credential version is distinguished before network access',async()=>{const c=createAmazonClient({config:{...config,version:'2.0'},fetchImpl:()=>assert.fail()});await assert.rejects(c.getItems([asin]),{code:'unsupported-marketplace-or-version'});c.close();});
test('deduplicates ASINs, batches at ten, reuses token and product cache',async t=>{const {client,calls}=fixture(t);const ids=Array.from({length:21},(_,i)=>'B'+String(i).padStart(9,'0'));await client.getItems([...ids,...ids]);assert.deepEqual(calls.filter(c=>c.url.endsWith('getItems')).map(c=>JSON.parse(c.options.body).itemIds.length),[10,10,1]);await client.getItems(ids);assert.equal(calls.length,4);});
test('expired API data is unavailable; failed fetch keeps only still-valid prior in-memory data',async t=>{let fail=false;const f=fixture(t,(_u,o)=>fail?response({},503):response({itemsResult:{items:JSON.parse(o.body).itemIds.map(a=>item(a))}}));await f.client.getItems([asin]);const date=f.client.cached(asin).checkedAt;fail=true;await assert.rejects(f.client.getItems([asin],{force:true}),{code:'temporary-error'});assert.equal(f.client.cached(asin).checkedAt,date);f.advance(CONTENT_TTL_MS+1);assert.equal(f.client.cached(asin),null);});
test('unchanged successful price gets a new confirmation timestamp without a separate changedAt',async t=>{const f=fixture(t);const a=(await f.client.getItems([asin]))[0].value;f.advance(2000);const b=(await f.client.getItems([asin],{force:true}))[0].value;assert.equal(a.current,b.current);assert.notEqual(a.checkedAt,b.checkedAt);assert.ok(!('changedAt' in b));});
for(const [status,body,code] of [[403,{reason:'AssociateNotEligible'},'account-not-eligible'],[403,{reason:'AuthorizationFailed'},'access-denied-unknown'],[401,{},'invalid-credentials'],[400,{error:'invalid_client'},'invalid-credentials'],[400,{reason:'InvalidPartnerTag'},'activation-or-tag-required'],[429,{},'rate-limited'],[503,{},'temporary-error'],[404,{},'not-found']])test('classifies '+code+' without exposing server messages',()=>{const e=classifyAmazonError(status,{...body,message:'SENSITIVE-RESPONSE'});assert.equal(e.code,code);assert.doesNotMatch(e.message,/SENSITIVE/)});
test('bad auth stops repeated background attempts until an explicit test/reset',async t=>{let n=0;const c=createAmazonClient({config,fetchImpl:async()=>{n++;return response({error:'invalid_client'},400)}});t.after(()=>c.close());await assert.rejects(c.getItems([asin]));await assert.rejects(c.getItems([asin]));assert.equal(n,1);await assert.rejects(c.getItems([asin],{force:true}));assert.equal(n,2)});
test('Retry-After creates a cooldown rather than a long blocking retry loop',async t=>{const f=fixture(t,()=>response({type:'ThrottleException'},429,{'retry-after':'120'}));await assert.rejects(f.client.getItems([asin]),{code:'rate-limited'});await assert.rejects(f.client.getItems([asin]),{code:'rate-limited'});assert.equal(f.calls.filter(c=>c.url.endsWith('getItems')).length,1);assert.ok(f.client.status().retryAt)});
test('one token-expired response refreshes once and succeeds',async t=>{let n=0;const f=fixture(t,()=>++n===1?response({reason:'TokenExpired'},401):response({itemsResult:{items:[item()]}}));assert.equal((await f.client.getItems([asin]))[0].ok,true);assert.equal(f.calls.filter(c=>c.url.includes('/token')).length,2)});
test('supports both documented response containers, matches by ASIN rather than order and handles partial results',async t=>{const other='B000000001';const f=fixture(t,()=>response({errors:[{code:'ItemNotAccessible'}],itemResults:{items:[item(other)]}}));const r=await f.client.getItems([asin,other]);assert.equal(r.find(r=>r.asin===asin).error,'product-not-returned');assert.equal(r.find(r=>r.asin===other).ok,true)});
test('malformed, duplicate and unexpected identities cannot be assigned by name',async t=>{const f=fixture(t,()=>response({itemsResult:{items:[item('B999999999')]}}));await assert.rejects(f.client.getItems([asin]),{code:'identity-mismatch'})});
test('API link retains every parameter and rejects a different ASIN, tag or marketplace',()=>{assert.equal(normalizeAmazonItem(item(),asin,config.partnerTag,0).affiliateUrl,item().detailPageURL);for(const link of ['https://www.amazon.de/dp/B999999999?tag=fixture-21',`https://www.amazon.com/dp/${asin}?tag=fixture-21`,`https://www.amazon.de/dp/${asin}?tag=wrong-21`])assert.throws(()=>normalizeAmazonItem(item(asin,{detailPageURL:link}),asin,config.partnerTag,0))});
test('no EUR conversion, no used/conditional offer and no fabricated zero price',()=>{for(const change of [l=>l.price.money.currency='USD',l=>l.condition.value='Used',l=>l.type='SUBSCRIBEAND_SAVE',l=>l.price.money.amount=0,l=>l.violatesMAP=true]){const value=item();change(value.offersV2.listings[0]);assert.equal(normalizeAmazonItem(value,asin,config.partnerTag,0).current,null)}const v=item();delete v.offersV2;assert.equal(normalizeAmazonItem(v,asin,config.partnerTag,0).availability,'unknown')});
test('coverage quarantines cross-model ASIN duplicates, unresolved short links and variant mismatches',()=>{const d=slug=>({slug,data:{slug,title:slug,affiliate:{provider:'amazon',url:`https://www.amazon.de/dp/${asin}`}}});let i=amazonInventory([d('model-one'),d('model-two')]);assert.equal(i.eligibleAsins.length,0);assert.equal(i.duplicateAsins.length,1);const x=d('unknown');x.data.affiliate.url='https://amzn.to/not-recorded';assert.equal(amazonInventory([x]).missingAsins,1)});
test('legacy Amazon commerce check uses existing HTML task without invoking the API',async()=>{
 let apiCalls=0,htmlCalls=0;
 const d={slug:'fixture-main',file:'memory',data:{slug:'fixture-main',affiliate:{provider:'amazon',url:`https://www.amazon.de/dp/${asin}`}}};
 const r=await checkProductPrice(d.slug,{find:async()=>d,checkLegacy:async()=>{htmlCalls++;return {method:'amazon-buybox',checkedAt:'2026-11-30'};},inspectAmazon:async()=>{apiCalls++;throw Error('API must not run');}});
 assert.equal(r.ok,true);assert.equal(htmlCalls,1);assert.equal(apiCalls,0);assert.equal(r.providerResults[0].provider,'structured-html');
});
test('additional Amazon HTML offer persists independently of another merchant',async()=>{
 const amazon={id:'amazon',merchant:'amazon',network:'partnernet',mappingStatus:'verified',officialProductUrl:`https://www.amazon.de/dp/${asin}`,commerceDataProvider:'structured-html',price:{current:1,currency:'EUR'},priceState:'available',availability:'available'};
 const other={...amazon,id:'other',merchant:'other',network:'none',officialProductUrl:'https://example.com/product'};
 const d={slug:'fixture-additional',file:'memory',data:{slug:'fixture-additional',title:'Fixture',offers:[amazon,other]}},persisted=[];
 const r=await checkProductPrice(d.slug,{find:async()=>d,refresh:async o=>({...o,price:{...o.price,checkedAt:'2026-11-30'}}),persist:async(_f,id)=>persisted.push(id)});
 assert.deepEqual(persisted,['amazon','other']);assert.equal(r.providerResults.length,2);assert.ok(r.providerResults.every(p=>p.ok));
});
test('existing background job prepares once before checks and keeps the same status flow',async()=>{const order=[];const j=createCommerceRefreshJob({listDocuments:async()=>[{slug:'a'}],prepare:async()=>order.push('prepare'),check:async()=>{order.push('check');return {ok:true}}});j.start();for(let i=0;i<20&&j.get().status==='running';i++)await new Promise(r=>setTimeout(r,1));assert.deepEqual(order,['prepare','check']);assert.equal(j.get().succeeded,1)});
test('local config loader never needs partner account password and permits safe local JSON setup',t=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'amazon-fixture-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));const file=path.join(dir,'config.json');fs.writeFileSync(file,JSON.stringify(config));assert.equal(loadAmazonConfig({},file).credentialSecret,config.credentialSecret);assert.equal(loadAmazonConfig({AMAZON_CREATORS_CREDENTIAL_VERSION:'3.1'},file).version,'3.1');fs.writeFileSync(file,'bad');assert.throws(()=>loadAmazonConfig({},file),{code:'invalid-local-config'})});
test('public privacy gate rejects Amazon admin markers and credential payloads; client module boundary is closed',t=>{const dir=fs.mkdtempSync(path.join(os.tmpdir(),'amazon-public-fixture-'));t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));fs.writeFileSync(path.join(dir,'index.html'),'<div data-amazon-api></div>');assert.equal(inspectPublicBuild(dir).passed,false);fs.writeFileSync(path.join(dir,'index.html'),'"credentialSecret":"SYNTHETIC"');assert.equal(inspectPublicBuild(dir).passed,false);assert.throws(()=>publicClientBoundary().generateBundle.call({error:()=>{throw Error('blocked')}},{},{chunk:{type:'chunk',modules:{'/src/lib/price-intelligence/amazon/runtime.mjs':{}}}}));});
test('local Amazon admin routes reject a remote peer or rebound Host and use controlled connection-test fixtures',async()=>{
 const {handleOperationsRoute}=await import('../src/lib/admin/operations-router.mjs');
 let output,calls=0;
 const invoke = async ({method='GET',host='127.0.0.1:4178',peer='127.0.0.1',endpoint='status'}={}) => {
  output=null;
  return handleOperationsRoute({
   request:{method,headers:{host,'content-type':'application/json'},socket:{remoteAddress:peer}},response:{},
   requestUrl:new URL('http://127.0.0.1:4178/api/admin/amazon/'+endpoint),
   json:(_r,status,body)=>{output={status,body}},assertJsonRequest:()=>{},
   amazonService:{status:()=>({configured:false,access:'credentials-missing'}),
    test:async()=>{calls++;return {test:{ok:false,error:'credentials-missing',apiProducts:0}};}}
  });
 };
 await invoke();assert.equal(output.status,200);assert.equal(output.body.access,'credentials-missing');
 await invoke({method:'POST',endpoint:'test'});assert.equal(calls,1);assert.equal(output.body.test.apiProducts,0);
 await invoke({host:'evil.example'});assert.equal(output.status,403);
 await invoke({peer:'192.0.2.1'});assert.equal(output.status,403);assert.equal(calls,1);
});
test('shared HTML transport accepts an exact Amazon buybox through the existing extractor',async()=>{
 const {fetchStructuredPrice,refreshCommerceOffer}=await import('../src/lib/price-intelligence/commerce-refresh.mjs');
 const url=`https://www.amazon.de/dp/${asin}`;
 const fetchText=async()=>({resolvedUrl:url,status:200,html:`<html><form id="addToCart"><input name="ASIN" value="${asin}"><input name="items[0.base][customerVisiblePrice][amount]" value="42.50"><input name="items[0.base][customerVisiblePrice][currencyCode]" value="EUR"></form></html>`});
 assert.equal((await fetchStructuredPrice(url,{fetchText})).current,42.50);
 assert.equal((await refreshCommerceOffer({merchant:'amazon',network:'partnernet',mappingStatus:'verified',officialProductUrl:url,commerceDataProvider:'structured-html'},{fetchText})).price.current,42.50);
});
test('missing price on a successful HTTP response preserves the previous valid price and confirmation date',async t=>{
 let missing=false;const f=fixture(t,()=>{const value=item();if(missing)delete value.offersV2;return response({itemsResult:{items:[value]}})});
 const a=(await f.client.getItems([asin]))[0].value;f.advance(2000);missing=true;
 const b=(await f.client.getItems([asin],{force:true}))[0];assert.equal(b.ok,false);assert.equal(b.error,'missing-price');
 assert.deepEqual(f.client.cached(asin),a);assert.equal(f.client.status().lastSuccessfulAt,a.checkedAt);assert.equal(f.client.status().failedProducts,1);
});
test('persistent temporary outage is circuit-broken across later offer checks, not retried for every product',async t=>{
 const f=fixture(t,()=>response({},503));await assert.rejects(f.client.getItems([asin]),{code:'temporary-error'});
 const calls=f.calls.length;await assert.rejects(f.client.getItems(['B000000002']),{code:'temporary-error'});assert.equal(f.calls.length,calls);
});
