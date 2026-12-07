import {referenceDate} from '../buildClock.mjs';
import {subscriptionPaymentSchedule} from '../subscriptionCosts.ts';
export const gpsMoney = n => n == null ? 'Nicht beziffert' : new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n);
export function gpsPlanFacts(product,planIndex=product.defaultPlan??0){
 const sub=product.subscription,plan=sub?.plans?.[planIndex];
 const compatible=!plan?.compatibleSlugs||plan.compatibleSlugs.includes(product.slug);
 return Object.fromEntries(['live','fence','family','travel'].map(key=>{
  const device=product.deviceCapabilities?.[key];
  const supported=sub?.status==='no-subscription'?device:compatible?plan?.features?.[key]:null;
  return [key,supported===false?false:supported===true&&(device!==false)?true:null];
 }));
}
export function gpsQuote(product, months=36, planIndex=product.defaultPlan??0, assumeRenewal=false, now=referenceDate()) {
 const sub=product.subscription,plan=sub?.plans?.[planIndex];
 const schedule=subscriptionPaymentSchedule(sub,plan,months,{now,assumeRenewal});
 const allowed=!plan?.compatibleSlugs || plan.compatibleSlugs.includes(product.slug);
 const requiredUnknown=product.requiredHardware===true;
 const cash=allowed?schedule.cash:null;
 const total=product.purchase!=null&&cash!=null&&!requiredUnknown?Math.round((product.purchase+cash)*100)/100:null;
 const initial=product.purchase!=null&&schedule.initial!=null&&!requiredUnknown&&allowed?Math.round((product.purchase+schedule.initial)*100)/100:null;
 return {...schedule,cash,total,initial,monthly:total==null?null:Math.round(total/months*100)/100,planIndex,plan,
  reason:!allowed?'Tarif für dieses Gerät nicht belegt':requiredUnknown?'Zusätzliches Handgerät erforderlich; Preis nicht beziffert':schedule.reason,
  purchase:product.purchase,months,knownOneTimeCosts:plan?.activationFee??null,optionalCosts:null};
}
export function defaultGpsPlan(subscription,slug) {
 const plans=subscription?.plans??[];
 const candidates=plans.map((p,i)=>({p,i})).filter(({p})=>!p.compatibleSlugs||p.compatibleSlugs.includes(slug));
 return (candidates.find(({p})=>p.featured&&p.commitmentMonths<=12)??candidates.find(({p})=>p.commitmentMonths<=12&&p.billingPeriod==='annual')??candidates.find(({p})=>p.featured)??candidates[0])?.i??0;
}
export function gpsFeatureRows(p) {
 return [{label:'Gewicht',value:p.facts.weight!=null?`${p.facts.weight} g${p.weightBasis==='including-collar'?' inkl. Halsband':''}`:'—',known:p.facts.weight!=null},
 {label:'Herstellerlaufzeit',value:p.batteryLabel||'—',known:!!p.batteryLabel},
 {label:'Ortung',value:p.technology,known:true},
 {label:'Wasserschutz',value:p.waterproof||'—',known:!!p.waterproof},
 {label:'Tiergröße',value:p.minimumPetWeight!=null?`Ab ${p.minimumPetWeight} kg${p.maximumPetWeight?` bis ${p.maximumPetWeight} kg`:''}`:p.speciesLabel,known:true}];
}
export const gpsCriteria=Object.freeze([
 {key:'cat',label:'Für Katzen',options:[['yes','Für Katzen']]},
 {key:'smallDog',label:'Kleine Hunde ab Hersteller-Mindestgewicht',options:[['yes','Kleine Hunde']]},
 {key:'largeDog',label:'Für große Hunde',options:[['yes','Große Hunde']]},
 {key:'live',label:'Live-Ortung',options:[['yes','Live-Ortung']]},
 {key:'fence',label:'Virtuelle Zäune',options:[['yes','Virtuelle Zäune']]},
 {key:'noSubscription',label:'Ohne Pflichtabo',options:[['yes','Ohne Pflichtabo']]},
 {key:'replaceable',label:'Austauschbarer Akku',options:[['yes','Austauschbarer Akku']]},
 {key:'family',label:'Familienfreigabe im gewählten Tarif',options:[['yes','Familienfreigabe']]},
 {key:'travel',label:'Auslandsnutzung im gewählten Tarif',options:[['yes','Auslandsnutzung']]},
]);
export function gpsOptions(products){
 const numeric=(key,values)=>[...new Set(values.filter(v=>typeof v==='number'&&Number.isFinite(v)&&v>0))].sort((a,b)=>a-b).map(v=>({key,value:String(v)}));
 return [...gpsCriteria.map(c=>({key:c.key,value:'yes',label:c.label})),...numeric('weight',products.map(p=>p.facts.weight)),...numeric('budget',products.map(p=>p.purchase)),...numeric('minPrice',products.map(p=>p.purchase)),...numeric('totalBudget',products.map(p=>p.total)),...numeric('initialBudget',products.map(p=>p.initial))];
}
