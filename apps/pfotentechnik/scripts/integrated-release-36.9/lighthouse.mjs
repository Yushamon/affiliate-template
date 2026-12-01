// Local pilot only. Installed lab tools live outside the repository; no visible Chrome window.
import fs from 'node:fs';import path from 'node:path';import http from 'node:http';
import {gzipSync}from 'node:zlib';
import lighthouse from '/private/tmp/pt3621-lab/node_modules/lighthouse/core/index.js';
import {launch} from '/private/tmp/pt3621-lab/node_modules/chrome-launcher/dist/index.js';
const stage=process.argv[2]??'after';const root=stage==='before'?'/private/tmp/pt368a-before-dist':path.resolve('dist');
const output=path.resolve('reports/integrated-release-36.9/lab',stage);fs.mkdirSync(output,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');const f=path.resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('content-type',types[path.extname(f)]??'application/octet-stream');res.setHeader('cache-control','no-store');const data=fs.readFileSync(f);if(/html|javascript|css/.test(types[path.extname(f)]??'')&&String(req.headers['accept-encoding']).includes('gzip')){res.setHeader('content-encoding','gzip');res.setHeader('vary','Accept-Encoding');res.end(gzipSync(data));}else res.end(data);});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{for(const route of (process.env.PT_RELEASE_ROUTES?JSON.parse(process.env.PT_RELEASE_ROUTES):stage==='before'?['/futtermenge-katze/']:['/','/vergleiche/beste-futterautomaten-fuer-katzen/','/vergleiche/beste-gps-tracker-fuer-hunde/','/katzentrinkbrunnen-stromverbrauch/']))for(const mode of ['mobile','desktop']){
 const chrome=await launch({chromePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',chromeFlags:['--headless','--disable-gpu','--no-first-run','--no-default-browser-check','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'],logLevel:'silent'});
 try{const result=await lighthouse(`http://127.0.0.1:${server.address().port}${route}`,{port:chrome.port,logLevel:'error',output:'json',onlyCategories:['performance','accessibility'],formFactor:mode,screenEmulation:{mobile:mode==='mobile',width:mode==='mobile'?375:1440,height:mode==='mobile'?812:900,deviceScaleFactor:1,disabled:false},blockedUrlPatterns:['https://*'],maxWaitForLoad:15000});
  fs.writeFileSync(path.join(output,`lighthouse-${route.replaceAll('/','_')}-${mode}.json`),result.report);
  const l=result.lhr;console.log(JSON.stringify({stage,route,mode,version:l.lighthouseVersion,performance:l.categories.performance.score,accessibility:l.categories.accessibility.score,LCP:l.audits['largest-contentful-paint'].numericValue,CLS:l.audits['cumulative-layout-shift'].numericValue,TBT:l.audits['total-blocking-time'].numericValue,runtimeError:l.runtimeError??null}));
 }finally{await chrome.kill();}
}}finally{await new Promise(r=>server.close(r));}
