// Browser-safe requirements engine. Unknown and partial evidence never pass a hard requirement.
export const fitLabels = Object.freeze({ fulfilled:'Erfüllt', limited:'Eingeschränkt erfüllt', failed:'Nicht erfüllt', unknown:'Nicht ausreichend belegt' });
export const feederCriteria = Object.freeze([
 {key:'food',label:'Futterart',options:[['dry','Trockenfutter'],['wet','Nassfutter']]},
 {key:'animals',label:'Anzahl der Tiere',options:[['1','Ein Tier'],['2','Mehrere Tiere']]},
 {key:'separation',label:'Individuelle Futtertrennung',options:[['yes','Zwingend erforderlich']]},
 {key:'identification',label:'Mikrochip / RFID',options:[['yes','Zwingend erforderlich']]},
 {key:'withoutApp',label:'Bedienung ohne App',options:[['yes','Zwingend erforderlich']]},
 {key:'offline',label:'Gespeicherter Plan ohne Internet',options:[['yes','Zwingend erforderlich']]},
 {key:'backup',label:'Fütterung bei Stromausfall',options:[['yes','Zwingend erforderlich']]},
 {key:'cooling',label:'Kühlung',options:[['active','Aktive Kühlung'],['any','Aktive Kühlung oder Kühlakkus']]},
 {key:'camera',label:'Kamera',options:[['yes','Zwingend erforderlich']]}
]);
const status = (value, requested) => value == null ? 'unknown' : value === requested ? 'fulfilled' : 'failed';
export function evaluateRequirement(product,key,value){
 const f=product.facts??{};
 if(product.kind==='gps'){
  if(['weight','totalBudget','initialBudget'].includes(key)){
   const actual=key==='weight'?f.weight:key==='totalBudget'?product.total:product.initial;
   return actual==null?'unknown':status(actual<=Number(value),true);
  }
 }
 if(key==='food')return f.food==null?'unknown':status(f.food.includes(value),true);
 if(key==='animals')return value==='1'?'fulfilled':f.animals??'unknown';
 if(key==='meals')return f.meals==null?'unknown':status(f.meals>=Number(value),true);
 if(key==='capacity')return f.capacity==null?'unknown':status(f.capacity>=Number(value),true);
 if(key==='minPrice')return product.purchase==null?'unknown':status(product.purchase>=Number(value),true);
 if(key==='budget')return product.purchase==null?'unknown':status(product.purchase<=Number(value),true);
 if(key==='cooling')return f.cooling==null?'unknown':status(value==='any'?f.cooling!=='none':f.cooling==='active',true);
 if(key==='separation'&&f.separation==='limited')return 'limited';
 return status(f[key],true);
}
export function matchProduct(product,requirements={},preferences={}){
 const checks=Object.entries(requirements).filter(([,v])=>v!==''&&v!=null).map(([key,value])=>({key,value,status:evaluateRequirement(product,key,value)}));
 const preferred=Object.entries(preferences).filter(([,v])=>v!==''&&v!=null).map(([key,value])=>({key,value,status:evaluateRequirement(product,key,value)}));
 return {product,checks,preferred,passes:checks.every(c=>c.status==='fulfilled'),preferenceMatches:preferred.filter(c=>c.status==='fulfilled').length};
}
export function selectProducts(products,requirements={},preferences={},sort='editorial'){
 const rows=products.map(p=>matchProduct(p,requirements,preferences)).filter(r=>r.passes);
 const price=(a,b,key)=>{const x=a.product[key],y=b.product[key];return x==null?y==null?0:1:y==null?-1:x-y;};
 rows.sort((a,b)=>{
  if(sort==='fit'){const d=b.preferenceMatches-a.preferenceMatches;if(d)return d;}
  if(sort==='score'){const x=a.product.score,y=b.product.score;const d=x==null?y==null?0:1:y==null?-1:y-x;if(d)return d;}
  if(sort==='price-desc'){const x=a.product.purchase,y=b.product.purchase;const d=x==null?y==null?0:1:y==null?-1:y-x;if(d)return d;}
  if(sort==='price'){const d=price(a,b,'purchase');if(d)return d;}
  if(sort==='minimum'){const d=price(a,b,'minimum12');if(d)return d;}
  if(['total','initial','weight'].includes(sort)){const d=sort==='weight'?price({product:{weight:a.product.facts.weight}},{product:{weight:b.product.facts.weight}},'weight'):price(a,b,sort);if(d)return d;}
  if(sort==='meals'){const x=a.product.mealSort,y=b.product.mealSort;const d=x==null?y==null?0:1:y==null?-1:y-x;if(d)return d;}
  return a.product.editorialOrder-b.product.editorialOrder;
 });return rows;
}
export function relaxationOptions(products,requirements={}){
 return Object.keys(requirements).filter(k=>requirements[k]!==''&&requirements[k]!=null).map(key=>{
  const relaxed={...requirements};delete relaxed[key];return {key,count:selectProducts(products,relaxed).length};
 }).sort((a,b)=>b.count-a.count);
}
