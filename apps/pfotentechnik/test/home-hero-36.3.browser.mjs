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
const output = path.join(app, 'reports/comparison-finalization-36.3', 'home-hero-'+stage);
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

  await send('Page.addScriptToEvaluateOnNewDocument',{source:`window.__qaCLS=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.__qaCLS+=e.value}).observe({type:'layout-shift',buffered:true});`});
  const axe=fs.readFileSync('/private/tmp/pt3621-lab/node_modules/axe-core/axe.min.js','utf8'),snapshots=[],accessibility=[];
  for(const width of [320,375,390,430,768,1024,1440,1920])for(const theme of ['light','dark']){
    const height=({320:740,375:812,390:844,430:932,768:1024,1024:768,1440:900,1920:1080})[width];
    await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<768});
    await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});
    await send('Page.navigate',{url:base+'/'});await until(`document.readyState==='complete'&&!!document.querySelector('.pt-home__hero')`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)}`);await sleep(180);
    const row=await evaluate(`(()=>{const hero=document.querySelector('.pt-home__hero'),header=document.querySelector('[data-site-header]'),image=hero.querySelector('img'),content=hero.querySelector('.pt-home__hero-content'),next=document.querySelector('#alltag'),r=e=>{const b=e.getBoundingClientRect();return{x:b.x,y:b.y,width:b.width,height:b.height,bottom:b.bottom,right:b.right}};return{width:innerWidth,viewportHeight:innerHeight,scrollWidth:document.documentElement.scrollWidth,theme:document.documentElement.dataset.theme,header:r(header),hero:r(hero),content:r(content),next:r(next),h1:hero.querySelector('h1').textContent,radius:getComputedStyle(hero).borderRadius,objectPosition:getComputedStyle(image).objectPosition,image:{src:new URL(image.currentSrc).pathname,naturalWidth:image.naturalWidth,priority:image.fetchPriority,loading:image.loading},cls:window.__qaCLS,heading:r(hero.querySelector('h1')),copy:r(hero.querySelector('.pt-home__hero-copy')),signals:r(hero.querySelector('.pt-home__hero-signals')),actions:[...hero.querySelectorAll('a')].map(a=>({text:a.textContent.trim(),href:a.getAttribute('href'),rect:r(a)}))}})()`);
    snapshots.push(row);assert.ok(row.scrollWidth<=width+1,'Hero page overflow '+width);
    if(stage!=='before'){assert.ok(Math.abs(row.hero.x)<1&&Math.abs(row.hero.width-width)<1,'Hero not full bleed '+width);assert.ok(Math.abs(row.hero.y-row.header.bottom)<1,'Gap above hero '+width);assert.equal(row.radius,'0px');assert.ok(Math.abs(row.content.x-row.next.x)<1,'Hero content and following section do not align '+width);assert.ok(row.next.x>=15&&row.next.width<width,'Following content lost containment');assert.equal(row.image.priority,'high');assert.equal(row.actions.length,2);assert.deepEqual(row.actions.map(a=>[a.text,a.href]),[['Passende Technik finden','#alltag'],['Produkte vergleichen','/vergleiche/']]);assert.equal(row.h1,'Unabhängige Orientierung für smarte Haustiertechnik');if(width<=430)assert.ok(row.next.y<height,'Next section not visible '+width);}
    await send('Page.bringToFront');const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(path.join(output,`${width}-${theme}.png`),Buffer.from(shot.data,'base64'));
    if([320,375,390,430,768,1024,1440,1920].includes(width)){await evaluate(axe);const a=await evaluate(`axe.run({include:[['.pt-home__hero'],['[data-site-header]']]},{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22a','wcag22aa']}}).then(r=>({violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))}))`);accessibility.push({width,theme,...a});}
  }

  const largeText=[];
  if(stage!=='before')for(const theme of ['light','dark']){
    await send('Emulation.setDeviceMetricsOverride',{width:320,height:740,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url:base+'/'});await until(`document.readyState==='complete'`);await evaluate(`document.documentElement.dataset.theme=${JSON.stringify(theme)};for(const e of document.querySelectorAll('.pt-home__hero h1,.pt-home__hero-copy,.pt-home__hero .pt-home__button,.pt-home__hero-signals li'))e.style.setProperty('font-size',(parseFloat(getComputedStyle(e).fontSize)*2)+'px','important')`);
    const row=await evaluate(`(()=>{const hero=document.querySelector('.pt-home__hero'),box=hero.getBoundingClientRect(),last=hero.querySelector('.pt-home__hero-signals').getBoundingClientRect();return{scrollWidth:document.documentElement.scrollWidth,heroHeight:box.height,lastBottom:last.bottom,heroBottom:box.bottom,contentInside:last.bottom<=box.bottom+1}})()`);assert.ok(row.scrollWidth<=321,'Hero text at 200% overflows');assert.ok(row.contentInside,'Hero text at 200% is clipped');largeText.push({theme,...row});await send('Page.bringToFront');const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:320,height:Math.ceil(row.heroBottom),scale:1}});fs.writeFileSync(path.join(output,'320-text-200-'+theme+'.png'),Buffer.from(shot.data,'base64'));
  }
  const pass=errors.length===0&&failedResponses.length===0&&accessibility.every(r=>!r.violations.length);
  fs.writeFileSync(path.join(output,'results.json'),JSON.stringify({pass:stage==='before'?null:pass,stage,snapshots,accessibility,errors,failedResponses,largeText},null,2)+'\n');if(stage!=='before')assert.equal(pass,true,JSON.stringify(accessibility.filter(r=>r.violations.length)));
  console.log(JSON.stringify({stage,views:snapshots.length,violations:accessibility.flatMap(r=>r.violations).length}));
}finally{if(ws)ws.close();const ended=new Promise(r=>chrome.once('exit',r));chrome.kill();await ended;await new Promise(r=>server.close(r));fs.rmSync(profile,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
