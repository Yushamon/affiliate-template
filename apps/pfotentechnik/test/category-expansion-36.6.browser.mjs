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
const output = path.join(app, 'reports/comparison-finalization-36.3', '../category-expansion-36.6/browser');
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



  const states=[],routes=['beste-trinkbrunnen-fuer-katzen','beste-trinkbrunnen-fuer-hunde','beste-automatische-katzentoiletten','beste-mikrochip-katzenklappen','katzenklappen-mit-app-und-beuteerkennung','beste-haustierkameras'];
  const shot=async(name)=>{console.log('screenshot '+name);const s=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(s.data,'base64'));};
  const show=async(route,width,theme)=>{await send('Emulation.setDeviceMetricsOverride',{width,height:width<768?844:900,deviceScaleFactor:1,mobile:width<768});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});await evaluate(`document.documentElement.dataset.qaStale='true'`);await send('Page.navigate',{url:base+'/vergleiche/'+route+'/'});await until(`document.documentElement&&!document.documentElement.dataset.qaStale&&document.readyState==='complete'&&!!document.querySelector('[data-market-ready]')`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);await sleep(80);};
  for(const route of routes){let light;
   for(const width of [320,390,1440])for(const theme of ['light','dark']){
    await show(route,width,theme);
    const state=await evaluate(`(()=>{const root=document.querySelector('[data-market]'),cards=[...root.querySelectorAll('[data-market-card]')],c=cards[0],r=c.getBoundingClientRect(),b=c.querySelector('.market-card__buy').getBoundingClientRect(),p=c.querySelector('.market-card__price').getBoundingClientRect();return{kind:root.dataset.marketKind,count:cards.length,overflow:document.documentElement.scrollWidth>innerWidth+1,cardTop:r.y,cardHeight:r.height,cardWidth:r.width,ctaBottom:b.bottom,ctaClear:b.top>=p.bottom,score:c.querySelector('.pt-score')?.textContent.trim(),detailsLinks:cards.every(c=>c.querySelector('a[data-market-details][href^="/produkt/"]')),merchantLinks:cards.filter(c=>c.querySelector('[data-market-merchant]')).every(c=>{const a=c.querySelector('[data-market-merchant]');const data=JSON.parse(root.querySelector('[data-market-data]').textContent).find(p=>p.slug===c.dataset.slug),offer=data.offers.find(o=>o.href===a.getAttribute('href'));return a.href.startsWith('https://')&&(!offer?.affiliate||a.rel.includes('sponsored'))&&a.target==='_blank'})}})()`);
    assert.equal(state.overflow,false,route+' closed overflow');assert.equal(state.ctaClear,true,JSON.stringify({route,width,theme,state}));assert.equal(state.detailsLinks,true,JSON.stringify({route,width,theme,state}));assert.equal(state.merchantLinks,true,JSON.stringify({route,width,theme,state}));assert.ok(state.score.includes('/100'));
    if(theme==='light')light=state;else for(const key of ['cardHeight','cardWidth','ctaBottom'])assert.ok(Math.abs(light[key]-state[key])<1.1,route+' theme geometry '+key);
    await shot(`${route}-${width}-${theme}-closed`);
    await evaluate(`document.querySelector('[data-card-disclosure^="category-"]').click()`);assert.equal(await evaluate(`document.querySelector('.category-details').open`),true);
    assert.equal(await evaluate(`(()=>{const c=document.querySelector('[data-market-card]').getBoundingClientRect(),d=document.querySelector('.category-details').getBoundingClientRect();return d.x>=c.x&&d.right<=c.right+1&&d.width>=c.width*.85})()`),true);
    await evaluate(`document.querySelector('.category-details').scrollIntoView({block:'start',behavior:'instant'})`);await shot(`${route}-${width}-${theme}-details`);
    await evaluate(`(()=>{const c=document.querySelector('[data-market-card]');for(const e of c.querySelectorAll('[data-category-cost]')){e.value=e.dataset.categoryCost==='years'?'3':e.dataset.categoryCost==='purchase'?'100':e.dataset.categoryCost==='extras'?'20':'0';e.dispatchEvent(new Event('input',{bubbles:true}));}})()`);
    assert.match(await evaluate(`document.querySelector('[data-category-cost-result]').textContent`),/vollständige Modellrechnung: 120,00/);
    await evaluate(`(()=>{const e=document.querySelector('[data-category-cost=filters]');e.value='';e.dispatchEvent(new Event('input',{bubbles:true}));})()`);assert.match(await evaluate(`document.querySelector('[data-category-cost-result]').textContent`),/Teilsumme.*Offen:/);
    const quick=await evaluate(`(()=>{const q=document.querySelector('[data-quick-key]:not([hidden])');return q?{key:q.dataset.quickKey,count:Number(q.querySelector('[data-quick-count]').textContent)}:null})()`);
    if(quick){assert.ok(quick.count>=2&&quick.count<state.count);await evaluate(`document.querySelector('[data-quick-key]:not([hidden])').click()`);assert.equal(await evaluate(`document.querySelectorAll('[data-market-card]:not([hidden])').length`),quick.count);assert.equal(await evaluate(`document.querySelector('[data-quick-key][aria-pressed=true]').hidden`),false);await evaluate(`document.querySelector('[data-market-form]').reset()`);await sleep(30);}
    const pref=await evaluate(`(()=>{const p=document.querySelector('[data-preference]:not([hidden]) input');if(!p)return false;p.checked=true;p.dispatchEvent(new Event('input',{bubbles:true}));return true})()`);if(pref){assert.equal(await evaluate(`document.querySelector('[data-market-sort]').value`),'fit');assert.equal(await evaluate(`document.querySelectorAll('[data-market-card]:not([hidden])').length`),state.count);await evaluate(`document.querySelector('[data-market-form]').reset()`);await sleep(30);}
    await evaluate(`document.querySelectorAll('[data-market-compare]')[0].click();document.querySelectorAll('[data-market-compare]')[1].click();document.querySelector('[data-open-comparison]').click()`);assert.equal(await evaluate(`document.querySelector('[data-comparison-dialog]').open`),true);await evaluate(`document.querySelector('[data-close-comparison]').click()`);
    assert.equal(await evaluate(`document.documentElement.scrollWidth>innerWidth+1`),false,route+' interaction overflow');states.push({route,width,theme,...state,quickFilter:quick,wishTested:pref,interactions:true});
   }
   await send('Emulation.setScriptExecutionDisabled',{value:true});await send('Page.reload');await until(`document.readyState==='complete'`);assert.equal(await evaluate(`document.querySelectorAll('[data-market-card] a[data-market-details]').length>0`),true);assert.equal(await evaluate(`document.querySelectorAll('[data-market-card] a[data-market-merchant]').length>0`),true);await send('Emulation.setScriptExecutionDisabled',{value:false});
  }
  assert.equal(errors.length,0,JSON.stringify(errors));assert.equal(failedResponses.length,0,JSON.stringify(failedResponses));fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:true,states,withoutJavaScriptRoutes:routes.length,errors,failedResponses},null,2)+'\n');console.log(JSON.stringify({pass:true,cases:states.length,noJs:routes.length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
