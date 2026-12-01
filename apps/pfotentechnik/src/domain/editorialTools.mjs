import {ownershipCostScenarios}from './ownershipCosts.mjs';
const number=v=>!(typeof v==='number'||typeof v==='string')||String(v).trim()===''?null:Number.isFinite(Number(v))&&Number(v)>=0?Number(v):null;
export const toolForPage=slug=>({'futtermenge-katze':'mixed','welche-portionsgroesse-ist-richtig':'portion','katzentrinkbrunnen-stromverbrauch':'power','automatische-katzentoilette-laufende-kosten':'ownership'}[slug]??null);
export function mixedFood({energy,wet,dry,wetShare,treats}){
 const [e,w,d,s,t]=[energy,wet,dry,wetShare,treats].map(number);if(e==null||e<=0||s==null||s>100||t==null||t>e||s>0&&!(w>0)||s<100&&!(d>0))return null;
 const remaining=e-t,wetGrams=s===0?0:remaining*s/100/w*100,dryGrams=s===100?0:remaining*(100-s)/100/d*100;
 const result={wetGrams,dryGrams,foodEnergy:remaining,treatEnergy:t,totalEnergy:remaining+t};return Object.values(result).every(Number.isFinite)?result:null;
}
export function calibratePortions(values,target){
 if(!Array.isArray(values)||values.length<2||values.length>100||values.some(v=>number(v)==null))return null;const xs=values.map(Number),goal=number(target),mean=xs.reduce((a,b)=>a+b,0)/xs.length;if(!(mean>0)||goal==null||!(goal>0))return null;
 const low=Math.max(1,Math.floor(goal/mean)),high=Math.max(1,Math.ceil(goal/mean)),count=goal/mean-low<=high-goal/mean?low:high;const result={belowMinimum:goal<mean,mean,min:Math.min(...xs),max:Math.max(...xs),zeros:xs.filter(x=>x===0).length,count,total:count*mean,deviation:count*mean-goal,low:{count:low,total:low*mean},high:{count:high,total:high*mean}};return [result.mean,result.total,result.deviation,result.low.total,result.high.total].every(Number.isFinite)&&Number.isSafeInteger(high)?result:null;
}
export function powerCosts({watts,hours,rate}){
 const [w,h,r]=[watts,hours,rate].map(number);if(w==null||h==null||h>24||r==null)return null;
 const annual=ownershipCostScenarios({}, {watts:w,hoursPerDay:h,electricityRate:r})[0].items.find(i=>i.label==='Strom')?.low;if(annual==null||!Number.isFinite(annual))return null;
 const dailyKwh=w/1000*h;return{dailyKwh,monthlyKwh:dailyKwh*365/12,yearlyKwh:dailyKwh*365,dailyCost:annual/365,monthlyCost:annual/12,yearlyCost:annual};
}
export function editorialOwnership(inputs){return ownershipCostScenarios({},inputs);}
