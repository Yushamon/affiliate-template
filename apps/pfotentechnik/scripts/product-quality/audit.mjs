import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
import {parse} from 'parse5';import {buildSync} from 'esbuild';
import {sourceInventory,app,sha} from '../indexation/scan.mjs';import {nodesOf,attr,textOf} from '../audit-gps-cluster.mjs';
import {validateProductTechnicalData,isGpsProduct,scopedCapability,documentedBattery,documentedOffline} from '../../src/domain/productExperience/technicalSemantics.mjs';
import {validateAccessoryCatalog} from '../../src/domain/accessories.mjs';import {calculateProductScore} from '../../src/domain/productScore.ts';
const root=path.resolve(app,'../..'),dir=path.join(root,'reports/product-quality-37.2');
let model;
export function productModel(){
 if(!model){const code=buildSync({entryPoints:[path.join(app,'src/domain/productExperience/model.ts')],bundle:true,write:false,platform:'node',format:'cjs',define:{'import.meta.env.PROD':'true','import.meta.env.DEV':'false'}}).outputFiles[0].text;const module={exports:{}};new Function('require','module','exports',code)(createRequire(import.meta.url),module,module.exports);model=module.exports.buildProductExperienceModel;}
 return model;
}
const visible=node=>['script','style','template','noscript'].includes(node.tagName)?'':node.nodeName==='#text'?node.value:(node.childNodes??[]).map(visible).join(' ');
const n=value=>String(value??'').replace(/\s+/g,' ').trim();
const initialCase=value=>n(value).replace(/^([„"'([{]*)(\p{Lu})/u,(_m,p,c)=>p+c.toLocaleLowerCase('de-DE'));
export function inspectProductHtml(data,html,{entries=[]}={}){
 const issues=[],nodes=[...nodesOf(parse(html))],add=(code,path,message)=>issues.push({code,path,message});
 const canonical=attr(nodes.find(x=>x.tagName==='link'&&attr(x,'rel')==='canonical'),'href');if(canonical!=='https://pfotentechnik.de'+(data.productUrl??`/produkt/${data.slug}/`))add('HTML_CANONICAL',['canonical'],'Canonical/source mismatch');
 const schemas=nodes.filter(x=>x.tagName==='script'&&attr(x,'type')==='application/ld+json').flatMap(x=>JSON.parse((x.childNodes??[]).map(c=>c.value??'').join(''))).flatMap(x=>x['@graph']??x);
 const product=schemas.find(x=>x['@type']==='Product');if(!product)add('HTML_PRODUCT_SCHEMA',['Product'],'Missing Product JSON-LD');
 else{
  if(product.name!==data.title)add('HTML_SCHEMA_IDENTITY',['Product','name'],'Wrong model in structured data');
  if(data.accessory&&(product.review||product.aggregateRating))add('HTML_ACCESSORY_RATING',['Product'],'Accessories must stay unrated');
  if(product.review?.reviewRating?.ratingValue!==undefined&&product.review.reviewRating.ratingValue!==calculateProductScore(data).score)add('HTML_SCHEMA_SCORE',['Product','review'],'Editorial score mismatch');
 }
 if(data.accessory){
  for(const a of nodes.filter(x=>x.tagName==='a'&&(attr(x,'href')??'').startsWith('/produkt/'))){const target=attr(a,'href').split('/')[2],scope=(attr(a.parentNode,'class')??'')+' '+(attr(a,'class')??'');if(/compatib|relation/.test(scope)&&!data.accessory.relations.some(r=>r.device===target))add('HTML_COMPATIBILITY',['accessory','relations'],'Unbacked device link');}
  return issues;
 }
 const section=nodes.find(x=>x.tagName==='section'&&(attr(x,'class')??'').split(' ').includes('decision-facts'));
 if(section){
  const children=[...nodesOf(section)],terms=children.filter(x=>x.tagName==='dt'),labels=terms.map(t=>textOf((t.childNodes??[]).find(x=>x.tagName==='span'))),values=terms.map(t=>textOf((t.childNodes??[]).find(x=>x.tagName==='strong'))),consequences=children.filter(x=>x.tagName==='dd').map(x=>n(visible(x)));
  const expected=productModel()({currentEntry:{id:data.slug,data},allProducts:entries}).decisionFacts;
  if(labels.length!==expected.length)add('HTML_DECISION_COUNT',['decisionFacts'],'Rendered facts differ from the actual shared generator');
  expected.forEach((f,i)=>{if(n(labels[i])!==n(f.label)||initialCase(values[i])!==initialCase(f.value)||n(consequences[i])!==n(f.consequence))add('HTML_DECISION_VALUE',['decisionFacts',i],'Source, bounded consequence and HTML differ')});
 }else add('HTML_DECISION_SECTION',['decisionFacts'],'Missing decision facts');
 const profileNode=nodes.find(x=>attr(x,'data-fit-profile')!==undefined);
 if(profileNode){const profile=JSON.parse((profileNode.childNodes??[]).map(c=>c.value??'').join(''));
  const expected={hasWifi:scopedCapability(data,'wifi'),hasCamera:scopedCapability(data,'camera'),supportsChip:scopedCapability(data,'chip'),worksOffline:documentedOffline(data),hasBattery:documentedBattery(data)};
  // GPS battery rendering retains its already tested mode-specific contract.
  for(const [key,value]of Object.entries(expected))if(!(isGpsProduct(data)&&key==='hasBattery')&&profile[key]!==value)add('HTML_PROFILE_EVIDENCE',[key],'Capability is not supported by field-scoped evidence');
 }
 return issues;
}
const filesIn=dir=>fs.existsSync(dir)?fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?filesIn(path.join(dir,e.name)):[path.join(dir,e.name)]):[];
export function auditProductQuality({rendered=false}={}){
 const sources=sourceInventory(),products=sources.filter(p=>p.collection==='products'),devices=products.filter(p=>!p.data.accessory),accessories=products.filter(p=>p.data.accessory),entries=devices.filter(p=>p.data.publicationStatus!=='draft'&&!p.data.publicationBlockers?.length).map(p=>({id:p.data.slug,data:p.data}));
 const issues=products.flatMap(p=>validateProductTechnicalData(p.data).map(i=>({file:p.file,slug:p.data.slug,...i})));
 issues.push(...validateAccessoryCatalog(accessories.map(p=>p.data),devices.map(p=>p.data)).map(message=>({code:'ACCESSORY_CATALOG',message})));
 const htmlPages=[];
 if(rendered)for(const p of products){const file=path.join(app,'dist',p.route,'index.html'),published=p.data.publicationStatus!=='draft'&&!p.data.publicationBlockers?.length;
  if(!published){if(fs.existsSync(file))issues.push({slug:p.data.slug,code:'DRAFT_PUBLIC'});continue;}
  if(!fs.existsSync(file)){issues.push({slug:p.data.slug,code:'HTML_MISSING'});continue;}
  const html=fs.readFileSync(file,'utf8');issues.push(...inspectProductHtml(p.data,html,{entries}).map(i=>({slug:p.data.slug,...i})));htmlPages.push(p.route);
 }
 const counts=list=>Object.fromEntries([...new Set(list)].sort().map(k=>[k,list.filter(v=>v===k).length]));
 const integrationFiles=filesIn(path.join(app,'src')).filter(f=>/\.(?:astro|[cm]?[jt]sx?)$/.test(f)).filter(f=>/buildDecisionFacts|inspectDecisionFacts|resolveComparisonValue|mapProductToAdvisor|buildGiftCatalog|validateProductTechnical|AccessoryCard|ProductCard|ProductSchema|application\/ld\+json/.test(fs.readFileSync(f,'utf8'))).map(f=>path.relative(app,f));
 return {version:'37.2',scope:'Complete repository consistency inspection; not independent verification of every manufacturer claim',devices:devices.length,accessories:accessories.length,categories:counts(devices.map(p=>p.data.category.key)),accessoryTypes:counts(accessories.map(p=>p.data.accessory.type)),accessoryDeviceCategories:counts(accessories.map(p=>p.data.accessory.deviceCategory)),drafts:devices.filter(p=>p.data.publicationStatus==='draft').map(p=>p.data.slug),products:products.map(p=>({slug:p.data.slug,source:p.file,url:'https://pfotentechnik.de'+p.route,category:p.data.category?.key,accessoryType:p.data.accessory?.type??null,published:p.data.publicationStatus!=='draft'&&!p.data.publicationBlockers?.length,technicalFields:(p.data.specs??[]).length,relations:p.data.accessory?.relations??[],evidence:p.data.evidenceSources??[]})),comparisons:sources.filter(p=>p.collection==='comparisons').map(p=>({source:p.file,url:'https://pfotentechnik.de'+p.route,products:p.data.items??p.data.products??[]})),guides:sources.filter(p=>p.collection==='pages'&&(/produkt\//.test(p.body)||/products|Product|GiftGuide|comparison/.test(p.body))).map(p=>({source:p.file,url:'https://pfotentechnik.de'+p.route})),integrationFiles,renderedProducts:htmlPages.length,htmlPages,issues,passed:issues.length===0};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const rendered=process.argv.includes('--rendered'),result=auditProductQuality({rendered});fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,rendered?'audit-rendered.json':'inventory.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({devices:result.devices,accessories:result.accessories,renderedProducts:result.renderedProducts,issues:result.issues,passed:result.passed},null,2));if(!result.passed)process.exitCode=1;}
