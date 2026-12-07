import {build} from 'esbuild';
import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
import yaml from 'js-yaml';
const root=process.cwd(),entry=`export {buildGiftCatalog} from './apps/pfotentechnik/src/domain/gift-guide/catalog.ts';export {selectGifts} from './apps/pfotentechnik/src/domain/gift-guide/selection.ts';`;
const changed=new Set(execFileSync('git',['diff','--name-only'],{encoding:'utf8'}).trim().split('\n'));
const out=[];
for(const version of ['HEAD','current']){
 const result=await build({stdin:{contents:entry,resolveDir:root,loader:'ts'},bundle:true,write:false,platform:'node',format:'esm',define:{'import.meta.env.PROD':'false'},plugins:version==='HEAD'?[{name:'read-original-source',setup(builder){builder.onLoad({filter:/\.(?:mjs|ts)$/},args=>{const relative=path.relative(root,args.path);if(!changed.has(relative))return;return{contents:execFileSync('git',['show',`HEAD:${relative}`],{encoding:'utf8'}),loader:relative.endsWith('.ts')?'ts':'js'};});}}]:[]});
 const api=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
 const dir='apps/pfotentechnik/src/content/products';const entries=fs.readdirSync(dir).filter(f=>f.endsWith('.md')).map(file=>{const relative=dir+'/'+file,source=version==='HEAD'&&changed.has(relative)?execFileSync('git',['show',`HEAD:${relative}`],{encoding:'utf8'}):fs.readFileSync(relative,'utf8');const data=yaml.load(source.split('---')[1],{schema:yaml.JSON_SCHEMA});return{id:data.slug,data}});
 for(const asOf of ['2026-11-30T20:00:00Z','2026-12-07T10:00:00Z']){
 const catalog=api.buildGiftCatalog(entries,{now:Date.parse(asOf)});
 const preview=api.selectGifts(catalog.products,{animal:'both',goal:'open',budget:'open',food:'unknown',weight:null,subscription:'any'}).matches.slice(0,3).map(m=>m.product.slug);
 out.push({version,asOf,preview});
 }
}
fs.writeFileSync('reports/gps-quality-2026-12-07/unrelated-guide-drift.json',JSON.stringify(out,null,2)+'\n');console.log(JSON.stringify(out,null,2));
