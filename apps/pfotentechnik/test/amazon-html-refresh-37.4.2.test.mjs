import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import yaml from 'js-yaml';
import {fetchStructuredPrice,refreshCommerceOffer} from '../src/lib/price-intelligence/commerce-refresh.mjs';
import {checkDocumentPrice} from '../src/lib/price-intelligence/service.mjs';
import {readProductDocument} from '../src/lib/price-intelligence/frontmatter-price.mjs';

const url='https://www.amazon.de/dp/B012345678';
const html=amount=>`<html><form id="addToCart"><input name="ASIN" value="B012345678"><input name="items[0.base][customerVisiblePrice][amount]" value="${amount}"><input name="items[0.base][customerVisiblePrice][currencyCode]" value="EUR"></form></html>`;
const fetchText=async()=>({html:html('49.99'),resolvedUrl:url,status:200});
test('existing Amazon HTML path extracts the exact product without API or inferred stock',async()=>{
 const result=await fetchStructuredPrice(url,{fetchText});
 assert.equal(result.current,49.99);assert.equal(result.method,'amazon-buybox');assert.equal(result.detectedAvailability,'unknown');
 const offer=await refreshCommerceOffer({id:'amazon',merchant:'amazon',network:'partnernet',mappingStatus:'verified',officialProductUrl:url,commerceDataProvider:'manual'},{fetchText});
 assert.equal(offer.price.current,49.99);assert.equal(offer.price.source.type,'merchant');assert.equal(offer.price.source.label,'amazon.de');
});
test('Amazon source errors and access challenges never confirm a price',async()=>{
 for(const response of [
  {html:html('49.99'),resolvedUrl:url,status:403},
  {html:'<html><title>Robot Check</title></html>',resolvedUrl:url,status:200},
  {html:`<form action="/errors/validateCaptcha"></form>${html('49.99')}`,resolvedUrl:url,status:200},
  {html:html('49.99'),resolvedUrl:'https://other.example.de/product',status:200},
  {html:html('49.99').replace('B012345678','B098765432'),resolvedUrl:'https://www.amazon.de/dp/B098765432',status:200},
  {html:html('49.99').replace('B012345678','B098765432'),resolvedUrl:url,status:200}
 ])await assert.rejects(fetchStructuredPrice(url,{fetchText:async()=>response}));
});
test('main Amazon HTML confirmation persists unchanged amount but failure preserves confirmation and editorial body',async t=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'pt-amazon-html-'));
 t.after(()=>fs.rm(dir,{recursive:true,force:true}));
 const file=path.join(dir,'fixture.md'), old='2026-01-01T10:00:00Z';
 await fs.writeFile(file,'---\n'+yaml.dump({slug:'fixture',title:'Fixture',affiliate:{provider:'amazon',url},price:{current:49.99,currency:'EUR',checkedAt:old,changedAt:old},priceState:'available',availability:'unknown',score:82})+'---\nOriginal editorial body.\n');
 await checkDocumentPrice(await readProductDocument(file),{fetchText});
 let saved=await readProductDocument(file);assert.notEqual(saved.data.price.checkedAt,old);assert.equal(saved.data.price.changedAt,undefined);assert.equal(saved.data.price.current,49.99);assert.equal(saved.data.score,82);
 const confirmed=await fs.readFile(file,'utf8');assert.ok(confirmed.endsWith('Original editorial body.\n'));
 await assert.rejects(checkDocumentPrice(saved,{fetchText:async()=>{throw Error('HTTP 503');}}));
 assert.equal(await fs.readFile(file,'utf8'),confirmed);
});
