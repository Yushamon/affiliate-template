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
const output = path.join(app, 'reports/comparison-finalization-36.3', '../gps-platform-36.5.2/browser');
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



  const states=[],widths=[320,360,390,430,768,1024,1280,1440,1920];
  const rect=selector=>evaluate(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}})()`);
  const overlap=(a,b)=>a.x<b.right-.5&&a.right>b.x+.5&&a.y<b.bottom-.5&&a.bottom>b.y+.5;
  const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(r.data,'base64'));};
  const show=async(width,theme)=>{await send('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:900,deviceScaleFactor:1,mobile:width<768});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});await send('Page.navigate',{url:base+'/vergleiche/beste-gps-tracker-fuer-hunde/'});await until(`!!document.querySelector('[data-market-ready]')`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);await sleep(60);};
  for(const width of widths){let light;
   for(const theme of ['light','dark']){
    await show(width,theme);
    const period=await rect('.gps-period'),options=await rect('.gps-options>summary'),price=await rect('[data-market-card] .market-card__price'),buy=await rect('[data-market-card] .market-card__buy');
    assert.equal(overlap(period,options),false,`${width} ${theme} period overlap`);assert.equal(overlap(price,buy),false,`${width} price overlap`);
    const state=await evaluate(`(()=>{const c=document.querySelector('[data-market-card]'),r=c.getBoundingClientRect(),i=c.querySelector('.market-card__image').getBoundingClientRect(),b=c.querySelector('.market-card__buy').getBoundingClientRect(),f=getComputedStyle(c.querySelector('.market-card__features'));return{overflow:document.documentElement.scrollWidth>innerWidth+1,cardTop:r.top,cardHeight:r.height,cardWidth:r.width,imageWidth:i.width,imageHeight:i.height,buyX:b.x,buyY:b.y,buyWidth:b.width,featureColumns:f.gridTemplateColumns,visibleButtons:[...document.querySelectorAll('.gps-period label,.gps-options>summary')].every(e=>{const r=e.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth+1&&r.height>=43&&e.scrollWidth<=e.clientWidth+1})}})()`);
    assert.equal(state.overflow,false);assert.equal(state.visibleButtons,true,`${width} clipped control`);
    assert.equal(await evaluate(`[...document.querySelectorAll('.market-card__name h2>a,.market-card__name .pt-score__identity')].every(e=>!e.closest('[data-market-card]')||e.closest('[data-market-card]').hidden||e.getBoundingClientRect().height>=23.9)`),true,`${width} undersized identity link`);
    if(light)assert.equal(light.featureColumns,state.featureColumns,`${width} theme changed technical columns`);
    if(light)for(const k of ['cardHeight','cardWidth','imageWidth','imageHeight','buyX','buyY','buyWidth'])assert.ok(Math.abs(light[k]-state[k])<1.1,`${width} theme changed ${k}`);else light=state;
    await shot(`${width}-${theme}-closed`);
    await evaluate(`document.querySelector('[data-card-disclosure^="tariffs-"]').click()`);assert.equal(await evaluate(`document.querySelector('.gps-cost__details').open`),true);
    const details=await rect('.gps-cost__details'),card=await rect('[data-market-card]');assert.ok(details.x>=card.x-1&&details.right<=card.right+1);assert.ok(details.width>=card.width*.85);
    const openGeometry=await rect('.gps-cost__details');await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme==='light'?'dark':'light')}`);const toggledGeometry=await rect('.gps-cost__details');assert.ok(Math.abs(openGeometry.width-toggledGeometry.width)<1&&Math.abs(openGeometry.height-toggledGeometry.height)<1,`${width} live theme changed open tariff geometry`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);
    const rows=await evaluate(`[...document.querySelectorAll('[data-market-card]:first-child [data-cost-row]:not([hidden])')].map(e=>{const r=e.getBoundingClientRect(),d=e.querySelector('dd').getBoundingClientRect();return{key:e.dataset.costRow,inside:d.x>=r.x-1&&d.right<=r.right+1}})`);assert.ok(rows.every(r=>r.inside),JSON.stringify({width,rows}));
    await evaluate(`document.querySelector('[data-gps-plan]').focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
    await evaluate(`document.querySelector('.gps-cost__details').scrollIntoView({block:'start',behavior:'instant'})`);
    const focusSafe=await evaluate(`(()=>{const e=document.querySelector('[data-gps-plan]'),h=document.querySelector('[data-site-header]');e.focus();const r=e.getBoundingClientRect();return !h||!['sticky','fixed'].includes(getComputedStyle(h).position)||r.top>=h.getBoundingClientRect().bottom-1})()`);assert.equal(focusSafe,true,`${width} header covers focused tariff`);
    await shot(`${width}-${theme}-tariffs`);
    await evaluate(`(()=>{const e=document.querySelector('[data-gps-plan]');e.value='2';e.dispatchEvent(new Event('change',{bubbles:true}));const y=document.querySelector('[data-gps-years][value="1"]');y.checked=true;y.dispatchEvent(new Event('change',{bubbles:true}));})()`);
    assert.equal(await evaluate(`document.querySelector('[data-cost-total]').dataset.totalKnown`),'true');
    await evaluate(`document.querySelectorAll('[data-card-disclosure^="tariffs-"]')[1].click()`);assert.equal(await evaluate(`document.querySelectorAll('.gps-cost__details[open]').length`),2);
    await evaluate(`document.querySelector('.gps-options>summary').click()`);assert.equal(await evaluate(`document.querySelector('.gps-options').open`),true);assert.equal(await evaluate(`document.documentElement.scrollWidth>innerWidth+1`),false);
    await evaluate(`document.querySelector('.gps-options>summary').scrollIntoView({block:'center',behavior:'instant'})`);const optionBounds=await rect('.gps-options__panel');assert.ok(optionBounds.x>=-1&&optionBounds.right<=width+1);
    await shot(`${width}-${theme}-cost-options`);
    await evaluate(`(()=>{const e=document.querySelector('[data-gps-renewal]');e.checked=true;e.dispatchEvent(new Event('change',{bubbles:true}));document.querySelector('.gps-options').open=false;const y=document.querySelector('[data-gps-years][value="5"]');y.checked=true;y.dispatchEvent(new Event('change',{bubbles:true}));})()`);assert.match(await evaluate(`document.querySelector('[data-cost-label]').textContent`),/Geschätzte/);
    await evaluate(`(()=>{const f=document.querySelector('[data-market-form]');f.elements.namedItem('weight').value='39';f.elements.namedItem('weight').dispatchEvent(new Event('input',{bubbles:true}));const s=document.querySelector('[data-market-sort]');s.value='total';s.dispatchEvent(new Event('input',{bubbles:true}));})()`);assert.ok(await evaluate(`document.querySelector('[data-active-filters]').textContent.length>0`));
    await evaluate(`document.querySelector('[data-market-form]').reset()`);await sleep(30);
    await evaluate(`document.querySelectorAll('[data-market-compare]')[0].click();document.querySelectorAll('[data-market-compare]')[1].click();document.querySelector('[data-open-comparison]').click()`);assert.equal(await evaluate(`document.querySelector('[data-comparison-dialog]').open`),true);await evaluate(`document.querySelector('[data-close-comparison]').click()`);
    if(width<1280){await evaluate(`document.querySelector('[data-open-filters]').click()`);assert.equal(await evaluate(`document.querySelector('[data-filter-dialog]').open`),true);await evaluate(`document.querySelector('[data-close-filters]').click()`);}
    await evaluate(`(()=>{const b=document.querySelector('[data-card-disclosure^="reasons-"]');b.click();})()`);assert.equal(await evaluate(`document.querySelector('[data-market-why]').open`),true);await evaluate(`document.querySelector('[data-card-disclosure^="reasons-"]').click()`);
    const linkState=await evaluate(`(()=>{const a=document.querySelector('[data-market-card] [data-market-merchant]');return !!a&&a.href.startsWith('https://')&&a.target==='_blank'&&a.rel.includes('sponsored')})()`);assert.equal(linkState,true);
    states.push({width,theme,liveThemeParity:true,merchantLinkValid:linkState,...state,detailsWidth:details.width,rowsInside:true,periodNoOverlap:true,buttonNoOverlap:true,interactivePass:true});
   }
  }
  assert.equal(errors.length,0);assert.equal(failedResponses.length,0);fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,states,errors,failedResponses},null,2)+'\n');console.log(JSON.stringify({pass:true,viewports:widths.length,themedCases:states.length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
