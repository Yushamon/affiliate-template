// Category extensions of the shared requirements engine. No scores or prices here.
export const categoryRoutes=Object.freeze({
 'beste-trinkbrunnen-fuer-katzen':'fountain','beste-trinkbrunnen-fuer-hunde':'fountain',
 'beste-automatische-katzentoiletten':'litter','beste-mikrochip-katzenklappen':'flap',
 'katzenklappen-mit-app-und-beuteerkennung':'flap','beste-haustierkameras':'camera'
});
export const categoryConfig=Object.freeze({
 fountain:{label:'Trinkbrunnen',intro:'Trinkfläche, Pflege und Aufstellort vergleichen.',criteria:[['battery','Ohne Steckdose betreiben'],['wirelessPump','Kabellose Pumpe'],['removablePump','Pumpe entnehmbar'],['dishwasher','Spülmaschinengeeignete Teile'],['lowWater','Abschaltung bei Wassermangel'],['multi','Mehrere Tiere']],guides:[['/katzentrinkbrunnen-richtig-reinigen/','Reinigung planen'],['/filter-im-katzentrinkbrunnen-wechseln/','Filterwechsel verstehen']]},
 litter:{label:'Automatische Katzentoiletten',intro:'Streu, Platzbedarf und Nutzungsgrenzen vergleichen.',criteria:[['mineral','Klumpende Mineralstreu'],['tofu','Tofustreu'],['multi','Mehrere Katzen'],['withoutApp','Grundbetrieb ohne Internet']],guides:[['/automatische-katzentoiletten/','Katzentoiletten einordnen']]},
 flap:{label:'Elektronische Katzenklappen',intro:'Zugang, Einbau und notwendiges Zubehör vergleichen.',criteria:[['microchip','Implantierter Mikrochip'],['tag','Hersteller-Halsbandtag'],['timer','Zeitsteuerung'],['noHub','Ohne zusätzlichen Hub'],['door','Türeinbau dokumentiert'],['wall','Wandeinbau dokumentiert'],['glass','Glaseinbau dokumentiert']],guides:[['/katzenklappe-einbauen/','Einbau vorbereiten']]},
 camera:{label:'Haustierkameras',intro:'Speicher, Grundfunktionen und Dienste vergleichen.',criteria:[['localStorage','Lokale Speicherung'],['noSubscription','Grundfunktion ohne Pflichtabo'],['nightVision','Nachtsicht dokumentiert'],['audio','Zwei-Wege-Audio']],guides:[['/haustierkameras/','Kameraeinsatz einordnen']]}
});
export function categoryCriteria(kind){return (categoryConfig[kind]?.criteria??[]).map(([key,label])=>({key,label,options:[['yes',label]]}));}
export function categoryOptions(products){
 const kind=products[0]?.kind;
 const values=(key,read)=>[...new Set(products.map(read).filter(v=>Number.isFinite(v)&&v>0))].sort((a,b)=>a-b).map(v=>({key,value:String(v)}));
 return [...categoryCriteria(kind).map(c=>({key:c.key,value:'yes',label:c.label})),...values('minPrice',p=>p.purchase),...values('budget',p=>p.purchase),...(kind==='fountain'?values('capacity',p=>p.facts.capacity):[])];
}
export const known=f=>f?.status==='known'?f.value:null;
export function outerDimensions(value){
 // Only explicit axis order. Three unlabelled numbers are not a floor-plan guarantee.
 const text=String(value??'');if(/abweich|je nach|widerspr/i.test(text))return null;
 const m=/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*(cm|mm)\s*\(([HBTL])\s*[×x]\s*([HBTL])\s*[×x]\s*([HBTL])\)/i.exec(text);
 if(!m)return null;const out={};for(let i=0;i<3;i++)out[{H:'height',B:'width',T:'depth',L:'depth'}[m[i+5].toUpperCase()]]=Number(m[i+1].replace(',','.'))/(m[4]==='mm'?10:1);
 return ['width','depth','height'].every(k=>out[k]>0)?out:null;
}
export function spaceAssessment(dimensions,inputs={}){
 const supplied=['width','depth','height'].filter(k=>inputs[k]!==''&&inputs[k]!=null);
 if(!supplied.length)return 'Gib deine verfügbare Breite, Tiefe oder Höhe ein.';
 if(supplied.some(k=>!Number.isFinite(Number(inputs[k]))||Number(inputs[k])<=0))return 'Bitte positive Maße in Zentimetern eingeben.';
 if(!dimensions)return 'Keine eindeutig zugeordneten Außenmaße dokumentiert. Stellfläche im Produktcheck prüfen.';
 if(supplied.some(k=>dimensions[k]>Number(inputs[k])))return 'Mindestens ein dokumentiertes Außenmaß überschreitet deine Vorgabe.';
 return 'Die geprüften Außenmaße liegen innerhalb deiner Vorgaben. Einstieg, Reinigung und Wartungsfreiraum zusätzlich prüfen; keine Passgarantie.';
}
