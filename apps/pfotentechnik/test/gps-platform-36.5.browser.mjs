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
const output = path.join(app, 'reports/comparison-finalization-36.3', '../gps-platform-36.5/browser');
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
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw Error(result.exceptionDetails.text);
    return result.result.value;
  };
  const until = async expression => { for (let i = 0; i < 100; i++) { if (await evaluate(expression)) return; await sleep(100); } throw Error('Condition failed: ' + expression); };



  const cases=[],states=[];
  const route='/vergleiche/beste-gps-tracker-fuer-hunde/';
  const show=async(width=390,theme='light',target=route)=>{
   await send('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:900,deviceScaleFactor:1,mobile:width<768});
   await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});
   await send('Page.navigate',{url:base+target});await until(`document.readyState==='complete'&&!!document.querySelector('[data-market-ready]')`);
   await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
  };
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));};
  for(const width of [320,390,1440])for(const theme of ['light','dark']){
   await show(width,theme);await sleep(100);
   const state=await evaluate(`({count:document.querySelectorAll('[data-market-card]').length,overflow:document.documentElement.scrollWidth>innerWidth+1,root:document.querySelector('[data-market]').dataset.marketReady,images:[...document.querySelectorAll('[data-market-card] img')].slice(0,1).map(i=>({width:i.naturalWidth,loading:i.loading,priority:i.fetchPriority})),h1:document.querySelector('h1')?.textContent})`);
   assert.ok(state.count>=10);assert.equal(state.overflow,false);assert.equal(state.images[0].priority,'high');
   await shot(`dogs-${width}-${theme}`);cases.push({width,theme,...state});
  }
  await show(390);
  const data=await evaluate(`JSON.parse(document.querySelector('[data-market-data]').textContent)`);
  const dog=data.find(p=>p.slug==='tractive-dog-6');assert.ok(dog);assert.equal(dog.subscription.plans[2].price,120);
  const change=async(selector,value,checked)=>{await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(${checked!==undefined})e.checked=${!!checked};else e.value=${JSON.stringify(String(value))};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);};
  const years=async y=>change(`[data-gps-years][value="${y}"]`,y,true);
  const amount=()=>evaluate(`document.querySelector('[data-market-card][data-slug=tractive-dog-6] [data-cost-total]').textContent`);
  await years(1);assert.ok((await amount()).includes(new Intl.NumberFormat('de-DE',{minimumFractionDigits:2}).format(dog.purchase+84)));
  await change('[data-market-card][data-slug=tractive-dog-6] [data-gps-plan]',2);
  assert.ok((await amount()).includes(new Intl.NumberFormat('de-DE',{minimumFractionDigits:2}).format(dog.purchase+120)));
  await years(3);assert.equal(await evaluate(`document.querySelector('[data-market-card][data-slug=tractive-dog-6] [data-cost-total]').dataset.totalKnown`),'false');
  await change('[data-gps-renewal]','',true);assert.ok((await amount()).includes(new Intl.NumberFormat('de-DE',{minimumFractionDigits:2}).format(dog.purchase+240)));
  await years(5);assert.ok((await amount()).includes(new Intl.NumberFormat('de-DE',{minimumFractionDigits:2}).format(dog.purchase+360)));
  states.push('1/3/5-year-and-selected-two-year-prepayment-and-unknown-renewal');
  await years(3);
  await change('[data-market-card][data-slug=weenect-xs] [data-gps-plan]',3);
  const weenect=data.find(p=>p.slug==='weenect-xs');
  const five=await evaluate(`document.querySelector('[data-market-card][data-slug=weenect-xs] [data-cost-total]').textContent`);
  assert.ok(five.includes(new Intl.NumberFormat('de-DE',{minimumFractionDigits:2}).format(weenect.purchase+250)));
  await evaluate(`(()=>{const e=document.querySelector('[data-market-card][data-slug=weenect-xs]');e.querySelector('.gps-cost__details').open=true;e.scrollIntoView({block:'start',behavior:'instant'});})()`);
  await shot('five-year-prepayment-for-three-year-view');states.push('real-five-year-plan-paid-in-full-for-three-year-view');
  await evaluate(`document.querySelector('[data-market-card][data-slug=tractive-dog-6] [data-market-compare]').click();document.querySelector('[data-market-card][data-slug=weenect-xs] [data-market-compare]').click();document.querySelector('[data-open-comparison]').click()`);
  assert.equal(await evaluate(`document.querySelector('[data-comparison-dialog]').open`),true);
  const manual=await evaluate(`document.querySelector('[data-criterion-key=gps-plan] [data-product-panel=tractive-dog-6]').textContent`);assert.match(manual,/2 Jahre/);
  await shot('selected-tariffs-manual-comparison');await evaluate(`document.querySelector('[data-close-comparison]').click()`);states.push('existing-2-to-4-manual-comparison-uses-chosen-plan');
  await evaluate(`(()=>{const form=document.querySelector('[data-market-form]');for(const key of ['cat','weight']){const e=form.elements.namedItem(key);if(key==='cat')e.checked=true;else e.value='39';e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
  const filtered=await evaluate(`({visible:[...document.querySelectorAll('[data-market-card]')].filter(e=>!e.hidden).length,active:document.querySelector('[data-active-filters]').textContent})`);assert.ok(filtered.visible>=2);assert.match(filtered.active,/Katzen/);states.push('combined-hard-filters');
  await evaluate(`document.querySelector('[data-market-form]').reset()`);await sleep(30);
  await evaluate(`(()=>{const s=document.querySelector('[data-market-sort]');s.value='total';s.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const order=await evaluate(`[...document.querySelectorAll('[data-market-card]:not([hidden]) [data-cost-total][data-total-known=true]')].map(e=>e.textContent)`);
  const numbers=order.filter(x=>x!=='Gesamtsumme offen').map(s=>Number(s.replace(/[^\d,]/g,'').replace(',','.')));assert.ok(numbers.length>=2&&numbers.every(Number.isFinite));assert.deepEqual(numbers,[...numbers].sort((a,b)=>a-b));states.push('period-aware-total-sort-unknowns-last');
  for(const target of ['/vergleiche/beste-gps-tracker-fuer-katzen/','/vergleiche/kleine-gps-tracker-fuer-katzen/','/vergleiche/gps-tracker-ohne-abo/','/vergleiche/gps-tracker-mit-langer-akkulaufzeit/']){
   await show(390,'dark',target);assert.equal(await evaluate(`document.documentElement.scrollWidth>innerWidth+1`),false);
   await shot(target.split('/').filter(Boolean).at(-1));
   if(target.includes('ohne-abo')){assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-open-filters]')).display`),'none');assert.equal(await evaluate(`document.querySelector('[data-market]').dataset.marketMode`),'small');assert.equal(await evaluate(`[...document.querySelectorAll('[data-cost-total]')].every(e=>e.dataset.totalKnown==='false')`),true);}
  }
  await show(320,'light');await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.reload');await until(`document.readyState==='complete'`);
  assert.ok(await evaluate(`document.querySelectorAll('[data-market-card]:not([hidden]) a[data-market-merchant]').length>0`));await shot('gps-no-javascript-320');await send('Emulation.setScriptExecutionDisabled',{value:false});states.push('server-rendered-cards-plans-and-dealer-links-without-js');
  assert.equal(errors.length,0);assert.equal(failedResponses.length,0);
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,cases,states,errors,failedResponses,externalRequests:blockedExternal},null,2)+'\n');console.log(JSON.stringify({pass:true,views:cases.length,states}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
