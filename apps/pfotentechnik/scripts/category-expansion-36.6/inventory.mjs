// Local implementation inventory over the existing published catalog, not a crawler.
import fs from 'node:fs';import path from 'node:path';import yaml from 'js-yaml';
import {calculateProductScore} from '../../src/domain/productScore.ts';
import {resolveCommerceOffers} from '../../src/domain/commerceOffers.mjs';
import {categoryRoutes} from '../../src/domain/market/categoryDecision.mjs';
const read=dir=>fs.readdirSync(dir).filter(f=>/\.mdx?$/.test(f)).map(f=>({file:path.join(dir,f),...yaml.load(fs.readFileSync(path.join(dir,f),'utf8').split('---')[1])}));
const products=read('src/content/products').filter(p=>fs.existsSync('/private/tmp/pt366-before-dist/produkt/'+p.slug+'/index.html'));
const comparisons=read('src/content/comparisons');const content=read('src/content/pages');
const traffic=Object.fromEntries(['bing','gsc'].map(name=>[name,JSON.parse(fs.readFileSync('src/data/seo/'+name+'-dashboard.json'))]));
const count=(rows,predicate)=>rows.filter(predicate).length;
const result={scope:'Existing local published routes and local traffic snapshots only; no new API request or editorial audit.',trafficSources:Object.fromEntries(Object.entries(traffic).map(([k,v])=>[k,{startDate:v.startDate,endDate:v.endDate,dataUpdatedAt:v.dataUpdatedAt??null,sourceType:v.sourceType??'stored GSC snapshot'}])),categories:[]};
for(const key of [...new Set(products.map(p=>p.category?.key))]){
 const rows=products.filter(p=>p.category?.key===key);const urls=new Set(rows.map(p=>'/produkt/'+p.slug+'/'));
 const comps=comparisons.filter(c=>c.items?.some(i=>rows.some(p=>p.slug===i.slug)));
 comps.forEach(c=>urls.add('/vergleiche/'+c.slug+'/'));
 const pattern={trinkbrunnen:/trinkbrunnen|katze-trinkt|wasser.*katze/,katzenklappen:/katzenklappe/,'automatische-katzentoiletten':/katzentoilette|katzenklo/,haustierkameras:/haustierkamera/}[key];
 const guides=content.filter(p=>fs.existsSync('/private/tmp/pt366-before-dist/'+p.slug+'/index.html')&&(p.decisionJourney?.cluster===key||p.hub?.sections?.includes(key)||pattern?.test(p.slug))); 
 guides.forEach(g=>urls.add('/'+g.slug+'/'));
 const localTraffic=Object.fromEntries(Object.entries(traffic).map(([provider,v])=>{const pages=(v.pages??[]).filter(p=>{try{return urls.has(new URL(p.page??p.url,'https://pfotentechnik.de').pathname)}catch{return false}});return [provider,{pages,clicks:pages.reduce((n,p)=>n+(p.clicks??0),0),impressions:pages.reduce((n,p)=>n+(p.impressions??0),0),note:'Only matching rows in this stored export; absent rows are not proof of zero traffic.'}]}));
 result.categories.push({key,publishedProducts:rows.length,publishedWithScore:count(rows,p=>calculateProductScore(p).score!=null),withCurrentEurOffer:count(rows,p=>resolveCommerceOffers(p).some(o=>o.canLink&&o.current!=null&&o.currency==='EUR')),withMerchant:count(rows,p=>resolveCommerceOffers(p).some(o=>o.canLink)),withSubscriptionDocumentation:count(rows,p=>p.subscription?.status&&p.subscription.status!=='unknown'),withConsumables:count(rows,p=>p.consumables?.length>0),comparisonUrls:comps.map(c=>'/vergleiche/'+c.slug+'/'),integratedUrls:comps.filter(c=>categoryRoutes[c.slug]).map(c=>'/vergleiche/'+c.slug+'/'),guideUrls:guides.map(p=>'/'+p.slug+'/'),technicalFields:[...new Set(rows.flatMap(p=>p.specs?.map(s=>s.label)??[]))],editorialInsights:rows.map(p=>({slug:p.slug,bestFor:p.decision?.bestFor??[],attention:p.decision?.attention??[],assessment:p.editorial?.assessmentType??p.testStatus})),localTraffic});
}
fs.writeFileSync('reports/category-expansion-36.6/inventory.json',JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result.categories.map(({key,publishedProducts,withCurrentEurOffer,withMerchant})=>({key,publishedProducts,withCurrentEurOffer,withMerchant}))));
