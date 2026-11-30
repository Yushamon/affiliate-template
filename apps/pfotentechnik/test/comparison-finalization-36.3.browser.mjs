// Explicit local acceptance: installed Chrome in headless mode; no visible window,
// no Google API, no admin service, no external navigation or form submission.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
const app = new URL('../', import.meta.url).pathname;
const stage=process.env.PT_PREMIUM_STAGE||'final';
const buildRoot=stage==='before'?'/private/tmp/pt3621-before-dist':path.join(app,'dist');
const output = path.join(app, 'reports/comparison-finalization-36.3', process.env.PT_PREMIUM_OUTPUT_STAGE||stage);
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
  const pilot='/vergleiche/beste-futterautomaten-fuer-katzen/';
  await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__qaCLS=0;new PerformanceObserver(list=>{for(let e of list.getEntries())if(!e.hadRecentInput)window.__qaCLS+=e.value}).observe({type:'layout-shift',buffered:true});`});
  const axe=fs.readFileSync('/private/tmp/pt3621-lab/node_modules/axe-core/axe.min.js','utf8');
  const snapshots=[],accessibility=[];
  for(const width of (process.env.PT_PREMIUM_QUICK?[375,1440]:[320,375,390,430,768,1024,1440,1920]))for(const theme of ['light','dark']){
    await send('Emulation.setDeviceMetricsOverride',{width,height:({320:740,375:812,390:844,430:932,768:1024,1024:768,1440:900,1920:1080})[width]||900,deviceScaleFactor:1,mobile:width<768});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});
    await send('Page.navigate',{url:base+pilot});await until(`document.readyState==='complete' && !!document.querySelector('[data-market-ready]')`);
    await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);if(process.env.PT_PREMIUM_DIRECTION){const css=fs.readFileSync(path.join(app,'reports/premium-comparison-36.2.1/directions',process.env.PT_PREMIUM_DIRECTION+'.css'),'utf8');await evaluate(`(()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(css)};document.head.append(s);window.dispatchEvent(new Event('resize'))})()`);}await sleep(180);
    const snapshot=await evaluate(`(()=>{let p=performance.getEntriesByType('navigation')[0],c=document.querySelector('[data-market-card]');return {width:innerWidth,scrollWidth:document.documentElement.scrollWidth,cardTop:c.getBoundingClientRect().top,titleTop:c.querySelector('h2').getBoundingClientRect().top,cardHeight:c.getBoundingClientRect().height,headerHeight:document.querySelector('[data-site-header]').getBoundingClientRect().height,navOverlap:innerWidth>=1024&&document.querySelector('.brand-lockup').getBoundingClientRect().right>document.querySelector('.main-nav-v2').getBoundingClientRect().left,navWrap:innerWidth>=1024&&new Set(Array.from(document.querySelectorAll('.main-nav-v2__desktop> a,.main-nav-v2__desktop> details')).map(e=>Math.round(e.getBoundingClientRect().top))).size>1,buyTop:c.querySelector('.market-card__buy').getBoundingClientRect().top,buyBottom:c.querySelector('.market-card__buy').getBoundingClientRect().bottom,viewportHeight:innerHeight,cls:window.__qaCLS,loadMs:p.loadEventEnd,htmlBytes:p.decodedBodySize,resources:performance.getEntriesByType('resource').filter(r=>r.name.startsWith(location.origin)).map(r=>({url:new URL(r.name).pathname,bytes:r.decodedBodySize,transfer:r.transferSize,type:r.initiatorType})),imageBoxes:[...document.querySelectorAll('[data-market-card] img')].map(i=>({naturalWidth:i.naturalWidth,width:i.getBoundingClientRect().width,loading:i.loading}))}})()`);
    assert.ok(snapshot.scrollWidth<=width+1,'Overflow '+width);assert.equal(snapshot.navOverlap,false,'Navigation overlaps logo '+width);assert.equal(snapshot.navWrap,false,'Navigation wraps '+width);snapshot.theme=theme;snapshots.push(snapshot);
    if(stage!=='before'){assert.ok(snapshot.cardTop<650,'Product list starts too late '+width+': '+snapshot.cardTop);assert.equal(await evaluate(`document.querySelectorAll('[data-premium-comparison] [data-product-picker]:checked').length`),0);}
    await send('Page.bringToFront');
    const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,`${width}-${theme}.png`),Buffer.from(shot.data,'base64'));
    if([375,768,1440].includes(width)){
      await evaluate(axe);const a=await evaluate(`axe.run({include:[['[data-market]'],['[data-site-header]']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}}).then(r=>({violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),passes:r.passes.length,incomplete:r.incomplete.map(v=>v.id)}))`);accessibility.push({width,theme,...a});
    }
  }
  fs.writeFileSync(path.join(output,'views.json'),JSON.stringify({stage,snapshots,accessibility},null,2)+'\n');
  if(stage==='before'){const times=await evaluate(`new Promise(async resolve=>{const e=document.querySelector('[data-market-form] [name=food]'),samples=[];for(let i=0;i<10;i++){const start=performance.now();e.value=i%2?'':'wet';e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(requestAnimationFrame);samples.push(performance.now()-start)}resolve(samples)})`);fs.writeFileSync(path.join(output,'filter-timing.json'),JSON.stringify(times));}
  const interactionTimes=[],stateChecks=[];
  if(stage!=='before'&&!process.env.PT_PREMIUM_VISUAL_ONLY){
    const show=async(width=375,theme='light')=>{await send('Emulation.setDeviceMetricsOverride',{width,height:({320:740,375:812,390:844,430:932,768:1024,1024:768,1440:900,1920:1080})[width]||900,deviceScaleFactor:1,mobile:width<768});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});await send('Page.navigate',{url:base+pilot});await until(`document.readyState==='complete' && !!document.querySelector('[data-market-ready]')`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);};
    const shot=async name=>{await send('Page.bringToFront');const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));};
    const click=async selector=>{const xy=await evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing control');e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})()`);await send('Input.dispatchMouseEvent',{type:'mousePressed',...xy,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',...xy,button:'left',clickCount:1});await sleep(60);};
    const quick=async(key,value)=>{const start=performance.now();await click(`[data-quick-key="${key}"][data-quick-value="${value}"]`);interactionTimes.push(performance.now()-start-60);};
    const shown=()=>evaluate(`Array.from(document.querySelectorAll('[data-market-card]:not([hidden])')).map(c=>c.dataset.slug)`);
    const esc=async()=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await sleep(50);};
    const scan=async name=>{await evaluate(axe);const a=await evaluate(`axe.run({include:[['[data-market]'],['[data-site-header]']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}}).then(r=>({violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),passes:r.passes.length}))`);accessibility.push({state:name,...a});};
    const restore=async(values)=>evaluate(`(()=>{const form=document.querySelector('[data-market-form]');for(const [key,value]of Object.entries(${JSON.stringify(values)})){const e=form.elements.namedItem(key);if(e instanceof RadioNodeList)e.value=value;else if(e.type==='checkbox')e.checked=value==='yes';else{if(value&&!Array.from(e.options).some(o=>o.value===value)){const option=document.createElement('option');option.value=value;option.textContent=value;option.dataset.optionKey=key;option.dataset.optionValue=value;e.append(option);}e.value=value;}}form.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    const reset=async()=>{await evaluate(`document.querySelector('[data-market-form]').reset()`);await until(`document.querySelectorAll('[data-market-card]:not([hidden])').length===12`);};
    for (const theme of ['light','dark']) {
      await show(375,theme);await click('[data-nav-toggle]');
      assert.equal(await evaluate(`document.querySelector('[data-nav-toggle]').getAttribute('aria-expanded')`),'true');
      assert.equal(await evaluate(`!!document.activeElement.closest('.main-nav-v2__mobile')`),true);
      await sleep(180);await shot('mobile-navigation-'+theme);await scan('mobile-navigation-'+theme);
      await esc();assert.equal(await evaluate(`document.activeElement.matches('[data-nav-toggle]')`),true);
      await show(1440,theme);await click('[data-desktop-menu] summary');
      assert.equal(await evaluate(`document.querySelector('[data-desktop-menu]').open`),true);
      await sleep(180);await shot('desktop-navigation-'+theme);await scan('desktop-navigation-'+theme);
      await esc();assert.equal(await evaluate(`document.activeElement.matches('[data-desktop-menu] summary')`),true);
    }
    stateChecks.push('mobile-and-desktop-navigation-keyboard-focus-escape-and-menus');
    for(const width of [390,1440])for(const theme of ['light','dark']){
      await show(width,theme);await send('Page.navigate',{url:base+'/ratgeber/technikgeschenke-haustiere/?tier=both&ziel=connection&budget=open'});await until(`document.readyState==='complete'&&document.querySelector('[data-gift-guide]')?.dataset.enhanced==='true'`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
      assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-gift-matches] [data-gift-card]')).every(card=>{const p=JSON.parse(document.querySelector('[data-gift-catalog]').textContent).find(p=>p.slug===card.dataset.giftCard),score=card.querySelector('[data-editorial-score]');return p.score==null?!score:score&&Number(score.dataset.editorialScore)===p.score})`),true);
      assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),true);
      await evaluate(`document.querySelector('[data-gift-matches]').scrollIntoView({block:'start',behavior:'instant'})`);await evaluate(`Promise.all(document.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{})))`);await shot('gift-rating-'+width+'-'+theme);
      await evaluate(axe);const a=await evaluate(`axe.run({include:[['.gift-card__rating']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}}).then(r=>({violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}))`);accessibility.push({state:'dynamic-gift-ratings',width,theme,...a});
    }
    stateChecks.push('dynamic-gift-finder-reuses-ssr-widget-and-original-score-without-runtime-errors');

    for(const route of ['/', '/produkt/petlibro-granary-wifi-feeder/', '/futterautomat-katze/', '/vergleiche/beste-gps-tracker-fuer-katzen/'])for(const width of [375,390,1440])for(const theme of ['light','dark']){
      await show(width,theme);await send('Page.navigate',{url:base+route});await until(`document.readyState==='complete'&&!!document.querySelector('[data-site-header]')`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);await sleep(120);
      assert.equal(await evaluate(`document.documentElement.scrollWidth<=innerWidth+1`),true,'Global page overflow '+route);
      await shot('global-'+(route.split('/').filter(Boolean).pop()||'home')+'-'+width+'-'+theme);
      if(await evaluate(`!!document.querySelector('.pt-score')`)){await evaluate(`document.querySelector('.pt-score').scrollIntoView({block:'center',behavior:'instant'})`);await shot('global-rating-'+(route.split('/').filter(Boolean).pop()||'home')+'-'+width+'-'+theme);}
      await evaluate(axe);const a=await evaluate(`axe.run({include:[['[data-site-header], .pt-score']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}}).then(r=>({violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}))`);accessibility.push({state:'global-header-'+route,width,theme,...a});
    }

    await show(1440);assert.ok(await evaluate(`document.querySelector('[data-site-header]').getBoundingClientRect().height<=80`));
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-market-card]')).every(c=>c.querySelector('.market-card__image').getAttribute('href')===c.querySelector('h2 a').getAttribute('href'))`),true);
    assert.equal(await evaluate(`new Set(Array.from(document.querySelectorAll('[data-market-card]')).map(c=>Array.from(c.querySelectorAll('.market-card__features dt')).slice(0,5).map(d=>d.textContent).join('|'))).size`),1);
    stateChecks.push('consistent-five-feature-slots-and-real-product-title-image-links');
    assert.equal(await evaluate(`document.querySelector('link[data-market-image-preload]').getAttribute('imagesrcset')===document.querySelector('[data-market-card] img').getAttribute('srcset')`),true);
    const scoreData=await evaluate(`JSON.parse(document.querySelector('[data-market-data]').textContent)`);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-market-card]')).every(c=>{const p=JSON.parse(document.querySelector('[data-market-data]').textContent).find(p=>p.slug===c.dataset.slug),s=c.querySelector('[data-editorial-score]');return p.score==null?!s:!!s&&Number(s.dataset.editorialScore)===p.score&&!s.closest('details')})`),true);
    assert.equal(await evaluate(`document.querySelector('[data-sort-value=fit]').hidden`),true);
    await click('[data-sort-menu] summary');await click('[data-sort-value=score]');let ordered=await shown();let scores=ordered.map(slug=>scoreData.find(p=>p.slug===slug).score);assert.deepEqual(scores.filter(v=>v!=null),scores.filter(v=>v!=null).sort((a,b)=>b-a));await shot('desktop-best-rating');
    await click('[data-sort-menu] summary');await click('[data-sort-value="price-desc"]');ordered=await shown();let amounts=ordered.map(slug=>scoreData.find(p=>p.slug===slug).purchase);assert.deepEqual(amounts.filter(v=>v!=null),amounts.filter(v=>v!=null).sort((a,b)=>b-a));assert.equal(amounts.at(-1),null);await shot('desktop-highest-price');
    stateChecks.push('visible-original-editorial-scores-independent-of-offers-and-correct-score-price-desc-sorts');

    for(const selector of ['[data-market-card] h2 a','[data-market-card] .market-card__image']){
      await show(1440);await click(selector);await until(`location.pathname==='/produkt/petlibro-granary-wifi-feeder/'&&document.readyState==='complete'`);
      assert.equal(await evaluate(`document.querySelector('link[rel=canonical]').href`),'https://pfotentechnik.de/produkt/petlibro-granary-wifi-feeder/');
    }
    stateChecks.push('title-and-image-actually-navigate-to-canonical-product-not-merchant');

    await show();assert.equal((await shown()).length,12);assert.equal(await evaluate(`document.querySelector('[data-filter-dialog]').open`),false);stateChecks.push('mobile-initial-results-and-closed-panel');
    assert.equal(await evaluate(`document.querySelector('[data-quick-key=food][data-quick-value=dry]').hidden`),true);assert.equal(await evaluate(`document.querySelector('[data-quick-key=camera]').hidden`),true);
    assert.equal(await evaluate(`Array.from(document.querySelectorAll('[data-quick-key]:not([hidden])')).every(e=>Number(e.querySelector('[data-quick-count]').textContent)>=2)`),true);stateChecks.push('singleton-and-unchanged-facets-hidden-on-all-surfaces');
    await quick('food','wet');assert.deepEqual((await shown()).sort(),['cat-mate-c300','surefeed-microchip-pet-feeder-connect']);assert.equal(await evaluate(`document.querySelector('[data-quick-key=identification]').hidden`),true);await shot('wet-food-two-models');stateChecks.push('dynamic-intersection-hides-singleton-next-option');
    await restore({identification:'yes'});assert.deepEqual(await shown(),['surefeed-microchip-pet-feeder-connect']);assert.equal(await evaluate(`document.querySelector('[data-quick-key=identification]').hidden`),false);await shot('restored-single-result-no-price');stateChecks.push('restored-singleton-active-filters-remain-visible');
    await click('[data-open-filters]');assert.equal(await evaluate(`document.querySelector('[data-filter-dialog]').open`),true);assert.equal(await evaluate(`document.body.style.overflow`),'hidden');await shot('mobile-filter-panel');await scan('open-filter-panel');
    for(let i=0;i<18;i++){await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});assert.equal(await evaluate(`document.querySelector('[data-filter-dialog]').contains(document.activeElement)`),true);}stateChecks.push('native-dialog-tab-trap');
    await esc();assert.equal(await evaluate(`document.querySelector('[data-filter-dialog]').open`),false);assert.equal(await evaluate(`document.activeElement.matches('[data-open-filters]')`),true);assert.equal(await evaluate(`document.body.style.overflow`),'');stateChecks.push('escape-scroll-unlock-and-focus-restoration');
    await restore({camera:'yes'});assert.equal((await shown()).length,0);assert.equal(await evaluate(`document.querySelector('[data-quick-key=camera]').hidden`),false);await shot('zero-results-restored-state');assert.match(await evaluate(`document.querySelector('[data-empty-description]').textContent`),/Nassfutter/);stateChecks.push('restored-zero-state-owns-its-constraints-without-silent-relaxation');
    await click('[data-relax=camera]');assert.equal((await shown()).length,1);assert.equal(await evaluate(`document.querySelector('input[name=food]:checked').value`),'wet');stateChecks.push('recovery-action-may-intentionally-restore-one-match');
    await click('[data-market-card]:not([hidden]) [data-market-why] summary');await shot('why-device-open');await scan('why-device-open');stateChecks.push('editorial-why-and-cost-limits-remain-accessible');
    await reset();await quick('food','wet');await click('[data-open-filters]');await evaluate(`document.querySelector('[data-preference-group]').open=true`);await click('[name=preferWithoutApp]');assert.equal((await shown()).length,2);assert.equal((await shown())[0],'cat-mate-c300');await click('[data-apply-filters]');await shot('wish-sorting-keeps-two-models');stateChecks.push('useful-singleton-preference-only-sorts-without-filtering');
    await reset();await click('[data-open-filters]');await restore({minPrice:'200',budget:'100'});assert.equal(await evaluate(`document.querySelector('[data-filter-error]').hidden`),false);stateChecks.push('restored-invalid-price-range-announced');
    await restore({minPrice:'109.99',budget:'119.99'});assert.equal((await shown()).length,2);await click('[data-apply-filters]');await shot('two-priced-results');stateChecks.push('same-central-rule-price-options-and-unknown-price-exclusion');
    await reset();await click('[data-sort-menu] summary');await shot('mobile-sort-menu');await click('[data-sort-value=price]');assert.match(await evaluate(`document.querySelector('[data-sort-current]').textContent`),/Gerätepreis/);assert.equal((await shown())[0],'petlibro-air-automatic-feeder');stateChecks.push('untruncated-sort-menu-and-unknown-prices-last');
    await reset();await click('[data-market-compare="petlibro-granary-wifi-feeder"]');await click('[data-market-compare="petlibro-granary-2-vision"]');assert.equal(await evaluate(`document.querySelectorAll('[data-premium-comparison] [data-product-picker]:checked').length`),2);await shot('mobile-comparison-selection');stateChecks.push('selection-includes-added-catalog-model-and-existing-component');
    await click('[data-open-comparison]');assert.equal(await evaluate(`document.querySelector('[data-comparison-dialog]').open`),true);await sleep(180);await shot('mobile-detail-comparison');await scan('open-detail-comparison');
    await click('[data-premium-comparison] [data-differences-only]');const sameVisible=await evaluate(`Array.from(document.querySelectorAll('[data-premium-comparison] [data-comparison-row]:not([hidden])')).filter(r=>new Set(Array.from(r.querySelectorAll('[data-product-panel]:not([hidden])')).map(e=>e.textContent.trim().replace(/\s+/g,' '))).size<=1).length`);assert.equal(sameVisible,0);stateChecks.push('differences-based-on-actually-selected-products');await esc();assert.equal(await evaluate(`document.activeElement.matches('[data-open-comparison]')`),true);
    await click('[data-tray-products] button');assert.equal(await evaluate(`document.querySelector('[data-open-comparison]').disabled`),true);await click('[data-tray-products] button');assert.equal(await evaluate(`document.querySelector('[data-compare-tray]').hidden`),true);stateChecks.push('remove-comparison-items-and-disable-unavailable-action');
    await show(1440);await quick('identification','yes');await shot('desktop-multiple-active');await click('[data-market-compare="petlibro-one-rfid-smart-feeder"]');await reset();await click('[data-market-compare="petlibro-granary-wifi-feeder"]');await shot('desktop-comparison-selection');await click('[data-open-comparison]');await sleep(180);await shot('desktop-detail-comparison');await esc();
    await show(320,'dark');await evaluate(`document.documentElement.removeAttribute('data-theme')`);assert.equal(await evaluate(`getComputedStyle(document.body).backgroundColor`),'rgb(12, 17, 23)');await shot('os-dark-without-theme-script');stateChecks.push('os-dark-palette-without-runtime-theme-attribute');await quick('food','wet');await click('[data-open-filters]');await shot('320-dark-filter-panel');await scan('320-dark-open-filter-panel');await esc();
    await show(375);const duration=await evaluate(`new Promise(async resolve=>{const e=document.querySelector('input[name=backup]'),samples=[];for(let i=0;i<10;i++){const start=performance.now();e.checked=!e.checked;e.dispatchEvent(new Event('input',{bubbles:true}));await new Promise(requestAnimationFrame);samples.push(performance.now()-start)}resolve(samples)})`);stateChecks.push('ten-filter-reaction-measurements');
    await send('Fetch.disable');await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.reload');await until(`document.readyState==='complete'`);assert.equal(await evaluate(`document.querySelectorAll('[data-market-card]').length`),12);assert.equal(await evaluate(`document.querySelectorAll('[data-market-card][hidden]').length`),0);assert.equal(await evaluate(`getComputedStyle(document.querySelector('[data-main-navigation]')).visibility`),'visible');await shot('mobile-no-javascript');await send('Emulation.setScriptExecutionDisabled',{value:false});stateChecks.push('no-javascript-cards-editorial-and-offers-preserved');
    fs.writeFileSync(path.join(output,'interaction.json'),JSON.stringify({pass:true,stateChecks,frameResponseMilliseconds:duration,cdpInteractionRoundTripMilliseconds:interactionTimes,unavailableRealDataStates:['complete ownership costs','multiple eligible offers for one model','missing original product image'],note:'No model data invented to manufacture screenshots.'},null,2)+'\n');
  }
  fs.writeFileSync(path.join(output,'accessibility.json'),JSON.stringify(accessibility,null,2)+'\n');
  if(stage!=='before'){assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(failedResponses.length,0,JSON.stringify(failedResponses));for(const scan of accessibility)assert.equal(scan.violations.length,0,JSON.stringify(scan));}
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,stage,checks,stateChecks,snapshots,accessibility,errors,failedResponses,blockedExternal},null,2)+'\n');
  console.log(JSON.stringify({stage,views:snapshots.length,axeViolations:accessibility.reduce((s,r)=>s+r.violations.length,0),runtimeErrors:errors.length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
