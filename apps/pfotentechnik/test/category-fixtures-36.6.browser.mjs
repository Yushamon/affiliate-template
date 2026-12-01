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
const output = path.join(app, 'reports/comparison-finalization-36.3', '../category-expansion-36.6/fixtures');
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



  const states=[];
 for(const route of ['beste-trinkbrunnen-fuer-katzen','beste-automatische-katzentoiletten','beste-mikrochip-katzenklappen','beste-haustierkameras']){
  await send('Page.navigate',{url:base+'/vergleiche/'+route+'/'});await until(`!!document.querySelector('[data-market-ready]')`);
  const template=await evaluate(`({kind:document.querySelector('[data-market]').dataset.marketKind,css:[...document.styleSheets].flatMap(s=>[...s.cssRules].map(r=>r.cssText)).join(' '),card:document.querySelector('[data-market-card]').outerHTML})`);
  for(const width of [320,390,1440])for(const theme of ['light','dark']){
   await send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<768});await send('Page.navigate',{url:'about:blank'});await until(`document.readyState==='complete'`);
   const html=`<!doctype html><html data-theme="${theme}"><head><base href="${base}/"><meta name="robots" content="noindex"><style>${template.css}</style></head><body><main style="padding:16px;box-sizing:border-box"><h1 style="font:16px sans-serif">TESTFIXTURE · keine veröffentlichten Daten</h1><section class="market market--premium" data-market-kind="${template.kind}" data-market-layout="compact">${template.card}</section></main></body></html>`;
   await evaluate(`document.open();document.write(${JSON.stringify(html)});document.close()`);
   await evaluate(`(()=>{const c=document.querySelector('[data-market-card]');c.querySelector('h2 a').textContent='TESTFIXTURE · ein besonders langer Modellname mit ausführlicher Variantenbezeichnung';c.querySelector('.market-card__price').textContent='Preis direkt prüfen';c.querySelector('.market-card__buy').removeAttribute('href');c.querySelector('.market-card__buy').textContent='Produkt entdecken · ohne Händlerangebot';const d=c.querySelector('.category-details');d.open=true;d.removeAttribute('data-enhanced');d.querySelector('summary').hidden=false;c.querySelector('.market-card__features dd').textContent='—';})()`);await sleep(30);
   const result=await evaluate(`(()=>{const c=document.querySelector('[data-market-card]').getBoundingClientRect(),d=document.querySelector('.category-details').getBoundingClientRect();return{overflow:document.documentElement.scrollWidth>innerWidth+1,detailsInside:d.x>=c.x&&d.right<=c.right+1,fieldsInside:[...document.querySelectorAll('.category-details input,.category-details select')].filter(e=>e.getBoundingClientRect().width>0).every(e=>{const r=e.getBoundingClientRect();return r.x>=c.x&&r.right<=c.right+1}),nameInside:document.querySelector('h2').getBoundingClientRect().right<=c.right+1}})()`);
   assert.equal(result.overflow,false,JSON.stringify({route,width,theme,result}));assert.equal(result.detailsInside,true);assert.equal(result.fieldsInside,true);assert.equal(result.nameInside,true);states.push({route,width,theme,...result});
  }
 }
 fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,explicitlySynthetic:true,publicRouteCreated:false,scope:'Isolated about:blank fixtures with long names, unknown features/prices and no merchant destination. Actual production markup and CSS.',states},null,2)+'\n');console.log(JSON.stringify({pass:true,syntheticCases:states.length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
