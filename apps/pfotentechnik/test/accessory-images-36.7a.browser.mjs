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
const output = path.join(app, 'reports/accessory-images-36.7a/browser');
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


  const imported=JSON.parse(fs.readFileSync(path.join(app,'research/accessory-images-36.7a/imported.json'),'utf8'));
  for(const width of [1440,390,320])for(const theme of ['light','dark']){
    await show('/zubehoer/',width,theme,`document.querySelector('[data-finder-ready]')`);
    await evaluate(`Promise.all(Array.from(document.querySelectorAll('[data-accessory-card] img')).map(i=>{i.loading='eager';return i.decode().catch(()=>null)}))`);
    const state=await evaluate(`({overflow:document.documentElement.scrollWidth>innerWidth+1,images:Array.from(document.querySelectorAll('[data-accessory-card] img')).map(i=>({slug:i.closest('[data-slug]').dataset.slug,loaded:i.complete&&i.naturalWidth>0,alt:i.alt,url:i.currentSrc}))})`);
    assert.equal(state.overflow,false);assert.equal(state.images.length,imported.length);assert.ok(state.images.every(i=>i.loaded&&i.alt&&i.url.startsWith(base+'/')));
    layouts.push({page:'/zubehoer/',width,theme,...state});
    await evaluate(`document.querySelector('[data-slug="catit-pixi-trinkbrunnenfilter"]').scrollIntoView({block:'center',behavior:'instant'})`);await shot('finder-'+width+'-'+theme);
    for(const row of imported){
      await show('/produkt/'+row.slug+'/',width,theme);
      await evaluate(`Promise.all(Array.from(document.querySelectorAll('.accessory-card img')).map(i=>{i.loading='eager';return i.decode()}))`);
      const image=await evaluate(`(()=>{const i=document.querySelector('.accessory-card img');return {loaded:!!i?.naturalWidth,alt:i?.alt,width:i?.getBoundingClientRect().width,height:i?.getBoundingClientRect().height,overflow:document.documentElement.scrollWidth>innerWidth+1,schema:Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(s=>JSON.parse(s.textContent)).find(s=>s['@type']==='Product')}})()`);
      assert.equal(image.loaded,true,row.slug);assert.equal(image.alt,row.alt);assert.equal(image.overflow,false,row.slug+' overflow');assert.ok(image.schema.image?.startsWith('https://pfotentechnik.de/_astro/'));assert.ok(!image.schema.aggregateRating);
      checks.push({slug:row.slug,width,theme,...image});
      if(width!==320||['catit-pixi-trinkbrunnenfilter','petkit-petkit-filter-unit-rect','surefeed-edelstahlschalen'].includes(row.slug))await shot(row.slug+'-'+width+'-'+theme);
    }
  }
  assert.deepEqual(errors,[]);assert.deepEqual(failedResponses,[]);assert.deepEqual(blockedExternal,[]);
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,products:imported.length,finderStates:layouts.length,productStates:checks.length,layouts,checks,errors,failedResponses,externalImageRequests:0},null,2));console.log(JSON.stringify({pass:true,products:imported.length,finderStates:layouts.length,productStates:checks.length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
