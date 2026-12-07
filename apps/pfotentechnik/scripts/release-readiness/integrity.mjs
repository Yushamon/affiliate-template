import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {parse} from 'parse5';
import {assertCurrentRelease} from './current-contract.mjs';
import {sourceFingerprint} from './reproducibility.mjs';
import {nodesOf,attr} from '../audit-gps-cluster.mjs';
import {selectGifts} from '../../src/domain/gift-guide/selection.ts';
const root=fileURLToPath(new URL('../../../../',import.meta.url)),app=path.join(root,'apps/pfotentechnik'),report=path.resolve(root,process.argv.includes('--report-dir')?process.argv[process.argv.indexOf('--report-dir')+1]:'reports/release-readiness-37.1');
const read=file=>JSON.parse(fs.readFileSync(file));
const current=assertCurrentRelease(),before=read(path.join(root,'reports/gps-quality-2026-12-07/baseline-rendered.json'));
const giftRoute='/ratgeber/technikgeschenke-haustiere/';
const pages=before.pages.map(page=>{
 const nodes=[...nodesOf(parse(fs.readFileSync(path.join(app,'dist',page.route,'index.html'),'utf8')))];
 const canonical=attr(nodes.find(n=>n.tagName==='link'&&attr(n,'rel')==='canonical'),'href');assert.equal(canonical,page.canonical,page.route);
 const links=nodes.filter(n=>n.tagName==='a').map(n=>attr(n,'href'));
 const missing=[...new Set(page.links.filter(Boolean).filter(h=>!links.includes(h)))];
 if(page.route!==giftRoute)assert.deepEqual(missing,[],page.route+': original link targets');
 else{
  const catalog=JSON.parse(nodes.find(n=>attr(n,'data-gift-catalog')!==undefined).childNodes.map(n=>n.value??'').join(''));
  const grid=nodes.find(n=>attr(n,'data-gift-matches')!==undefined);
  const actual=[...nodesOf(grid)].map(n=>attr(n,'data-gift-card')).filter(Boolean);
  const expected=selectGifts(catalog,{animal:'both',goal:'open',budget:'open',food:'unknown',weight:null,subscription:'any'}).matches.slice(0,3).map(m=>m.product.slug);
  assert.deepEqual(actual,expected,'Gift SSR examples follow the exact embedded current catalog');
 }
 return {route:page.route,canonicalPreserved:true,missingHistoricalTargets:missing,historicalInputComparable:page.route!==giftRoute};
});
const repro=read(path.join(report,'reproducibility.json'));assert.equal(repro.passed,true);assert.equal(repro.sourceFingerprint,sourceFingerprint(),'Reproducibility belongs to the final source');
const result={passed:true,...current,oldGpsCanonicals:pages.length,pages,reproducibility:{documents:repro.documents,referenceAt:repro.referenceAt,passed:true},note:'Historical gift baseline predates the fixed reference and current catalog. Its changes stay visible here; exact current SSR selection and two complete same-input builds are required instead.'};
fs.writeFileSync(path.join(report,'integrity.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({...current,oldGpsCanonicals:pages.length,passed:true},null,2));
