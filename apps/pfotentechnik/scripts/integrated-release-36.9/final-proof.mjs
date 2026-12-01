import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {parse} from 'parse5';

const out='reports/integrated-release-36.9';
const pages=JSON.parse(fs.readFileSync(`${out}/public-pages.json`));
const inventory=JSON.parse(fs.readFileSync(`${out}/public-inventory.json`));
const accessories=JSON.parse(fs.readFileSync(`${out}/accessory-review.json`));
const protection=JSON.parse(fs.readFileSync('reports/growth-36.2/protection-baseline.json'));
const attrs=n=>Object.fromEntries((n.attrs??[]).map(x=>[x.name,x.value]));
const all=(n,p,r=[])=>{if(p(n))r.push(n);for(const c of n.childNodes??[])all(c,p,r);return r;};
const text=n=>n.nodeName==='#text'?n.value:(n.childNodes??[]).map(text).join(' ');
const norm=s=>s.replace(/\s+/g,' ').trim();
const offerKey=href=>{const u=new URL(href);if(u.hostname==='www.awin1.com')u.searchParams.delete('clickref');return u.href;};
function oldPage(route){
 const file='/private/tmp/pt368a-before-dist'+route+'index.html';
 if(!fs.existsSync(file))return null;
 const nodes=all(parse(fs.readFileSync(file,'utf8')),n=>!!n.tagName);
 return {route,title:nodes.filter(n=>n.tagName==='title').map(n=>text(n).trim()),h1:nodes.filter(n=>n.tagName==='h1').map(n=>text(n).trim()),canonical:nodes.filter(n=>n.tagName==='link'&&attrs(n).rel==='canonical').map(n=>attrs(n).href),description:nodes.find(n=>n.tagName==='meta'&&attrs(n).name==='description')?.attrs.find(a=>a.name==='content')?.value??null,robots:nodes.find(n=>n.tagName==='meta'&&attrs(n).name==='robots')?.attrs.find(a=>a.name==='content')?.value??null,internalLinks:nodes.filter(n=>n.tagName==='a'&&attrs(n).href).map(n=>attrs(n).href)};
}
const byRoute=new Map(pages.map(p=>[p.route,p]));
const protectedRoutes=[...new Set([...protection.groups.A,...protection.groups.B].map(p=>new URL(p.canonical).pathname))];
const metadataChanges=[];
for(const route of protectedRoutes){const old=oldPage(route),current=byRoute.get(route);for(const k of ['title','h1','canonical','description','robots'])if(JSON.stringify(old?.[k])!==JSON.stringify(current?.[k]))metadataChanges.push({route,field:k,before:old?.[k],after:current?.[k]});}
const targets=new Set(protection.groups.B.map(p=>new URL(p.canonical).pathname));
function experimentLinks(ps){const counts={};for(const p of ps)for(const h of p.internalLinks){const u=new URL(h,'https://pfotentechnik.de'+p.route);if(u.hostname==='pfotentechnik.de'&&targets.has(u.pathname)){const key=p.route+' → '+u.pathname;counts[key]=(counts[key]??0)+1;}}return counts;}
const oldPages=pages.map(p=>oldPage(p.route)).filter(Boolean);
const before=experimentLinks(oldPages),after=experimentLinks(pages);
const experimentChanges=[...new Set([...Object.keys(before),...Object.keys(after)])].filter(k=>before[k]!==after[k]).map(k=>({link:k,before:before[k]??0,after:after[k]??0}));
const inbound=new Map();for(const p of pages)for(const h of p.internalLinks){const u=new URL(h,'https://pfotentechnik.de'+p.route);if(u.hostname==='pfotentechnik.de'&&u.pathname!==p.route)inbound.set(u.pathname,(inbound.get(u.pathname)??0)+1);}
const newURLs=inventory.newURLs.map(url=>{const route=new URL(url).pathname,p=byRoute.get(route);return {url,exists:!!p,indexable:p?.indexable??false,incomingLinks:inbound.get(route)??0};});
const intentionalDeferred=accessories.summary.deferredIndexing.map(slug=>'https://pfotentechnik.de/produkt/'+slug+'/');
inventory.intentionalDeferredURLs=intentionalDeferred;
inventory.unexpectedMissingNewURLs=inventory.missingNewURLs.filter(u=>!intentionalDeferred.includes(u));
fs.writeFileSync(`${out}/public-inventory.json`,JSON.stringify(inventory,null,2)+'\n');
fs.writeFileSync(`${out}/new-public-urls.json`,JSON.stringify({total:newURLs.length,indexable:newURLs.filter(u=>u.indexable).length,catalogOnly:intentionalDeferred,urls:newURLs},null,2)+'\n');

// Compare the numeric offer with the same merchant link in the built product page.
// No network request, no assumption about live price/stock, and historical prices stay separate.
const priceChecks=[],priceIssues=[],offerDuplicates=[];
for(const p of pages.filter(p=>p.market))for(const item of p.market){
 const file=path.join('dist',item.href??('/produkt/'+item.slug+'/'),'index.html');
 const dom=parse(fs.readFileSync(file,'utf8'));
 const nodes=all(dom,n=>!!n.tagName);
 const seen=new Set();
 if(!item.offers&&item.purchase!=null){const amount=item.purchase.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2}),visible=nodes.some(n=>n.tagName==='article'&&(attrs(n).class??'').split(' ').includes('px2-offer')&&norm(text(n)).includes(amount)),row={comparison:p.route,product:'/produkt/'+item.slug+'/',price:item.purchase,samePriceVisible:visible,scope:'Feeder payload carries only primary purchase price; numeric offer checked in product HTML.'};priceChecks.push(row);if(!visible)priceIssues.push(row);}
 for(const offer of item.offers??[]){
  if(seen.has(offer.href))offerDuplicates.push({route:p.route,product:item.slug,offer:offer.id});seen.add(offer.href);
  if(offer.price==null)continue;
  const matching=nodes.filter(n=>n.tagName==='article'&&(attrs(n).class??'').split(' ').includes('px2-offer')&&all(n,n=>n.tagName==='a'&&attrs(n).href&&offerKey(attrs(n).href)===offerKey(offer.href)).length);
  const amount=offer.price.toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2});
  const priceVisible=matching.some(n=>norm(text(n)).includes(amount));
  const row={comparison:p.route,product:item.href,offer:offer.id,price:offer.price,checkedAt:offer.checkedAt,sameMerchantFound:matching.length>0,samePriceVisible:priceVisible};priceChecks.push(row);if(!priceVisible)priceIssues.push(row);
 }
}
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const baseline=JSON.parse(fs.readFileSync('.search/integrated-release-36.9/source-baseline.json'));
const changed=Object.entries(baseline).filter(([f,h])=>!fs.existsSync(f)||hash(f)!==h).map(([f,h])=>({file:f,before:h,after:fs.existsSync(f)?hash(f):null}));
const shared=JSON.parse(fs.readFileSync('.search/integrated-release-36.9/shared-baseline.json'));
const sharedChanges=Object.entries(shared).filter(([f,h])=>hash(f)!==h).map(([f,h])=>({file:f,before:h,after:hash(f),scope:'Baseline immediately before the concrete accessibility fix; outside initial app-only snapshot.'}));
const robotsEqual=fs.readFileSync('dist/robots.txt','utf8')===fs.readFileSync('/private/tmp/pt368a-before-dist/robots.txt','utf8');
const result={protectedMetadata:{winnerURLs:protection.groups.A.length,experimentURLs:protection.groups.B.length,uniqueURLs:protectedRoutes.length,changes:metadataChanges},experiment:{before:Object.values(before).reduce((a,b)=>a+b,0),after:Object.values(after).reduce((a,b)=>a+b,0),changes:experimentChanges},robotsUnchanged:robotsEqual,newURLs:{total:newURLs.length,indexable:newURLs.filter(u=>u.indexable).length,missingRoutes:newURLs.filter(u=>!u.exists),orphans:newURLs.filter(u=>u.incomingLinks===0),intentionalDeferred,unexpectedMissingSitemap:inventory.unexpectedMissingNewURLs},commerce:{comparisonOfferPriceChecks:priceChecks.length,priceIssues,duplicateOffersWithinProduct:offerDuplicates,scope:'Rendered numeric offer compared with same merchant URL in product HTML; placement-specific Awin clickref ignored, destination/variant and affiliate IDs retained. Feeder primary price checked against product offer. Existing source data only; no external merchant request.'},sourceChanges:changed,sharedChanges};
result.pass=!metadataChanges.length&&!experimentChanges.length&&robotsEqual&&!result.newURLs.missingRoutes.length&&!result.newURLs.orphans.length&&!result.newURLs.unexpectedMissingSitemap.length&&!priceIssues.length&&!offerDuplicates.length;
fs.writeFileSync(`${out}/final-proof.json`,JSON.stringify(result,null,2)+'\n');
fs.writeFileSync(`${out}/price-consistency.json`,JSON.stringify({checks:priceChecks,issues:priceIssues},null,2)+'\n');
console.log(JSON.stringify({...result,sourceChanges:changed.map(r=>r.file),sharedChanges:sharedChanges.map(r=>r.file)}));
