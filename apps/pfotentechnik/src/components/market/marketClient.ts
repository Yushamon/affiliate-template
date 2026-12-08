import {categoryConfig,categoryCriteria,categoryOptions,spaceAssessment} from '../../domain/market/categoryDecision.mjs';
import {ownershipCostScenarios} from '../../domain/ownershipCosts.mjs';
import {gpsCostCopy,gpsDetailRows} from '../../domain/market/gpsPresentation.mjs';
import {gpsOptions,gpsCriteria,gpsQuote,gpsMoney,gpsPlanFacts} from '../../domain/market/gpsCosts.mjs';
import {filterAvailability,feederOptions,preferenceUseful} from '../../domain/market/filterRelevance.mjs';
import {feederCriteria,selectProducts,relaxationOptions,fitLabels} from '../../domain/market/smartMatch.mjs';
// Bounded, local events. No configured external custom-event sink, field values or referrer paths.
export function marketEvent(action:string,activeCount=0){
 const allowed=['view','filter','quick-filter','filter-panel','zero-results','match','detail','merchant','compare'];if(!allowed.includes(action))return;
 let source='unknown';try{const h=new URL(document.referrer).hostname;if(/(^|\.)bing\.com$/.test(h))source='bing';else if(/(^|\.)google\.[a-z.]+$/.test(h))source='google';}catch{}
 document.dispatchEvent(new CustomEvent('pfotentechnik:interaction',{detail:{component:'feeder-market',pageType:'comparison',action,referrerProvider:source,organicSource:'unknown',viewport:matchMedia('(max-width:767px)').matches?'mobile':'desktop',activeCount:Math.max(0,Math.min(30,Number(activeCount)||0))}}));
}
for(const root of document.querySelectorAll<HTMLElement>('[data-market]')){
 const gps=root.dataset.marketKind==='gps',category=categoryConfig[root.dataset.marketKind!],compact=gps||!!category;
 const enhance=()=>{
 const criteria=category?categoryCriteria(root.dataset.marketKind):gps?gpsCriteria:feederCriteria;
 let months=36,assumeRenewal=false;
 const products=JSON.parse(root.querySelector('[data-market-data]')!.textContent||'[]');
 const form=root.querySelector<HTMLFormElement>('[data-market-form]')!;
 const sort=root.querySelector<HTMLSelectElement>('[data-market-sort]')!;
 const list=root.querySelector<HTMLElement>('[data-market-results]')!;
 const cards=new Map([...root.querySelectorAll<HTMLElement>('[data-market-card]')].map(c=>[c.dataset.slug!,c]));
 const filterDialog=root.querySelector<HTMLDialogElement>('[data-filter-dialog]')!;
 const compareDialog=root.querySelector<HTMLDialogElement>('[data-comparison-dialog]')!;
 const desktopHost=root.querySelector('[data-desktop-filter-host]')!,mobileHost=root.querySelector('[data-mobile-filter-host]')!;
 const lab=root.querySelector<HTMLElement>('[data-premium-comparison] [data-comparison-lab]')!;
 const pickers=[...lab.querySelectorAll<HTMLInputElement>('[data-product-picker]')];
 for(const e of lab.querySelectorAll<HTMLElement>('[data-filter-open],[data-filter-drawer],[data-filter-backdrop],[data-selection-reset],.comparison-lab__picker'))e.hidden=true;
 const mobile=matchMedia('(max-width:767px)');
 const extraLabels:Record<string,string>={meals:'Mahlzeiten / Tag',capacity:'Vorrat in Litern',budget:'Gerätepreis bis €',minPrice:'Gerätepreis ab €',weight:'Gerätegewicht bis g',totalBudget:'Gesamtkosten bis €',initialBudget:'Startzahlung bis €'};
 const label=(key:string)=>gps&&({smallDog:'Kleine Hunde',largeDog:'Große Hunde',cat:'Auch für Katzen'} as Record<string,string>)[key]||criteria.find(c=>c.key===key)?.label||extraLabels[key]||key;
 const element=(key:string)=>form.elements.namedItem(key) as RadioNodeList|HTMLInputElement|HTMLSelectElement;
 function setField(key:string,value:string){const e=element(key);if(e instanceof RadioNodeList)e.value=value;else if(e instanceof HTMLInputElement&&e.type==='checkbox')e.checked=value==='yes';else e.value=value;}
 function inputs(){
  const values=Object.fromEntries(new FormData(form)),requirements:Record<string,string>={};
  for(const [key,value]of Object.entries(values))if(!key.startsWith('prefer')&&value!=='')requirements[key]=String(value);
  return {requirements,preferences:category?Object.fromEntries(criteria.map(c=>[c.key,values['prefer_'+c.key]?'yes':''])):{withoutApp:values.preferWithoutApp?'yes':'',separation:values.preferSeparation?'yes':''}};
 }
 function emit(action:string){const s=inputs();marketEvent(action,Object.keys(s.requirements).length+Object.values(s.preferences).filter(Boolean).length);}
 const valueLabel=(key:string,value:string)=>{
  const criterion=criteria.find(c=>c.key===key);const option=criterion?.options.find(([v])=>v===value);
  if(['weight','totalBudget','initialBudget'].includes(key))return `${label(key)}: ${value}${key==='weight'?' g':' €'}`;
  if(['minPrice','budget'].includes(key))return `${key==='minPrice'?'Preis ab':'Preis bis'} ${new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(Number(value))}`;
  if(key==='meals')return `Mindestens ${value} Mahlzeiten / Tag`;
  if(key==='capacity')return `Vorrat ab ${new Intl.NumberFormat('de-DE').format(Number(value))} l`;
  if(key==='food')return value==='wet'?'Nassfutter':'Trockenfutter';
  if(key==='animals')return value==='2'?'Mehrere Tiere':'Ein Tier';
  if(value==='yes')return label(key);
  return option?.[1]??`${label(key)}: ${value}`;
 };
 let allOptions=category?categoryOptions(products):gps?gpsOptions(products):feederOptions(products);
 let wasEmpty=false,filteredCount=products.length;
 function syncGps(){
  if(!gps)return;
  for(const product of products){
   const card=cards.get(product.slug)!;
   const planControl=card.querySelector<HTMLSelectElement>('[data-gps-plan]');
   const index=planControl?Number(planControl.value):product.defaultPlan;
   const q=gpsQuote(product,months,index,assumeRenewal);
   product.total=q.total;product.initial=q.initial;
   Object.assign(product.facts,gpsPlanFacts(product,index));
   const text=(selector:string,value:string)=>{const e=card.querySelector(selector);if(e)e.textContent=value;};
   const copy=gpsCostCopy(q,product);
   text('[data-cost-tariff]',copy.tariff);text('[data-cost-billing]',copy.billingShort);
   text('[data-cost-label]',copy.label);text('[data-cost-years]',copy.years);
   text('[data-cost-total]',copy.total);card.querySelector<HTMLElement>('[data-cost-total]')!.dataset.totalKnown=String(copy.known);card.querySelector<HTMLElement>('[data-cost-total]')!.dataset.numeric=String(copy.numeric);
   text('[data-cost-reason]',copy.hint);
   const detailRows=gpsDetailRows(q,product);
   for(const row of detailRows){const e=card.querySelector<HTMLElement>(`[data-cost-row=${row.key}]`);if(e){e.hidden=!!row.hidden;e.querySelector('dt')!.textContent=row.label;e.querySelector('dd')!.textContent=row.value;}}
   text('[data-cost-scope]',copy.hint);
   const explanation=card.querySelector<HTMLElement>('[data-allocation-explanation]');if(explanation)explanation.hidden=!!detailRows.find(r=>r.key==='allocated')?.hidden;
   text('[data-plan-conditions]',q.plan?`${q.plan.commitmentMonths} Monate Mindestlaufzeit · ${copy.billing} · automatische Verlängerung ${q.plan.autoRenew===true?'laut Tarif vorgesehen':q.plan.autoRenew===false?'nicht vorgesehen':'noch zu prüfen'}`:'');
   text('[data-plan-notes]',q.plan?.notes??'');
   const values:Record<string,string>={'gps-plan':q.plan?.name??(product.subscription?.status==='no-subscription'?'Kein Pflichtabo':'Unbekannt'),'gps-term':q.plan?`${q.plan.commitmentMonths} Monate · ${q.plan.billingMode==='recurring'?'wiederkehrende Zahlung':'Vorauszahlung'}`:'Nicht dokumentiert','gps-initial':gpsMoney(q.initial),'gps-total':q.total==null?'Kosten nach Vertragsende offen':gpsMoney(q.total)+(q.assumed?' (Annahme)':'')};
   for(const [key,value]of Object.entries(values))for(const row of lab.querySelectorAll<HTMLElement>('[data-criterion-key]'))if(row.dataset.criterionKey===key){for(const cell of row.querySelectorAll<HTMLElement>('[data-product-panel]'))if(cell.dataset.productPanel===product.slug)cell.textContent=value;if(key==='gps-total')row.querySelector('strong')!.textContent=`Gerät + GPS-Abo · ${months/12} Jahre`;}
  }
  allOptions=gpsOptions(products);
  for(const key of ['totalBudget','initialBudget']){
   const control=element(key) as HTMLSelectElement,active=control.value;
   const values=new Set([...allOptions.filter(o=>o.key===key).map(o=>o.value),...(active?[active]:[])]);
   control.replaceChildren(new Option('Keine Grenze',''),...[...values].sort((a,b)=>Number(a)-Number(b)).map(v=>{const o=new Option(gpsMoney(Number(v)),v);o.dataset.optionKey=key;o.dataset.optionValue=v;return o;}));control.value=active;
  }
  for(const value of ['price','total','initial','weight']){
   const numbers=products.map(p=>value==='price'?p.purchase:value==='weight'?p.facts.weight:p[value]).filter(v=>v!=null);
   const meaningful=new Set(numbers).size>1;
   for(const option of root.querySelectorAll<HTMLElement>('[data-sort-value],option'))if(option.dataset.sortValue===value||(option instanceof HTMLOptionElement&&option.value===value&&option.parentElement===sort))option.hidden=!meaningful;
   if(sort.value===value&&!meaningful)sort.value='editorial';
  }
 }
 function render(){
  syncGps();
  const focused=document.activeElement as HTMLElement;const focusTop=focused?.getBoundingClientRect().top;
  const min=element('minPrice')as HTMLInputElement,max=element('budget')as HTMLInputElement;
  max.setCustomValidity(min.value!==''&&max.value!==''&&Number(min.value)>Number(max.value)?'Der Mindestpreis muss unter dem Höchstpreis liegen.':'');
  const valid=form.checkValidity();const error=root.querySelector<HTMLElement>('[data-filter-error]')!;
  error.hidden=valid;if(!valid){error.textContent='Bitte gültige Grenzen eingeben: Der Mindestpreis darf nicht höher als der Höchstpreis sein. Zahlen müssen innerhalb der angegebenen Bereiche liegen.';root.querySelector('[data-result-count]')!.textContent='Preis- oder Mengengrenze prüfen';return;}
  const {requirements,preferences}=inputs();const hasWishes=Object.values(preferences).some(Boolean);for(const option of root.querySelectorAll<HTMLElement>('[data-sort-value=fit],option[value=fit]'))option.hidden=!hasWishes;if(sort.value==='fit'&&!hasWishes){sort.value='editorial';sortState();}const rows=selectProducts(products,requirements,preferences,sort.value);
  filteredCount=rows.length;const visibleSlugs=new Set(rows.map(r=>r.product.slug));for(const entry of root.querySelectorAll<HTMLElement>('[data-decision-device]'))entry.hidden=!visibleSlugs.has(entry.dataset.decisionDevice!);for(const [slug,c]of cards)c.hidden=!visibleSlugs.has(slug);let rowIndex=0;
  for(const row of rows){
   const card=cards.get(row.product.slug)!;card.hidden=false;if(list.children[rowIndex]!==card)list.insertBefore(card,list.children[rowIndex]??null);rowIndex++;
   const summary=card.querySelector<HTMLElement>('[data-fit-summary]')!;summary.hidden=!row.checks.length&&!row.preferred.length;
   summary.textContent=[row.checks.length?`Passt zu deinen ${row.checks.length} Anforderungen.`:'',row.preferred.length?`${row.preferenceMatches} von ${row.preferred.length} Wünschen erfüllt.`:''].filter(Boolean).join(' ');
   summary.style.color=row.preferred.some(c=>c.status!=='fulfilled')?'var(--mk-muted)':'';
   const checks=card.querySelector('[data-fit-checks]')!;checks.replaceChildren();
   for(const c of [...row.checks,...row.preferred]){const p=document.createElement('p');p.dataset.fitStatus=c.status;p.textContent=`${label(c.key)}: ${fitLabels[c.status]}${row.preferred.includes(c)?' (Wunsch)':''}`;checks.append(p);}
  }
  root.querySelector('[data-result-count]')!.innerHTML='';
  const count=root.querySelector('[data-result-count]')!;count.append(document.createTextNode(`${rows.length} ${rows.length===1?'Gerät':'Geräte'} `));const sub=document.createElement('span');sub.textContent=Object.keys(requirements).length?(rows.length===1?'passt zu deinen Vorgaben':'passen zu deinen Vorgaben'):'in der Auswahl';count.append(sub);
  const active=root.querySelector('[data-active-filters]')!;active.replaceChildren();
  const chip=(text:string,remove:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=text+' ×';b.setAttribute('aria-label',text+' entfernen');b.addEventListener('click',()=>{remove();render();emit('filter');});active.append(b);};
  for(const [key,value]of Object.entries(requirements))chip(valueLabel(key,value),()=>setField(key,''));
  for(const [field,key,text]of (category?criteria.map(c=>['prefer_'+c.key,c.key,c.label]):[['preferWithoutApp','withoutApp','Ohne App'],['preferSeparation','separation','Futtertrennung']]))if(preferences[key])chip(`Wunsch: ${text}`,()=>setField(field,''));
  const totalActive=Object.keys(requirements).length+Object.values(preferences).filter(Boolean).length;
  const badge=root.querySelector<HTMLElement>('[data-active-count]')!;badge.textContent=String(totalActive);badge.hidden=totalActive===0;
  if(totalActive){const reset=document.createElement('button');reset.type='button';reset.className='market__reset-inline';reset.textContent='Persönliche Filter zurücksetzen';reset.addEventListener('click',()=>form.reset());active.append(reset);}
  const availability=filterAvailability(products,requirements,preferences,allOptions).options;
  const candidate=(key:string,value:string)=>availability.find(o=>o.key===key&&o.value===value);
  for(const q of root.querySelectorAll<HTMLButtonElement>('[data-quick-key]')){
   const key=q.dataset.quickKey!,value=q.dataset.quickValue!,state=candidate(key,value);
   q.hidden=!state?.visible;q.setAttribute('aria-pressed',String(requirements[key]===value));q.querySelector('[data-quick-count]')!.textContent=String(state?.count??0);
  }
  const quick=root.querySelector<HTMLElement>('[data-quick-filters]')!;quick.hidden=quick.querySelectorAll('button:not([hidden])').length===0;quick.toggleAttribute('data-many',quick.querySelectorAll('button:not([hidden])').length>3);
  for(const option of form.querySelectorAll<HTMLElement>('[data-option-key]')){
   const key=option.dataset.optionKey!,value=option.dataset.optionValue!,state=candidate(key,value);
   if(value==='')option.hidden=false;else option.hidden=!state?.visible;
   const count=option.querySelector('[data-option-count]');if(count)count.textContent=String(state?.count??0);
   if(option instanceof HTMLOptionElement&&value!==''){
    const display=['minPrice','budget','totalBudget','initialBudget'].includes(key)?new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(Number(value)):key==='capacity'?value+' l':key==='weight'?value+' g':value;
    option.textContent=`${display} · ${state?.count??0} Geräte`;
   }
  }
  for(const control of form.querySelectorAll<HTMLElement>('[data-filter-control]'))control.hidden=!availability.some(o=>o.key===control.dataset.filterControl&&o.visible);
  for(const group of form.querySelectorAll<HTMLElement>('[data-filter-group]'))group.hidden=group.querySelectorAll('[data-filter-control]:not([hidden])').length===0;
  for(const pref of form.querySelectorAll<HTMLElement>('[data-preference]'))pref.hidden=!preferences[pref.dataset.preference!]&&!preferenceUseful(products,requirements,pref.dataset.preference!);
  const preferenceGroup=form.querySelector<HTMLElement>('[data-preference-group]')!;preferenceGroup.hidden=preferenceGroup.querySelectorAll('[data-preference]:not([hidden])').length===0;
  const canFilter=availability.some(o=>o.visible)||!preferenceGroup.hidden||totalActive>0;
  openFilters.hidden=!canFilter;root.querySelector<HTMLElement>('[data-filter-sidebar]')!.hidden=!canFilter;
  (root.querySelector('[data-empty-results]')as HTMLElement).hidden=rows.length>0;
  root.querySelector('[data-empty-description]')!.textContent=`Kein Gerät unserer Auswahl erfüllt gleichzeitig: ${Object.entries(requirements).map(([key,value])=>valueLabel(key,value)).join(', ')}.`;
  const relax=root.querySelector('[data-relaxations]')!;relax.replaceChildren();
  if(!rows.length)for(const option of relaxationOptions(products,requirements)){
   const b=document.createElement('button');b.type='button';b.dataset.relax=option.key;b.textContent=`${option.key==='food'?'Andere Futterarten zulassen':option.key==='camera'?'Kamera nicht voraussetzen':label(option.key)+' nicht voraussetzen'} · ${option.count} ${option.count===1?'Gerät':'Geräte'}`;b.addEventListener('click',()=>{setField(option.key,'');render();emit('filter');});relax.append(b);
  }
  root.querySelector('[data-apply-filters]')!.textContent=rows.length?(rows.length===1?'1 passendes Gerät anzeigen':`${rows.length} passende Geräte anzeigen`):'Auswahl mit 0 Treffern anzeigen';
  if(focused&&focused.closest('[hidden]')){const target=filterDialog.open?filterDialog.querySelector<HTMLElement>('[data-close-filters]'):root.querySelector<HTMLElement>('[data-sort-menu] summary');target?.focus({preventScroll:true});}
  else if(focused?.matches('input,select')&&focusTop!=null){const delta=focused.getBoundingClientRect().top-focusTop;if(Math.abs(delta)>1){const scroller=filterDialog.open?root.querySelector<HTMLElement>('[data-mobile-filter-host]'):null;if(scroller)scroller.scrollTop+=delta;}}
  if(!rows.length&&!wasEmpty)emit('zero-results');wasEmpty=!rows.length;
 }
 form.addEventListener('submit',e=>e.preventDefault());
 form.addEventListener('input',e=>{if((e.target as HTMLInputElement).name.startsWith('prefer'))sort.value='fit';sortState();render();emit('filter');});
 form.addEventListener('reset',()=>setTimeout(()=>{(element('budget')as HTMLInputElement).setCustomValidity('');sort.value='editorial';sortState();render();},0));
 const sortNames:Record<string,string>={editorial:'Empfehlung',score:'Bewertung',fit:'Passend',price:'Gerätepreis','price-desc':'Preis absteigend',minimum:'Mindestkosten',meals:'Mahlzeiten',total:'Kosten im Zeitraum',initial:'Anfängliche Zahlung',weight:'Gerätegewicht'};
 const sortMenu=root.querySelector<HTMLDetailsElement>('[data-sort-menu]')!;
 function sortState(){root.querySelector('[data-sort-current]')!.textContent=sortNames[sort.value];for(const b of root.querySelectorAll<HTMLElement>('[data-sort-value]'))b.setAttribute('aria-pressed',String(b.dataset.sortValue===sort.value));}
 sort.addEventListener('input',()=>{sortState();render();});
 for(const b of root.querySelectorAll<HTMLButtonElement>('[data-sort-value]'))b.addEventListener('click',()=>{sort.value=b.dataset.sortValue!;sortState();render();sortMenu.open=false;sortMenu.querySelector<HTMLElement>('summary')!.focus();});
 sortMenu.addEventListener('keydown',e=>{if(e.key==='Escape'){sortMenu.open=false;sortMenu.querySelector<HTMLElement>('summary')!.focus();e.stopPropagation();}});
 document.addEventListener('click',e=>{if(!sortMenu.contains(e.target as Node))sortMenu.open=false;});
 for(const q of root.querySelectorAll<HTMLButtonElement>('[data-quick-key]'))q.addEventListener('click',()=>{const key=q.dataset.quickKey!,value=q.dataset.quickValue!;setField(key,inputs().requirements[key]===value?'':value);render();emit('quick-filter');});
 root.querySelector('[data-quick-more]')?.addEventListener('click',e=>{const q=root.querySelector('[data-quick-filters]')!;q.toggleAttribute('data-expanded');(e.currentTarget as HTMLElement).setAttribute('aria-expanded',String(q.hasAttribute('data-expanded')));});
 let opener:HTMLElement|null=null,savedOverflow='';
 function trapFocus(dialog:HTMLDialogElement){dialog.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;
  const targets=[...dialog.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])')].filter(e=>e.getClientRects().length>0&&!e.closest('[hidden]')).filter(e=>!(e instanceof HTMLInputElement&&e.type==='radio'&&!e.checked&&dialog.querySelector(`input[type=radio][name="${CSS.escape(e.name)}"]:checked`)));
  const first=targets[0],last=targets.at(-1);if(!first)return;
  if(event.shiftKey&&(document.activeElement===first||!targets.includes(document.activeElement as HTMLElement))){event.preventDefault();last!.focus();}
  else if(!event.shiftKey&&(document.activeElement===last||!targets.includes(document.activeElement as HTMLElement))){event.preventDefault();first.focus();}
 });}
 trapFocus(filterDialog);trapFocus(compareDialog);
 function lock(trigger:HTMLElement){opener=trigger;savedOverflow=document.body.style.overflow;document.body.style.overflow='hidden';}
 function unlock(){document.body.style.overflow=savedOverflow;if(opener?.getClientRects().length)opener.focus();else root.querySelector<HTMLElement>('[data-sort-menu] summary')?.focus();opener=null;}
 const openFilters=root.querySelector<HTMLButtonElement>('[data-open-filters]')!;
 openFilters.addEventListener('click',()=>{
  if(!mobile.matches&&root.dataset.marketMode==='full'&&getComputedStyle(root.querySelector('[data-filter-sidebar]')!).display!=='none'){desktopHost.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'});form.querySelector<HTMLInputElement>('input')?.focus({preventScroll:true});return;}
  lock(openFilters);mobileHost.append(form);filterDialog.showModal();form.querySelector<HTMLInputElement>('input')?.focus();emit('filter-panel');
 });
 root.querySelector('[data-close-filters]')!.addEventListener('click',()=>filterDialog.close());
 root.querySelector('[data-apply-filters]')!.addEventListener('click',()=>filterDialog.close());
 filterDialog.addEventListener('close',()=>{desktopHost.append(form);unlock();});
 filterDialog.addEventListener('click',e=>{if(e.target===filterDialog){const r=filterDialog.getBoundingClientRect();const m=e as MouseEvent;if(m.clientX<r.left||m.clientX>r.right||m.clientY<r.top||m.clientY>r.bottom)filterDialog.close();}});
 const nav=root.closest('body')?.querySelector<HTMLElement>('[data-site-header]');
 function offset(){const height=nav&&['sticky','fixed'].includes(getComputedStyle(nav).position)?nav.getBoundingClientRect().height:0;root.style.setProperty('--mk-nav-height',height+'px');const aside=root.querySelector<HTMLElement>('[data-filter-sidebar]')!;aside.toggleAttribute('data-fits-viewport',aside.scrollHeight<innerHeight-height-24);}
 window.addEventListener('resize',offset,{passive:true});new ResizeObserver(offset).observe(root.querySelector('[data-filter-sidebar]')!);offset();mobile.addEventListener('change',()=>{if(!mobile.matches&&root.dataset.marketMode==='full'&&getComputedStyle(root.querySelector('[data-filter-sidebar]')!).display!=='none'&&filterDialog.open)filterDialog.close();});
 const compareButtons=[...root.querySelectorAll<HTMLButtonElement>('[data-market-compare]')];
 const selected=()=>pickers.filter(p=>p.checked).map(p=>p.value);
 const status=root.querySelector('[data-compare-status]')!;
 function toggle(slug:string){const picker=pickers.find(p=>p.value===slug);if(!picker)return;const n=selected().length;if(!picker.checked&&n>=4){status.textContent='Du kannst bis zu vier Geräte direkt vergleichen. Entferne zuerst ein gewähltes Modell.';return;}picker.checked=!picker.checked;picker.dispatchEvent(new Event('change',{bubbles:true}));syncCompare();emit('compare');}
 function syncCompare(){
  const slugs=selected();for(const b of compareButtons){const on=slugs.includes(b.dataset.marketCompare!);b.setAttribute('aria-pressed',String(on));b.textContent=on?'✓ Vorgemerkt':'+ Vergleichen';b.hidden=products.length<2;}
  const tray=root.querySelector<HTMLElement>('[data-compare-tray]')!;tray.hidden=slugs.length===0;root.toggleAttribute('data-has-selection',slugs.length>0);root.querySelector('[data-tray-count]')!.textContent=`${slugs.length} von 4 Geräten gewählt`;
  (root.querySelector('[data-open-comparison]')as HTMLButtonElement).disabled=slugs.length<2;
  const chosen=root.querySelector('[data-tray-products]')!;chosen.replaceChildren();
  for(const slug of slugs){const product=products.find(p=>p.slug===slug);const b=document.createElement('button');b.type='button';b.textContent=`${product.title} ×`;b.setAttribute('aria-label',`${product.title} aus Vergleich entfernen`);b.addEventListener('click',()=>toggle(slug));chosen.append(b);}
 }
 for(const b of compareButtons)b.addEventListener('click',()=>toggle(b.dataset.marketCompare!));
 lab.addEventListener('change',syncCompare);
 const openCompare=root.querySelector<HTMLButtonElement>('[data-open-comparison]')!;
 openCompare.addEventListener('click',()=>{lock(openCompare);compareDialog.showModal();compareDialog.querySelector<HTMLButtonElement>('[data-close-comparison]')?.focus();emit('compare');});
 root.querySelector('[data-close-comparison]')!.addEventListener('click',()=>compareDialog.close());compareDialog.addEventListener('close',unlock);
 root.querySelector('[data-open-editorial]')?.addEventListener('click',()=>{const d=document.querySelector<HTMLDetailsElement>('#markt-detailvergleich');if(d)d.open=true;});
 for(const link of root.querySelectorAll('[data-market-merchant]'))link.addEventListener('click',()=>emit('merchant'));
 for(const link of root.querySelectorAll('[data-market-details]'))link.addEventListener('click',()=>emit('detail'));
 for(const d of root.querySelectorAll<HTMLDetailsElement>('[data-market-why]'))d.addEventListener('toggle',()=>{if(d.open)emit('detail');});
 const costOptions=root.querySelector<HTMLDetailsElement>('.gps-options');if(costOptions){document.addEventListener('click',e=>{if(!costOptions.contains(e.target as Node))costOptions.open=false;});costOptions.addEventListener('keydown',e=>{if(e.key==='Escape'){costOptions.open=false;costOptions.querySelector('summary')?.focus();}});}
 root.addEventListener('change',e=>{const target=e.target as HTMLInputElement;if(target.matches('[data-gps-years]')){months=Number(target.value)*12;render();sortState();}if(target.matches('[data-gps-renewal]')){assumeRenewal=target.checked;render();sortState();}if(target.matches('[data-gps-plan]')){render();sortState();}if(gps&&target.matches('[data-gps-years],[data-gps-renewal],[data-gps-plan]')){const picker=pickers.find(p=>p.checked);picker?.dispatchEvent(new Event('change',{bubbles:true}));}});
 if(compact)for(const button of root.querySelectorAll<HTMLButtonElement>('[data-card-disclosure]')){
  const panel=document.getElementById(button.dataset.cardDisclosure!) as HTMLDetailsElement|null;if(!panel)continue;
  panel.dataset.enhanced='true';const summary=panel.querySelector<HTMLElement>(':scope>summary');if(summary)summary.hidden=true;button.hidden=false;
  const sync=()=>button.setAttribute('aria-expanded',String(panel.open));button.addEventListener('click',()=>{panel.open=!panel.open;sync();});panel.addEventListener('toggle',sync);sync();
 }
 if(category)for(const product of products){
  const card=cards.get(product.slug)!;
  const space=()=>{const values=Object.fromEntries([...card.querySelectorAll<HTMLInputElement>('[data-space-axis]')].map(e=>[e.dataset.spaceAxis,e.value]));const out=card.querySelector('[data-space-result]');if(out)out.textContent=spaceAssessment(product.facts.dimensions,values);};
  for(const e of card.querySelectorAll('[data-space-axis]'))e.addEventListener('input',space);
  const calculate=()=>{
   const fields=[...card.querySelectorAll<HTMLInputElement|HTMLSelectElement>('[data-category-cost]')];
   const out=card.querySelector('[data-category-cost-result]')!;
   if(fields.some(e=>!e.checkValidity())){out.textContent='Bitte gültige, nicht negative Angaben eingeben; höchstens 24 Betriebsstunden pro Tag.';return;}
   const values=Object.fromEntries(fields.map(e=>[e.dataset.categoryCost!,e.value]));
   const q=ownershipCostScenarios({subscription:product.subscription},values).find(q=>q.years===Number(values.years))!;
   // Reuse the established calculator. Extra one-off hardware is an explicit user assumption.
   const extra=values.extras===''?null:Number(values.extras);
   const amount=q.subtotal?gpsMoney(q.subtotal.low+(extra??0)):null;
   out.textContent=(q.complete&&extra!=null?'Deine vollständige Modellrechnung: ':'Deine Teilsumme: ')+(amount??'noch nicht beziffert')+' für '+values.years+' Jahre. '+(q.missing.length?'Offen: '+q.missing.join(', ')+'. ':'')+(extra==null?'Notwendige Einmalkomponenten noch offen. ':'')+q.assumptions.join('; ')+'. Eigene konstante Preis- und Verbrauchsannahmen; keine bestätigten Händler-Gesamtkosten.';
  };
  for(const e of card.querySelectorAll('[data-category-cost]'))e.addEventListener('input',calculate);
 }
 for(const e of root.querySelectorAll<HTMLElement>('[data-interactive]'))e.hidden=false;
 root.querySelector<HTMLElement>('[data-filter-sidebar]')!.hidden=false;
 syncCompare();sortState();render();const strip=root.querySelector<HTMLElement>('[data-quick-filters]')!;strip.style.minHeight=strip.getBoundingClientRect().height+'px';root.dataset.marketReady='true';emit('view');emit('match');
 };
 // Server-rendered information paints before the optional GPS interaction work.
 if(gps)requestAnimationFrame(()=>requestAnimationFrame(enhance));else enhance();
}
