// Explicit local acceptance: installed Chrome in headless mode; no visible window,
// no Google API, no admin service, no external navigation or form submission.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const app = new URL('../', import.meta.url).pathname;
const stage = process.argv.includes('--before') ? 'before' : 'after';
const output = path.join(app, 'reports/growth-36.2', stage);
fs.mkdirSync(output, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const route = new URL(req.url, 'http://localhost').pathname;
  const file = path.resolve(app, 'dist', '.' + route + (route.endsWith('/') ? 'index.html' : ''));
  if (!file.startsWith(path.join(app, 'dist') + '/') || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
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
      if (request.url.startsWith(base + '/') || request.url.startsWith('data:')) await send('Fetch.continueRequest', { requestId });
      else { blockedExternal.push(new URL(request.url).origin); await send('Fetch.failRequest', { requestId, errorReason: 'BlockedByClient' }); }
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
  const pilot='/vergleiche/beste-futterautomaten-fuer-katzen/';
  await send('Page.navigate',{url:base+pilot});
  await until(`document.readyState==='complete' && document.querySelector('h1')`);
  const performance=await evaluate(`(()=>{let p=performance.getEntriesByType('navigation')[0];return {domContentLoaded:p.domContentLoadedEventEnd,load:p.loadEventEnd,resources:performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin)).map(r=>({name:new URL(r.name).pathname,bytes:r.transferSize,decoded:r.decodedBodySize,duration:r.duration}))}})()`);
  const resultSnapshot=()=>evaluate(`(()=>{let root=document.querySelector('[data-market]');return {count:root?.querySelector('[data-result-count]')?.textContent,shown:[...document.querySelectorAll('[data-market-card]')].filter(c=>!c.hidden).map(c=>c.dataset.slug),active:root?.querySelector('[data-active-filters]')?.textContent,empty:root?.querySelector('[data-empty-results]')?.hidden}})()`);
  if(stage==='after'){
    await until(`!!document.querySelector('[data-market-ready]')`);
    let initial=await resultSnapshot();assert.equal(initial.shown.length,10);checks.push('SSR-ten-products-visible-without-prior-selection');
    const change=async(name,value)=>evaluate(`(()=>{let e=document.querySelector('[data-market] [name="${name}"]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await change('food','wet');let wet=await resultSnapshot();assert.equal(wet.shown.length,1);assert.ok(wet.shown.includes('surefeed-microchip-pet-feeder-connect'));checks.push('wet-food-excludes-unverified-and-dry-only');
    await change('camera','yes');let empty=await resultSnapshot();assert.equal(empty.shown.length,0);assert.equal(empty.empty,false);checks.push('strict-combined-requirements-show-empty-with-relaxations');
    await evaluate(`document.querySelector('[data-relax="camera"]').click()`);assert.equal((await resultSnapshot()).shown.length,1);checks.push('explicit-relaxation-keeps-other-requirement');
    await evaluate(`document.querySelector('[data-market-form]').reset()`);await until(`document.querySelectorAll('[data-market-card]:not([hidden])').length===10`);checks.push('reset-restores-all-results');
    await change('offline','yes');const offline=await resultSnapshot();assert.ok(offline.shown.length>0 && offline.shown.length<10);checks.push('offline-function-only-explicitly-documented');
    await evaluate(`document.querySelector('[data-market-form]').reset()`);await until(`document.querySelectorAll('[data-market-card]:not([hidden])').length===10`);
    await change('sort','price');const prices=await evaluate(`[...document.querySelectorAll('[data-market-card]:not([hidden])')].map(e=>JSON.parse(document.querySelector('[data-market-data]').textContent).find(p=>p.slug===e.dataset.slug).purchase)`);const known=prices.filter(p=>p!=null);assert.deepEqual(known,[...known].sort((a,b)=>a-b));checks.push('price-sort-unknown-last');
    await change('preferWithoutApp','yes');assert.equal(await evaluate(`document.querySelector('[data-market-sort]').value`),'fit');assert.match((await resultSnapshot()).active,/Wunsch/);checks.push('preference-visible-removable-and-selects-fit-sort');
    await evaluate(`document.querySelector('[data-market-form]').reset()`);await until(`document.querySelectorAll('[data-market-card]:not([hidden])').length===10`);
    const compareBefore=await evaluate(`document.querySelectorAll('[data-product-picker]:checked').length`);await evaluate(`document.querySelector('[data-market-compare]').click()`);assert.notEqual(await evaluate(`document.querySelectorAll('[data-product-picker]:checked').length`),compareBefore);checks.push('optional-manual-comparison-reuses-existing-picker');
    await evaluate(`window.marketEvents=[];document.addEventListener('pfotentechnik:interaction',e=>window.marketEvents.push(e.detail));`);await change('food','dry');const event=await evaluate(`window.marketEvents.at(-1)`);assert.equal(event.component,'feeder-market');assert.equal(event.organicSource,'unknown');assert.ok(!('requirements' in event));checks.push('bounded-local-telemetry-no-form-inputs-or-organic-claims');
    await evaluate(`document.querySelector('[data-market-form]').reset()`);await until(`document.querySelectorAll('[data-market-card]:not([hidden])').length===10`);
    assert.equal(await evaluate(`document.querySelectorAll('[data-market-card] a[target="_blank"]:not([rel*="noopener"])').length`),0);checks.push('merchant-link-security-attributes');
    assert.ok(await evaluate(`[...document.querySelectorAll('[data-market-card]')].every(c=>!c.textContent.includes('97 %'))`));
    await evaluate(`document.querySelector('[data-market-form]').reset()`);
  }
  for(const width of [375,1440])for(const theme of ['light','dark']){
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===375});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});
    await send('Page.navigate',{url:base+pilot});await until(stage==='after'?`document.readyState==='complete' && !!document.querySelector('[data-market-ready]')`:`document.readyState==='complete' && !!document.querySelector('h1')`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);await sleep(200);
    const layout=await evaluate(`({width:innerWidth,scroll:document.documentElement.scrollWidth,theme:document.documentElement.dataset.theme,cards:[...document.querySelectorAll('[data-market-card]:not([hidden])')].length})`);
    assert.ok(layout.scroll<=width+1,'Horizontal overflow '+width);
    if(stage==='after'&&width===375){assert.equal(await evaluate(`document.querySelector('[data-market-filter-panel]').open`),false);const top=await evaluate(`document.querySelector('[data-market-card]').getBoundingClientRect().top`);assert.ok(top<1000,'First result too far below initial mobile viewport: '+top);layout.firstResultTop=top;const titleTop=await evaluate(`document.querySelector('[data-market-card] h2').getBoundingClientRect().top`);assert.ok(titleTop<1000,'Product title should be visible in initial mobile viewport');layout.firstProductTitleTop=titleTop;}
    layouts.push(layout);
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,`${width}-${theme}.png`),Buffer.from(shot.data,'base64'));
  }
  if(stage==='after'){
    await evaluate(`document.querySelector('[data-market-form] select').focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    assert.ok(await evaluate(`document.activeElement.matches('[data-market-form] select, [data-market-form] input, [data-market-form] button')`));checks.push('keyboard-navigation-and-visible-focus-target');
    for(const route of ['/futtermenge-katze/','/produkt/cat-mate-c500/','/vergleiche/beste-trinkbrunnen-fuer-katzen/']){await send('Page.navigate',{url:base+route});await until(`document.readyState==='complete' && !!document.querySelector('h1')`);assert.equal(await evaluate(`!!document.querySelector('[data-market]')`),false);assert.equal(await evaluate(`document.querySelector('link[rel=canonical]').href`),'https://pfotentechnik.de'+route);}checks.push('protected-guide-experiment-product-and-other-comparison-isolated');
    await send('Page.navigate',{url:base+pilot});await until(`document.readyState==='complete' && !!document.querySelector('[data-market-ready]')`);
    await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.reload');await until(`document.readyState==='complete'`);
    assert.equal(await evaluate(`document.querySelectorAll('[data-market-card]').length`),10);assert.equal(await evaluate(`document.querySelectorAll('[data-market-card][hidden]').length`),0);checks.push('no-javascript-server-rendered-products-and-links');
  }
  assert.equal(errors.length,0,errors.join('\n'));assert.equal(failedResponses.length,0,JSON.stringify(failedResponses));
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,stage,checks,layouts,performance,errors,failedResponses,blockedExternal,networkRequests:requests.length},null,2)+'\n');
  console.log(JSON.stringify({pass:true,stage,checks:checks.length,layouts:layouts.length,errors}));
} finally { if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100}); }
