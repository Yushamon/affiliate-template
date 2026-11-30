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
const output = path.join(app, 'reports/comparison-finalization-36.3', '../gps-platform-36.5/feeder-products');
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



  const findings=[],views=[];const page='/vergleiche/beste-futterautomaten-fuer-katzen/';
  const show=async(url,width=390,theme='light')=>{await send('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:900,deviceScaleFactor:1,mobile:width<768});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});await send('Page.navigate',{url:base+url});await until(`document.readyState==='complete'&&!!document.querySelector('.px2-price,[data-market-ready]')`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);};
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));};
  await show(page);
  const cards=await evaluate(`JSON.parse(document.querySelector('[data-market-data]').textContent).map(p=>{const e=document.querySelector('[data-market-card][data-slug="'+p.slug+'"]');return {slug:p.slug,purchase:p.purchase,text:e.querySelector('.market-card__price').textContent,note:e.querySelector('.market-card__price-note').textContent,href:e.querySelector('[data-market-merchant]')?.href}})`);
  assert.equal(cards.length,12);assert.equal(cards.filter(p=>p.purchase!=null).length,10);
  for(const width of [390,1440])for(const theme of ['light','dark']){await show(page,width,theme);await shot(`comparison-${width}-${theme}`);views.push({width,theme});}
  for(const card of cards){
   await show('/produkt/'+card.slug+'/');
   const detail=await evaluate(`({overflow:document.documentElement.scrollWidth>innerWidth+1,offers:[...document.querySelectorAll('article.px2-offer')].map(e=>({price:e.querySelector('.px2-price__purchase dd')?.textContent,classification:e.querySelector('.px2-price__purchase')?.textContent,href:e.querySelector('a')?.href}))})`);
   assert.equal(detail.overflow,false,card.slug+' horizontal overflow');
   if(card.purchase!=null){const expected=new Intl.NumberFormat('de-DE',{minimumFractionDigits:2}).format(card.purchase),same=detail.offers.find(o=>o.price?.includes(expected));assert.ok(same,card.slug+' missing price');const a=new URL(card.href),b=new URL(same.href);assert.equal(a.hostname,b.hostname,card.slug+' wrong merchant');assert.equal(a.pathname,b.pathname,card.slug+' wrong offer');}
   if(card.slug==='petlibro-air-wifi-feeder'){assert.match(card.note,/Früherer Preis/);assert.match(card.text,/109,99/);assert.ok(detail.offers.some(o=>o.price?.includes('109,99')&&/Früherer|Veraltet|Nicht aktuell/i.test(o.classification)));}
   if(['petkit-fresh-element-solo','xiaomi-smart-pet-food-feeder-2','petlibro-air-wifi-feeder'].includes(card.slug)){await evaluate(`document.querySelector('.px2-price').scrollIntoView({block:'start',behavior:'instant'})`);await shot(card.slug+'-product-390');}
   findings.push({...card,detail,pass:true});
  }
  assert.equal(errors.length,0);assert.equal(failedResponses.length,0);fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,products:12,currentPrices:10,historicalPrices:1,withoutAmount:1,views,findings},null,2)+'\n');console.log(JSON.stringify({pass:true,products:12,currentPrices:10,historicalPrices:1,withoutAmount:1}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
