import {referenceDate} from '../buildClock.mjs';
import {gpsRuntimeSpec} from '../productExperience/technicalSemantics.mjs';
import {resolveCommerceOffers,selectCommercePrice} from '../commerceOffers.mjs';
import {calculateProductScore} from '../productScore.ts';
import {defaultGpsPlan,gpsQuote,gpsPlanFacts} from './gpsCosts.mjs';
export const gpsLandingSlugs=Object.freeze(['beste-gps-tracker-fuer-hunde','beste-gps-tracker-fuer-katzen','gps-tracker-ohne-abo','gps-tracker-mit-langer-akkulaufzeit','kleine-gps-tracker-fuer-katzen']);
export function buildGpsMarketProduct(data,{editorialOrder=0,now=referenceDate()}={}) {
 if(data.category?.key!=='gps-tracker'||data.productStatus==='discontinued'||!data.gps)return null;
 const g=data.gps,read=re=>data.specs?.find(s=>re.test(s.label))?.value??null;
 const offers=resolveCommerceOffers(data,{placement:'market-comparison',pageType:'comparison'},{now:+now}).filter(o=>o.canLink);
 const selected=selectCommercePrice(data,{now:+now,offers}),purchase=selected?.current??null;
 const transmission=g.transmission;
 const technology=transmission==='vhf'?'GPS + VHF-Funk':transmission==='bluetooth'?'Bluetooth-Netzwerk':transmission==='lte'?'GPS + Mobilfunk':read(/^Ortung$/)||'Ortungsprinzip prüfen';
 const subscription=data.subscription?{...data.subscription,plans:(data.subscription.plans??[]).map(p=>({...p}))}:null;
 // Included months belong to a documented offer, never to every device link.
 if(subscription?.includedServiceMonths&&/Amazon-Angebot/.test(subscription.additionalCostNote??'')&&!selected?.offer.amazonLink)subscription.includedServiceMonths=0;
 const p={kind:'gps',slug:data.slug,title:data.title,manufacturer:data.manufacturer?.name,href:`/produkt/${data.slug}/`,editorialOrder,score:calculateProductScore(data).score,image:data.images?.thumbnail??data.images?.hero,
 purchase,primaryOfferId:selected?.id,priceCheckedAt:selected?.checkedAt,subscription,defaultPlan:defaultGpsPlan(subscription,data.slug),minimumPetWeight:g.minimumPetWeightKg??null,maximumPetWeight:g.maximumPetWeightKg??null,weightBasis:g.weightBasis,
 deviceCapabilities:{live:g.liveTracking??null,fence:g.virtualFence??null},technology,waterproof:g.waterproofRating??read(/Wasserschutz|Schutzklasse/),batteryLabel:gpsRuntimeSpec(data),batteryCondition:g.batteryCondition??null,
 dimensions:read(/Abmessungen|Gerätemaße/),attachment:read(/^Befestigung$/)??g.attachmentType,charging:read(/^Laden$|^Stromversorgung$/),requiredHardware:transmission==='vhf',
 speciesLabel:(g.animal??[]).map(a=>a==='cat'?'Katzen':'Hunde').join(' & '),reason:data.recommendation??data.description,caution:data.decision?.attention?.[0]??data.weaknesses?.[0]??(transmission==='vhf'?'Separates kompatibles Handgerät erforderlich.':'Ortung setzt passende Netz- und Satellitenabdeckung voraus.'),
 facts:{cat:g.animal?.includes('cat')??null,smallDog:g.animal?.includes('dog')&&g.minimumPetWeightKg!=null?g.minimumPetWeightKg<=4:null,largeDog:g.animal?.includes('dog')&&data.comparisonFilters?.petSize?.includes('large')?true:null,weight:g.deviceWeightGrams??null,live:g.liveTracking??null,fence:g.virtualFence??null,noSubscription:subscription?.status==='no-subscription',replaceable:read(/Akkutyp|Stromversorgung|Akkutechnik/)?/austauschbarer|austauschbar\b/i.test(read(/Akkutyp|Stromversorgung|Akkutechnik/))&&!/nicht|unklar|nicht eindeutig/i.test(read(/Akkutyp|Stromversorgung|Akkutechnik/)):null,family:null,travel:null},
 offers:offers.map(o=>({id:o.id,label:o.label,href:o.affiliateUrl,rel:o.rel,target:o.target,amazon:!!o.amazonLink,cta:`Bei ${o.label} ansehen`,price:o.current,checkedAt:o.price?.checkedAt,affiliate:o.commissionEligible})),
 sources:[...new Set([subscription?.source,...(data.evidenceSources??[]).filter(s=>['manufacturer','support','manual','officialStore'].includes(s.sourceType)).map(s=>s.url)].filter(u=>/^https:\/\//.test(u??'')))],decisionFacts:[],serviceLabel:'',minimum12:null};
 Object.assign(p.facts,gpsPlanFacts(p));
 const quote=gpsQuote(p,36,p.defaultPlan,false,now);p.total=quote.total;p.initial=quote.initial;
 return p;
}
