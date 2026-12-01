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
const output = path.join(app, 'reports/integrated-release-36.9/browser');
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



  const journeys=[];const routes=['/','/wissen/','/vergleiche/','/trinkbrunnen/','/katzenklappen/','/gps-tracker/','/haustierkameras/','/automatische-katzentoiletten/','/vergleiche/beste-futterautomaten-fuer-katzen/','/vergleiche/beste-gps-tracker-fuer-hunde/','/vergleiche/beste-trinkbrunnen-fuer-katzen/','/vergleiche/beste-automatische-katzentoiletten/','/vergleiche/beste-mikrochip-katzenklappen/','/vergleiche/beste-haustierkameras/','/produkt/tractive-dog-6/','/produkt/petlibro-dockstream-2-smart/','/produkt/catit-pixi-trinkbrunnenfilter/','/zubehoer/','/katzentrinkbrunnen-pumpe-laeuft-nicht/','/katzentrinkbrunnen-stromverbrauch/','/kaufberatung/','/so-bewerten-wir/'];
  const click=async selector=>{assert.ok(await evaluate(`!!document.querySelector(${JSON.stringify(selector)})`),selector);await evaluate(`document.querySelector(${JSON.stringify(selector)}).click()`);await sleep(80);};
  const follow=async selector=>{const href=await evaluate(`document.querySelector(${JSON.stringify(selector)})?.getAttribute('href')`);assert.ok(href,selector);const u=new URL(href,base);assert.equal(u.origin,base,'No external navigation');await evaluate(`document.documentElement.dataset.qaStale='true'`);await click(selector);await until(`!document.documentElement.dataset.qaStale&&document.readyState==='complete'&&location.pathname===${JSON.stringify(u.pathname)}`);return u.pathname+u.search+u.hash;};
  const merchant=async()=>{const row=await evaluate(`(()=>{const a=document.querySelector('main a[data-market-merchant],main a[data-affiliate-link],main .px2-price__cta');return a?{href:a.href,rel:a.rel,target:a.target,text:a.textContent.trim()}:null})()`);assert.ok(row,'No purchase transition');const u=new URL(row.href);assert.equal(u.protocol,'https:');assert.ok(row.target!=='_blank'||row.rel.includes('noopener'));if(/amazon\.de$/.test(u.hostname))assert.ok(u.searchParams.has('tag'));return row;};
  for(const width of [1440,390])for(const theme of ['light','dark']){
    for(const route of routes){await show(route,width,theme);await evaluate(`Promise.all(Array.from(document.images).filter(i=>i.currentSrc||i.getAttribute('src')).map(i=>{i.loading='eager';return i.decode().catch(()=>null)}))`);const state=await evaluate(`({overflow:document.documentElement.scrollWidth>innerWidth+1,h1:Array.from(document.querySelectorAll('h1')).map(e=>e.textContent.trim()),brokenImages:Array.from(document.images).filter(i=>(i.currentSrc||i.getAttribute('src'))&&!i.naturalWidth).map(i=>i.currentSrc||i.src),marketCards:document.querySelectorAll('[data-market-card]').length,scoreMarks:document.querySelectorAll('[data-editorial-score]').length,heroTop:document.querySelector('.pt-home__hero')?.getBoundingClientRect().top,headerBottom:document.querySelector('[data-site-header]')?.getBoundingClientRect().bottom})`);layouts.push({route,width,theme,...state});assert.equal(state.overflow,false,route+' overflow '+width);assert.equal(state.h1.length,1,route+' H1');assert.deepEqual(state.brokenImages,[],route);await shot(route==='/'?'home-'+width+'-'+theme:route.replaceAll('/','_')+width+'-'+theme);}
    // 1. Home -> comparison hub -> live filter -> product -> merchant link.
    await show('/',width,theme);await follow('.pt-home__actions a[href="/vergleiche/"]');await follow('main a[href="/vergleiche/beste-futterautomaten-fuer-katzen/"]');await until(`!!document.querySelector('[data-market-ready]')`);
    const before=await evaluate(`document.querySelectorAll('[data-market-card]:not([hidden])').length`);await click('[data-quick-key="food"][data-quick-value="wet"]');const filtered=await evaluate(`document.querySelectorAll('[data-market-card]:not([hidden])').length`);assert.ok(filtered>=2&&filtered<before);const product=await follow('[data-market-card]:not([hidden]) a[data-market-details]');const buy=await merchant();journeys.push({name:'home-filter-product-merchant',width,theme,before,filtered,product,buy});
    // 2. New problem-solving guide -> concrete accessory -> merchant.
    await show('/katzentrinkbrunnen-pumpe-laeuft-nicht/',width,theme);const accessory=await follow('article a[href="/produkt/closerpets-replacement-pump-pet-fountain-354/"]');journeys.push({name:'guide-solution-accessory-merchant',width,theme,accessory,buy:await merchant()});
    // 3. Existing main product -> model-confirmed replacement -> merchant.
    await show('/produkt/petlibro-dockstream-2-smart/',width,theme);const replacement=await follow('.accessory-context [data-accessory-card] h2 a');journeys.push({name:'product-compatible-replacement-merchant',width,theme,replacement,buy:await merchant()});
    // 4. GPS plan and horizon genuinely update the existing cost calculation.
    await show('/vergleiche/beste-gps-tracker-fuer-hunde/',width,theme,`!!document.querySelector('[data-market-ready]')`);const initial=await evaluate(`document.querySelector('[data-cost-total]').textContent`);await evaluate(`(()=>{const s=document.querySelector('[data-gps-plan]');s.value='2';s.dispatchEvent(new Event('change',{bubbles:true}));const y=document.querySelector('[data-gps-years][value="1"]');y.checked=true;y.dispatchEvent(new Event('change',{bubbles:true}));})()`);const total=await evaluate(`document.querySelector('[data-cost-total]').textContent`);assert.notEqual(initial,total);journeys.push({name:'gps-plan-cost-merchant',width,theme,initial,total,buy:await merchant()});
    // 5. Existing public knowledge hub -> new indexed guide.
    await show('/wissen/',width,theme);const guide=await follow('main a[href="/katzentrinkbrunnen-stromverbrauch/"]');assert.ok(await evaluate(`document.querySelector('article').textContent.includes('0,048')`));journeys.push({name:'knowledge-hub-evergreen',width,theme,guide});
    // 6. Accessory finder -> exact model -> confirmed consumable -> merchant.
    await show('/zubehoer/',width,theme,`!!document.querySelector('[data-finder-ready]')`);await evaluate(`document.querySelector('[data-device-select]').value='petlibro-dockstream-2-smart';document.querySelector('[data-device-confirm]').click()`);const chosen=await evaluate(`Array.from(document.querySelectorAll('[data-accessory-card]:not([hidden])')).map(e=>e.dataset.slug)`);assert.deepEqual(chosen,['petlibro-dockstream-2-smart-fountain-replacement-filter']);await follow('[data-accessory-card]:not([hidden]) h2 a');journeys.push({name:'finder-model-consumable-merchant',width,theme,chosen,buy:await merchant()});
    // 7. Mobile menu -> product world -> comparison; desktop uses the same real destination.
    await show('/',width,theme);if(width<1024){await click('[data-nav-toggle]');assert.equal(await evaluate(`document.querySelector('[data-nav-toggle]').getAttribute('aria-expanded')`),'true');await follow('.main-nav-v2__mobile a[href="/trinkbrunnen/"]');}else await follow('header a[href="/trinkbrunnen/"]');await follow('main a[href="/vergleiche/beste-trinkbrunnen-fuer-katzen/"]');assert.ok(await evaluate(`document.querySelectorAll('[data-market-card]').length>=2`));journeys.push({name:'navigation-world-comparison',width,theme});
    // 8. Advice hub -> existing local ownership calculator -> selected product.
    await show('/kaufberatung/',width,theme,`document.querySelector('[data-ownership-product]').options.length>5`);await evaluate(`(()=>{const s=document.querySelector('[data-ownership-product]');s.value='surefeed-microchip-pet-feeder';s.dispatchEvent(new Event('change',{bubbles:true}));const f=document.querySelector('[data-ownership-form]');f.elements.namedItem('purchase').value='100';f.dispatchEvent(new Event('input',{bubbles:true}));})()`);assert.match(await evaluate(`document.querySelector('[data-ownership-results]').textContent`),/Teilsumme|Offen|unvollständig/);const selected=await follow('[data-ownership-link]');journeys.push({name:'advice-calculator-product',width,theme,selected});
  }
  for(const route of ['/','/kaufberatung/','/zubehoer/','/vergleiche/beste-gps-tracker-fuer-hunde/']){await show(route,320,'dark');assert.equal(await evaluate(`document.documentElement.scrollWidth>innerWidth+1`),false,route+' small');await shot('small-'+route.replaceAll('/','_'));}
  assert.deepEqual(errors,[]);assert.deepEqual(failedResponses,[]);assert.deepEqual(blockedExternal,[]);
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,screenStates:layouts.length,journeyRuns:journeys.length,layouts,journeys,smallMobile:4,errors,failedResponses,externalNavigationPerformed:false},null,2));console.log(JSON.stringify({pass:true,screenStates:layouts.length,journeyRuns:journeys.length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
