import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
import {z} from 'astro/zod';
import {batteryPresence, foreignGpsContext, isGpsProduct, validateGpsTechnicalData, formatGpsRuntime, runtimeDays} from '../src/domain/productExperience/technicalSemantics.mjs';
import {inspectDecisionFacts} from '../src/domain/productExperience/decisionQuality.mjs';
import {buildGpsMarketProduct} from '../src/domain/market/buildGpsMarketProduct.mjs';
import {buildLegacyDecisionFacts} from '../src/domain/productExperience/legacyConsequences.ts';
import {decisionFactFingerprint} from '../src/domain/productExperience/decisionFactReview.mjs';
import {auditGps,inspectGpsHtml} from '../scripts/audit-gps-cluster.mjs';

const gps = {slug:'new-unpublished-tracker',publicationStatus:'draft',category:{key:'gps-tracker'},specs:[]};
const inspect = specs => inspectDecisionFacts({...gps,specs}).facts;

test('Akku-Präsenz unterscheidet integrierte Akkus, Nebensatz-Negationen und fehlende Daten',()=>{
  for(const value of ['Integrierter Akku','Integrierter, wiederaufladbarer Akku; Austausch nicht dokumentiert','Wiederaufladbarer Akku','Austauschbarer Lithium-Ionen-Akku','Kein Netzteil enthalten; integrierter Akku','450 mAh','Bis zu acht Tage laut Hersteller'])assert.equal(batteryPresence(value),true,value);
  for(const value of ['Nein','Kein integrierter Akku','Akku ist nicht vorhanden','Kein wiederaufladbarer Akku'])assert.equal(batteryPresence(value),false,value);
  for(const value of ['',undefined,'Nicht dokumentiert','Keine Angabe, ob ein integrierter Akku vorhanden ist','Nicht eindeutig dokumentiert, ob Akku vorhanden ist','Keine Angaben darüber, ob ein Akku integriert ist','Akku nicht dokumentiert','Nein; integrierter Akku'])assert.equal(batteryPresence(value),null,value);
});

test('neue GPS-Produkte und Legacy-Renderer erzeugen keine Vorrats- oder Notstromtexte',()=>{
  const specs=[{label:'Akkukapazität',value:'450 mAh'},{label:'Stromversorgung',value:'Integrierter Akku; Austausch nicht dokumentiert'},{label:'Kapazität',value:'2 Liter'},{label:'Filterwechsel',value:'Monatlich'},{label:'Reinigung',value:'Nach Anleitung reinigen'}];
  for(const rows of [inspect(specs),buildLegacyDecisionFacts(gps,specs)]){
    assert.ok(rows.some(f=>/akku/i.test(f.label)));
    assert.ok(rows.every(f=>!foreignGpsContext([f.label,f.value,f.consequence].join(' '))));
    assert.ok(rows.every(f=>!['Kapazität','Filterwechsel'].includes(f.label)));
  }
  assert.deepEqual(inspect([{label:'Akku',value:'Nicht dokumentiert'}]),[]);
  assert.deepEqual(inspect([{label:'Akku',value:'Nein'}]),[]);
});

test('Akku, Kapazität und Laufzeit behalten ihre Einheiten und Herstellerbedingungen',()=>{
  assert.deepEqual(inspect([{label:'Akkulaufzeit',value:'450 mAh'}]),[]);
  const facts=inspect([{label:'Akkukapazität',value:'450 mAh'},{label:'Akkulaufzeit',value:'Bis zu 7 Tage mit Energiesparzone'}]);
  assert.ok(facts.some(f=>f.value.includes('450 mAh')&&f.value.includes('7 Tage')));
  assert.ok(facts.every(f=>!foreignGpsContext(f.consequence)));
  assert.ok(validateGpsTechnicalData({...gps,gps:{batteryMaxDays:3,batteryCondition:'Standardakku'},specs:[{label:'Akkulaufzeit',value:'Bis zu 68 Stunden'}]}).some(i=>i.code==='GPS_RUNTIME_CONFLICT'));
  assert.equal(validateGpsTechnicalData({...gps,gps:{batteryMaxDays:68/24,batteryCondition:'Standardakku'},specs:[{label:'Akkulaufzeit',value:'Bis zu 68 Stunden'}]}).length,0);
  assert.match(formatGpsRuntime({gps:{batteryMaxDays:68/24,batteryCondition:'Standardakku'}}),/68 Stunden/);
});

test('Kategorieprüfung sperrt sinngemäße Fremdtexte, auch in Entwürfen und freigegebenen Originalen',()=>{
  for(const text of ['Nachfüllintervalle beachten','Die Futterportionen bestimmen die Laufzeit','Wasserkapazität: 2 Liter','Regelmäßiger Filterwechsel','Die Pumpe läuft bei Stromausfall weiter','Batterie-Backup überbrückt den Ausfall','Stationäre Stromversorgung','Die Stromversorgung bestimmt, wie flexibel das Gerät steht.']){
    assert.equal(foreignGpsContext(text),true,text);
    const fact={label:'Akku',value:'450 mAh',consequence:text};
    const data={...gps,specs:[{label:'Akku',value:'450 mAh'}],decisionFacts:[fact]};
    assert.ok(validateGpsTechnicalData(data).some(i=>i.code==='GPS_FOREIGN_CONTEXT'));
    const approvals=[{slug:gps.slug,fingerprint:decisionFactFingerprint(fact),reviewedAt:'2026-12-07',reviewReference:'synthetic test'}];
    assert.ok(inspectDecisionFacts(data,data.specs,approvals).facts.every(f=>f.source!=='editorial'));
  }
  assert.equal(isGpsProduct({...gps,accessory:{deviceCategory:'gps-tracker'}}),false);
  assert.ok(validateGpsTechnicalData({...gps,category:{key:'futterautomaten'},gps:{}}).some(i=>i.code==='GPS_CATEGORY_CONFLICT'));
  assert.ok(validateGpsTechnicalData({...gps,specs:[{label:'Kapazität',value:'3 Liter'}]}).some(i=>i.code==='GPS_FOREIGN_CAPACITY'));
  assert.deepEqual(inspect([{label:'Backup',value:'Ja'}]),[]);
});

test('Strukturierte Daten, Abopflicht und Akku-Präsenz dürfen sich nicht widersprechen',()=>{
  const data={...gps,gps:{subscriptionRequired:true,batteryMaxDays:7,batteryCondition:'Sparzone'},subscription:{requiredForCoreFunction:false},comparisonData:{gps:{batteryMaxDays:14}},specs:[{label:'Akku',value:'Kein Akku'},{label:'Akkukapazität',value:'450 mAh'}]};
  const codes=validateGpsTechnicalData(data).map(i=>i.code);
  for(const code of ['GPS_BATTERY_CONFLICT','GPS_SUBSCRIPTION_CONFLICT','GPS_STRUCTURED_CONFLICT'])assert.ok(codes.includes(code),code);
});

test('echtes Astro-Produktschema stoppt Imports und erhält unbekannte GPS-Funktionen',async()=>{
  const result=await build({entryPoints:[new URL('../src/content/schema/product.ts',import.meta.url).pathname],bundle:true,write:false,platform:'node',format:'esm',plugins:[{name:'astro-collections',setup(builder){
    builder.onResolve({filter:/^astro(?::content|:loaders|\/loaders)$/},args=>({path:args.path,namespace:'stub'}));
    builder.onLoad({filter:/.*/,namespace:'stub'},()=>({contents:'export const defineCollection=x=>x;export const glob=x=>x;',loader:'js'}));
  }}]});
  const {createProductContentSchema}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64'));
  const schema=createProductContentSchema(()=>z.any());
  const source=JSON.parse(fs.readFileSync(new URL('../../../reports/gps-quality-2026-12-07/baseline.json',import.meta.url),'utf8'));
  // Use current complete product data, including all evidence fields.
  const {readContent}=await import('../scripts/audit-gps-cluster.mjs');
  const data=readContent(new URL('../src/content/products/tractive-dog-6.md',import.meta.url).pathname).data;
  assert.equal(schema.safeParse(data).success,true);
  const invalid=structuredClone(data);invalid.specs.push({label:'Notstrom',value:'Batterien überbrücken Stromausfälle'});
  const failed=schema.safeParse(invalid);assert.equal(failed.success,false);assert.ok(failed.error.issues.some(i=>i.message.includes('GPS_FOREIGN_CONTEXT')));
  const missing=structuredClone(data);delete missing.gps.liveTracking;delete missing.gps.virtualFence;delete missing.gps.activityTracking;
  const parsed=schema.parse(missing);assert.equal(parsed.gps.liveTracking,undefined);assert.equal(parsed.gps.virtualFence,undefined);assert.equal(parsed.gps.activityTracking,undefined);
  assert.equal(source.length,14);
});

test('alle GPS-Quelldaten inklusive künftiger Produkte bestehen den dynamischen Audit',()=>{
  const report=auditGps();assert.ok(report.products.length>=14);assert.deepEqual(report.errors,[]);
  for(const slug of ['tractive-dog-6','tractive-dog-6-xl','tractive-cat-6-mini'])assert.ok(report.products.some(p=>p.slug===slug));
});

test('generiertes HTML aller GPS-Produkte, Vergleiche und Ratgeber besteht den Audit',()=>{
  const report=auditGps({rendered:true});assert.deepEqual(report.errors,[]);
  assert.equal(report.renderedPages.length,report.products.filter(p=>p.published).length);
  assert.equal(report.relatedRendered.length,report.related.comparisons.length+report.related.pages.length);
});

test('HTML-Prüfung erkennt sichtbare und strukturierte Regressionen statt nur Quelldaten zu prüfen',()=>{
  const slug='tractive-dog-6',file=new URL(`../dist/produkt/${slug}/index.html`,import.meta.url);
  const report=auditGps({rendered:true}),original=fs.readFileSync(file,'utf8');
  const row=report.products.find(p=>p.slug===slug);
  return import('../scripts/audit-gps-cluster.mjs').then(({readContent})=>{
    const product=readContent(new URL(`../${row.file}`,import.meta.url).pathname).data;
    assert.deepEqual(inspectGpsHtml(original,product).errors,[]);
    const start=original.indexOf('class="decision-facts"');
    const wrong=original.slice(0,start)+original.slice(start).replace(/(<dd\b[^>]*>)/,'$1Bei Stromausfall läuft die Pumpe weiter. ');
    assert.ok(inspectGpsHtml(wrong,product).errors.includes('GPS_RENDERED_FOREIGN_CONTEXT'));
    const wrongValue=original.slice(0,start)+original.slice(start).replace(/(<strong\b[^>]*>)/,'$1999 ');
    assert.ok(inspectGpsHtml(wrongValue,product).errors.includes('GPS_DECISION_PROJECTION'));
    const corrupted=original.replace(/"sku":"tractive-dog-6"/, '"sku":"wrong-model"');
    assert.ok(inspectGpsHtml(corrupted,product).errors.includes('GPS_PRODUCT_SCHEMA'));
  });
});


test('Vergleichskarten verwenden Laufzeit je Modus statt Akkukapazität als Ersatzwert',async()=>{
  const {readContent}=await import('../scripts/audit-gps-cluster.mjs');
  const data=readContent(new URL('../src/content/products/paj-pet-finder-4g-mini.md',import.meta.url).pathname).data;
  const product=buildGpsMarketProduct(data);
  assert.ok(runtimeDays(product.batteryLabel).includes(data.gps.batteryMaxDays));
  assert.ok(product.batteryLabel.includes('Energiesparmodus'));
  assert.ok(product.batteryLabel.includes('kontinuierliches Tracking'));
  const capacityOnly={...data,specs:[{label:'Akku',value:'700 mAh'}]};
  assert.equal(buildGpsMarketProduct(capacityOnly).batteryLabel,null);
});


test('GPS-Befunde führen bestehende IDs fort und dürfen lokale Korrekturen nicht live melden',async()=>{
  const {validateFindings}=await import('../scripts/product-evidence/check-findings.mjs');
  const ledger=JSON.parse(fs.readFileSync(new URL('../research/editorial-findings.json',import.meta.url)));
  assert.deepEqual(validateFindings(ledger),[]);
  const byAlias=new Map(ledger.findings.flatMap(f=>(f.aliases??[]).map(alias=>[alias,f])));
  assert.equal(byAlias.get('GPS-001').id,'PTE-0001');assert.equal(byAlias.get('GPS-002').id,'PTE-0002');
  for(const alias of ['GPS-005','GPS-006','GPS-007','GPS-008','GPS-009']){
    const f=byAlias.get(alias);assert.ok(f.technicalCause);assert.equal(f.liveVerifiedOn,null);assert.equal(f.status,'Korrigiert, aber unveröffentlicht');
  }
  const copy=structuredClone(ledger);copy.findings[1].aliases=['GPS-001'];assert.ok(validateFindings(copy).some(e=>e.includes('duplicate GPS alias')));
});
