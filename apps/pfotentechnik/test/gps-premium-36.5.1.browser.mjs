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
const output = path.join(app, 'reports/comparison-finalization-36.3', '../gps-platform-36.5.1/browser');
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



  const states=[],bCss=fs.readFileSync(path.join(app,'reports/gps-platform-36.5.1/design-study-b.css'),'utf8');
  const show=async(variant,width,theme)=>{
   await send('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:900,deviceScaleFactor:1,mobile:width<768});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});await send('Page.navigate',{url:base+'/vergleiche/beste-gps-tracker-fuer-hunde/'});await until(`!!document.querySelector('[data-market-ready]')`);
   await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)};document.querySelector('[data-market]').dataset.design=${JSON.stringify(variant)}`);
   if(variant==='b')await evaluate(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(bCss)};document.head.append(s)})()`);await sleep(120);
  };
  const shot=async(name)=>{const s=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(s.data,'base64'));};
  for(const variant of ['a','b']){
   for(const width of [1440,390,320])for(const theme of ['light','dark']){
    await show(variant,width,theme);
    const metrics=await evaluate(`(()=>{const card=document.querySelector('[data-market-card]'),r=card.getBoundingClientRect(),offer=card.querySelector('.market-card__offer').getBoundingClientRect(),score=card.querySelector('.market-card__name a[href="/so-bewerten-wir/"]')??card.querySelector('.market-card__name');const price=card.querySelector('.market-card__price').getBoundingClientRect(),buy=card.querySelector('.market-card__buy').getBoundingClientRect();const second=document.querySelectorAll('[data-market-card]')[1].getBoundingClientRect();return{secondCardVisibleFraction:Math.max(0,Math.min(second.bottom,innerHeight)-Math.max(second.top,0))/second.height,priceOverlapsBuy:!(price.right<=buy.left||price.left>=buy.right||price.bottom<=buy.top||price.top>=buy.bottom),buyTop:buy.top,buyBottom:buy.bottom,cardTop:r.top,cardHeight:r.height,offerTop:offer.top,scoreVisible:score.getBoundingClientRect().top<innerHeight,overflow:document.documentElement.scrollWidth>innerWidth+1,visibleCards:[...document.querySelectorAll('[data-market-card]')].filter(e=>e.getBoundingClientRect().bottom<=innerHeight).length,scrollbar:getComputedStyle(document.querySelector('[data-quick-filters]')).scrollbarWidth,products:JSON.parse(document.querySelector('[data-market-data]').textContent).map(p=>p.slug)}})()`);
    assert.equal(metrics.overflow,false);assert.equal(metrics.priceOverlapsBuy,false,variant+width+' price/CTA overlap');assert.equal(metrics.scoreVisible,true);await shot(`${variant}-${width}-${theme}`);states.push({variant,width,theme,...metrics});
   }
   await show(variant,390,'light');await evaluate(`document.querySelector('.gps-options').open=true`);await shot(variant+'-cost-options');await evaluate(`document.querySelector('.gps-options').open=false;document.querySelector('[data-gps-years][value="1"]').checked=true;document.querySelector('[data-gps-years][value="1"]').dispatchEvent(new Event('change',{bubbles:true}))`);await shot(variant+'-confirmed-one-year-costs');
   await evaluate(`(()=>{const e=document.querySelector('.gps-cost__details');e.open=true;e.scrollIntoView({block:'start',behavior:'instant'})})()`);await shot(variant+'-tariff-details');
   const overflow=await evaluate(`document.documentElement.scrollWidth>innerWidth+1`);assert.equal(overflow,false,variant+' expanded tariff overflow');assert.equal(await evaluate(`(()=>{const e=document.querySelector('.gps-cost__details[open]');return e.getBoundingClientRect().width>=e.closest('.market-card__offer').getBoundingClientRect().width*.8})()`),true,variant+' tariff detail column too narrow');
   await show(variant,390,'dark');await evaluate(`(()=>{const f=document.querySelector('[data-market-form]');f.elements.namedItem('smallDog').checked=true;f.elements.namedItem('smallDog').dispatchEvent(new Event('input',{bubbles:true}));})()`);await shot(variant+'-active-filters');
   await show(variant,390,'light');await evaluate(`(()=>{const e=document.querySelector('[data-gps-renewal]');document.querySelector('.gps-options').open=true;e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('.gps-options').open=false;})()`);assert.match(await evaluate(`document.querySelector('[data-cost-label]').textContent`),/Geschätzte/);await shot(variant+'-estimated-three-year-costs');
  }
  assert.deepEqual(states.filter(s=>s.variant==='a')[0].products,states.filter(s=>s.variant==='b')[0].products);assert.equal(errors.length,0);assert.equal(failedResponses.length,0);fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,states,errors,failedResponses},null,2)+'\n');console.log(JSON.stringify({pass:true,states:states.map(({products,...s})=>s)}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
