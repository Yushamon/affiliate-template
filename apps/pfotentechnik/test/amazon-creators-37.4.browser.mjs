// Explicit local acceptance: installed Chrome in headless mode; no visible window,
// no Google API, no admin service, no external navigation or form submission.
import fs from 'node:fs';
import {priceAudit} from '../src/lib/price-intelligence/service.mjs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const app = new URL('../', import.meta.url).pathname;
const output = path.join(app, process.env.PT_BROWSER_QA_OUTPUT || 'reports/amazon-creators-37.4');
fs.mkdirSync(output, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const route = new URL(req.url, 'http://localhost').pathname;
  const file = path.resolve(app, '.admin-dist', '.' + route + (route.endsWith('/') ? 'index.html' : ''));
  if (!file.startsWith(path.join(app, '.admin-dist') + '/') || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.setHeader('content-type', mime[path.extname(file)] || 'application/octet-stream'); fs.createReadStream(file).pipe(res);
});
await new Promise((r, j) => { server.once('error', j); server.listen(0, '127.0.0.1', r); });
const base = `http://127.0.0.1:${server.address().port}`;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'pt360-headless-'));
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--remote-debugging-port=0', '--user-data-dir=' + profile], { stdio: 'ignore' });
const priceData=await priceAudit();let apiMode='missing';let testCalls=0;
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
      if (request.url.startsWith('http://127.0.0.1:4178/api/admin/')) {
        const u=new URL(request.url);
        if(apiMode==='offline'&&u.pathname.startsWith('/api/admin/amazon/')){await send('Fetch.failRequest',{requestId,errorReason:'ConnectionRefused'});return;}
        let body={};
        if(u.pathname==='/api/admin/prices')body=priceData;
        if(u.pathname==='/api/admin/prices/check-all')body=null;
        if(u.pathname.startsWith('/api/admin/amazon/')){
          if(request.method==='POST'){testCalls++;apiMode='available';}
          body={configured:apiMode!=='missing',connected:apiMode==='available',access:apiMode==='missing'?'credentials-missing':apiMode==='denied'?'access-denied-unknown':'available',successfulProducts:apiMode==='available'?1:0,failedProducts:0,quota:null,lastError:apiMode==='denied'?'access-denied-unknown':null};
          if(apiMode==='ineligible')body={configured:true,authenticated:true,connected:false,access:'account-not-eligible',productsRead:0,successfulProducts:0,failedProducts:0,quota:null,lastError:'account-not-eligible'};
          if(request.method==='POST')body.test={ok:true,apiProducts:1};
        }
        await send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'content-type',value:'application/json'},{name:'access-control-allow-origin',value:base},{name:'access-control-allow-methods',value:'GET,POST,OPTIONS'},{name:'access-control-allow-headers',value:'content-type'}],body:Buffer.from(JSON.stringify(body)).toString('base64')});return;
      }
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
  const navigate=async()=>{await send('Page.navigate',{url:base+'/admin/seo/prices/'});await until(`document.readyState==='complete'&&!!document.querySelector('[data-amazon-api]')`);};
  await navigate();
  await until(`document.querySelector('[data-amazon-api-status]').textContent.includes('Zugangsdaten fehlen')`);
  assert.equal(await evaluate(`document.querySelector('[data-amazon-api-test]').disabled`),false);
  checks.push('missing-credentials-visible-without-eligibility-claim');
  await evaluate(`document.querySelector('[data-amazon-api-test]').click()`);
  await until(`document.querySelector('[data-amazon-api-status]').textContent.includes('Verbindungstest: erfolgreich')`);
  assert.equal(testCalls,1);checks.push('controlled-single-connection-test');
  assert.equal(await evaluate(`document.querySelector('[data-amazon-api-status]').getAttribute('aria-live')`),'polite');
  assert.match(await evaluate(`document.querySelector('[data-amazon-api]').textContent`),/Keine API-Preise oder Bilder/);
  checks.push('read-only-policy-and-live-region');
  for(const width of [375,1600]){
    await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===375});
    const overflow=await evaluate(`(()=>{let e=document.querySelector('[data-amazon-api]');return Math.max(0,e.scrollWidth-e.clientWidth)})()`);
    assert.equal(overflow,0);layouts.push({width,amazonPanelOverflow:overflow});
  }
  checks.push('new-panel-mobile-and-desktop');
  apiMode='denied';await navigate();
  await until(`document.querySelector('[data-amazon-api-status]').textContent.includes('Ursache nicht eindeutig')`);
  checks.push('generic-403-does-not-claim-missing-sales');
  apiMode='ineligible';await navigate();
  await until(`document.querySelector('[data-amazon-api-status]').textContent.includes('OAuth erfolgreich')&&document.querySelector('[data-amazon-api-status]').textContent.includes('Konto derzeit nicht berechtigt')`);
  checks.push('oauth-success-does-not-imply-catalog-access');
  {const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,'admin-ineligible-fixture.png'),Buffer.from(shot.data,'base64'));}
  apiMode='offline';await navigate();
  await until(`document.querySelector('[data-amazon-api-status]').textContent.includes('kein Beleg für fehlende Kontoberechtigung')`);
  checks.push('offline-is-not-an-account-eligibility-verdict');
  assert.equal(await evaluate(`document.documentElement.outerHTML.includes('SYNTHETIC-SECRET')`),false);
  assert.deepEqual(errors, []); assert.deepEqual(failedResponses, []);
  assert.equal(requests.filter(r=>r.method==='POST').length,1);
  checks.push('only-one-mocked-test-post','no-secret-or-js-exception');
  const result={passed:true,checks,layouts,testCalls,errors,failedResponses,visibleWindows:0,externalApiQueries:0,fixtureOnly:true,browser:'Installed Google Chrome --headless / CDP',scope:'Local admin rendering with controlled provider fixtures; never a real Amazon connection proof'};
  fs.writeFileSync(path.join(output, 'admin-browser.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify({passed:true,checks:checks.length,testCalls,externalApiQueries:0}));
} catch (e) {
  fs.writeFileSync(path.join(output, 'admin-browser.json'), JSON.stringify({ passed: false, error: e.message, checks, errors, failedResponses, layouts }, null, 2) + '\n');
  console.error(e); process.exitCode = 1;
} finally { ws?.close(); chrome.kill('SIGTERM'); await new Promise(r => server.close(r)); await sleep(200); fs.rmSync(profile, { recursive: true, force: true }); }
