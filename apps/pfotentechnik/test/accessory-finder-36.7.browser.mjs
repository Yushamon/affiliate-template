// Explicit local acceptance: installed Chrome in headless mode; no visible window,
// no Google API, no admin service, no external navigation or form submission.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const app = new URL('../', import.meta.url).pathname;
const stage=process.env.PT_HERO_STAGE||'final';
const buildRoot=stage==='before'?'/private/tmp/pt363-pre-hero-dist':path.join(app,'dist');
const output = path.join(app, 'reports/comparison-finalization-36.3', '../accessory-finder-36.7/browser');
fs.mkdirSync(output, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const route = new URL(req.url, 'http://localhost').pathname;
  const file = path.resolve(buildRoot, '.' + route + (route.endsWith('/') ? 'index.html' : ''));
  if (!file.startsWith(buildRoot + '/') || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.setHeader('content-type', mime[path.extname(file)] || 'application/octet-stream'); fs.createReadStream(file).pipe(res);
});
await new Promise((r, j) => { server.once('error', j); server.listen(0, '127.0.0.1', r); });
const base = `http://127.0.0.1:${server.address().port}`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pt360-headless-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile], { stdio: 'ignore' });
let ws; const checks = [], errors = [], failedResponses = [], layouts = [], requests = [], blockedExternal = [];
try {
  const active = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 100 && !fs.existsSync(active); i++) await sleep(100);
  assert.ok(fs.existsSync(active), 'Headless Chrome not ready');
  const port = fs.readFileSync(active, 'utf8').split('\n')[0];
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.addEventListener('open', r, { once: true }); ws.addEventListener('error', j, { once: true }); });
  let id = 0; const pending = new Map();
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const key = ++id, timer = setTimeout(() => reject(Error(method + ' timeout')), 30000);
    pending.set(key, { resolve, reject, timer }); ws.send(JSON.stringify({ id: key, method, params }));
  });
  ws.addEventListener('message', async event => {
    const m = JSON.parse(event.data), p = pending.get(m.id);
    if (p) { pending.delete(m.id); clearTimeout(p.timer); return m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result); }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) failedResponses.push({ url: m.params.response.url, status: m.params.response.status });
    if (m.method === 'Network.requestWillBeSent') requests.push({ url: m.params.request.url, method: m.params.request.method });
    if (m.method === 'Fetch.requestPaused') {
      const { requestId, request } = m.params;
      try {if (request.url.startsWith(base + '/') || request.url.startsWith('data:')) await send('Fetch.continueRequest', { requestId });
      else { blockedExternal.push(new URL(request.url).origin); await send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }); }}catch(error){if(!/Invalid InterceptionId|Invalid interceptionId/.test(error.message))errors.push(error.message);}
    }
  });
  await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable');
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  const evaluate = async expression => {
    if(/(?:^|;)const [qs]=/.test(expression))expression='(()=>{'+expression+'})()';
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.exception?.description??result.exceptionDetails.text);
    return result.result.value;
  };
  const until = async expression => { for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await sleep(100); } throw Error('Condition failed: ' + expression); };




  const states=[];
  const shot=async(name)=>{const s=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(s.data,'base64'));};
  const show=async(route,width,theme,ready='true')=>{await send('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:900,deviceScaleFactor:1,mobile:width<768});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});await evaluate(`document.documentElement.dataset.qaStale='true'`);await send('Page.navigate',{url:base+route});await until(`document.documentElement&&!document.documentElement.dataset.qaStale&&document.readyState==='complete'&&(${ready})`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);await sleep(80);};
  const choose=async slug=>{await evaluate(`document.querySelector('[data-device-search]').value='';for(const o of document.querySelector('[data-device-select]').options)o.hidden=false;document.querySelector('[data-device-select]').value=${JSON.stringify(slug)};document.querySelector('[data-device-confirm]').click()`);};
  const visible=()=>evaluate(`Array.from(document.querySelectorAll('[data-accessory-card]:not([hidden])')).map(c=>c.dataset.slug)`);
  for(const width of [1440,390,320])for(const theme of ['light','dark']){
   await show('/zubehoer/',width,theme,`document.querySelector('[data-finder-ready]')`);
   const initial=await evaluate(`({count:document.querySelectorAll('[data-accessory-card]').length,overflow:document.documentElement.scrollWidth>innerWidth+1,visibleTools:!document.querySelector('[data-device-search]').closest('[hidden]'),scores:document.querySelectorAll('.pt-score').length})`);
   assert.ok(initial.count>=50);assert.equal(initial.overflow,false);assert.equal(initial.visibleTools,true);assert.equal(initial.scores,0);const colors=await evaluate(`(()=>{const s=getComputedStyle(document.querySelector('[data-device-confirm]'));return {background:s.backgroundColor,color:s.color}})()`);assert.notEqual(colors.background,'rgba(0, 0, 0, 0)');
   await shot(`finder-${width}-${theme}-entry`);
   await evaluate(`const q=document.querySelector('[data-device-search]');q.value='DOG6';q.dispatchEvent(new Event('input',{bubbles:true}))`);
   assert.ok(await evaluate(`Array.from(document.querySelector('[data-device-select]').options).some(o=>!o.hidden&&o.value==='tractive-dog-6')`));
   await choose('tractive-dog-6');let cards=await visible();assert.ok(cards.includes('tractive-dog-6-gummiklammern'));assert.ok(!cards.includes('tractive-dog-6-xl-gummiklammern'));assert.ok(!cards.includes('tractive-cat-6-mini-ladekabel'));
   await until(`document.querySelector('[data-device-image]').naturalWidth>0`);
   await shot(`finder-${width}-${theme}-dog6`);
   await choose('surefeed-microchip-pet-feeder-connect');cards=await visible();assert.ok(!cards.includes('slofe3d-surefeed-napfadapter'));assert.ok(!cards.includes('slofe3d-surefeed-cover-bar'));
   await evaluate(`document.querySelector('[data-conditional-filter]').click();const s=document.querySelector('[data-original-filter]');s.value='alternative';s.dispatchEvent(new Event('input'))`);cards=await visible();assert.deepEqual(cards,['slofe3d-surefeed-cover-bar']);assert.match(await evaluate(`document.querySelector('[data-accessory-card]:not([hidden])').textContent`),/LEDs/);
   await shot(`finder-${width}-${theme}-conditional`);
   await choose('petlibro-dockstream-2-smart');assert.equal((await visible()).length,1);
   assert.ok(await evaluate(`document.querySelector('[data-cost-offer]').options.length>1`));
   await evaluate(`const s=document.querySelector('[data-cost-offer]');s.selectedIndex=1;s.dispatchEvent(new Event('input'))`);assert.match(await evaluate(`document.querySelector('[data-pack-results]').textContent`),/Kaufzahlungen/);
   const before=await evaluate(`document.querySelector('[data-pack-results]').textContent`);await evaluate(`const s=document.querySelector('[data-stock-units]');s.value='4';s.dispatchEvent(new Event('input'))`);const after=await evaluate(`document.querySelector('[data-pack-results]').textContent`);assert.notEqual(before,after);assert.match(after,/5 Jahre/);
   await evaluate(`document.querySelector('[data-pack-calculator]').scrollIntoView({block:'start',behavior:'instant'})`);await shot(`finder-${width}-${theme}-costs`);
   await choose('surefeed-microchip-pet-feeder');await evaluate(`const s=document.querySelector('[data-accessory-filter]');s.value='bowl';s.dispatchEvent(new Event('input'))`);cards=await visible();assert.ok(cards.length>0);assert.ok(cards.every(s=>!s.includes('matte')));
   await choose('enabot-rola-pettracker');assert.equal((await visible()).length,0);await evaluate(`document.querySelector('[data-conditional-filter]').click()`);assert.equal((await visible()).length,0);
   await evaluate(`document.querySelector('[data-device-clear]').click()`);assert.equal((await visible()).length,initial.count);
   assert.equal(await evaluate(`document.documentElement.scrollWidth>innerWidth+1`),false);
   states.push({width,theme,initial,search:true,exactModel:true,modelChange:true,typeFilter:true,originalAlternative:true,conditional:true,unknownExcluded:true,costsAndStock:true});
  }
  for(const route of ['/produkt/petlibro-dockstream-2-smart/','/produkt/catit-pixi-trinkbrunnenfilter/','/produkt/sureflap-ersatz-kunststoffklappe/','/produkt/slofe3d-surefeed-napfadapter/'])for(const width of [1440,390])for(const theme of ['light','dark']){
   await show(route,width,theme);assert.equal(await evaluate(`document.documentElement.scrollWidth>innerWidth+1`),false,route+' overflow');
   const schema=await evaluate(`Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(s=>JSON.parse(s.textContent))`);assert.ok(schema.length>0);
   if(route.includes('petlibro-dockstream-2-smart')){assert.ok(await evaluate(`document.querySelector('.accessory-context')`));assert.match(await evaluate(`document.querySelector('.accessory-context').textContent`),/Nachkaufkosten/);await evaluate(`document.querySelector('.accessory-context').scrollIntoView({block:'start',behavior:'instant'})`);}
   else assert.equal(JSON.stringify(schema).includes('AggregateRating'),false);
   await shot(`${route.split('/')[2]}-${width}-${theme}`);
  }
  const catalogSweep=[];
  const accessoryRoutes=JSON.parse(fs.readFileSync(path.join(app,'reports/accessory-finder-36.7/coverage.json'),'utf8')).publicURLs.filter(url=>url.startsWith('/produkt/'));
  for(const route of accessoryRoutes){await show(route,320,'light');const state=await evaluate(`({overflow:document.documentElement.scrollWidth>innerWidth+1,title:document.querySelector('h1')?.textContent.trim(),hasCompatibility:document.body.textContent.includes('Modellgenaue Kompatibilität')})`);catalogSweep.push({route,...state});if(state.overflow){await shot('overflow-'+route.split('/')[2]);fs.writeFileSync(path.join(output,'catalog-sweep-failed.json'),JSON.stringify(catalogSweep,null,2));}assert.equal(state.overflow,false,route+' catalog small-mobile overflow');assert.equal(state.hasCompatibility,true);}
  // Fresh no-JS navigation, not a document previously transformed by the finder.
  await show('/produkt/catit-pixi-trinkbrunnenfilter/',390,'light');await send('Emulation.setScriptExecutionDisabled',{value:true});
  await evaluate(`document.documentElement.dataset.qaStale='true'`);await send('Page.navigate',{url:base+'/zubehoer/'});await until(`document.documentElement&&!document.documentElement.dataset.qaStale&&document.readyState==='complete'`);
  assert.equal(await evaluate(`document.querySelector('[data-finder-ready]')`),null);assert.ok(await evaluate(`document.querySelectorAll('[data-accessory-card] a[data-market-merchant]').length>0`));assert.ok(await evaluate(`document.querySelectorAll('[data-accessory-card]').length>=50`));assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-device-search]').closest('[data-finder-interactive]')).display`),'none');await shot('finder-no-javascript');await send('Emulation.setScriptExecutionDisabled',{value:false});
  // Native pack/compatibility content remains available in product detail without JS.
  await show('/produkt/catit-pixi-trinkbrunnenfilter/',390,'light');assert.match(await evaluate(`document.body.textContent`),/43721/);assert.match(await evaluate(`document.body.textContent`),/3 Filter/);
  assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(failedResponses.length,0,JSON.stringify(failedResponses));
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,states,productPageStates:16,catalogSweep,freshNoJavaScript:true,errors,failedResponses,blockedExternal:[...new Set(blockedExternal)]},null,2));console.log(JSON.stringify({pass:true,finderStates:states.length,productPageStates:16,catalogSweep:catalogSweep.length,freshNoJavaScript:true}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
