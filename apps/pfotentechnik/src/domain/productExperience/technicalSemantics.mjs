// Shared by collection validation, rendering and import/enrichment. Unknown is
// deliberately distinct from absent; a negation about documentation or charging
// must not negate the battery itself.
export const technicalText = value => String(value ?? '').toLowerCase()
  .replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss')
  .replace(/[^a-z0-9]+/g, ' ').trim();
export const isGpsProduct = data => !data?.accessory && (/gps|tracker/.test(technicalText(data?.category?.key ?? data?.category?.label ?? data?.category)) || Boolean(data?.gps));
export function batteryPresence(value) {
  const n = technicalText(value);
  if (/\b(?:unbekannt|unklar|keine? angaben?|nicht (?:(?:vom hersteller|eindeutig|ausreichend|belastbar) )*(?:dokumentiert|ausgewiesen|angegeben|bekannt|bestaetigt))(?: (?:dazu|darueber))? ob\b/.test(n)) return null;
  const absence = /\b(?:kein(?:e[nrs]?)?|ohne) (?:(?:integrierte[nr]?|eingebaute[nr]?|wiederaufladbare[nr]?|austauschbare[nr]?|lithium ionen|lithium polymer) )*akku\b|\bakku (?:ist )?nicht (?:vorhanden|integriert|vorgesehen)\b/g;
  const absent = /^(?:nein|nicht vorhanden)\b/.test(n) || new RegExp(absence).test(n);
  const positiveText = n.replace(absence, '').replace(/^(?:nein|nicht vorhanden)\b/, '');
  const present = /\b(?:integrierte[rn]?|eingebaute[rn]?|wiederaufladbare[rn]?|austauschbare[rn]?)\b.*\bakku\b|\bakku (?:ist )?(?:vorhanden|integriert)\b|\bmit (?:einem )?akku\b/.test(positiveText)
    || /\d[\d.,]*\s*(?:mah|ah|wh)\b/i.test(positiveText)
    || /\b(?:\d+(?: \d+)?|ein|eine|einer|zwei|drei|vier|fuenf|sechs|sieben|acht|neun|zehn) (?:tage[n]?|stunden|wochen|minuten)\b/.test(positiveText)
    || /^ja\b/.test(positiveText);
  return absent && present ? null : absent ? false : present ? true : null;
}
export const gpsBatteryConsequence = 'Die reale Akkulaufzeit hängt besonders von Live-Ortung, Empfang, Aktivität und Energiesparfunktionen ab. Hersteller-Maximalwerte sind deshalb kein typischer Dauerwert.';
export const foreignGpsContext = value => /\b(?:nachfuell\w*|nachgefuellt|futterkapazitaet|wasserkapazitaet|futterportion\w*|portionsgroesse\w*|futterdichte|mahlzeiten|filterwechsel|ersatzfilter|pumpenbetrieb|pumpe|spuelmaschine\w*|stellplatz|netzstrom|stromausfall|notstrom\w*|backup|steckdose)\b|\b(?:stationaere|stationaeren) stromversorgung\b|wie flexibel das geraet steht|zum verfuegbaren platz/.test(technicalText(value));

export function runtimeDays(value) {
  const words = {ein:1,eine:1,einer:1,zwei:2,drei:3,vier:4,fuenf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10};
  // Read decimals from the original string, then normalize German decimal marks.
  const raw = String(value).toLowerCase().replace(/\b(ein|eine|einer|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn)\b/g, word => words[technicalText(word)]);
  return [...raw.matchAll(/(\d+(?:[.,]\d+)?)\s*(stunden?|tage[n]?|wochen?)\b/g)].map(([,amount,unit]) => Number(amount.replace(',', '.')) * (/stunde/.test(unit) ? 1/24 : /woche/.test(unit) ? 7 : 1));
}

// Findings have stable codes and source paths, independent of exact prose.
export function validateGpsTechnicalData(data) {
  if (!isGpsProduct(data)) return [];
  const issues = [];
  const add = (code, path, message) => issues.push({ code, path, message });
  const category = technicalText(data?.category?.key ?? data?.category?.label ?? data?.category);
  if (data.gps && category && category !== 'gps tracker') add('GPS_CATEGORY_CONFLICT', ['category'], 'GPS-Daten benötigen eine passende GPS-Kategorie.');
  const specs = data.specs ?? [];
  for (const [collection, rows] of [['specs', specs], ['decisionFacts', data.decisionFacts ?? []]]) {
    rows.forEach((row, i) => {
      const key = technicalText(row.label), value = String(row.value ?? '');
      if (foreignGpsContext([row.label, value, row.consequence].join(' '))) add('GPS_FOREIGN_CONTEXT', [collection, i], 'GPS-Technik enthält einen Textbaustein für stationäre Geräte oder Vorratsbehälter.');
      if (/^(?:kapazitaet|volumen)$/.test(key) && /\d[\d.,]*\s*(?:l|liter|ml|kg)\b/i.test(value)) add('GPS_FOREIGN_CAPACITY', [collection, i, 'value'], 'GPS-Kapazität darf kein Futter- oder Wasservolumen sein.');
      if (/akkulaufzeit/.test(key) && /\d[\d.,]*\s*(?:mAh|Ah|Wh)\b/i.test(value)) add('GPS_BATTERY_UNIT', [collection, i, 'value'], 'Akkulaufzeit benötigt eine Zeitangabe, keine Akkukapazität.');
      if (/akkukapazitaet/.test(key) && /\b(?:tage|stunden|wochen)\b/.test(technicalText(value))) add('GPS_CAPACITY_UNIT', [collection, i, 'value'], 'Akkukapazität und Akkulaufzeit getrennt erfassen.');
      if (/akku/.test(key) && batteryPresence(value) === false && specs.some(s => /akku/.test(technicalText(s.label)) && batteryPresence(s.value) === true)) add('GPS_BATTERY_CONFLICT', [collection, i, 'value'], 'Akku wird gleichzeitig als vorhanden und fehlend beschrieben.');
    });
  }
  const gps = data.gps ?? {}, comparison = data.comparisonData?.gps ?? {};
  for (const key of ['batteryMaxDays', 'deviceWeightGrams', 'totalWeightGrams', 'minimumPetWeightKg', 'maximumPetWeightKg', 'subscriptionRequired', 'transmission', 'waterproofRating', 'liveTracking', 'virtualFence', 'activityTracking']) {
    if (gps[key] != null && comparison[key] != null && gps[key] !== comparison[key]) add('GPS_STRUCTURED_CONFLICT', ['comparisonData', 'gps', key], `Widerspruch zu gps.${key}.`);
  }
  if (typeof gps.subscriptionRequired === 'boolean' && typeof data.subscription?.requiredForCoreFunction === 'boolean' && gps.subscriptionRequired !== data.subscription.requiredForCoreFunction) add('GPS_SUBSCRIPTION_CONFLICT', ['subscription', 'requiredForCoreFunction'], 'Abopflicht widerspricht den GPS-Daten.');
  const runtimes = specs.filter(s => /akku/.test(technicalText(s.label))).flatMap(s => runtimeDays(s.value));
  if (gps.batteryMaxDays != null && runtimes.length && !runtimes.some(days => Math.abs(days - gps.batteryMaxDays) < 0.00001)) add('GPS_RUNTIME_CONFLICT', ['gps', 'batteryMaxDays'], 'Maximallaufzeit widerspricht den dokumentierten Zeitangaben; Stunden nicht auf volle Tage aufrunden.');
  if (gps.batteryMaxDays != null && !String(gps.batteryCondition ?? '').trim()) add('GPS_RUNTIME_CONDITION', ['gps', 'batteryCondition'], 'Hersteller-Maximallaufzeit benötigt Nutzungsbedingungen.');
  for (const [key, value] of Object.entries(data.comparisonData?.custom ?? {})) {
    if (foreignGpsContext(key + ' ' + value)) add('GPS_FOREIGN_CONTEXT', ['comparisonData', 'custom', key], 'Kategorienfremder GPS-Vergleichswert.');
  }
  return issues;
}
export function validateGpsCollection(data, context) {
  for (const issue of validateGpsTechnicalData(data)) context.addIssue({ code: 'custom', path: issue.path, message: `${issue.code}: ${issue.message}` });
}

// Keep mode-specific runtime fields; an energy-only "Akku" row is not a runtime.
export function gpsRuntimeSpec(data) {
  const specs = data?.specs ?? [];
  const exact = specs.find(s => technicalText(s.label) === 'akkulaufzeit' && runtimeDays(s.value).length);
  if (exact) return exact.value;
  const modes = specs.filter(s => /akkulaufzeit/.test(technicalText(s.label)) && runtimeDays(s.value).length);
  if (modes.length) return modes.map(s => `${s.label}: ${s.value}`).join('; ');
  return specs.find(s => technicalText(s.label) === 'akku' && runtimeDays(s.value).length)?.value ?? null;
}

// Prefer the documented mode-specific wording over a rounded numeric shortcut.
export function formatGpsRuntime(data) {
  const value = gpsRuntimeSpec(data), gps = data?.gps;
  if (value) return `${value} (Herstellerangabe${gps?.batteryCondition ? '; ' + gps.batteryCondition : ''})`;
  if (!(gps?.batteryMaxDays > 0)) return undefined;
  const hours = gps.batteryMaxDays * 24;
  const duration = !Number.isInteger(gps.batteryMaxDays) && Number.isInteger(hours)
    ? `${hours} Stunden` : `${new Intl.NumberFormat('de-DE', {maximumFractionDigits:2}).format(gps.batteryMaxDays)} Tage`;
  return `Bis zu ${duration} (Herstellermaximum${gps.batteryCondition ? '; ' + gps.batteryCondition : ''})`;
}

// Field-scoped evidence: "no 5-GHz WLAN" does not negate 2.4-GHz WLAN,
// and "no chip recognition" does not become a positive chip capability.
export function featurePresence(value, feature, {shortAnswer=true}={}) {
 const n=technicalText(value),noun={wifi:'(?:wlan|wi fi|wifi)',camera:'(?:kamera|camera)',chip:'(?:mikrochip(?: erkennung)?|chip erkennung)',app:'app'}[feature];
 if(!n||!noun)return null;
 if(/\b(?:unbekannt|unklar|nicht .*dokumentiert|nicht .*ausgewiesen|je nach variante|abhaengig von .*version|versionsabhaengig)\b/.test(n)&&!(shortAnswer&&/^(?:ja|nein)\b/.test(n)))return null;
 const absent=new RegExp(`\\b(?:kein(?:e[nrs]?)?|ohne) (?:integrierte[nr]? |aktive[nr]? )?${noun}\\b|\\b${noun} (?:ist |wird )?nicht (?:vorhanden|unterstuetzt|integriert)\\b`);
 if(absent.test(n)&&shortAnswer&&/^ja\b/.test(n))return null;
 if(absent.test(n)||(shortAnswer&&/^(?:nein|nicht vorhanden)\b/.test(n)))return false;
 if(shortAnswer&&/^(?:ja|vorhanden)\b/.test(n))return true;
 if(feature==='wifi'&&/\b(?:ghz|wlan|wi fi|wifi)\b/.test(n)&&!/zigbee|bluetooth/.test(n))return true;
 if(feature==='camera'&&/\b(?:kamera|camera|1080p|720p|2k|4k)\b/.test(n))return true;
 if(feature==='chip'&&/\b(?:mikrochip|chip erkennung|fdx b|iso 1178[45])\b/.test(n))return true;
 if(feature==='app'&&/\bapp\b/.test(n))return true;
 return null;
}
const coherent=values=>{const known=values.filter(v=>typeof v==='boolean');return known.length&&known.every(v=>v===known[0])?known[0]:null};
export function scopedCapability(data,feature){
 const exact={wifi:/^(?:wlan|wifi|wi fi|verbindung|konnektivitaet)$/,camera:/^(?:kamera|camera)$/,chip:/^(?:zugang|zugangskontrolle|mikrochip kompatibilitaet|chipformat|erkennung)$/}[feature];
 const rows=(data?.specs??[]).filter(s=>exact?.test(technicalText(s.label)));
 // The comparison boolean "app" describes an app, not its radio protocol.
 const structured=feature==='camera'?data?.comparisonFilters?.camera:undefined;
 return coherent([structured,...rows.map(s=>featurePresence(s.value,feature))]);
}
export function documentedOffline(data){
 const mode=data?.failureModes?.wifiOutage??data?.failureModes?.internetOutage;
 if(mode?.status==='supported')return true;
 if(mode?.status==='unavailable')return false;
 const rows=(data?.specs??[]).filter(s=>/^(?:offline|offline betrieb|offline verhalten|wlan)$/.test(technicalText(s.label)));
 return coherent(rows.map(s=>{
  const n=technicalText(s.value);
  if(/nicht dokumentiert|unklar|unbekannt/.test(n))return null;
  if(/(?:kein|ohne) offline betrieb|nur mit internet|internet erforderlich/.test(n))return false;
  if(/(?:gespeicherte|lokale) (?:fuetterungsplaene|zeitplaene).*laufen.*(?:ohne internet|weiter)|arbeitet lokal ohne app|grundbetrieb mit gespeicherten|arbeiten lokal weiter|(?:kameraaufzeichnung|beute ki).*lokal/.test(n))return true;
  return null;
 }));
}
export function documentedBattery(data){
 const rows=(data?.specs??[]).filter(s=>/^(?:akku|akkubetrieb|akkukapazitaet|akkulaufzeit|backup akku)$/.test(technicalText(s.label)));
 return coherent(rows.map(s=>batteryPresence(s.value)));
}
export const technicalConsequences=Object.freeze({
 manualFood:'Der Napf wird manuell befüllt; die Zugangskontrolle ersetzt keine automatische Dosierung oder zeitgesteuerte Ausgabe. Wiege die eingefüllte Ration separat ab.',
 kibble:'Miss die längste Seite des verwendeten Futters und halte die angegebene Größenfreigabe ein; eine passende Behältergröße sagt nichts über die Eignung der Kroketten aus.',
 water:'Unterscheide nutzbares Wasservolumen vom maximalen Tankvolumen. Plane Nachfüllen nach dem Verbrauch deiner Tiere und frisches Wasser unabhängig davon.',
 noCamera:'Ohne Kamera ist keine visuelle Kontrolle über dieses Gerät möglich; Statusmeldungen oder Protokolle werden damit nicht zugesichert.',
 connectivity:'Prüfe die dokumentierten App- und Kontovoraussetzungen vor dem Kauf; App-Unterstützung allein belegt keinen Fernzugriff und keinen Betrieb bei Cloud-Ausfall.',
 noConnectivity:'Ohne diese dokumentierte Verbindung steht dieser Bedienweg nicht zur Verfügung; daraus folgt keine Zusage über andere App-, Cloud- oder Offline-Funktionen.',
 backup:'Prüfe, welche Funktionen laut Dokumentation im Backup weiterlaufen; Batterie-Backup bedeutet weder volle App-Funktion noch unbegrenzte Überbrückung.',
 batteries:'Plane passende Ersatzbatterien nach dem dokumentierten Batterietyp ein; aus der Stromquelle allein folgt keine feste Laufzeit.',
 batteryTime:'Plane den Batteriewechsel nach dem dokumentierten Nutzungsprofil. Eine Hersteller-Maximallaufzeit ist keine Zusage für jede Nutzung.',
 filter:'Prüfe das modellspezifische Wechselintervall und die belegte Ersatzfilter-Kompatibilität. Aus der Filterausstattung allein folgt weder eine bestimmte Reinigungswirkung noch ein fester jährlicher Preis.'
});
// Only these demonstrated unsafe legacy families are replaced. Other correct
// editorial text and the GPS contract keep their existing interpretation.
export function boundedTechnicalConsequence(data,label,value){
 if(isGpsProduct(data)||data?.accessory)return undefined;
 const k=technicalText(label),v=technicalText(value),cat=technicalText(data?.category?.key??data?.category?.label??data?.category);
 if(/akkukapazitaet/.test(k))return 'Die Akkuangabe allein belegt keine Laufzeit im Dauerbetrieb. Vergleiche sie mit dem dokumentierten Betriebsmodus, bevor du einen Standort ohne Steckdose wählst.';
 if(/portion|dosier|waage|wiegenapf/.test(k)&&/manuell|keine automatische (?:dosierung|ausgabe)/.test(v))return technicalConsequences.manualFood;
 if(/krokett/.test(k))return /\d.*(?:mm|cm|zoll)/i.test(String(value))?technicalConsequences.kibble:null;
 if(/trink|brunnen/.test(cat)&&/kapazitaet|volumen|wassertank|wasserbehaelter/.test(k)&&!/akku/.test(k))return technicalConsequences.water;
 if(/^(?:app|app steuerung|wlan|wifi|wi fi)$/.test(k)){
  if(!v||/unbekannt|unklar|nicht .*ausgewiesen|nicht .*dokumentiert|je nach variante/.test(v)&&! /^(?:ja|nein)\b/.test(v))return null;
  const status=featurePresence(value,/app/.test(k)?'app':'wifi');
  return status===false?technicalConsequences.noConnectivity:technicalConsequences.connectivity;
 }
 if(/^kamera$/.test(k)&&featurePresence(value,'camera')===false)return technicalConsequences.noCamera;
 if(/batterie|notstrom|backup/.test(k)&&!/akku/.test(k)){
  if(/nicht .*ausgewiesen|nicht .*dokumentiert|unbekannt|pruefen|je .*variante/.test(v))return 'Aus dieser Angabe lässt sich keine Batterie- oder Notstromfunktion ableiten. Kläre Stromquelle und Ausfallverhalten vor dem Kauf.';
  if(/laufzeit/.test(k))return technicalConsequences.batteryTime;
  return /notstrom|backup/.test(k+' '+v)?technicalConsequences.backup:technicalConsequences.batteries;
 }
 return undefined;
}
export function validateProductTechnicalData(data){
 if(isGpsProduct(data))return validateGpsTechnicalData(data);
 const issues=[],cat=technicalText(data?.category?.key??data?.category);
 const add=(code,path,message)=>issues.push({code,path,message});
 for(const [collection,rows]of [['specs',data?.specs??[]],['decisionFacts',data?.decisionFacts??[]]])for(const [i,row]of rows.entries()){
  const key=technicalText(row.label),value=String(row.value??''),c=technicalText(row.consequence);
  if(/akkulaufzeit/.test(key)&&/\d[\d.,]*\s*(?:mAh|Ah|Wh)\b/i.test(value))add('TECH_RUNTIME_ENERGY',[collection,i,'value'],'Runtime and energy are different quantities.');
  if(/portion/.test(key)&&/manuell|keine automatische/.test(technicalText(value))&&/mehrere ausgaben|zahl der stufen/.test(c))add('TECH_MANUAL_DISPENSING',[collection,i,'consequence'],'Manual access-controlled bowls do not imply automatic dispensing.');
  if(/krokett/.test(key)&&/stellplatz|koerpergroesse|verfuegbaren platz/.test(c))add('TECH_KIBBLE_CONTEXT',[collection,i,'consequence'],'Food dimensions are not animal or installation dimensions.');
  if(/trink|brunnen/.test(cat)&&/futterdichte|portionsgroesse/.test(c))add('TECH_WATER_FOOD_CONTEXT',[collection,i,'consequence'],'Water capacity is not food reach.');
  if(/^(?:wlan|app|kamera)$/.test(key)&&featurePresence(value,key==='wlan'?'wifi':key==='app'?'app':'camera')===false&&/fernsteuerung .*sind moeglich|einstellungen lassen sich aus der ferne|statusmeldungen und protokolle/.test(c))add('TECH_NEGATED_FEATURE_CLAIM',[collection,i,'consequence'],'A missing feature does not prove a different positive capability.');
  if(/batterie/.test(key)&&/nicht .*ausgewiesen|unbekannt|nicht .*dokumentiert/.test(technicalText(value))&&/ueberbruecken|ermoeglicht.*betrieb/.test(c))add('TECH_UNKNOWN_POWER',[collection,i,'consequence'],'Unknown power evidence does not establish backup.');
 }
 if(!data?.accessory){
  const custom=data?.comparisonData?.custom??{},specs=data?.specs??[];
  const battery=coherent(specs.filter(s=>technicalText(s.label)==='akku').map(s=>batteryPresence(s.value)));
  if(battery===false&&/^(?:akku|akkubetrieb)(?: |$)/.test(technicalText(custom.stromversorgung)))add('TECH_COMPARISON_POWER',['comparisonData','custom','stromversorgung'],'Comparison claims battery operation despite explicit no-battery specification.');
  const cleaning=specs.find(s=>technicalText(s.label)==='reinigung')?.value;
  if(/nicht spuelmaschinen/.test(technicalText(cleaning))&&/spuelmaschinengeeignet/.test(technicalText(custom.reinigung))&&!/nicht spuelmaschinen/.test(technicalText(custom.reinigung)))add('TECH_COMPARISON_CLEANING',['comparisonData','custom','reinigung'],'Comparison cleaning claim contradicts the documented specification.');
 }
 return issues;
}
export function validateProductTechnicalCollection(data,context){for(const issue of validateProductTechnicalData(data))context.addIssue({code:'custom',path:issue.path,message:`${issue.code}: ${issue.message}`});}

// Backup power is not evidence that schedules survive an Internet outage.
export function documentedOfflineSchedule(data){
 const status=data?.failureModes?.internetOutage?.functions?.localSchedule;
 if(status==='unavailable')return 'Kein lokaler Fütterungszeitplan bei Internetausfall dokumentiert';
 const row=(data?.specs??[]).find(s=>/^(?:offline betrieb|offline zeitplan)$/.test(technicalText(s.label))&&/(?:gespeicherte|lokale) (?:fuetterungsplaene|zeitplaene).*laufen.*(?:ohne internet|weiter)/.test(technicalText(s.value)));
 if(row)return row.value;
 return status==='supported'?'Gespeicherte Fütterungspläne laufen laut Dokumentation ohne Internet weiter':undefined;
}
