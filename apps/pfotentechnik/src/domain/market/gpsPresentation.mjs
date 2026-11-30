import {gpsMoney} from './gpsCosts.mjs';

// Text only. Amounts, eligibility, timing and assumptions come from gpsQuote.
export function gpsCostCopy(q,p){
 const years=q.months/12,plan=q.plan;
 const period=plan?.billingPeriod==='monthly'?1:plan?.billingPeriod==='annual'?12:plan?.commitmentMonths;
 const tariff=plan?`${gpsMoney(plan.price)} für ${period} ${period===1?'Monat':'Monate'}`:p.subscription?.status==='no-subscription'?'Kein GPS-Abo nötig':'GPS-Tarif beim Anbieter prüfen';
 const billing=plan?(plan.billingMode==='recurring'?(plan.billingPeriod==='monthly'?'Monatliche Zahlung':plan.billingPeriod==='annual'?'Jährliche Zahlung':`Zahlung alle ${period} Monate`):plan.billingPeriod==='annual'&&plan.autoRenew===true?'Jährliche Vorauszahlung':`Vorauszahlung für ${period} Monate`):'';
 let label,total,hint;
 if(q.total!=null){label=q.assumed?`Geschätzte Gesamtkosten · ${years} Jahre`:`Gerät + GPS-Abo · ${years} ${years===1?'Jahr':'Jahre'}`;total=gpsMoney(q.total);hint=q.assumed?'Annahme: heutige Abopreise auch bei Verlängerung.':'Dokumentierte Zahlungen; ohne optionale Extras.';}
 else if(p.requiredHardware){label='Zusätzliches Handgerät nötig';total='Preis des Handgeräts fehlt';hint='Darum ist noch keine vollständige Gesamtsumme möglich.';}
 else if(q.initial!=null){label='Anfänglich zu zahlen';total=gpsMoney(q.initial);const included=p.subscription?.includedServiceMonths??0;const covered=included?`${included} enthaltene Monate`:period===1?`erste Monatszahlung (${plan?.commitmentMonths} Monate Mindestlaufzeit)`:`${period} Monate GPS-Abo`;hint=`Gerät + ${covered}. Für ${years} Jahre fehlt der bestätigte Verlängerungspreis.`;}
 else{label=`Gerät + GPS-Abo · ${years} Jahre`;total='Gesamtkosten noch nicht bezifferbar';hint=p.purchase==null?'Aktuellen Gerätepreis beim Händler prüfen.':'Aktuellen GPS-Tarif vor dem Kauf prüfen.';}
 const billingShort=plan?(plan.billingMode==='recurring'?(period===1?'monatlich':'wiederkehrend'):plan.billingPeriod==='annual'&&plan.autoRenew===true?'jährlich im Voraus':'im Voraus'):'';
 return {tariff,billing,billingShort,label,total,hint,period,years:`${years} ${years===1?'Jahr':'Jahre'}`,estimated:q.assumed===true,known:q.total!=null,numeric:q.total!=null||q.initial!=null&&!p.requiredHardware};
}
export function gpsDetailRows(q,p){
 const copy=gpsCostCopy(q,p),period=copy.period;
 return [
 {key:'device',label:'Geräteanschaffung',value:gpsMoney(q.purchase)},
 {key:'first',label:q.plan?`GPS-Abo für ${period} ${period===1?'Monat':'Monate'}`:'GPS-Abo',value:q.plan?gpsMoney(q.plan.price):p.subscription?.status==='no-subscription'?'Nicht erforderlich':'Beim Anbieter prüfen'},
 {key:'initial',label:`Anfänglich zu zahlen${q.total!=null&&q.total===q.initial?' (zugleich Kosten für '+copy.years+')':''}`,value:gpsMoney(q.initial)},
 {key:'service',label:`GPS-Abo für ${copy.years}`,value:gpsMoney(q.cash),hidden:q.cash==null||q.cash===q.plan?.price},
 {key:'total',label:`Gerät + GPS-Abo für ${copy.years}${q.assumed?' (Schätzung)':''}`,value:q.total==null?(p.requiredHardware?'Zusatzgerät noch zu berechnen':p.purchase==null?'Gerätepreis beim Händler prüfen':!q.plan?'Tarifpreis beim Anbieter prüfen':'Verlängerungskosten noch nicht bekannt'):gpsMoney(q.total),hidden:q.total!=null&&q.total===q.initial},
 {key:'monthly',label:`Rechnerischer Monatsdurchschnitt${q.assumed?' (Schätzung)':''}`,value:gpsMoney(q.monthly),hidden:q.monthly==null},
 {key:'remaining',label:'Danach aus der Mindestlaufzeit noch zu zahlen',value:gpsMoney(q.remaining),hidden:!(q.remaining>0)},
 {key:'fees',label:'Zusätzliche verpflichtende Gebühr',value:q.knownOneTimeCosts==null?'Vor Vertragsabschluss prüfen':gpsMoney(q.knownOneTimeCosts),hidden:q.plan?.activationFee===undefined},
 {key:'allocated',label:'Kostenanteil für die Nutzungszeit',value:gpsMoney(q.allocated),hidden:q.allocated==null||q.cash==null||Math.abs(q.allocated-q.cash)<.005}
 ];
}

export function premiumGpsFeatures(p){
 const raw=String(p.batteryLabel??''),condition=String(p.batteryCondition??'');
 const row=(label,value,known=value!=null)=>({label,value:value??'—',known});
 const ranges=[...raw.matchAll(/(bis(?:\s+zu)?|etwa|ungefähr)\s+(\d+(?:[,.]\d+)?)\s*(Tage?|Stunden?|Wochen?)/gi)];
 let battery=raw||null,second=null;
 if(ranges.length>=2&&/mit.*(?:sparzone|energiespar)/i.test(raw)&&/ohne/i.test(raw)){
  battery=`Bis ${ranges[0][2]} ${ranges[0][3]} mit Sparzonen`;
  second=row('Ohne Sparzonen',`${/^bis/i.test(ranges[1][1])?'Bis':ranges[1][1]} ${ranges[1][2]} ${ranges[1][3]}`);
 }else if(ranges.length>=2&&/sparzone/i.test(raw)&&/durchgehend|kontinuierlich/i.test(raw)){
  battery=`Bis ${ranges[0][2]} ${ranges[0][3]} mit Sparzonen`;
  second=row('Durchgehende Ortung',`${ranges[1][1]} ${ranges[1][2]} ${ranges[1][3]}`);
 }
 const rows=[row('Gewicht',p.facts.weight!=null?`${p.facts.weight} g${p.weightBasis==='including-collar'?' inkl. Halsband':''}`:null),row('Tiergröße',p.minimumPetWeight!=null?`Ab ${p.minimumPetWeight} kg${p.maximumPetWeight?` bis ${p.maximumPetWeight} kg`:''}`:p.speciesLabel),row('Akku · Hersteller',battery),...(second?[second]:[]),row('Ortung',p.technology),row('Wasserschutz',p.waterproof)];
 return {rows,condition:second?'':condition};
}
