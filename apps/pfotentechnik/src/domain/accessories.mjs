import {referenceTime,referenceDate} from './buildClock.mjs';
import {resolveCommerceOffers} from './commerceOffers.mjs';
import {calculateConsumableCost} from './consumableCosts.mjs';
import {confirmedCompatibility,packPurchaseAmounts} from './accessoryCompatibility.mjs';
export * from './accessoryCompatibility.mjs';
export function accessoryOffers(product,now=referenceTime()){
 return resolveCommerceOffers(product,{}, {now}).filter(o=>o.canLink).map(offer=>({...offer,label:offer.amazonLink?'Amazon':offer.label,variant:product.accessory.variants.find(v=>v.offerIds.includes(offer.id))})).filter(o=>o.variant);
}
export function accessoryCost(product,offer,years=1,{includedUnits=0,now=referenceDate()}={}){
 const unknown={known:false,unitPrice:null,consumption:null,payments:null};
 if(![1,3,5].includes(Number(years))||!Number.isInteger(includedUnits)||includedUnits<0)return unknown;
 const variant=product.accessory?.variants.find(v=>v.offerIds.includes(offer.id));
 if(!variant||!Number.isFinite(variant.quantity)||variant.quantity<=0||offer.current==null||offer.currency!=='EUR')return unknown;
 const unitPrice=offer.current/variant.quantity,interval=product.accessory.replacementInterval;
 if(!interval||product.accessory.unit!=='piece')return {...unknown,unitPrice};
 const relation=product.accessory.relations.find(r=>confirmedCompatibility.has(r.status));if(!relation)return {...unknown,unitPrice};
 // Project a catalog accessory into the existing, evidence-checked consumable calculator.
 const known=value=>({status:'known',value});
 const evidence=(url,fields)=>({source:'Dokumentierte Zubehördaten',url,accessedAt:product.evidenceSources?.find(s=>s.url===url)?.accessedAt??relation.checkedAt,sourceType:'manufacturer',fields,assertion:'Dokumentierte Modellzuordnung, Packungsgröße beziehungsweise Wechselintervall aus der angegebenen Quelle.'});
 const projected={slug:relation.device,consumables:[{id:product.slug,name:product.title,type:['filter','prefilter','desiccant','liner','deodorizer','litter'].includes(product.accessory.type)?product.accessory.type:'cleaningConsumable',packSize:known(variant.quantity),replacementInterval:known({minDays:interval.minDays,maxDays:interval.maxDays}),compatibility:known([relation.device]),offers:[{id:offer.id,price:offer.price,priceState:offer.priceState,availability:offer.availability}]}],evidenceSources:[evidence(relation.source,['consumables.0.compatibility']),evidence(product.evidenceSources?.[0]?.url??relation.source,['consumables.0.packSize']),evidence(interval.source,['consumables.0.replacementInterval'])]};
 const calculated=calculateConsumableCost({product:projected,consumableId:product.slug,offerId:offer.id,now,maxPriceAgeDays:14});
 if(calculated.status!=='calculated')return {...unknown,unitPrice,reasons:calculated.reasons};
 const payments=packPurchaseAmounts(variant.quantity,offer.current,interval,years,includedUnits);
 if(!payments)return {...unknown,unitPrice};
 return {known:true,unitPrice,years:Number(years),includedUnits,consumption:{low:calculated.annualCostLow*years,high:calculated.annualCostHigh*years},payments,scope:'Konstante Preise und dokumentiertes Wechselintervall; Verbrauchsanteil und volle Packungskäufe getrennt; Versand zusätzlich.'};
}
export function validateAccessoryCatalog(products,devices){
 const issues=[],slugs=new Set(),asins=new Map(devices.flatMap(p=>[p.asin,...(p.offers??[]).map(o=>{try{return new URL(o.officialProductUrl).pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/)?.[1]}catch{return null}})].filter(Boolean).map(a=>[a,p.slug]))),deviceSlugs=new Set(devices.map(p=>p.slug));
 for(const p of products){
  if(slugs.has(p.slug))issues.push(p.slug+': duplicate identity');slugs.add(p.slug);
  const seen=new Set(),offers=new Map((p.offers??[]).map(o=>[o.id,o]));
  if(!['piece','liter','kg'].includes(p.accessory.unit))issues.push(p.slug+': invalid unit');
  if(p.images?.hero&&!p.accessory.imageSource)issues.push(p.slug+': image permission/source missing');
  if(!p.evidenceSources?.length)issues.push(p.slug+': missing sources');
  for(const r of p.accessory.relations){if(!deviceSlugs.has(r.device))issues.push(p.slug+': unknown device '+r.device);if(seen.has(r.device))issues.push(p.slug+': contradictory/duplicate relation '+r.device);seen.add(r.device);if(r.status==='conditional'&&!r.conditions)issues.push(p.slug+': missing compatibility condition');}
  for(const v of p.accessory.variants){
   if(v.quantity!=null&&!(v.quantity>0&&Number.isFinite(v.quantity)&&(p.accessory.unit!=='piece'||Number.isInteger(v.quantity))))issues.push(p.slug+': invalid quantity');
   for(const id of v.offerIds){const offer=offers.get(id);if(!offer){issues.push(p.slug+': missing offer '+id);continue;}try{const u=new URL(offer.officialProductUrl);if(u.protocol!=='https:'||u.username||u.password)throw Error();if(offer.affiliate?.url){const affiliate=new URL(offer.affiliate.url);if(affiliate.protocol!=='https:'||affiliate.username||affiliate.password||(offer.affiliate.provider==='official'&&affiliate.origin!==u.origin))issues.push(p.slug+': invalid affiliate destination');}const asin=u.pathname.match(/\/(?:dp|gp\/product)\/([A-Z0-9]{10})/)?.[1];if(asin&&v.asin!==asin)issues.push(p.slug+': Amazon variant ASIN mismatch');}catch{issues.push(p.slug+': invalid merchant destination');}const price=offer.price?.current;if(price!=null&&v.quantity!=null&&(!Number.isFinite(price/v.quantity)||price/v.quantity<=0))issues.push(p.slug+': implausible unit price');} 
   if(v.asin){const owner=asins.get(v.asin);if(owner&&owner!==p.slug)issues.push(p.slug+': ASIN conflicts with '+owner);asins.set(v.asin,p.slug);}
  }
  if(p.rating!=null||p.score!=null)issues.push(p.slug+': accessory score not permitted');
 }
 return issues;
}

/** Catalog-backed consumable quotes augment existing costs without asserting complete TCO. */
export function deviceAccessoryCosts(products,device,now=referenceTime()){
 return compatibleAccessoriesForCosts(products,device).flatMap(p=>accessoryOffers(p,now).map(o=>({product:p,offer:o,quotes:[1,3,5].map(y=>accessoryCost(p,o,y,{now:new Date(now)}))})).filter(row=>row.quotes.some(q=>q.known)));
}
function compatibleAccessoriesForCosts(products,device){return products.filter(p=>p.accessory?.replacementInterval&&p.accessory.relations.some(r=>r.device===device&&confirmedCompatibility.has(r.status)));}
