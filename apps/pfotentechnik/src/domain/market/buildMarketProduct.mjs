import {referenceDate} from '../buildClock.mjs';
// Build-time adapter over the existing product, commerce and decision-quality models.
import {resolveCommerceOffers} from '../commerceOffers.mjs';
import {inspectDecisionFacts,protectedDecisionSlugs} from '../productExperience/decisionQuality.mjs';
import {calculateProductScore} from '../productScore.ts';
import {subscriptionServiceCost} from '../subscriptionCosts.ts';
import {ownershipCostScenarios} from '../ownershipCosts.mjs';
const text=v=>String(v??'').trim();
const norm=v=>text(v).toLocaleLowerCase('de-DE');
const uncertain=v=>!text(v)||/unbekannt|unklar|nicht.{0,25}(belegt|ausgewiesen|bestätigt)|je (nach|angebots)variante|variante prüfen|widersprüch/i.test(text(v));
const evidenceBool=v=>typeof v==='boolean'?v:uncertain(v)?null:/^(nein|keine?\b|ohne\b)/i.test(v)?false:/^ja\b/i.test(v)?true:null;
function readFacts(d){
 const c=d.comparisonData?.custom??{},f=d.comparisonFilters??{},multi=d.multiPet??{},specs=d.specs??[];
 const get=(...keys)=>{for(const k of keys)if(c[k]!=null)return c[k];return undefined;};
 const spec=re=>specs.find(s=>re.test(s.label))?.value;
 const foodText=get('futterart','futterarten')??spec(/^Futterart$/i);
 const food=!uncertain(foodText)&&!/(?:nicht|kein|ohne|ungeeignet)/i.test(text(foodText))?[...(/trocken/i.test(foodText)?['dry']:[]),...(/nass/i.test(foodText)?['wet']:[])]:!text(foodText)&&f.foodType?.length?f.foodType:null;
 const separation=multi.individualAccess==='supported'?true:multi.individualAccess==='partial'?'limited':multi.individualAccess==='unavailable'?false:evidenceBool(get('tiertrennung'));
 const access=text(get('zugangskontrolle','zugang')??spec(/Zugang|Tiererkennung/i));
 const identification=multi.identificationMethods?.some(m=>['microchip','rfidTag'].includes(m))?true:/keine|freier zugang|nein|ohne/i.test(access)?false:/mikrochip|rfid/i.test(access)?true:null;
 const app=get('appErforderlich')??get('app','app_steuerung')??spec(/^App(?:[- /]Steuerung)?$/i);
 const withoutApp=typeof app==='boolean'?!app:evidenceBool(app)===false?true:null;
 const coolingText=text(get('kuehlprinzip','kuhlung','kühlung')??spec(/Kühlung/i));
 const cooling=uncertain(coolingText)?null:/(?:kein(?:e[nr]?)?|ohne)\s+Kühlakku/i.test(coolingText)?'none':/kühlakku/i.test(coolingText)?'packs':/keine|ohne/i.test(coolingText)?'none':/aktiv/i.test(coolingText)?'active':null;
 const offlineState=d.failureModes?.internetOutage?.functions?.localSchedule;
 const offlineText=get('offline_betrieb');
 const offline=offlineState==='supported'?true:offlineState==='unavailable'?false:!uncertain(offlineText)&&/gespeicherte.{0,25}(pläne|zeitpläne).{0,30}(ohne|weiter)/i.test(offlineText)?true:null;
 const power=d.failureModes?.powerOutage;
 const documentedBackup=text(get('notstrom'));
 const backup=power?.functions?.localSchedule==='supported'?true:power?.functions?.localSchedule==='unavailable'?false:power?.sourceUrl&&power.status==='supported'&&/lokale Fütterung weiter/i.test(power.behavior??'')?true:!uncertain(documentedBackup)&&/Zeitpläne laufen weiter/i.test(documentedBackup)?true:typeof f.backupPower==='boolean'?f.backupPower:null;
 const camera=typeof f.camera==='boolean'?f.camera:evidenceBool(get('kamera')??spec(/^Kamera$/i));
 // Numbers come only from a dedicated documented field, not arbitrary digits in product prose.
 const mealText=text(get('mahlzeiten_pro_tag','mahlzeiten')??spec(/^Mahlzeiten$/i));
 const meals=/^(?:bis(?: zu)?\s*)?(?:1\s*(?:bis|–|-)\s*)?(\d+)\s*(?:pro Tag|Mahlzeiten|$)/i.exec(mealText)?.[1];
 const localMeals=meals?Number(meals):/zwei Zeiten programmierbar/i.test(mealText)?2:null;
 const timedFeeding=/keine automatische (?:Ausgabe|Portionierung)/i.test(text(get('portionierung')))?false:localMeals!=null?true:null;
 const capacityText=text(get('futterkapazitat','kapazitat','kapazitaet'));
 const capacity=typeof f.reservoirLiters==='number'?f.reservoirLiters:/^(\d+(?:[.,]\d+)?)\s*(?:Liter|l\b)/i.exec(capacityText)?.[1];
 const animals=multi.sharedUse==='supported'?'fulfilled':multi.sharedUse==='partial'?'limited':multi.sharedUse==='unavailable'?'failed':/(?:für|ein bis|bis zu)\s*(?:zwei|2)\s*(?:Katzen|Tiere)/i.test(text(get('geeignet_fur'))+' '+text(d.useCase))?'fulfilled':'unknown';
 const appControl=evidenceBool(app)===false?false:!uncertain(app)&&/app|xiaomi home/i.test(text(app))?true:null;
 const methods=multi.identificationMethods??[];
 const accessLabel=methods.includes('microchip')?(methods.includes('rfidTag')?'Mikrochip / Halsband-Tag':'Mikrochip'):methods.includes('rfidTag')?'Halsband-Tag (RFID)':identification===false?'Freier Zugang':identification===true?/mikrochip/i.test(access)?'Mikrochip / RFID':'RFID-Erkennung':'Nicht bestätigt';
 return {food:food?.length?food:null,animals,separation,identification,withoutApp,cooling,offline,backup,camera,meals:localMeals,timedFeeding,capacity:capacity==null?null:Number(String(capacity).replace(',','.')),appControl,accessLabel,portion:text(get('portionierung')??spec(/Portionierung/i))||'Portionssteuerung nicht ausreichend belegt'};
}
export function buildMarketProduct(data,{editorialOrder=0,amazonConflicts=new Set(),now=referenceDate()}={}){
 if(protectedDecisionSlugs.includes(data.slug))return null;
 const checked=inspectDecisionFacts(data);const facts=readFacts(data);
 // Existing quality checks may invalidate a field, never silently choose one conflicting claim.
 for(const field of ['offline','backup','camera'])if(checked.uncertainties.some(u=>/CONFLICT/.test(u.code)&&new RegExp(field==='offline'?'offline|internet':field==='backup'?'strom|notstrom|batterie':'kamera','i').test(u.label??'')))facts[field]=null;
 const offers=resolveCommerceOffers(data,{placement:'market-comparison',pageType:'comparison'},{now:+now}).filter(o=>o.canLink&&(!o.amazonLink||!amazonConflicts.has(data.slug)&&!!o.amazonLink.asin&&o.mappingStatus==='verified'));
 const priceOffer=offers.find(o=>o.current!=null&&o.currency==='EUR');
 const purchase=priceOffer?.current??null;
 const historicalOffer=priceOffer?null:offers.find(o=>o.currency==='EUR'&&o.priceState!=='removed'&&Number.isFinite(o.price?.current)&&o.price.current>0&&Number.isFinite(Date.parse(o.price.checkedAt))&&Date.parse(o.price.checkedAt)<=+now);

 const service=data.subscription?.status==='optional-subscription'?0:subscriptionServiceCost(data.subscription,12,now);
 const minimum12=purchase!=null&&service!=null?purchase+service:null;
 const costs=ownershipCostScenarios({subscription:data.subscription??null},{purchase:purchase??''},now);
 return {slug:data.slug,title:data.title,manufacturer:data.manufacturer?.name,href:`/produkt/${data.slug}/`,editorialOrder,score:calculateProductScore(data).score,image:data.images?.thumbnail??data.images?.hero,facts,
 recommendation:data.recommendation??data.description,reason:data.recommendation??data.decision?.bestFor?.slice(0,2).join(' · ')??data.description,
 caution:data.decision?.attention?.[0]??data.weaknesses?.[0]??'Offene Modellmerkmale vor dem Kauf prüfen.',decisionFacts:checked.facts,
 purchase,historicalPrice:historicalOffer?.price.current??null,historicalPriceCheckedAt:historicalOffer?.price.checkedAt??null,primaryOfferId:priceOffer?.id??historicalOffer?.id,priceCheckedAt:priceOffer?.price?.checkedAt??null,minimum12,costsComplete:costs.every(c=>c.complete),mealSort:facts.meals,
 serviceLabel:!data.subscription?'Verpflichtende Dienstkosten nicht ausreichend dokumentiert.':data.subscription.status==='no-subscription'?'Kein verpflichtendes digitales Abo dokumentiert.':data.subscription.status==='optional-subscription'?'Optionaler Dienst; Grundfunktion ohne Pflichtabo.':'Verpflichtenden Dienst und aktuellen Tarif prüfen.',
 costNote:'Strom, Batterien und Verbrauchsmaterialien sind nicht vollständig beziffert. Keine vollständigen Gesamtkosten.',
 offers:offers.map(o=>({id:o.id,label:o.label,href:o.affiliateUrl,rel:o.rel,target:o.target,amazon:!!o.amazonLink,cta:o.amazonLink?'Preis bei Amazon prüfen':`Angebot bei ${o.label} prüfen`,price:o.current,checkedAt:o.price?.checkedAt,affiliate:o.commissionEligible})),
 sources:[...new Set([...(data.evidenceSources??[]).filter(s=>['manufacturer','support','manual','officialStore'].includes(s.sourceType)).map(s=>s.url),...Object.values(data.failureModes??{}).filter(s=>s.sourceUrl&&['manufacturer','support','manual'].includes(s.sourceType)).map(s=>s.sourceUrl),...checked.facts.map(f=>f.source)].filter(s=>/^https:\/\//.test(s)))].slice(0,4)};
}
export function amazonConflictSlugs(products){
 const groups=new Map();for(const p of products)for(const o of resolveCommerceOffers(p)){const asin=o.amazonLink?.asin;if(!asin)continue;const g=groups.get(asin)??new Set();g.add(p.slug);groups.set(asin,g);}
 return new Set([...groups.values()].filter(g=>g.size>1).flatMap(g=>[...g]));
}
