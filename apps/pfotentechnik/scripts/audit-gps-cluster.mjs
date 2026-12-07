import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import yaml from 'js-yaml';
import {parse} from 'parse5';
import {isPublishedProduct} from '../src/domain/productPublication.mjs';
import {inspectDecisionFacts} from '../src/domain/productExperience/decisionQuality.mjs';
import {isGpsProduct, validateGpsTechnicalData, foreignGpsContext, technicalText, runtimeDays} from '../src/domain/productExperience/technicalSemantics.mjs';

const appRoot = fileURLToPath(new URL('../', import.meta.url));
export const walkFiles = dir => fs.existsSync(dir) ? fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => e.isDirectory() ? walkFiles(path.join(dir,e.name)) : [path.join(dir,e.name)]) : [];
export const readContent = file => {
  const source = fs.readFileSync(file, 'utf8');
  const match = source.match(/^---\s*\n([\s\S]*?)\n---/);
  if (!match) throw Error(`Frontmatter fehlt: ${file}`);
  return {file:path.relative(appRoot,file),source,data:yaml.load(match[1], {schema:yaml.JSON_SCHEMA})};
};
export const nodesOf = function*(node) {if (!node) return;yield node;for (const child of node?.childNodes ?? []) yield* nodesOf(child);};
export const attr = (node,key) => node?.attrs?.find(a=>a.name===key)?.value;
export const textOf = node => node?.nodeName === '#text' ? node.value : ['script','style'].includes(node?.tagName) ? '' : (node?.childNodes ?? []).map(textOf).join(' ');
const clean = value => String(value??'').replace(/\s+/g,' ').trim();
const hasClass = (node, name) => (attr(node,'class')??'').split(/\s+/).includes(name);
export function inspectGpsHtml(html, data) {
  const nodes=[...nodesOf(parse(html))],errors=[];
  const facts=nodes.find(n=>hasClass(n,'decision-facts'));
  if (!facts) errors.push('GPS_DECISION_FACTS_MISSING');
  const main=nodes.find(n=>n.tagName==='main');
  if (foreignGpsContext(textOf(main))) errors.push('GPS_PRODUCT_FOREIGN_CONTEXT');
  if (foreignGpsContext(textOf(facts))) errors.push('GPS_RENDERED_FOREIGN_CONTEXT');
  const decisionRows=[...nodesOf(facts)].filter(n=>n.tagName==='dl').flatMap(dl=>(dl.childNodes??[]).filter(n=>n.tagName==='div').map(row=>{
    const children=[...nodesOf(row)];
    return {label:clean(textOf(children.find(n=>n.tagName==='span'))),value:clean(textOf(children.find(n=>n.tagName==='strong'))),consequence:clean(textOf(children.find(n=>n.tagName==='dd')))};
  }));
  const expected=inspectDecisionFacts(data).facts;
  if(decisionRows.length!==expected.length||expected.some((fact,i)=>['label','value','consequence'].some(key=>technicalText(fact[key])!==technicalText(decisionRows[i]?.[key]))))errors.push('GPS_DECISION_PROJECTION');
  const specs=nodes.find(n=>hasClass(n,'details__specs'));
  if (!specs) errors.push('GPS_SPECS_MISSING');
  const specRows=[...nodesOf(specs)].filter(n=>n.tagName==='dl').flatMap(dl=>(dl.childNodes??[]).filter(n=>n.tagName==='div').map(row=>({label:clean(textOf((row.childNodes??[]).find(n=>n.tagName==='dt'))),value:clean(textOf((row.childNodes??[]).find(n=>n.tagName==='dd')))})));
  for(const s of data.specs??[])if(!specRows.some(r=>technicalText(r.label)===technicalText(s.label)&&technicalText(r.value)===technicalText(s.value)))errors.push(`GPS_SPEC_PROJECTION: ${s.label}`);
  const canonical=attr(nodes.find(n=>n.tagName==='link'&&attr(n,'rel')==='canonical'),'href');
  if(canonical!==`https://pfotentechnik.de${data.productUrl??`/produkt/${data.slug}/`}`)errors.push('GPS_CANONICAL');
  const json=[];
  for(const n of nodes.filter(n=>n.tagName==='script'&&attr(n,'type')==='application/ld+json')){
    try{json.push(JSON.parse((n.childNodes??[]).map(c=>c.value??'').join('')));}catch{errors.push('GPS_JSONLD_PARSE');}
  }
  const flatten=value=>Array.isArray(value)?value.flatMap(flatten):value&&typeof value==='object'?[value,...Object.values(value).flatMap(flatten)]:[];
  const products=json.flatMap(flatten).filter(n=>n['@type']==='Product'&&n.sku===data.slug);
  if(products.length!==1)errors.push('GPS_PRODUCT_SCHEMA');
  for(const product of products){
    if(product.url!==canonical)errors.push('GPS_SCHEMA_URL');
    if(clean(product.description)!==clean(data.seo?.description??data.description))errors.push('GPS_SCHEMA_DESCRIPTION');
    if(foreignGpsContext(product.description))errors.push('GPS_SCHEMA_FOREIGN_CONTEXT');
    for(const property of product.additionalProperty??[]){
      const spec=(data.specs??[]).find(s=>technicalText(s.label)===technicalText(property.name));
      if(!spec||technicalText(spec.value)!==technicalText(property.value))errors.push(`GPS_SCHEMA_PROPERTY: ${property.name}`);
    }
  }
  return {errors,canonical,decisionFacts:clean(textOf(facts)),decisionRows,specRows,structuredProducts:products.length};
}
export function auditGps({rendered=false}={}) {
  const contentRoot=path.join(appRoot,'src/content');
  const all=walkFiles(path.join(contentRoot,'products')).filter(f=>/\.mdx?$/.test(f)).map(readContent);
  // No publication filter: imports and drafts are validated too.
  const products=all.filter(p=>isGpsProduct(p.data));
  const slugs=products.map(p=>p.data.slug), errors=[], renderedPages=[];
  for(const {file,data} of products){
    for(const issue of validateGpsTechnicalData(data))errors.push({file,...issue});
    const generated=inspectDecisionFacts(data).facts;
    for(const fact of generated)if(foreignGpsContext([fact.label,fact.value,fact.consequence].join(' ')))errors.push({file,code:'GPS_GENERATED_FOREIGN_CONTEXT',fact});
    if(rendered&&isPublishedProduct(data)){
      const route=data.productUrl??`/produkt/${data.slug}/`,fileHtml=path.join(appRoot,'dist',route,'index.html');
      if(!fs.existsSync(fileHtml)){errors.push({file,code:'GPS_HTML_MISSING',route});continue;}
      const result=inspectGpsHtml(fs.readFileSync(fileHtml,'utf8'),data);
      renderedPages.push({slug:data.slug,route,...result});
      for(const code of result.errors)errors.push({file,code});
    }
  }
  const related={};
  for(const collection of ['comparisons','pages']){
    related[collection]=walkFiles(path.join(contentRoot,collection)).filter(f=>/\.mdx?$/.test(f)).map(readContent)
      .filter(p=>/gps-tracker|GPS-Tracker/.test(p.source)||slugs.some(slug=>p.source.includes(slug)))
      .map(({file,data})=>({file,slug:data.slug,route:collection==='comparisons'?`/vergleiche/${data.slug}/`:`/${data.slug}/`}));
  }
  // Inspect the actual generated documents of every related page; unrelated
  // product cards may legitimately mention other categories, so don't ban
  // foreign words in their full page text.
  const relatedRendered=[];
  if(rendered)for(const page of Object.values(related).flat()){
    const file=path.join(appRoot,'dist',page.route,'index.html');
    if(!fs.existsSync(file)){errors.push({file:page.file,code:'GPS_RELATED_HTML_MISSING'});continue;}
    const html=fs.readFileSync(file,'utf8'),nodes=[...nodesOf(parse(html))];
    const cards=nodes.filter(n=>hasClass(n,'market-card')&&slugs.some(s=>attr(n,'data-slug')===s));
    for(const card of cards){
      const slug=attr(card,'data-slug'),data=products.find(p=>p.data.slug===slug)?.data;
      if(foreignGpsContext(textOf(card)))errors.push({file:page.file,slug,code:'GPS_CARD_FOREIGN_CONTEXT'});
      const features=[...nodesOf(card)].filter(n=>n.tagName==='dl'&&hasClass(n,'market-card__features'));
      const battery=features.flatMap(dl=>dl.childNodes??[]).find(n=>/^akku/i.test(clean(textOf((n.childNodes??[]).find(n=>n.tagName==='dt')))));
      const runtime=runtimeDays(textOf(battery));
      if(data?.gps?.batteryMaxDays!=null&&!runtime.some(days=>Math.abs(days-data.gps.batteryMaxDays)<0.00001))errors.push({file:page.file,slug,code:'GPS_CARD_RUNTIME_PROJECTION'});
    }
    if(page.file.includes('/comparisons/')&&cards.length===0)errors.push({file:page.file,code:'GPS_CARDS_MISSING'});
    const schemas=nodes.filter(n=>n.tagName==='script'&&attr(n,'type')==='application/ld+json');
    for(const n of schemas)try{JSON.parse((n.childNodes??[]).map(n=>n.value??'').join(''));}catch{errors.push({file:page.file,code:'GPS_RELATED_JSONLD_PARSE'});}
    relatedRendered.push({...page,canonical:attr(nodes.find(n=>n.tagName==='link'&&attr(n,'rel')==='canonical'),'href'),structuredBlocks:schemas.length,gpsCards:cards.length});
  }
  return {products:products.map(({file,data})=>({file,slug:data.slug,published:isPublishedProduct(data),sources:data.sources})),related,renderedPages,relatedRendered,errors};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const report=auditGps({rendered:process.argv.includes('--rendered')});
  if(process.argv.includes('--report'))fs.writeFileSync(path.resolve(appRoot,'../../reports/gps-quality-2026-12-07/audit.json'),JSON.stringify(report,null,2)+'\n');
  console.log(`GPS-QA: ${report.products.length} Geräte (${report.products.filter(p=>!p.published).length} unveröffentlicht), ${report.related.comparisons.length} Vergleiche, ${report.related.pages.length} Seiten/Ratgeber, ${report.renderedPages.length} gerenderte Produkte, ${report.errors.length} Fehler.`);
  for(const error of report.errors)console.error(JSON.stringify(error));
  if(report.errors.length)process.exitCode=1;
}
