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
const output = path.join(app, 'reports/integrated-release-36.9/editorial/browser');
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

  const cohort=JSON.parse(fs.readFileSync(path.join(app,'research/evergreen-36.8a/cohort.json'),'utf8')).pages;
  for(const width of [1440,390,320])for(const theme of ['light','dark'])for(const page of cohort){
    await show(page.url,width,theme);
    await evaluate(`Promise.all(Array.from(document.images).map(i=>{i.loading='eager';return i.decode().catch(()=>null)}))`);
    const state=await evaluate(`({h1:document.querySelectorAll('h1').length,overflow:document.documentElement.scrollWidth>innerWidth+1,brokenImages:Array.from(document.images).filter(i=>(i.currentSrc||i.getAttribute('src'))&&(!i.complete||!i.naturalWidth)).map(i=>i.src),heroFit:getComputedStyle(document.querySelector('.pt-guide__hero-media img')).objectFit,illustrations:document.querySelectorAll('figure img[src*="evergreen-36.8a"]').length,canonical:document.querySelector('link[rel=canonical]').href,figures:Array.from(document.querySelectorAll('figure img[src*="evergreen-36.8a"]')).map(i=>({width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height,naturalWidth:i.naturalWidth,naturalHeight:i.naturalHeight}))})`);
    layouts.push({route:page.url,width,theme,...state});
    assert.equal(state.heroFit,'contain');assert.equal(state.h1,1,page.url+' H1');assert.equal(state.overflow,false,page.url+' overflow '+width);assert.deepEqual(state.brokenImages,[],page.url);assert.equal(state.illustrations,1);assert.equal(state.canonical,'https://pfotentechnik.de'+page.url);
    if((width===1440||width===390)&&theme==='light'||width===320&&theme==='dark'&&['glas','pumpe','strom','kosten'].includes(page.hero.split('/').at(-1).split('-')[0])){
      await shot(page.slug+'-'+width+'-'+theme+'-hero');
      if(width===390){await evaluate(`document.querySelector('.pt-guide__hero-media').scrollIntoView({block:'center',behavior:'instant'})`);await shot(page.slug+'-'+width+'-'+theme+'-hero-image');}
      await evaluate(`document.querySelector('figure img[src*="evergreen-36.8a"]').scrollIntoView({block:'center',behavior:'instant'})`);
      await shot(page.slug+'-'+width+'-'+theme+'-diagram');
    }
  }
  const tools=[['/futtermenge-katze/','mixed',{energy:240,wet:80,dry:400,wetShare:60,treats:20},'165,0 g'],['/welche-portionsgroesse-ist-richtig/','portion',{samples:'8; 7; 8; 9; 8; 8; 7; 8; 9; 8',target:50},'48,00 g'],['/katzentrinkbrunnen-stromverbrauch/','power',{watts:2,hours:24,rate:.35},'6,13 €'],['/automatische-katzentoilette-laufende-kosten/','ownership',{purchase:500},'Teilsumme 500,00 €']];
  for(const width of [1440,390,320])for(const theme of ['light','dark'])for(const [route,kind,values,expected]of tools){
    await show(route,width,theme,`document.querySelector('[data-tool-ready]')`);
    await evaluate(`(()=>{const root=document.querySelector('[data-editorial-tool]');for(const [key,value]of Object.entries(${JSON.stringify(values)}))root.querySelector('[data-input="'+key+'"]').value=String(value);root.querySelector('button[type=submit]').click();root.scrollIntoView({block:'start',behavior:'instant'});})()`);
    const result=await evaluate(`document.querySelector('[data-result]').textContent`);assert.ok(result.includes(expected),kind+': '+result);assert.equal(await evaluate(`document.documentElement.scrollWidth>innerWidth+1`),false);
    await shot('tool-'+kind+'-'+width+'-'+theme);checks.push({kind,width,theme,result});
    await evaluate(`document.querySelector('[data-editorial-tool] button[type=reset]').click()`);assert.match(await evaluate(`document.querySelector('[data-result]').textContent`),/gelöscht/);
  }
  for(const route of ['/katzentrinkbrunnen-pumpe-laeuft-nicht/','/futterautomat-gibt-kein-futter-aus/']){await show(route,390,'light');const n=await evaluate(`(()=>{const q=document.querySelector('article details')??document.querySelector('details');q.open=true;return q.open})()`);assert.equal(n,true);await evaluate(`document.querySelector('article details').scrollIntoView({block:'center',behavior:'instant'})`);await shot(route.split('/')[1]+'-decision-tree');}
  for(const [route,kind]of tools){await send('Emulation.setScriptExecutionDisabled',{value:true});await show(route,390,'light');assert.equal(await evaluate(`document.querySelector('[data-editorial-tool] fieldset').disabled`),true);assert.ok(await evaluate(`document.querySelector('[data-editorial-tool] noscript').textContent.length>0`));await send('Emulation.setScriptExecutionDisabled',{value:false});}
  assert.deepEqual(errors,[]);assert.deepEqual(failedResponses,[]);
  const result={pass:true,articleStates:layouts.length,toolStates:checks.length,layouts,checks,freshNoJavaScript:4,nativeDecisionTrees:2,errors,failedResponses,blockedExternal:[...new Set(blockedExternal)],postRequests:requests.filter(r=>r.method!=='GET')};
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({pass:true,articleStates:layouts.length,toolStates:checks.length,freshNoJavaScript:4}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
