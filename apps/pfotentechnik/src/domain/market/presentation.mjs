// Presentation only: facts, prices and offer eligibility come from the shared market/commerce adapter.
export const feederQuickFilters=Object.freeze([
 {key:'food',value:'dry',label:'Trockenfutter'},{key:'food',value:'wet',label:'Nassfutter'},
 {key:'identification',value:'yes',label:'Chip / RFID'},{key:'withoutApp',value:'yes',label:'Ohne App'},
 {key:'animals',value:'2',label:'Mehrere Tiere',extra:true},{key:'camera',value:'yes',label:'Mit Kamera',extra:true},
 {key:'backup',value:'yes',label:'Mit Notstrom',extra:true}
]);
export function primaryMarketOffer(p){return p.offers.find(o=>p.primaryOfferId!=null&&o.id===p.primaryOfferId)??p.offers.find(o=>!o.amazon&&o.price!=null)??p.offers[0]??null;}
export function marketHighlights(p){
 const f=p.facts,labels=[];
 if(f.food?.length)labels.push(f.food.includes('wet')&&f.food.includes('dry')?'Nass- & Trockenfutter':f.food.includes('wet')?'Für Nassfutter':'Für Trockenfutter');
 if(f.identification===true)labels.push('Zugang per Chip / RFID');
 if(f.meals!=null)labels.push(`Bis ${f.meals} Mahlzeiten / Tag`);
 if(f.capacity!=null)labels.push(`${new Intl.NumberFormat('de-DE').format(f.capacity)} l Vorrat`);
 if(f.withoutApp===true)labels.push('Bedienung ohne App');
 if(f.camera===true)labels.push('Mit Kamera');
 if(f.offline===true)labels.push('Gespeicherter Plan ohne Internet');
 if(f.backup===true)labels.push('Fütterung mit Stromreserve');
 return labels.slice(0,3);
}
export function compactService(p){
 if(p.serviceLabel.startsWith('Kein verpflichtendes'))return 'Kein Pflichtabo';
 if(p.serviceLabel.startsWith('Optionaler'))return 'Optionaler Dienst';
 if(p.serviceLabel.startsWith('Verpflichtenden'))return 'Pflichtdienst: Tarif prüfen';
 return 'Abo-Kosten nicht bestätigt';
}
export function detailMarketProducts(detailProducts,marketProducts){
 return detailProducts.filter(p=>marketProducts.some(m=>m.slug===p.slug)).map(p=>{
  const market=marketProducts.find(m=>m.slug===p.slug);const offer=primaryMarketOffer(market);
  const link=offer?{label:offer.cta,url:offer.href,rel:offer.rel,target:offer.target}:undefined;
  const snapshot=market.purchase!=null?{amount:market.purchase,currency:'EUR',fetchedAt:market.priceCheckedAt,sourceLabel:offer?.label}:undefined;
  return {...p,affiliate:link,price:snapshot?(link?{kind:'live',link,snapshot}:{kind:'value-only',snapshot}):link?{kind:'link-only',link}:{kind:'hidden'}};
 });
}

export function feederFeatureRows(p){const f=p.facts;return [
 {label:'Futter',value:f.food?.length?f.food.includes('wet')&&f.food.includes('dry')?'Nass & Trocken':f.food.includes('wet')?'Nass':'Trocken':'Nicht bestätigt',known:!!f.food?.length},
 {label:'Vorrat',value:f.capacity!=null?new Intl.NumberFormat('de-DE').format(f.capacity)+' l':'Nicht bestätigt',known:f.capacity!=null},
 {label:'Mahlzeiten',value:f.timedFeeding===false?'Keine Zeitsteuerung':f.meals!=null?'Bis '+f.meals+' / Tag':'Nicht bestätigt',known:f.timedFeeding===false||f.meals!=null},
 {label:'Steuerung',value:f.withoutApp===true?'Lokal ohne App':f.appControl===true?'Mit App':'Nicht bestätigt',known:f.withoutApp===true||f.appControl===true},
 {label:'Zugang',value:f.accessLabel??'Nicht bestätigt',known:!!f.accessLabel&&f.accessLabel!=='Nicht bestätigt'}
];}
export function feederProfile(p){const f=p.facts;
 if(f.food?.includes('wet')&&f.meals>0)return 'Für zeitgesteuerte Nassfuttermahlzeiten';
 if(f.separation===true&&f.identification===true)return 'Für einen geschützten Futterplatz pro Tier';
 if(f.animals==='fulfilled'&&f.separation!==true)return 'Für Tiere mit ähnlichem Futterbedarf';
 if(f.withoutApp===true)return 'Für Fütterungspläne mit lokaler Bedienung';
 if(f.camera===true)return 'Für Fütterungspläne mit Kamerablick';
 if(f.offline===true)return 'Gespeicherte Pläne laufen ohne Internet weiter';
 if(f.meals>=6&&f.capacity>=4)return 'Für häufige Mahlzeiten und größeren Vorrat';
 if(f.appControl===true&&f.capacity>=4)return 'Für App-Nutzer mit größerem Futtervorrat';
 return '';
}

export function visibleMarketService(p){return p.serviceLabel.startsWith('Kein verpflichtendes')||p.serviceLabel.startsWith('Optionaler')||p.serviceLabel.startsWith('Verpflichtenden')?compactService(p):null;}
export function marketModelName(p){return p.manufacturer&&p.title.toLocaleLowerCase('de-DE').startsWith(p.manufacturer.toLocaleLowerCase('de-DE')+' ')?p.title.slice(p.manufacturer.length).trim():p.title;}

export function marketCaution(p){return p.facts.food?.length===1&&p.facts.food[0]==='dry'&&/^(?:nur\s+(?:für\s+)?)?trockenfutter[.!]?$/i.test(p.caution.trim())?null:p.caution;}
