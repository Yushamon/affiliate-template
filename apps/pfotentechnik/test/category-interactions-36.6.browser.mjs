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
const output = path.join(app, 'reports/comparison-finalization-36.3', '../category-expansion-36.6/interactions');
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
 for(const route of ['beste-trinkbrunnen-fuer-katzen','beste-trinkbrunnen-fuer-hunde','beste-automatische-katzentoiletten','beste-mikrochip-katzenklappen','katzenklappen-mit-app-und-beuteerkennung','beste-haustierkameras']){
  await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url:base+'/vergleiche/'+route+'/'});await until(`document.readyState==='complete'&&!!document.querySelector('[data-market-ready]')`);
  assert.equal(await evaluate(`document.querySelector('[data-market-card] img').fetchPriority`),'high');
  await evaluate(`(()=>{const e=document.querySelector('[data-market-sort]');e.value='price';e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  const prices=await evaluate(`(()=>{const data=JSON.parse(document.querySelector('[data-market-data]').textContent);return [...document.querySelectorAll('[data-market-card]')].map(e=>data.find(p=>p.slug===e.dataset.slug).purchase)})()`);let unknown=false,last=0;for(const price of prices){if(price==null)unknown=true;else{assert.equal(unknown,false);assert.ok(price>=last);last=price;}}
  if(route==='beste-automatische-katzentoiletten'){
   const check=async(slug,width)=>evaluate(`(()=>{const c=document.querySelector('[data-slug="${slug}"]'),e=c.querySelector('[data-space-axis=width]');e.value='${width}';e.dispatchEvent(new Event('input',{bubbles:true}));return c.querySelector('[data-space-result]').textContent})()`);
   assert.match(await check('litter-robot-4',55),/überschreitet/);assert.match(await check('litter-robot-4',60),/keine Passgarantie/);assert.match(await check('petkit-purobot-crystal-duo',100),/Keine eindeutig/);
  }
  await evaluate(`document.querySelector('[data-card-disclosure^="reasons-"]').click()`);assert.equal(await evaluate(`document.querySelector('.market-card__why').open`),true);
  const href=await evaluate(`document.querySelector('[data-market-card] a[data-market-details]').getAttribute('href')`);
  await evaluate(`document.querySelector('[data-market-card] a[data-market-details]').click()`);await until(`location.pathname===${JSON.stringify(href)}&&document.readyState==='complete'`);assert.equal(await evaluate(`!!document.querySelector('h1')`),true);
  await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.navigate',{url:base+'/vergleiche/'+route+'/'});await until(`document.readyState==='complete'&&!!document.querySelector('[data-market]')`);
  assert.equal(await evaluate(`!!document.querySelector('[data-market-ready]')`),false);
  assert.equal(await evaluate(`document.querySelector('.category-details>summary').hidden`),false);
  assert.equal(await evaluate(`document.querySelectorAll('[data-market-card] a[data-market-details]').length>0&&document.querySelectorAll('[data-market-card] a[data-market-merchant]').length>0`),true);
  await send('Emulation.setScriptExecutionDisabled',{value:false});
  states.push({route,firstImageHighPriority:true,priceSortUnknownLast:true,spaceChecks:route.includes('katzentoiletten'),nativeReason:true,detailNavigation:href,confirmedFreshDocumentWithoutJavaScript:true});
 }
 assert.equal(errors.length,0);assert.equal(failedResponses.length,0);fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,states},null,2)+'\n');console.log(JSON.stringify({pass:true,routes:states.length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
