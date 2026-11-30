// Explicit local acceptance: installed Chrome in headless mode; no visible window,
// no Google API, no admin service, no external navigation or form submission.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const app = new URL('../', import.meta.url).pathname;
const output = path.join(app, process.env.PT_BROWSER_QA_OUTPUT || 'reports/traffic-growth-36.0');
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
  const choose = async slug => evaluate(`(()=>{let e=document.querySelector('[data-ownership-product]');e.value=${JSON.stringify(slug)};e.dispatchEvent(new Event('change',{bubbles:true}));})()`);
  const fill = async values => evaluate(`(()=>{let f=document.querySelector('[data-ownership-form]');for(let [k,v] of Object.entries(${JSON.stringify(values)}))f.elements.namedItem(k).value=v;f.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  await send('Page.navigate', { url: base + '/kaufberatung/#gesamtkosten' });
  await until(`document.readyState==='complete' && !!document.querySelector('[data-ownership-product]') && document.querySelector('[data-ownership-product]').options.length>5`);
  const models = await evaluate(`JSON.parse(document.querySelector('[data-ownership-data]').textContent)`);
  assert.ok(models.some(p => p.slug === 'petkit-yumshare-solo-2'));
  assert.ok(models.some(p => p.slug === 'tractive-dog-6'));
  assert.ok(models.some(p => p.slug === 'surefeed-microchip-pet-feeder'));
  assert.ok(models.some(p => p.slug === 'petkit-eversweet-solo-2-fountain'));
  checks.push('published-feeder-gps-fountain-and-chip-models-present');
  await choose('petkit-yumshare-solo-2');
  await until(`document.querySelectorAll('[data-ownership-results] article').length===3`);
  let text = await evaluate(`document.querySelector('[data-ownership-results]').textContent`);
  assert.match(text, /Teilsumme/); assert.match(text, /Batterien/); assert.match(text, /Ohne optionalen Dienst/);
  checks.push('initial-partial-unknown-costs-visible');
  await fill({ purchase: '100', filters: '10', batteries: '4', parts: '6', watts: '2', hoursPerDay: '24', electricityRate: '0.3' });
  text = await evaluate(`document.querySelector('[data-ownership-results]').textContent`);
  for (const total of ['125,26', '175,77', '226,28']) assert.ok(text.includes(total), 'Unexpected 1/3/5-year total: ' + total);
  assert.equal((text.match(/Ausgefülltes Kostenszenario/g) || []).length, 3);
  checks.push('real-dom-1-3-5-year-calculation-and-breakdown');
  await evaluate(`(()=>{let e=document.querySelector('[name=includeOptional]');e.checked=true;e.dispatchEvent(new Event('input',{bubbles:true}));})()`);
  text = await evaluate(`document.querySelector('[data-ownership-results]').textContent`);
  assert.match(text, /Noch offen: Abo/); checks.push('unknown-optional-video-price-remains-unknown');
  await fill({ serviceAnnual: '20' });
  text = await evaluate(`document.querySelector('[data-ownership-results]').textContent`);
  assert.ok(text.includes('145,26')); checks.push('explicit-manual-service-budget');
  await fill({ hoursPerDay: '25' });
  assert.match(await evaluate(`document.querySelector('[data-ownership-results]').textContent`), /höchstens 24/);
  await fill({ hoursPerDay: '24' }); checks.push('input-constraints');
  await choose('surefeed-microchip-pet-feeder');
  assert.equal(await evaluate(`document.querySelector('[name=serviceAnnual]').value`), '');
  assert.equal(await evaluate(`document.querySelector('[name=batteries]').value`), '');
  assert.equal(await evaluate(`document.querySelector('[name=includeOptional]').checked`), false);
  assert.equal(await evaluate(`document.querySelector('[data-ownership-link]').getAttribute('href')`), '/produkt/surefeed-microchip-pet-feeder/');
  checks.push('model-change-clears-inapplicable-assumptions-and-updates-link');
  await choose('petkit-yumshare-solo-2');
  await fill({ purchase: '100', filters: '10', batteries: '4', parts: '6', watts: '2', hoursPerDay: '24', electricityRate: '0.3' });
  for (const width of [375, 1600]) for (const theme of ['light', 'dark']) {
    await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width === 375 });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: theme }] });
    await evaluate(`(async()=>{await document.fonts.ready;document.querySelector('[data-ownership]').scrollIntoView();})()`);
    const layout = await evaluate(`(()=>{let r=document.querySelector('[data-ownership]'),b=r.getBoundingClientRect();return {overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),sectionOverflow:Math.max(0,r.scrollWidth-r.clientWidth),background:getComputedStyle(r).backgroundColor,text:getComputedStyle(r).color,x:b.x,y:b.y+scrollY,width:b.width,height:b.height}})()`);
    assert.equal(layout.overflow, 0, `Page overflow ${width}/${theme}`); assert.equal(layout.sectionOverflow, 0, `Calculator overflow ${width}/${theme}`);
    layouts.push({ viewportWidth: width, theme, ...layout });
    const screenshot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: layout.x, y: layout.y, width: layout.width, height: layout.height, scale: 1 } });
    fs.writeFileSync(path.join(output, `calculator-${width}-${theme}.png`), Buffer.from(screenshot.data, 'base64'));
  }
  checks.push('375-and-1600-light-dark-no-overflow');
  await evaluate(`document.querySelector('[name=purchase]').focus()`); await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  await send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
  assert.equal(await evaluate(`document.activeElement.name`), 'planIndex');
  assert.equal(await evaluate(`document.querySelector('[data-ownership-results]').getAttribute('aria-live')`), 'polite');
  checks.push('keyboard-tab-and-live-region');
  await evaluate(`document.querySelector('[data-ownership-form]').reset()`);
  await until(`document.querySelector('[data-ownership-results]').textContent.includes('Wähle ein Gerät')`);
  assert.equal(await evaluate(`document.querySelector('[name=electricityRate]').value`), '');
  checks.push('reset-clears-scenario');
  for (const [route, heading] of [
    ['/produkt/petkit-yumshare-solo-2/', 'Solo 2 offline oder Kamera aus'],
    ['/vergleiche/beste-futterautomaten-fuer-zwei-katzen/', 'SureFeed oder PETLIBRO One RFID'],
    ['/katzentrinkbrunnen-laut-pumpe/', 'Pumpe defekt oder Wasserweg gestört']
  ]) {
    await send('Page.navigate', { url: base + route });
    await until(`location.pathname===${JSON.stringify(route)} && document.readyState==='complete'`);
    await evaluate(`(()=>{const h=[...document.querySelectorAll('h2,h3')].find(h=>h.textContent.includes(${JSON.stringify(heading)}));const d=h?.closest('details');if(d&&!d.open)d.querySelector('summary').click();})()`);
    await until(`document.body.innerText.includes(${JSON.stringify(heading)})`);
    assert.equal(await evaluate(`new URL(document.querySelector('link[rel=canonical]').href).pathname`), route);
    for (const width of [375, 1600]) {
      await send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: width === 375 });
      assert.equal(await evaluate(`Math.max(0,document.documentElement.scrollWidth-innerWidth)`), 0, 'Changed content overflows: ' + route + ' ' + width);
    }
    checks.push('content-rendered-and-canonical:' + route);
  }
  assert.deepEqual(errors, []); assert.deepEqual(failedResponses, []);
  assert.equal(requests.filter(r => r.method !== 'GET').length, 0);
  checks.push('no-js-exceptions-or-failed-local-responses', 'no-post-or-google-api-request');
  const result = { passed: true, checks, layouts, publishedModels: models.length, currentPurchasePrices: models.filter(p => p.purchase != null).length,
    currentFilterRanges: models.filter(p => p.filterAnnual != null).length, errors, failedResponses, blockedExternal: [...new Set(blockedExternal)], visibleWindows: 0,
    browser: 'Installed Google Chrome --headless / CDP', scope: 'Local production artifact only; external requests blocked; live verification PENDING' };
  fs.writeFileSync(path.join(output, 'browser.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({ passed: true, checks: checks.length, models: models.length, currentFilterRanges: result.currentFilterRanges }));
} catch (e) {
  fs.writeFileSync(path.join(output, 'browser.json'), JSON.stringify({ passed: false, error: e.message, checks, errors, failedResponses, layouts }, null, 2) + '\n');
  console.error(e); process.exitCode = 1;
} finally { ws?.close(); chrome.kill('SIGTERM'); await new Promise(r => server.close(r)); await sleep(200); fs.rmSync(profile, { recursive: true, force: true }); }
