import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import yaml from 'js-yaml';
import {parse} from 'parse5';
import {auditGps,nodesOf,attr} from '../../apps/pfotentechnik/scripts/audit-gps-cluster.mjs';
const dir=path.dirname(fileURLToPath(import.meta.url)),root=path.resolve(dir,'../..');
const read=file=>JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
const baseline=read('baseline.json'),beforeHtml=read('baseline-rendered.json');
const allowed=new Set(['decisionFacts','gps','comparisonData']);
const productChecks=[];
for(const p of baseline){
  const relative=`apps/pfotentechnik/src/content/products/${p.file}`;
  const old=execFileSync('git',['show',`HEAD:${relative}`],{cwd:root,encoding:'utf8'}),current=fs.readFileSync(path.join(root,relative),'utf8');
  const front=source=>yaml.load(source.match(/^---\s*\n([\s\S]*?)\n---/)[1],{schema:yaml.JSON_SCHEMA});
  const a=front(old),b=front(current),unexpected=[];
  for(const key of new Set([...Object.keys(a),...Object.keys(b)]))if(!allowed.has(key)&&JSON.stringify(a[key])!==JSON.stringify(b[key]))unexpected.push(key);
  const trim=data=>{const c=structuredClone(data);for(const fact of c.decisionFacts??[])delete fact.consequence;if(c.gps)delete c.gps.batteryMaxDays;if(c.comparisonData?.gps)delete c.comparisonData.gps.batteryMaxDays;return c;};
  if(JSON.stringify(trim(a))!==JSON.stringify(trim(b)))unexpected.push('outside-authorized-field-changes');
  if(old.slice(old.indexOf('\n---',4)+4)!==current.slice(current.indexOf('\n---',4)+4))unexpected.push('markdown-body');
  productChecks.push({slug:p.slug,unexpectedChanges:unexpected,changed:old!==current});
}
const htmlChecks=beforeHtml.pages.map(page=>{
  const html=fs.readFileSync(path.join(root,'apps/pfotentechnik/dist',page.route,'index.html'),'utf8'),nodes=[...nodesOf(parse(html))];
  const canonical=attr(nodes.find(n=>n.tagName==='link'&&attr(n,'rel')==='canonical'),'href');
  const links=nodes.filter(n=>n.tagName==='a').map(n=>attr(n,'href')).sort();
  const missing=[...new Set(page.links.filter(Boolean).filter(h=>!links.includes(h)))],added=[...new Set(links.filter(Boolean).filter(h=>!page.links.includes(h)))];
  return {route:page.route,canonicalPreserved:canonical===page.canonical,missingLinks:missing,addedLinks:added};
});
const prior=JSON.parse(execFileSync('git',['show','HEAD:apps/pfotentechnik/research/editorial-findings.json'],{cwd:root,encoding:'utf8'}));
const current=JSON.parse(fs.readFileSync(path.join(root,'apps/pfotentechnik/research/editorial-findings.json')));
const untouchedFindings=prior.findings.filter(f=>!['PTE-0001','PTE-0002'].includes(f.id)).map(f=>({id:f.id,unchanged:JSON.stringify(f)===JSON.stringify(current.findings.find(n=>n.id===f.id))}));
const audit=auditGps({rendered:true});
const report={productChecks,htmlChecks,untouchedFindings,sourceAndRenderedErrors:audit.errors};
fs.writeFileSync(path.join(dir,'integrity.json'),JSON.stringify(report,null,2)+'\n');
const errors=productChecks.filter(p=>p.unexpectedChanges.length).length+htmlChecks.filter(p=>!p.canonicalPreserved||p.missingLinks.length).length+untouchedFindings.filter(f=>!f.unchanged).length+audit.errors.length;
console.log(JSON.stringify({products:productChecks.length,pages:htmlChecks.length,unchangedExistingFindings:untouchedFindings.filter(f=>f.unchanged).length,errors},null,2));
if(errors)process.exitCode=1;
