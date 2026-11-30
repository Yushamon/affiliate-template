import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {app,sha,origin} from './scan.mjs';
export function parseCsv(source){
 const rows=[];let row=[],value='',quoted=false;
 for(let i=0;i<source.length;i++){const c=source[i];if(c==='"'){if(quoted&&source[i+1]==='"'){value+='"';i++}else quoted=!quoted}else if(c===','&&!quoted){row.push(value);value=''}else if(c==='\n'&&!quoted){row.push(value.replace(/\r$/,''));rows.push(row);row=[];value=''}else value+=c}
 if(value||row.length){row.push(value.replace(/\r$/,''));rows.push(row)}assert.ok(!quoted,'Unterminated CSV quote');
 const [head,...data]=rows;return data.filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(head.map((key,i)=>[key.replace(/^\uFEFF/,''),r[i]??''])));
}
export function loadGscEvidence(){
 const access=JSON.parse(fs.readFileSync(path.join(app,'research/indexation-improvements-36.1/gsc-access.json')));
 const catalog=JSON.parse(fs.readFileSync(path.join(app,'reports/index-migration-forensics-35.3b/coverage-source-catalog.json')));
 const indexation=new Map(),coverageSources=[];
 for(const [directory,status]of [['indexed','indexed'],['crawled','crawled-not-indexed'],['discovered','discovered-not-indexed']]){
  const file=`reports/editorial-quality-recovery-35.4/inputs/${directory}/Tabelle.csv`,raw=fs.readFileSync(path.join(app,file),'utf8'),hash=sha(raw);
  assert.ok(catalog.some(s=>s.sha256===hash),file+': kein verifizierter November-Export');
  coverageSources.push({file,sha256:hash,exportDate:'2026-11-02',status});
  for(const row of parseCsv(raw)){
   const url=row.URL;if(!url)continue;const crawl=row['Zuletzt gecrawlt'];const existing=indexation.get(url);
   indexation.set(url,{status:existing&&existing.status!==status?'unknown':status,observedAt:'2026-11-02',source:file,lastCrawl:crawl&&crawl!=='1970-01-01'&&/^20\d\d-\d\d-\d\d$/.test(crawl)?crawl:null,googleSelectedCanonical:null,sitemapAssociation:null,conflict:!!existing&&existing.status!==status});
  }
 }
 // This is the historical 36.1 evidence loader, not the live dashboard loader.
 // A later successful API sync must not replace the archived November sources.
 const manifestFile='reports/search/imports/2026-11-16/manifest.json';
 const manifest=JSON.parse(fs.readFileSync(path.join(app,manifestFile)));
 for(const source of manifest.sources.filter(s=>s.provider==='google'))assert.equal(sha(fs.readFileSync(path.join(app,source.file))),source.sha256,source.file+': Export-Hash');
 const csv=name=>parseCsv(fs.readFileSync(path.join(app,'reports/search/imports/2026-11-16/google',name+'.csv'),'utf8'));
 const values=row=>({clicks:Number(row.Klicks),impressions:Number(row.Impressionen),ctr:Number(row.CTR.replace('%','')),position:Number(row.Position)});
 const dates=csv('Diagramm').map(r=>r.Datum).sort();
 const pageGroups=new Map();
 for(const r of csv('Seiten')){const page=new URL(r['Die häufigsten Seiten']).pathname;const group=pageGroups.get(page)??[];group.push(values(r));pageGroups.set(page,group)}
 const pages=[...pageGroups].map(([page,rows])=>{const impressions=rows.reduce((n,r)=>n+r.impressions,0),clicks=rows.reduce((n,r)=>n+r.clicks,0);return {page,clicks,impressions,ctr:impressions?Number((clicks/impressions*100).toFixed(2)):0,position:impressions?Number((rows.reduce((n,r)=>n+r.position*r.impressions,0)/impressions).toFixed(2)):0}});
 const queries=csv('Suchanfragen').map(r=>({query:r['Häufigste Suchanfragen'],...values(r)}));
 assert.ok(dates.length&&pages.length,'Kein belegter Seiten-Performancezeitraum');
 return {access,indexation,coverageSources,performance:{sourceType:'csv-export',manifest:manifestFile,exportDate:manifest.exportDate,dataUpdatedAt:dates.at(-1)+'T00:00:00.000Z',period:{startDate:dates[0],endDate:dates.at(-1)},totals:manifest.totals.google,pages,queries,pageQueries:[],pageQueriesAvailable:false,
  note:'Performance gilt für das volle Exportfenster, nicht als aktueller Indexierungsnachweis. Keine Query-Seiten-Paare; globale Queries werden keiner URL zugeordnet.'}};
}
export const performanceFor=(evidence,route)=>evidence.performance.pages.find(p=>p.page===route)||null;
