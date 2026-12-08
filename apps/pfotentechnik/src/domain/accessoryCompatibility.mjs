export const accessoryTypeLabels=Object.freeze({filter:'Wasserfilter',prefilter:'Vorfilter',pump:'Ersatzpumpe',bowl:'Napf / Schale',desiccant:'Trockenmittel',cooling:'Kühlakku',liner:'Abfallbeutel',deodorizer:'Geruchsfilter',litter:'Spezialstreu',mat:'Matte',mount:'Befestigung',collar:'Halsband',charger:'Ladezubehör',adapter:'Einbauadapter',tunnel:'Tunnel',tag:'RFID-Tag',hub:'Hub',replacement:'Ersatzteil',cleaning:'Reinigung'});
export const confirmedCompatibility=new Set(['manufacturer-confirmed','documented']);
export function compatibilityFor(accessory,device){return accessory.accessory?.relations.find(r=>r.device===device)??{status:'unknown',device};}
export const compatibleAccessories=(products,device)=>products.filter(p=>confirmedCompatibility.has(compatibilityFor(p,device).status));
export const searchKey=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim();
export function findDevices(devices,query){const words=searchKey(query).split(' ').filter(Boolean);return devices.filter(p=>words.every(w=>(()=>{const name=searchKey([p.title,p.model,p.mpn,p.manufacturer?.name,p.slug,...(p.aliases??[])].filter(Boolean).join(' '));return name.includes(w)||name.replaceAll(' ','').includes(w)})()));}
export function packPurchaseAmounts(quantity,price,interval,years,includedUnits=0){
 if(![1,3,5].includes(Number(years))||!Number.isFinite(quantity)||quantity<=0||!Number.isFinite(price)||price<=0||!Number.isInteger(includedUnits)||includedUnits<0||!interval||!(interval.minDays>0)||!(interval.maxDays>=interval.minDays))return null;
 const days=365*Number(years),packsLow=Math.ceil(Math.max(0,Math.ceil(days/interval.maxDays)-includedUnits)/quantity),packsHigh=Math.ceil(Math.max(0,Math.ceil(days/interval.minDays)-includedUnits)/quantity);
 return {low:packsLow*price,high:packsHigh*price,packsLow,packsHigh};
}

/** Exact catalog identity only; unknown identities never infer compatibility. */
export function accessoryFinderHref(device,devices=[]){return devices.some(p=>p.slug===device&&!p.accessory)?'/zubehoer/#geraet='+encodeURIComponent(device):'/zubehoer/';}
export function accessoryPreset(hash,devices=[]){const id=new URLSearchParams(hash.replace(/^#/, '')).get('geraet');return devices.some(p=>p.slug===id)?id:'';}
