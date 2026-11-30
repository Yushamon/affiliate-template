import {selectProducts,matchProduct} from './smartMatch.mjs';
const ids=rows=>new Set(rows.map(r=>r.product.slug));
export const sameProductSet=(a,b)=>a.size===b.size&&[...a].every(id=>b.has(id));
/** Shared by quick filters, sidebar and mobile form. Never modifies requirements. */
export function filterAvailability(products,requirements={},preferences={},options=[],select=selectProducts){
 const current=ids(select(products,requirements,preferences));
 const activeMissing=Object.entries(requirements).filter(([key,value])=>value!==''&&value!=null&&!options.some(o=>o.key===key&&String(o.value)===String(value))).map(([key,value])=>({key,value:String(value)}));
 const candidates=[...options,...activeMissing].map(option=>{
  const next={...requirements};if(option.value==='')delete next[option.key];else next[option.key]=option.value;
  const matches=ids(select(products,next,preferences));const active=String(requirements[option.key]??'')===String(option.value)&&option.value!=='';
  const removal=option.value===''&&requirements[option.key]!=null&&requirements[option.key]!=='';
  return {...option,count:matches.size,active,visible:active||removal||matches.size>=2&&!sameProductSet(current,matches),slugs:[...matches]};
 });
 return {currentSlugs:[...current],options:candidates};
}
export function preferenceUseful(products,requirements,key,value='yes'){
 const rows=selectProducts(products,requirements);const outcomes=rows.map(r=>matchProduct(r.product,{}, {[key]:value}).preferred[0]?.status);
 return outcomes.includes('fulfilled')&&outcomes.some(s=>s!=='fulfilled');
}
// Category configuration only; the relevance algorithm above does not know feeder fields.
export function feederOptions(products){
 const bool=['separation','identification','withoutApp','offline','backup','camera'];
 const options=[...['dry','wet'].map(value=>({key:'food',value})),...['1','2'].map(value=>({key:'animals',value})),...bool.map(key=>({key,value:'yes'})),...['active','any'].map(value=>({key:'cooling',value}))];
 const values=(key,read)=>[...new Set(products.map(read).filter(n=>typeof n==='number'&&Number.isFinite(n)&&n>0))].sort((a,b)=>a-b).map(n=>({key,value:String(n)}));
 return [...options,...values('meals',p=>p.facts.meals),...values('capacity',p=>p.facts.capacity),...values('minPrice',p=>p.purchase),...values('budget',p=>p.purchase)];
}
