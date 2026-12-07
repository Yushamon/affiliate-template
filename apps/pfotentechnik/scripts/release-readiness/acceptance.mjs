import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {gzipSync} from 'node:zlib';
const root=fileURLToPath(new URL('../../../../',import.meta.url)),dir=path.resolve(root,process.argv.includes('--report-dir')?process.argv[process.argv.indexOf('--report-dir')+1]:'reports/release-readiness-37.1');
fs.mkdirSync(path.join(dir,'logs'),{recursive:true});
const checks=[
 ['category-tests',['npm','--workspace','apps/pfotentechnik','run','test:product-quality']],
 ['category-html',['npm','--workspace','apps/pfotentechnik','run','audit:product-quality:rendered']],
 ['tests',['npm','--workspace','apps/pfotentechnik','test']],
 ['affiliate',['npm','run','test:affiliate']],
 ['gps',['npm','--workspace','apps/pfotentechnik','run','test:gps']],
 ['privacy',['npm','--workspace','apps/pfotentechnik','run','check:public-privacy']],
 ['gps-html',['npm','--workspace','apps/pfotentechnik','run','audit:gps:rendered']],
 ['seo-build',['npm','--workspace','apps/pfotentechnik','run','audit:release-build-output:strict']],
 ['seo-urls',['npm','--workspace','apps/pfotentechnik','run','audit:url-consistency:strict']],
 ['seo-links',['npm','--workspace','apps/pfotentechnik','run','audit:internal-link-targets:strict']],
 ['seo-schema',['npm','--workspace','apps/pfotentechnik','run','audit:comparison-schema']],
 ['seo-source',['npm','--workspace','apps/pfotentechnik','run','audit:technical-seo:source']],
 ['findings',['node','apps/pfotentechnik/scripts/product-evidence/check-findings.mjs']],
 ['diff-check',['git','diff','--check']],
 ['integrity',['node','apps/pfotentechnik/scripts/release-readiness/integrity.mjs','--report-dir',path.relative(root,dir)]]
];
const run=([name,[cmd,...args]])=>new Promise(resolve=>{
 const env={...process.env};delete env.PFOTENTECHNIK_BUILD_AT;delete env.SOURCE_DATE_EPOCH;
 // Unit/editor fixtures own their live clock; build/SSR contracts read the recorded reference.
 const chunks=[],at=new Date().toISOString(),child=spawn(cmd,args,{cwd:root,env,stdio:['ignore','pipe','pipe']});
 child.stdout.on('data',d=>chunks.push(d));child.stderr.on('data',d=>chunks.push(d));
 child.on('close',(code,signal)=>{const log=Buffer.concat(chunks).toString();fs.writeFileSync(path.join(dir,'logs',name+'.log.gz'),gzipSync(log));const counts=Object.fromEntries(['tests','pass','fail','skipped','todo'].flatMap(key=>{const m=log.match(new RegExp('(?:ℹ |# )'+key+' (\\d+)'));return m?[[key,Number(m[1])]]:[]}));const result={name,clockProfile:'interactive overrides cleared; explicit build contracts use build-reference.json',command:[cmd,...args],startedAt:at,exitCode:code,signal,counts,log:'logs/'+name+'.log.gz'};console.log(JSON.stringify(result));resolve(result)});
});
const results=await Promise.all(checks.map(run));
fs.writeFileSync(path.join(dir,'validation.json'),JSON.stringify({referenceAt:JSON.parse(fs.readFileSync(path.join(root,'apps/pfotentechnik/.astro-cache/build-reference.json'))).referenceAt,passed:results.every(r=>r.exitCode===0),checks:results},null,2)+'\n');
if(results.some(r=>r.exitCode!==0))process.exitCode=1;
