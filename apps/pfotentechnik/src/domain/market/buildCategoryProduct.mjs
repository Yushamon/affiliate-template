import {referenceTime} from '../buildClock.mjs';
import {buildMarketProduct} from './buildMarketProduct.mjs';
import {known,outerDimensions} from './categoryDecision.mjs';
import {deviceAccessoryCosts} from '../accessories.mjs';
import {calculateConsumableCost} from '../consumableCosts.mjs';

const text=v=>typeof v==='string'?v.trim():'';
const unclear=v=>!text(v)||/unbekannt|nicht.{0,30}(belegt|dokumentiert|bestätigt|ausgewiesen)|prüfen|widersprüch/i.test(text(v));
const yes=v=>typeof v==='boolean'?v:unclear(v)?null:/^(nein|kein|ohne)/i.test(v)?false:/^ja\b/i.test(v)?true:null;
export function buildCategoryProduct(data,{kind,accessoryProducts=[],...options}){
 const p=buildMarketProduct(data,options);if(!p)return null;
 const c=data.comparisonData?.custom??{},spec=(...labels)=>data.specs?.find(s=>labels.some(l=>s.label.toLowerCase()===l.toLowerCase()))?.value;
 const get=(...keys)=>keys.map(k=>c[k]).find(v=>v!=null);
 const factRows=[],add=(label,value)=>{if(text(value))factRows.push({label,value:text(value),known:!unclear(value)});};
 const facts={multi:data.multiPet?.sharedUse==='supported'?true:data.multiPet?.sharedUse==='unavailable'?false:null};
 let features=[],restriction=[],profile='';
 const feature=(label,value)=>({label,value:value??'—',known:value!=null&&!unclear(value)});
 if(kind==='fountain'){
  const f=data.comparisonData?.fountain??{},power=known(f.powerType);
  Object.assign(facts,{capacity:f.capacityLiters??null,battery:power==null?null:['battery','mainsAndBattery'].includes(power),removablePump:known(f.pumpRemovable),dishwasher:known(f.dishwasherSafeParts)==null?null:known(f.dishwasherSafeParts).length>0,lowWater:known(f.lowWaterShutdown)});
  const pump=get('pumpe')??spec('Pumpe');facts.wirelessPump=!unclear(pump)&&!/nicht kabellos|kabelgebunden/i.test(pump)&&/kabellos/i.test(pump)?true:null;
  const material=get('material')??f.material?.join('; ')??'';
  const surface=get('trinkflache')??spec('Trinkfläche')??material.split(';').find(v=>/Trinkfläche|Trinkschale/.test(v));
  features=[feature('Vorrat',facts.capacity!=null?facts.capacity+' l':null),feature('Trinkfläche',surface),feature('Betrieb',power==null?null:{mains:'Netzstrom',battery:'Akku',mainsAndBattery:'Akku / Netzstrom'}[power]),feature('Pumpe',facts.removablePump===true?'Entnehmbar':null)];
  for(const [label,value] of [['Materialien',get('material')??f.material?.join('; ')],['Trinkfläche',surface],['Pumpe',pump],['Wasserführung',get('wasserfluss','betriebsmodi')??spec('Wasserfluss')],['Filter & Wechsel',get('filterwechsel','filter')??spec('Filter')],['Reinigung',get('reinigung')??spec('Reinigung')],['Pumpenpflege',get('pumpenreinigung')],['Spülmaschine',known(f.dishwasherSafeParts)?.join('; ')??get('spulmaschine')],['Wasserstand',get('wasserstand','wasserstandsanzeige')],['Trockenlaufschutz',get('trockenlaufschutz')],['Geräuschangabe',get('lautstarke','lautstaerke')??spec('Lautstärke')]])add(label,value);
  profile=facts.battery===true?'Flexibler Aufstellort mit Akkubetrieb':facts.removablePump===true?'Entnehmbare Pumpe für die Pflege':'Für einen festen Trinkplatz';
  restriction.push('Eine kabellose Pumpe bedeutet nicht automatisch Betrieb ohne Steckdose. Spülmaschinenfreigaben gelten nur für die genannten Teile.');
 }
 if(kind==='litter'){
  const l=data.litterCompatibility;
  facts.mineral=l&&l.status!=='unknown'&&l.evidence?.length?l.compatibleTypes?.includes('mineral-clumping')??null:null;facts.tofu=l&&l.status!=='unknown'&&l.evidence?.length?l.compatibleTypes?.includes('tofu')??null:null;
  const local=data.failureModes?.internetOutage?.functions?.coreOperation??data.failureModes?.internetOutage?.functions?.localSchedule;
  facts.withoutApp=local==='supported'?true:local==='unavailable'?false:null;
  const dimensions=spec('Abmessungen','Maße');facts.dimensions=outerDimensions(dimensions);
  const weight=get('katzengewicht','katzenprofil','mindestgewicht')??spec('Katzengewicht'),age=spec('Mindestalter');
  features=[feature('Bauform',get('bauform','system')??spec('Systemtyp')),feature('Katzengewicht',weight),feature('Einstieg',get('einstieg')??spec('Einstieg','Einstiegshöhe')),feature('Streu',get('streu')??spec('Streu','Katzenstreu'))];
  // Safety-related constraints remain visible, including the attribution of merchant-only claims.
  restriction=[weight?`Gewicht: ${weight}`:null,age?`Alter: ${age}`:null,...(data.decision?.attention??[]).filter(s=>/Alter|Monat|Gewicht|Kitten|unter\s*\d/i.test(s))].filter(Boolean);
  for(const [label,value]of [['Außenmaße',dimensions],['Mindestalter',age],['Gewichtsbereich',weight],['Eingang',get('innenraum','eingang')??spec('Eingang')],['Sensorik laut Produktdokumentation',get('elektronische_sicherheit','sicherheit')??spec('Sicherheit','Sensorik')],['Mechanische Schutzmerkmale',get('mechanische_sicherheit')],['Streubedingungen',l?.notes?.join(' ')],['Abfallbehälter',get('abfallbehaelter','abfall')??spec('Abfallbehälter')],['Bedienung',get('appdaten','app')??spec('Offline','App')],['Verbrauchsmaterial',get('wartung','folgekosten','kosten')??spec('Folgekosten','Beutel')]])add(label,value);
  restriction.push('Sensorangaben sind keine Sicherheitsgarantie. Automatik nur innerhalb der dokumentierten Gewichts- und Altersgrenzen verwenden.');
  profile=data.decision?.bestFor?.[0]??'';
 }
 if(kind==='flap'){
  const i=data.comparisonData?.catFlap?.installation??{},access=get('zugang')??spec('Zugang','Mikrochip-Kompatibilität');
  Object.assign(facts,{microchip:!unclear(access)&&!/keine Mikrochip|nicht.*Mikrochip/i.test(access)&&/Mikrochip|ISO.Chip|ISO-Mikrochip/i.test(access)?true:data.multiPet?.identificationMethods?.includes('microchip')&&data.multiPet?.identifiesIndividual==='supported'?true:null,tag:data.multiPet?.identificationMethods?.includes('rfidTag')?true:null,noHub:yes(get('hub_erforderlich'))===false||/nicht erforderlich/i.test(spec('App und Hub')??'')?true:null,timer:!unclear(get('richtungsrechte'))&& !/keine.*(timer|zeit)/i.test(get('richtungsrechte'))&&/timer|zeitsteuer|zeitplan/i.test(get('richtungsrechte'))?true:null,door:known(i.doorSupported),wall:known(i.wallSupported),glass:known(i.glassSupported)});
  if(/keine Mikrochip|nicht.*Mikrochip/i.test(access??''))facts.microchip=false;
  const passage=known(i.passageWidthMm)!=null&&known(i.passageHeightMm)!=null?`${known(i.passageWidthMm)} × ${known(i.passageHeightMm)} mm`:get('durchgang')??spec('Durchgang','Klappenöffnung');
  features=[feature('Zugang',access),feature('Richtungsrechte',get('richtungsrechte')??spec('Zugangssteuerung')),feature('Durchgang',passage),feature('Strom',get('strom')??spec('Stromversorgung'))];
  for(const [label,value]of [['Chip / Zugang',access],['Chipstandard',spec('Mikrochip-Kompatibilität')],['App / Hub',get('app')??spec('App und Hub','App')],['Hub erforderlich',get('hub_erforderlich')??spec('Hub')],['Einbau',get('einbau')??spec('Einbau')],['Ausschnitt',spec('Tür-/Wandausschnitt','Ausschnitt')],['Einbaubedingungen',i.notes?.join(' ')],['Zubehör / Lieferumfang',spec('Lieferumfang','PetSafe-Montage')],['Kompatibilität',spec('Kompatibilität')]])add(label,value);
  profile=get('rolle','produktrolle')??spec('Produkttyp')??'';
  restriction.push('Chipstandard, Einbaumaterial, Adapter und Tunnel vor der Montage prüfen. Eine Herstellerangabe zum Material ist keine pauschale Einbaufreigabe.');
  if(data.slug==='zeromouse-2-0')restriction.unshift('Nachrüstmodul: vorhandene kompatible Katzenklappe, USB-Netzteil und Kabel erforderlich; keine vollständige Katzenklappe.');
 }
 if(kind==='camera'){
  const cam=data.comparisonData?.camera??{},night=cam.nightVision;
  Object.assign(facts,{localStorage:cam.localStorage==='supported'?true:cam.localStorage==='unavailable'?false:null,noSubscription:['no-subscription','optional-subscription'].includes(data.subscription?.status)?true:data.subscription?.requiredForCoreFunction===true?false:null,nightVision:night==='supported'?true:yes(get('nachtsicht'))===true||/Farbnachtsicht|IR.Nachtsicht|automatische Nachtsicht/i.test(get('bild')??'')?true:null,audio:/Zwei-Wege-Audio/i.test(get('interaktion','audio')??spec('Interaktion','Audio')??'')?true:null});
  features=[feature('Bild',get('bild','video')??spec('Video','Auflösung')),feature('Speicherung',get('speicher')??spec('Speicherung','Lokale Speicherung')),feature('Interaktion',get('interaktion')??spec('Interaktion')),feature('Nachtsicht',get('nachtsicht')??spec('Nachtsicht','Nachtmodus'))];
  for(const [label,value]of [['Kostenlose Grundfunktionen',get('kostenlose_grundfunktionen')],['Bezahldienste',get('bezahlfunktionen','abo')],['Lokale Speicherung',get('lokale_speicherung')??spec('Lokale Speicherung')],['Cloud',get('cloud_erforderlich')??spec('Cloud')],['Erkennung',get('tiererkennung')??spec('Erkennung')],['Datenschutz',get('datenschutz')??spec('Datenschutz')],['Dienstabhängigkeit',get('herstellerdienst')],['Betrieb ohne Internet',data.failureModes?.internetOutage?.behavior]])add(label,value);
  profile=get('klasse')??spec('Produktklasse')??'';
  restriction.push('Lokaler Speicher allein belegt keinen vollständigen Betrieb ohne Internet. Cloud-Verlauf, Fernzugriff und Erkennung können getrennte Dienste benötigen.');
 }
 const consumables=(data.consumables??[]).map(item=>{
  const offer=item.offers?.find(o=>o.price?.currency==='EUR');
  const cost=calculateConsumableCost({product:data,consumableId:item.id,offerId:offer?.id,now:options.now});
  return {id:item.id,name:item.name,interval:known(item.replacementInterval),required:known(item.required),compatibility:known(item.compatibility),cost:cost.status==='calculated'&&cost.currency==='EUR'?{low:cost.annualCostLow,high:cost.annualCostHigh,checkedAt:cost.provenance.priceTimestamp,offerId:offer.id}:null};
 });
 const catalogCosts=deviceAccessoryCosts(accessoryProducts,data.slug,options.now??referenceTime()).map(row=>({slug:row.product.slug,title:row.product.title,variant:row.offer.variant.label,quotes:row.quotes}));
 const accessories=[...consumables.filter(c=>c.compatibility?.includes(data.slug)).map(c=>({productSlug:data.slug,componentId:c.id,type:'consumable',required:c.required,source:'existing-consumable-compatibility'})),...(data.repairability?.parts??[]).filter(x=>x.sourceUrl&&x.status==='supported').map(x=>({productSlug:data.slug,componentId:x.partNumber??null,type:x.type,required:null,source:x.sourceUrl}))];
 return {...p,kind,facts,features:features.slice(0,4),profile,factRows,restriction,subscription:data.subscription??null,consumables,accessories,catalogCosts,minimum12:null,caution:(kind==='litter'?restriction.filter(s=>!s.startsWith('Sensorangaben')&&!s.startsWith('Gewicht:')).join(' · '):null)||(restriction.find(s=>!/^Sensorangaben|^Eine kabellose|^Chipstandard|^Lokaler Speicher/.test(s))??data.decision?.attention?.[0]??p.caution)};
}
