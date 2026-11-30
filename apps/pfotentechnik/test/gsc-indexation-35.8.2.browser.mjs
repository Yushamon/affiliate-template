// Explicit acceptance runner, not part of the default node:test glob.
// Real saved baseline for rendering; Fetch interception only for action/error
// tests so this runner cannot send a Google inspection or alter real run data.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import http from 'node:http';
import assert from 'node:assert/strict';
import {spawn,execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const app=fileURLToPath(new URL('../',import.meta.url));
const output=path.join(app,'reports/gsc-indexation-monitoring-35.8.2');fs.mkdirSync(output,{recursive:true});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const api='http://127.0.0.1:4178/api/admin/search/';
const baseline=await(await fetch(api+'indexation')).json();
assert.equal(baseline.summary.total,269);assert.equal(baseline.summary.indexed,69);assert.equal(baseline.summary.notIndexed,200);
const quotaFile=path.join(app,'.search/indexation/quota.json'),quotaBefore=fs.readFileSync(quotaFile,'utf8');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{const route=new URL(req.url,'http://localhost').pathname;const full=path.resolve(app,'dist','.'+decodeURIComponent(route)+(route.endsWith('/')?'index.html':''));if(!full.startsWith(path.join(app,'dist')+path.sep)||!fs.existsSync(full)||!fs.statSync(full).isFile()){res.writeHead(404).end();return}res.setHeader('content-type',mime[path.extname(full)]||'application/octet-stream');fs.createReadStream(full).pipe(res)});
await new Promise((r,j)=>{server.once('error',j);server.listen(4325,'127.0.0.1',r)});
const base='http://127.0.0.1:4325',profile=fs.mkdtempSync(path.join(os.tmpdir(),'pt3582-browser-'));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+profile],{stdio:'ignore'});
let ws,mode='real',actionPoll=0,cancelled=false,navigation=0;const errors=[],failures=[],requests=[],checks=[],screenshots=[],mockedActions=[];
let expectedErrors=false;
const fakeId='00000000-0000-4000-8000-000000000035';
try{
 const active=path.join(profile,'DevToolsActivePort');for(let i=0;i<100&&!fs.existsSync(active);i++)await sleep(100);assert.ok(fs.existsSync(active),'Chrome debugging pipe not ready');
 const port=fs.readFileSync(active,'utf8').split('\n')[0],target=await(await fetch(`http://127.0.0.1:${port}/json/new?about:blank`,{method:'PUT'})).json();ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.addEventListener('open',r,{once:true});ws.addEventListener('error',j,{once:true})});
 let id=0;const pending=new Map();const send=(method,params={})=>new Promise((resolve,reject)=>{const key=++id,timer=setTimeout(()=>{pending.delete(key);reject(Error(method+' timeout'))},30000);pending.set(key,{resolve,reject,timer});ws.send(JSON.stringify({id:key,method,params}))});
 const fulfill=(requestId,value,status=200)=>send('Fetch.fulfillRequest',{requestId,responseCode:status,responseHeaders:[{name:'content-type',value:'application/json'},{name:'access-control-allow-origin',value:base},{name:'access-control-allow-methods',value:'GET,POST,OPTIONS'},{name:'access-control-allow-headers',value:'content-type'}],...(status===204?{}:{body:Buffer.from(JSON.stringify(value)).toString('base64')})});
 ws.addEventListener('message',async event=>{const m=JSON.parse(event.data);const p=pending.get(m.id);if(p){pending.delete(m.id);clearTimeout(p.timer);m.error?p.reject(Error(JSON.stringify(m.error))):p.resolve(m.result);return}
  if(m.method==='Runtime.exceptionThrown')errors.push({expected:expectedErrors,message:m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text});
  if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push({expected:expectedErrors,message:m.params.args.map(a=>a.value||a.description).join(' ')});
  if(m.method==='Network.responseReceived'&&m.params.response.status>=400)failures.push({expected:expectedErrors,status:m.params.response.status,url:m.params.response.url});
  if(m.method==='Network.loadingFailed')failures.push({expected:expectedErrors,error:m.params.errorText});
  if(m.method==='Network.requestWillBeSent')requests.push(m.params.request.url);
  if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params;try{
   const url=new URL(request.url);
   if(request.method==='OPTIONS'){await fulfill(requestId,{},204);return}
   if(mode==='real'){await send('Fetch.continueRequest',{requestId});return}
   if(url.pathname.endsWith('/indexation')){
    if(mode==='offline'){await fulfill(requestId,{error:{message:'Lokaler Admin-Service nicht erreichbar.',nextAction:'Starte npm run seo:admin.'}},503);return}
    const data=structuredClone(baseline);
    if(mode==='empty'){data.rows=[];Object.assign(data.summary,{total:0,successful:0,indexed:0,notIndexed:0,unknown:0,uninspected:0,failed:0,indexedRate:null,partial:false});data.trend=[];data.manualHistory=[];data.removed=[];}
    if(mode==='client-missing'||mode==='token-missing'){data.connection.state=mode;data.connection.lastError=null;data.runs=[];}
    if(mode==='resume')data.runs.unshift({id:fakeId,status:'interrupted',mode:'full',startedAt:new Date().toISOString(),successful:1,planned:269});
    await fulfill(requestId,data);return;
   }
   if(request.method==='POST'&&url.pathname.endsWith('/actions')){const body=JSON.parse(request.postData);assert.ok(['google.inspect','google.test'].includes(body.action));mockedActions.push(body);actionPoll=0;cancelled=false;await fulfill(requestId,{id:fakeId,status:'queued'},202);return}
   if(request.method==='POST'&&url.pathname.endsWith('/cancel')){cancelled=true;await fulfill(requestId,{id:fakeId,status:'cancelled'});return}
   if(url.pathname.endsWith('/actions/'+fakeId)){actionPoll++;await fulfill(requestId,{id:fakeId,status:cancelled?'cancelled':actionPoll<3?'running':'succeeded',progress:{message:actionPoll<3?'Kontrollierte Browser-Testaktion':'Browser-Testaktion beendet',percent:actionPoll<3?50:100,current:actionPoll<3?134:269,total:269,successful:actionPoll<3?134:269,failed:0,elapsedMs:1000,status:actionPoll<3?'running':'complete'},result:{status:'complete'}});return}
   await send('Fetch.continueRequest',{requestId});
  }catch(error){errors.push({expected:false,message:error.message});await send('Fetch.failRequest',{requestId,errorReason:'Failed'}).catch(()=>{});}
 });
 const evaluate=async expression=>{const r=await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description||r.exceptionDetails.text);return r.result.value};
 const until=async(expression,message)=>{for(let i=0;i<100;i++){if(await evaluate(expression))return;await sleep(100)}throw Error(message)};
 const load=async()=>{await send('Page.navigate',{url:base+'/admin/seo/cockpit/?acceptance='+(++navigation)+'#indexierungsmonitoring'});await until(`document.readyState==='complete'&&document.querySelector('[data-monitor-count]')?.textContent.includes('269 von 269')`,'Monitoring baseline did not render')};
 const choose=async(name,value)=>evaluate(`(()=>{const n=document.querySelector('[data-monitor-${name}]');n.value=${JSON.stringify(value)};n.dispatchEvent(new Event('input',{bubbles:true}));n.dispatchEvent(new Event('change',{bubbles:true}));})()`);
 const count=()=>evaluate(`document.querySelector('[data-monitor-rows]').children.length`);
 await send('Page.enable');await send('Runtime.enable');await send('Network.enable');await send('Fetch.enable',{patterns:[{urlPattern:'http://127.0.0.1:4178/api/admin/search/*'}]});
 await send('Emulation.setDeviceMetricsOverride',{width:1600,height:1000,deviceScaleFactor:1,mobile:false});await load();
 assert.deepEqual(await evaluate(`[...document.querySelector('[data-monitor-metrics]').querySelectorAll('strong')].slice(0,4).map(n=>Number(n.textContent))`),[269,269,69,200]);assert.match(await evaluate(`document.querySelector('[data-monitor-coverage]').textContent`),/25,65/);checks.push('real-baseline-and-rate');
 await choose('filter','indexed');assert.equal(await count(),69);await choose('filter','not-indexed');assert.equal(await count(),200);await choose('filter','mismatch');assert.equal(await count(),0);await choose('filter','all');
 await choose('type','product');assert.equal(await count(),108);await choose('type','');await choose('search','/produkt/invoxia-biotracker-2026/');assert.equal(await count(),1);await evaluate(`document.querySelector('[data-monitor-rows] button').click()`);assert.match(await evaluate(`document.querySelector('[data-monitor-detail]').textContent`),/Search Analytics|Google-Canonical/);await choose('search','');checks.push('filters-search-and-url-detail');
 const sortPresent=await evaluate(`!!document.querySelector('[data-monitor-sort]')`);if(!sortPresent)throw Error('SORT_CONTROL_MISSING');await choose('sort','url-desc');const desc=await evaluate(`[...document.querySelector('[data-monitor-rows]').children].map(r=>r.querySelector('label span').textContent)`);assert.deepEqual(desc,[...desc].sort((a,b)=>b.localeCompare(a)));await choose('sort','url-asc');checks.push('sorting');
 assert.match(await evaluate(`document.querySelector('[data-monitor-trend]').textContent`),/complete/);assert.match(await evaluate(`document.querySelector('[data-monitor-experiment]').textContent`),/Test|Kontrolle/);assert.equal(await evaluate(`[...document.querySelectorAll('[data-monitor-experiment] table')].at(-1).querySelectorAll('tbody tr').length`),20);checks.push('history-crawls-canonicals-and-experiment');
 for(const state of ['client-missing','token-missing','empty','offline']){mode=state;expectedErrors=state==='offline';await send('Page.navigate',{url:base+'/admin/seo/cockpit/?acceptance='+(++navigation)+'#indexierungsmonitoring'});await until(state==='empty'?`document.querySelector('[data-monitor-count]')?.textContent.includes('0 von 0')`:`document.querySelector('[data-monitor-connection]')?.textContent.includes(${JSON.stringify(state==='offline'?'nicht erreichbar':state==='client-missing'?'OAuth-Client fehlt':'Token fehlt')})`,'State '+state+' missing');checks.push('state-'+state);}
 expectedErrors=false;mode='actions';await load();
 for(const action of ['test','full','selection','single']){if(action==='selection')await choose('group','product');if(action==='single')await choose('url','https://pfotentechnik.de/');await evaluate(`document.querySelector('[data-monitor-action="${action}"]').click()`);await until(`!document.querySelector('[data-monitor-progressbar]').hidden`,'Progress absent');await until(`document.querySelector('[data-monitor-progress]').textContent.includes('Aktion succeeded')`,'Action did not finish');await until(`!document.querySelector('[data-monitor-action="full"]').disabled`,'Actions stayed disabled');checks.push('mocked-action-'+action);}
 mode='resume';await load();await choose('resume',fakeId);await evaluate(`document.querySelector('[data-monitor-action="resume"]').click()`);await until(`document.querySelector('[data-monitor-progress]').textContent.includes('Aktion succeeded')`,'Resume failed');assert.ok(mockedActions.some(a=>a.payload?.resumeRunId===fakeId));checks.push('mocked-resume');
 mode='real';await load();const before=await count();await send('Page.reload');await until(`document.querySelector('[data-monitor-count]')?.textContent.includes('269 von 269')`,'Reload lost results');assert.equal(await count(),before);checks.push('reload-persistence');
 // Restart the existing local admin after verifying it is exactly the expected service.
 const commerce=await(await fetch('http://127.0.0.1:4178/api/admin/prices/check-all')).json();assert.notEqual(commerce?.status,'running','Ein fremder Commerce-Lauf darf nicht unterbrochen werden');
 const pid=Number(execFileSync('lsof',['-t','-iTCP:4178','-sTCP:LISTEN'],{encoding:'utf8'}).trim());const command=execFileSync('ps',['-p',String(pid),'-o','command='],{encoding:'utf8'});assert.match(command,/search\/admin(?:-server)?\.mjs/);process.kill(pid,'SIGTERM');await sleep(500);
 const admin=spawn(process.execPath,['scripts/search/admin.mjs'],{cwd:app,stdio:'ignore',detached:true});admin.unref();for(let i=0;i<50;i++){try{if((await fetch(api+'status')).ok)break}catch{}await sleep(100)}await load();assert.equal(await count(),269);checks.push('real-admin-restart-persistence');
 if(!process.env.PT3582_PROBE)for(const width of [375,1600])for(const theme of ['light','dark']){
  await send('Emulation.setDeviceMetricsOverride',{width,height:1000,deviceScaleFactor:1,mobile:width===375});await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:theme}]});await load();await evaluate(`localStorage.setItem('pfotentechnik-seo-theme','${theme}');document.documentElement.dataset.theme='${theme}'`);await evaluate(`(async()=>{await document.fonts.ready;document.querySelectorAll('img').forEach(i=>i.loading='eager');await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})));window.scrollTo(0,0)})()`);
  const overflow=await evaluate(`Math.max(0,document.documentElement.scrollWidth-innerWidth)`);assert.equal(overflow,0,'Viewport overflow '+width+' '+theme);
  const layout=await send('Page.getLayoutMetrics'),height=Math.ceil(layout.cssContentSize.height);const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width,height,scale:1}});const bytes=Buffer.from(shot.data,'base64'),file=`cockpit-${width}-${theme}.png`;fs.writeFileSync(path.join(output,file),bytes);screenshots.push({width,theme,height,file,sha256:createHash('sha256').update(bytes).digest('hex')});
 }
 assert.equal(fs.readFileSync(quotaFile,'utf8'),quotaBefore,'Browser tests must never trigger Google');assert.deepEqual(errors.filter(e=>!e.expected),[]);assert.deepEqual(failures.filter(e=>!e.expected),[]);checks.push('no-unexpected-js-errors-or-requests','no-google-queries');
 fs.writeFileSync(path.join(output,'browser.json'),JSON.stringify({passed:true,browser:'Installed Google Chrome Headless / CDP',checks,screenshots,mockedActions,errors,failures,googleRequests:0},null,2)+'\n');console.log(JSON.stringify({passed:true,checks:checks.length,screenshots:screenshots.length}));
}catch(error){fs.writeFileSync(path.join(output,'browser.json'),JSON.stringify({passed:false,error:error.message,checks,errors,failures,screenshots},null,2)+'\n');console.error(error.message);process.exitCode=1;}
finally{ws?.close();chrome.kill('SIGTERM');await new Promise(r=>server.close(r));await sleep(300);fs.rmSync(profile,{recursive:true,force:true});}
