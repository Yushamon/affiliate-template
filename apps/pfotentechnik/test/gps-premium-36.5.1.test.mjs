import test from 'node:test';import assert from 'node:assert/strict';
import {gpsCostCopy,premiumGpsFeatures} from '../src/domain/market/gpsPresentation.mjs';
import {gpsQuote} from '../src/domain/market/gpsCosts.mjs';
test('short battery values retain explicitly documented sparing-zone conditions without new measurements',()=>{
 const p={facts:{weight:39},speciesLabel:'Hunde',minimumPetWeight:4,technology:'GPS + Mobilfunk',waterproof:'IP68',batteryLabel:'Laut Hersteller bis zu 14 Tage mit Energiesparzonen; bis zu 6 Tage ohne'};
 const rows=premiumGpsFeatures(p).rows;assert.equal(rows.find(r=>r.label==='Akku · Hersteller').value,'Bis 14 Tage mit Sparzonen');assert.equal(rows.find(r=>r.label==='Ohne Sparzonen').value,'Bis 6 Tage');
 const full='Bis zu 68 Stunden; optional bis zu 136 Stunden';assert.equal(premiumGpsFeatures({...p,batteryLabel:full}).rows.find(r=>r.label==='Akku · Hersteller').value,full);
});
test('copy distinguishes confirmed amounts, start payments and explicit future estimates',()=>{
 const p={purchase:79,slug:'fixture',subscription:{status:'required-subscription',source:'https://example.com/fixture',researchedAt:'2026-11-30',plans:[{name:'SYNTHETIC',billingPeriod:'annual',commitmentMonths:12,billingMode:'upfront',price:84,currency:'EUR',autoRenew:true}]}};
 const q=gpsQuote(p,36,0,false,new Date('2026-11-30'));const copy=gpsCostCopy(q,p);assert.equal(copy.known,false);assert.equal(copy.estimated,false);assert.match(copy.total,/163,00/);assert.match(copy.label,/Anfänglich/);assert.match(copy.hint,/12 Monate.*3 Jahre/);
 const estimated=gpsCostCopy(gpsQuote(p,36,0,true,new Date('2026-11-30')),p);assert.match(estimated.label,/Geschätzte/);assert.match(estimated.total,/331,00/);
 const known=gpsCostCopy(gpsQuote(p,12,0,false,new Date('2026-11-30')),p);assert.equal(known.known,true);assert.doesNotMatch(known.label,/Geschätzte/);
});
