import {accessoryPreset,findDevices,confirmedCompatibility,packPurchaseAmounts} from '../../domain/accessoryCompatibility.mjs';
const root=document.querySelector<HTMLElement>('[data-accessory-finder]');
if(root){
 const data=JSON.parse(root.querySelector('[data-accessory-data]')!.textContent!),select=root.querySelector<HTMLSelectElement>('[data-device-select]')!,search=root.querySelector<HTMLInputElement>('[data-device-search]')!,type=root.querySelector<HTMLSelectElement>('[data-accessory-filter]')!,origin=root.querySelector<HTMLSelectElement>('[data-original-filter]')!,status=root.querySelector<HTMLElement>('[data-finder-status]')!,offerSelect=root.querySelector<HTMLSelectElement>('[data-cost-offer]')!,stock=root.querySelector<HTMLInputElement>('[data-stock-units]')!;
 const conditionalInput=root.querySelector<HTMLInputElement>('[data-conditional-filter]')!;
 let device='';
 const money=(n:number)=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(n);
 function render(){
  root!.dataset.deviceConfirmed=String(!!device);
  let count=0;const matched=[];
  for(const p of data.products){const relation=p.relations.find(r=>r.device===device),fits=!device||relation&&(confirmedCompatibility.has(relation.status)||(conditionalInput.checked&&relation.status==='conditional')),visible=fits&&(!type.value||p.type===type.value)&&(!origin.value||p.original===(origin.value==='original'));const card=root!.querySelector<HTMLElement>(`[data-accessory-card][data-slug="${p.slug}"]`)!;card.hidden=!visible;const note=card.querySelector<HTMLElement>('[data-selected-condition]')!;note.hidden=!(visible&&device&&relation?.status==='conditional');note.textContent=relation?.status==='conditional'?'Voraussetzung: '+relation.conditions:'';if(visible){count++;matched.push(p);}}
  const model=data.devices.find(d=>d.slug===device),summary=root!.querySelector<HTMLElement>('[data-device-summary]')!;summary.hidden=!model;
  if(model){root!.querySelector('[data-device-title]')!.textContent=model.title;const img=root!.querySelector<HTMLImageElement>('[data-device-image]')!;img.hidden=!model.image;if(model.image){img.src=model.image;img.alt=model.title;}}
  const conditional=device?data.products.filter(p=>p.relations.some(r=>r.device===device&&r.status==='conditional')).length:0;
  status.textContent=`${count} dokumentierte Zubehörprodukte${model?' für '+model.title:''}.`+(conditional?(conditionalInput.checked?' Zubehör mit Voraussetzungen ist ausdrücklich gekennzeichnet.':' Weitere Produkte haben zusätzliche Voraussetzungen. Du kannst sie mit dem entsprechenden Filter einblenden.'):'')+(!count?' Für diese Auswahl ist derzeit kein bestätigtes Angebot im Bestand.':'');
  const current=offerSelect.value;offerSelect.replaceChildren(new Option('Packung auswählen',''));
  for(const p of matched)for(const o of p.offers)if(o.quotes.some(q=>q.known)){const option=new Option(`${p.title} · ${o.variant} · ${o.label}`,p.slug+'|'+o.id);offerSelect.append(option);}
  if([...offerSelect.options].some(o=>o.value===current))offerSelect.value=current;
  root!.querySelector<HTMLElement>('[data-pack-calculator]')!.hidden=offerSelect.options.length<=1;
  costs();
 }
 function costs(){const out=root!.querySelector('[data-pack-results]')!;out.replaceChildren();if(!offerSelect.value)return;
  const [slug,id]=offerSelect.value.split('|'),p=data.products.find(p=>p.slug===slug),o=p.offers.find(o=>o.id===id);
  if(!stock.checkValidity()||stock.value===''){out.textContent='Bitte einen nicht negativen, ganzen Vorrat eingeben.';return;}
  const available=Number(stock.value);
  for(const q of o.quotes){const div=document.createElement('div'),heading=document.createElement('strong');heading.textContent=q.years+' '+(q.years===1?'Jahr':'Jahre');div.append(heading);if(q.known){const amounts=packPurchaseAmounts(o.quantity,o.price,o.interval,q.years,available);if(!amounts)continue;const lo=amounts.packsLow,hi=amounts.packsHigh;for(const line of [`Verbrauchsanteil: ${money(q.consumption.low)}${q.consumption.high!==q.consumption.low?'–'+money(q.consumption.high):''}`,`Packungskäufe nach Vorrat: ${lo}${hi!==lo?'–'+hi:''}`,`Kaufzahlungen: ${money(lo*o.price)}${hi!==lo?'–'+money(hi*o.price):''} zuzüglich Versand`]){const e=document.createElement('p');e.textContent=line;div.append(e);}}else div.append('Keine belastbare Hochrechnung.');out.append(div);}
 }
 search.addEventListener('input',()=>{const matches=new Set(findDevices(data.devices,search.value).map(p=>p.slug));for(const option of select.options)if(option.value)option.hidden=!matches.has(option.value);if(select.value&&!matches.has(select.value))select.value='';status.textContent=matches.size+' Geräte gefunden. Bitte das exakte Modell auswählen und bestätigen.';});
 root.querySelector('[data-device-confirm]')!.addEventListener('click',()=>{if(!select.value){status.textContent='Bitte zuerst das genaue Modell auswählen.';select.focus();return;}device=select.value;conditionalInput.checked=false;history.pushState(null,'',location.pathname+location.search+'#geraet='+encodeURIComponent(device));type.value='';origin.value='';render();});
 root.querySelector('[data-device-clear]')!.addEventListener('click',()=>{device='';select.value='';search.value='';for(const o of select.options)o.hidden=false;history.pushState(null,'',location.pathname+location.search);render();select.focus();});
 conditionalInput.addEventListener('change',render);type.addEventListener('input',render);origin.addEventListener('input',render);offerSelect.addEventListener('input',costs);stock.addEventListener('input',costs);
 function restore(){device=accessoryPreset(location.hash,data.devices);select.value=device;search.value='';for(const o of select.options)o.hidden=false;type.value='';origin.value='';conditionalInput.checked=false;render();if(location.hash.includes('geraet=')&&!device)status.textContent='Dieses Modell ist nicht im Finder hinterlegt. Bitte das genaue Gerät auswählen; die allgemeine Übersicht bestätigt keine Kompatibilität.';}
 window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);
 restore();
 for(const el of root.querySelectorAll<HTMLElement>('[data-finder-interactive]'))el.hidden=false;
 root.dataset.finderReady='true';
}
