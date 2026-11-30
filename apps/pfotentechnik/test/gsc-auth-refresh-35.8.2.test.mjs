import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {google} from 'googleapis';
import {getAuthorizedClient} from '../src/lib/search/providers/google/auth.mjs';
import {TOKEN_FILE} from '../src/lib/search/config.mjs';

// Only SDK boundary responses and token-file IO are mocked. The production OAuth
// method, credentials normalization and token-event persistence execute unchanged.
for(const forceRefresh of [false,true])test(`OAuth erneuert abgelaufene Credentials ohne Refresh-Token-Verlust (force=${forceRefresh})`,async t=>{
 const fingerprint=()=>fs.existsSync(TOKEN_FILE)?createHash('sha256').update(fs.readFileSync(TOKEN_FILE)).digest('hex'):null;const before=fingerprint();
 const previous={id:process.env.GOOGLE_SEARCH_CLIENT_ID,secret:process.env.GOOGLE_SEARCH_CLIENT_SECRET};process.env.GOOGLE_SEARCH_CLIENT_ID='fixture-client';process.env.GOOGLE_SEARCH_CLIENT_SECRET='fixture-secret';
 const originalExists=fs.existsSync.bind(fs),originalRead=fs.readFileSync.bind(fs),originalWrite=fs.writeFileSync.bind(fs),originalRename=fs.renameSync.bind(fs);const temporary=new Map();let persisted;
 const restore=()=>{t.mock.restoreAll();if(previous.id===undefined)delete process.env.GOOGLE_SEARCH_CLIENT_ID;else process.env.GOOGLE_SEARCH_CLIENT_ID=previous.id;if(previous.secret===undefined)delete process.env.GOOGLE_SEARCH_CLIENT_SECRET;else process.env.GOOGLE_SEARCH_CLIENT_SECRET=previous.secret;};
 t.mock.method(fs,'existsSync',file=>String(file)===TOKEN_FILE||temporary.has(String(file))||originalExists(file));
 t.mock.method(fs,'readFileSync',(file,...args)=>String(file)===TOKEN_FILE?JSON.stringify({refresh_token:'fixture-refresh',access_token:'fixture-expired',expiry_date:1}):temporary.has(String(file))?temporary.get(String(file)):originalRead(file,...args));
 t.mock.method(fs,'writeFileSync',(file,value,...args)=>String(file).startsWith(TOKEN_FILE+'.')?temporary.set(String(file),value):originalWrite(file,value,...args));
 t.mock.method(fs,'renameSync',(from,to)=>String(to)===TOKEN_FILE?(persisted=JSON.parse(temporary.get(String(from))),temporary.delete(String(from))):originalRename(from,to));
 t.mock.method(google.auth.OAuth2.prototype,'getAccessToken',async function(){assert.equal(this.credentials.refresh_token,'fixture-refresh');assert.equal(this.credentials.expiry_date,forceRefresh?0:1);this.emit('tokens',{access_token:'fixture-renewed',expiry_date:Date.now()+3600000});return {token:'fixture-renewed'};});
 try{await getAuthorizedClient({forceRefresh});assert.equal(persisted.refresh_token,'fixture-refresh');assert.equal(persisted.access_token,'fixture-renewed');assert.ok(persisted.expiry_date>Date.now());}finally{restore();}
 assert.equal(fingerprint(),before,'Der echte lokale Token darf nicht verändert werden');
});

test('OAuth-Erneuerungsfehler verändert keine echten Credentials',async t=>{
 const originalExists=fs.existsSync.bind(fs),original=fs.readFileSync.bind(fs),hash=()=>originalExists(TOKEN_FILE)?createHash('sha256').update(original(TOKEN_FILE)).digest('hex'):null,before=hash();
 const previous={id:process.env.GOOGLE_SEARCH_CLIENT_ID,secret:process.env.GOOGLE_SEARCH_CLIENT_SECRET};process.env.GOOGLE_SEARCH_CLIENT_ID='fixture-client';process.env.GOOGLE_SEARCH_CLIENT_SECRET='fixture-secret';
 t.mock.method(fs,'existsSync',file=>String(file)===TOKEN_FILE||originalExists(file));
 t.mock.method(fs,'readFileSync',(file,...args)=>String(file)===TOKEN_FILE?JSON.stringify({refresh_token:'fixture-revoked',expiry_date:1}):original(file,...args));
 t.mock.method(google.auth.OAuth2.prototype,'getAccessToken',async()=>{throw Error('invalid_grant test fixture');});
 try{await assert.rejects(getAuthorizedClient(),e=>e.code==='SEARCH_TOKEN_REFRESH_FAILED');}finally{t.mock.restoreAll();if(previous.id===undefined)delete process.env.GOOGLE_SEARCH_CLIENT_ID;else process.env.GOOGLE_SEARCH_CLIENT_ID=previous.id;if(previous.secret===undefined)delete process.env.GOOGLE_SEARCH_CLIENT_SECRET;else process.env.GOOGLE_SEARCH_CLIENT_SECRET=previous.secret;}
 assert.equal(hash(),before);
});
