import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {gzipSync,gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {parse} from 'parse5';
const app=fileURLToPath(new URL('../../',import.meta.url)),root=path.resolve(app,'../..'),dir=path.resolve(root,process.argv.includes('--report-dir')?process.argv[process.argv.indexOf('--report-dir')+1]:'reports/release-readiness-37.1');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const hash=value=>createHash('sha256').update(value).digest('hex');
export const canonicalJson=value=>Array.isArray(value)?value.map(canonicalJson):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).sort().map(key=>[key,canonicalJson(value[key])])):value;
export function semanticHtml(html){
 const nodeValue=node=>{
  const attributes=[...(node.attrs??[])].sort((a,b)=>a.name.localeCompare(b.name)).map(a=>{
   let value=a.value;
   if(/^[\[{]/.test(value))try{value=JSON.stringify(canonicalJson(JSON.parse(value)))}catch{}
   return [a.name,value];
  });
  if(node.nodeName==='#text')return ['text',node.value];
  if(node.nodeName==='#comment')return ['comment',node.data];
  if(node.tagName==='script'&&node.attrs?.some(a=>a.name==='type'&&['application/json','application/ld+json'].includes(a.value)))return ['json-script',attributes,canonicalJson(JSON.parse((node.childNodes??[]).map(n=>n.value??'').join('')))];
  return [node.nodeName,attributes,(node.content?.childNodes??node.childNodes??[]).map(nodeValue)];
 };
 return JSON.stringify(nodeValue(parse(html)));
}
export function sourceFingerprint(){
 const inputs=[...walk(path.join(app,'src')),...walk(path.join(app,'public')),...walk(path.join(root,'packages/affiliate-core/src')),...['astro.config.mjs','package.json'].map(f=>path.join(app,f))];
 return hash(JSON.stringify(inputs.sort().map(file=>[path.relative(root,file),hash(fs.readFileSync(file))])));
}
export function snapshot(){
 const docs=walk(path.join(app,'dist')).filter(f=>/\.(?:html|xml|json)$/.test(f)).sort(),files={},raw={};
 for(const file of docs){const relative=path.relative(path.join(app,'dist'),file),text=fs.readFileSync(file,'utf8');raw[relative]=text;files[relative]={bytes:hash(text),semantic:hash(file.endsWith('.html')?semanticHtml(text):file.endsWith('.json')?JSON.stringify(canonicalJson(JSON.parse(text))):text)};}
 const reference=JSON.parse(fs.readFileSync(path.join(app,'.astro-cache/build-reference.json'))),referenceAt=reference.referenceAt;
 if(reference.sourceFingerprint)assert.equal(sourceFingerprint(),reference.sourceFingerprint,'Source inputs changed after this build');
 const assets=Object.fromEntries(walk(path.join(app,'dist/_astro')).map(file=>['/_astro/'+path.basename(file),hash(fs.readFileSync(file))]));
 return {manifest:{assets,referenceAt,sourceFingerprint:sourceFingerprint(),environment:{node:process.version,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone},files},raw};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const index=process.argv.indexOf('--baseline'),name=index>=0?process.argv[index+1]:'build-final-one.json',baseline=path.join(dir,name),{manifest:result,raw}=snapshot();
 if(process.argv.includes('--record')){assert.ok(!fs.existsSync(baseline),'Never overwrite an existing reproducibility input');fs.writeFileSync(baseline,JSON.stringify(result,null,2)+'\n');fs.writeFileSync(baseline+'.html.json.gz',gzipSync(JSON.stringify(raw)));console.log(`Recorded ${Object.keys(raw).length} public documents at ${result.referenceAt}`);}
 else{
  const old=JSON.parse(fs.readFileSync(baseline));assert.equal(result.referenceAt,old.referenceAt);assert.equal(result.sourceFingerprint,old.sourceFingerprint,'Source inputs changed between compared builds');assert.deepEqual(result.environment,old.environment);
  const all=[...new Set([...Object.keys(old.files),...Object.keys(result.files)])],byteDifferences=all.filter(file=>old.files[file]?.bytes!==result.files[file]?.bytes);
  const original=JSON.parse(gunzipSync(fs.readFileSync(baseline+'.html.json.gz'))),evidence=[];
  assert.ok(old.assets,'Record actual image SHA256 digests before rebuilding');
  const normalize=(text,assets,build)=>text.replace(/\/_astro\/(?:hero|comparison|thumbnail|gallery-\d+)\.[A-Za-z0-9_-]+\.webp/g,url=>{
   assert.match(assets[url]??'',/^[a-f0-9]{64}$/,`Missing captured asset bytes: ${build} ${url}`);
   if(!evidence.some(e=>e.url===url&&e.build===build))evidence.push({build,url,sha256:assets[url]});
   return '/_astro/CONTENT-'+assets[url]+'.webp';
  });
  const semantic=(file,text,assets,build)=>file.endsWith('.html')?semanticHtml(normalize(text,assets,build)):file.endsWith('.json')?JSON.stringify(canonicalJson(JSON.parse(text))):text;
  const different=all.filter(file=>typeof original[file]!=='string'||typeof raw[file]!=='string'||semantic(file,original[file],old.assets,'baseline')!==semantic(file,raw[file],result.assets,'current'));
  fs.writeFileSync(path.join(dir,'image-alias-proof.json'),JSON.stringify({method:'SHA256 of actual output bytes captured separately in each complete build. No inferred identity or basename equivalence.',images:evidence},null,2)+'\n');
  fs.writeFileSync(path.join(dir,'reproducibility.json'),JSON.stringify({referenceAt:result.referenceAt,sourceFingerprint:result.sourceFingerprint,environment:result.environment,documents:all.length,byteDifferences,different,passed:different.length===0,normalization:'Equivalent DOM attribute order, JSON object-key order and SHA-proven aliases of identical image bytes only; all text, prices, scores, array order, scripts, page links, markup and media content remain checked.'},null,2)+'\n');
  fs.writeFileSync(path.join(dir,'build-final-two.html.json.gz'),gzipSync(JSON.stringify(raw)));
  assert.deepEqual(different,[],'Two complete builds with identical inputs must agree semantically');console.log(`Reproduced ${all.length} public documents; ${byteDifferences.length} byte-only differences.`);
 }
}
