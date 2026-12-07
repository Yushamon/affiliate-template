import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {featurePresence,scopedCapability,documentedBattery,documentedOffline,boundedTechnicalConsequence,validateProductTechnicalData,technicalConsequences} from '../src/domain/productExperience/technicalSemantics.mjs';
import {inspectDecisionFacts} from '../src/domain/productExperience/decisionQuality.mjs';import {buildLegacyDecisionFacts} from '../src/domain/productExperience/legacyConsequences.ts';
import {auditProductQuality,inspectProductHtml,productModel} from '../scripts/product-quality/audit.mjs';import {sourceInventory} from '../scripts/indexation/scan.mjs';
import {compatibilityFor,confirmedCompatibility} from '../src/domain/accessoryCompatibility.mjs';import {accessoryCost} from '../src/domain/accessories.mjs';
import {evaluateCategoryFit} from '../src/domain/productExperience/categoryFitEngine.ts';
const products=sourceInventory().filter(r=>r.collection==='products'),devices=products.filter(p=>!p.data.accessory),entries=devices.map(p=>({id:p.data.slug,data:p.data}));
const feeder={slug:'new-draft',publicationStatus:'draft',category:{key:'futterautomaten'},specs:[]};
test('37.2 scoped evidence distinguishes missing, absent, present and unrelated negation',()=>{
 assert.equal(featurePresence('Keine Mikrochip-Erkennung; Kamera-KI','chip'),false);
 assert.equal(featurePresence('RFID-Halsbandanhänger','chip'),null);
 assert.equal(featurePresence('Nicht dokumentiert, ob WLAN vorhanden ist','wifi'),null);
 assert.equal(featurePresence('2,4 GHz; 5-GHz-WLAN nein','wifi'),true);
 assert.equal(scopedCapability({...feeder,comparisonFilters:{app:true},specs:[{label:'Verbindung',value:'Bluetooth/App'}]},'wifi'),null);
 assert.equal(scopedCapability({...feeder,specs:[{label:'WLAN',value:'Nicht vom Hersteller ausgewiesen'}]},'wifi'),null);
});
test('37.2 no WLAN, battery backup, unknown battery and wireless pump do not prove offline or cordless operation',()=>{
 assert.equal(documentedOffline({...feeder,comparisonFilters:{app:false}}),null);
 assert.equal(documentedBattery({...feeder,specs:[{label:'Pumpe',value:'Kabellose Pumpe'},{label:'Stromversorgung',value:'Netzteil'}]}),null);
 assert.equal(documentedBattery({...feeder,specs:[{label:'Akku',value:'5200 mAh; Austausch nicht dokumentiert'}]}),true);
 assert.equal(documentedOffline({...feeder,specs:[{label:'Offline-Betrieb',value:'Gespeicherte Zeitpläne laufen ohne Internet weiter'}]}),true);
 assert.equal(documentedOffline({...feeder,failureModes:{internetOutage:{status:'partial'}}}),null);
});
test('37.2 German words and compound fields keep food, battery, tank, manual bowl and schedule meanings separate',()=>{
 const specs=[{label:'Krokettengröße gefriergetrocknet',value:'höchstens 9 mm'},{label:'Portionierung',value:'manuell eingefüllte Napfportion; keine automatische Dosierung'},{label:'Batterielaufzeit',value:'Herstellerangabe bis zwölf Monate'}];
 const facts=inspectDecisionFacts({...feeder,specs}).facts;
 assert.ok(facts.some(f=>f.consequence===technicalConsequences.kibble));assert.ok(facts.some(f=>f.consequence===technicalConsequences.manualFood));
 assert.ok(facts.every(f=>!/stellplatz|koerpergroesse|Batterien oder Notstrom überbrücken/.test(f.consequence)));
 const water={...feeder,category:{key:'trinkbrunnen'},specs:[{label:'Akkukapazität',value:'5200 mAh'},{label:'Kapazität',value:'3 Liter'}]};
 assert.ok(inspectDecisionFacts(water).facts.filter(f=>/Akku/.test(f.label)).every(f=>! /nachfüllen|Portionsgröße/.test(f.consequence)));
 assert.ok(buildLegacyDecisionFacts(feeder,specs).some(f=>f.consequence===technicalConsequences.kibble));
});
test('37.2 category guards reject source mutations including future drafts and leave original evidence intact',()=>{
 const data=structuredClone(feeder);data.specs=[{label:'Akkulaufzeit',value:'5000 mAh'}];assert.ok(validateProductTechnicalData(data).some(i=>i.code==='TECH_RUNTIME_ENERGY'));
 data.decisionFacts=[{label:'Krokettengröße',value:'12 mm',consequence:'Die Körpergröße und der Stellplatz entscheiden.'}];assert.ok(validateProductTechnicalData(data).some(i=>i.code==='TECH_KIBBLE_CONTEXT'));
 data.decisionFacts=[{label:'Kamera',value:'Nein',consequence:'Die Kontrolle beschränkt sich auf Statusmeldungen und Protokolle.'}];assert.ok(validateProductTechnicalData(data).some(i=>i.code==='TECH_NEGATED_FEATURE_CLAIM'));
 data.decisionFacts=[{label:'Batterie',value:'Nicht vom Hersteller ausgewiesen',consequence:'Batterien überbrücken den Stromausfall.'}];assert.ok(validateProductTechnicalData(data).some(i=>i.code==='TECH_UNKNOWN_POWER'));
 assert.deepEqual(feeder.specs,[]);
});
test('37.2 stale fountain comparison claims cannot override mains or dishwasher restrictions',()=>{
 const data={category:{key:'trinkbrunnen'},specs:[{label:'Akku',value:'Nein'},{label:'Reinigung',value:'Nicht spülmaschinengeeignet'}],comparisonData:{custom:{stromversorgung:'Akku, Netzbetrieb',reinigung:'Spülmaschinengeeignet'}}};
 assert.deepEqual(validateProductTechnicalData(data).map(i=>i.code).sort(),['TECH_COMPARISON_CLEANING','TECH_COMPARISON_POWER']);
});
test('37.2 concrete formerly wrong capabilities retain field and feature boundaries',()=>{
 const get=slug=>devices.find(p=>p.data.slug===slug).data;
 const flappie=productModel()({currentEntry:{id:'flappie',data:get('flappie')},allProducts:entries});assert.equal(flappie.categoryFitProfile.supportsChip,false);
 const solo=productModel()({currentEntry:{id:'petkit-eversweet-solo-2-fountain',data:get('petkit-eversweet-solo-2-fountain')},allProducts:entries});assert.equal(solo.categoryFitProfile.hasBattery,false);assert.notEqual(solo.categoryFitProfile.hasWifi,true);
 const c200=productModel()({currentEntry:{id:'cat-mate-c200',data:get('cat-mate-c200')},allProducts:entries});assert.deepEqual(c200.categoryFitProfile.installTypes,[]);
 const sure=get('surefeed-microchip-pet-feeder');assert.ok(inspectDecisionFacts(sure).facts.some(f=>f.consequence===technicalConsequences.manualFood));
 const rfid=get('petlibro-one-rfid-smart-feeder');assert.ok(inspectDecisionFacts(rfid).facts.every(f=>f.consequence!==technicalConsequences.manualFood));
});
test('37.2 all accessories keep exact compatibility, pack size and evidence-dependent unknown costs',()=>{
 const accessories=products.filter(p=>p.data.accessory);assert.ok(accessories.length);
 for(const {data}of accessories){assert.equal(data.rating,undefined);assert.equal(data.score,undefined);assert.ok(!confirmedCompatibility.has(compatibilityFor(data,'invented-model').status));
  for(const relation of data.accessory.relations)assert.ok(devices.some(p=>p.data.slug===relation.device));
  assert.equal(accessoryCost(data,{id:'invented',current:10,currency:'EUR'}).known,false);
 }
});
test('37.2 model/source/schema/DOM mutation checks cover the actual public detail pages',()=>{
 const rows=devices.filter(p=>p.data.publicationStatus!=='draft'&&!p.data.publicationBlockers?.length);
 for(const p of rows){const html=fs.readFileSync(new URL('../dist/'+p.route.replace(/^\//,'')+'index.html',import.meta.url),'utf8');assert.deepEqual(inspectProductHtml(p.data,html,{entries}),[],p.data.slug)}
 const p=rows.find(p=>p.data.slug==='petkit-eversweet-solo-2-fountain'),html=fs.readFileSync(new URL('../dist/'+p.route.replace(/^\//,'')+'index.html',import.meta.url),'utf8');
 const changed=html.replaceAll('"name":"PETKIT Eversweet Solo 2"','"name":"Different model"');assert.notEqual(changed,html);assert.ok(inspectProductHtml(p.data,changed,{entries}).some(i=>i.code==='HTML_SCHEMA_IDENTITY'));
 const changedProfile=html.replaceAll('"hasBattery":false','"hasBattery":true');assert.notEqual(changedProfile,html);assert.ok(inspectProductHtml(p.data,changedProfile,{entries}).some(i=>i.code==='HTML_PROFILE_EVIDENCE'));
});
test('37.2 inventory and source audit are dynamic across categories, accessories and drafts',()=>{
 const audit=auditProductQuality();assert.equal(audit.devices+audit.accessories,products.length);assert.deepEqual(audit.issues,[]);assert.ok(audit.drafts.length);assert.ok(audit.comparisons.length);assert.ok(audit.integrationFiles.length);
 const source=fs.readFileSync(new URL('../scripts/product-standard-3/enrich.mjs',import.meta.url),'utf8');assert.match(source,/data.accessory \? \[\] : inspectDecisionFacts/);assert.doesNotMatch(source,/function consequenceFor/);
});

test('37.2 unknown capabilities and battery backup cannot become positive Offline advice or a feeding schedule',async()=>{
 const raw={...feeder,title:'Fixture',specs:[],comparisonFilters:{app:false,backupPower:true}};
 const profile=productModel()({currentEntry:{id:raw.slug,data:raw},allProducts:[]}).categoryFitProfile;
 const offline=evaluateCategoryFit(profile,{wifi:'offline'});assert.ok(!offline.reasons.some(r=>r.kind==='positive'));assert.ok(offline.reasons.some(r=>r.kind==='neutral'));
 const {resolveComparisonValue}=await import('../scripts/comparison-platform/data-platform.mjs');
 assert.equal(resolveComparisonValue({product:{data:raw},criterion:{key:'offline-zeitplan',label:'Offline-Zeitplan',fallback:'–'}}),'–');
 const explicit={...raw,specs:[{label:'Offline-Betrieb',value:'Gespeicherte Zeitpläne laufen ohne Internet weiter'}]};
 assert.match(resolveComparisonValue({product:{data:explicit},criterion:{key:'offline-zeitplan',label:'Offline-Zeitplan'}}),/Gespeicherte/);
});
