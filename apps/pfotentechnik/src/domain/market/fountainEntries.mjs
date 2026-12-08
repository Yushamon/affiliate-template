/** Need-based, evidence-only starting points in existing editorial order. */
export function fountainEntries(products){
 const used=new Set();
 return [
  {key:'cleaning',label:'Pumpe herausnehmen',accept:p=>p.facts.removablePump===true,reason:'Pumpe laut Hersteller entnehmbar; Reinigungsdauer nicht selbst gemessen.'},
  {key:'battery',label:'Ohne Steckdose betreiben',accept:p=>p.facts.battery===true,reason:'Akkubetrieb ist dokumentiert; die Pumpe allein belegt das nicht.'}
 ].flatMap(entry=>{const p=products.find(p=>entry.accept(p)&&p.caution&&!used.has(p.slug));if(p)used.add(p.slug);return p?[{key:entry.key,label:entry.label,slug:p.slug,title:p.title,reason:entry.reason,drawback:p.caution}]:[]});
}
