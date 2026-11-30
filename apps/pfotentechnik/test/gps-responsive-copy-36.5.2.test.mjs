import test from 'node:test';import assert from 'node:assert/strict';
import {gpsQuote} from '../src/domain/market/gpsCosts.mjs';
import {gpsCostCopy,gpsDetailRows} from '../src/domain/market/gpsPresentation.mjs';
const now=new Date('2026-11-30');
const plan={name:'SYNTHETIC annual',price:84,currency:'EUR',billingPeriod:'annual',billingMode:'upfront',commitmentMonths:12,autoRenew:true};
const p={slug:'fixture',purchase:41.4,subscription:{status:'required-subscription',source:'https://example.com/fixture',researchedAt:now,plans:[plan]}};
test('an annual plan is described as annual prepayment, never a one-off lifetime payment',()=>{
 const copy=gpsCostCopy(gpsQuote(p,36,0,false,now),p);assert.match(copy.tariff,/84,00.*12 Monate/);assert.equal(copy.billing,'Jährliche Vorauszahlung');assert.doesNotMatch(copy.billing,/Einmalig/);
 assert.equal(copy.label,'Anfänglich zu zahlen');assert.match(copy.total,/125,40/);assert.equal(copy.known,false);assert.match(copy.hint,/12 Monate.*3 Jahre.*Verlängerungspreis/);
});
test('two-year prepayment, usage allocation and remaining commitments are not erased by concise copy',()=>{
 const two={...p,subscription:{...p.subscription,plans:[{...plan,price:120,billingPeriod:'term',commitmentMonths:24}]}};
 const q=gpsQuote(two,12,0,false,now),copy=gpsCostCopy(q,two),rows=gpsDetailRows(q,two);
 assert.match(copy.tariff,/120,00.*24 Monate/);assert.match(copy.billing,/24 Monate/);assert.equal(q.cash,120);assert.equal(q.allocated,60);
 assert.equal(rows.find(r=>r.key==='allocated').hidden,false);assert.equal(rows.find(r=>r.key==='remaining').hidden,true);
});
test('missing device price, tariff or required hardware retains an honest explanation',()=>{
 const missing={...p,purchase:null},q=gpsQuote(missing,36,0,false,now);assert.equal(gpsCostCopy(q,missing).numeric,false);assert.match(gpsCostCopy(q,missing).hint,/Gerätepreis/);
 const hardware={...p,requiredHardware:true,subscription:{status:'no-subscription'}};assert.match(gpsCostCopy(gpsQuote(hardware,36,0,false,now),hardware).label,/Handgerät/);
 const rows=gpsDetailRows(gpsQuote(p,36,0,false,now),p);assert.equal(rows.find(r=>r.key==='fees').hidden,true);assert.equal(rows.find(r=>r.key==='monthly').hidden,true);
});
