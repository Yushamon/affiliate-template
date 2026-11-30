import test from 'node:test';import assert from 'node:assert/strict';
import {subscriptionPaymentSchedule} from '../src/domain/subscriptionCosts.ts';
import {gpsQuote,defaultGpsPlan,gpsOptions,gpsPlanFacts} from '../src/domain/market/gpsCosts.mjs';
import {buildGpsMarketProduct} from '../src/domain/market/buildGpsMarketProduct.mjs';
import {filterAvailability} from '../src/domain/market/filterRelevance.mjs';
import {selectProducts} from '../src/domain/market/smartMatch.mjs';
const now='2026-11-30T12:00:00Z';
const plan=(p={})=>({name:'SYNTHETIC annual',price:84,currency:'EUR',billingPeriod:'annual',commitmentMonths:12,billingMode:'upfront',autoRenew:true,...p});
const sub=(plans=[plan()])=>({status:'required-subscription',source:'https://example.com/fixture',researchedAt:now,plans});
const run=(p,m,options={})=>subscriptionPaymentSchedule(sub([p]),p,m,{now,...options});
test('fixture: a two-year prepayment is due in full during year one, allocation stays separate',()=>{
 const p=plan({price:120,billingPeriod:'term',commitmentMonths:24});const q=run(p,12);
 assert.equal(q.cash,120);assert.equal(q.allocated,60);assert.equal(q.initial,120);assert.equal(q.remaining,0);
 assert.equal(gpsQuote({slug:'fixture',purchase:79,subscription:sub([p])},12,0,false,now).total,199);
});
test('fixture: annual, two-year and five-year cash payments honor billing boundaries',()=>{
 assert.equal(run(plan(),36,{assumeRenewal:true}).cash,252);
 const two=plan({price:120,billingPeriod:'term',commitmentMonths:24});
 assert.equal(run(two,36,{assumeRenewal:true}).cash,240);assert.equal(run(two,60,{assumeRenewal:true}).cash,360);
 assert.equal(run(plan({price:300,billingPeriod:'term',commitmentMonths:60}),12).cash,300);
 assert.equal(run(plan({price:300,billingPeriod:'term',commitmentMonths:60}),60).cash,300);
});
test('renewal is unknown unless evidenced or explicitly assumed; promotional first term is not extended',()=>{
 assert.equal(run(plan(),36).cash,null);assert.equal(run(plan(),36).initial,84);
 assert.equal(run(plan({renewalPrice:100}),36).cash,284);
 assert.equal(run(plan(),36,{assumeRenewal:true}).assumed,true);
 assert.equal(run(plan({autoRenew:false}),36).cash,null);
});
test('monthly billing never erases remaining minimum contractual payments',()=>{
 const q=run(plan({billingPeriod:'monthly',billingMode:'recurring',commitmentMonths:24,price:7}),12);
 assert.equal(q.cash,84);assert.equal(q.initial,7);assert.equal(q.remaining,84);
});
test('missing, future/stale, non-EUR, incompatible and required-hardware costs do not become zero totals',()=>{
 const p={slug:'fixture',purchase:79,subscription:sub()};
 assert.equal(gpsQuote({...p,purchase:null},12,0,false,now).total,null);
 assert.equal(gpsQuote({...p,subscription:sub([plan({price:null})])},12,0,false,now).total,null);
 assert.equal(gpsQuote({...p,subscription:sub([plan({activationFee:null})])},12,0,false,now).total,null);
 assert.equal(gpsQuote({...p,subscription:sub([plan({compatibleSlugs:['other']})])},12,0,false,now).total,null);
 assert.equal(gpsQuote({...p,requiredHardware:true,subscription:{status:'no-subscription'}},12,0,false,now).total,null);
 assert.equal(run(plan({currency:'USD'}),12).cash,null);
 assert.equal(subscriptionPaymentSchedule({...sub(),researchedAt:'2025-01-01'},plan(),12,{now}).cash,null);
 assert.equal(subscriptionPaymentSchedule({...sub(),researchedAt:'2027-01-01'},plan(),12,{now}).cash,null);
});
test('included months, optional service and no-subscription remain separate',()=>{
 assert.equal(subscriptionPaymentSchedule({...sub(),includedServiceMonths:12},plan(),12,{now}).cash,0);
 assert.equal(subscriptionPaymentSchedule({...sub(),includedServiceMonths:12},plan(),36,{now}).cash,null);
 assert.equal(subscriptionPaymentSchedule({status:'no-subscription'},undefined,60,{now}).cash,0);
 assert.equal(gpsQuote({slug:'fixture',purchase:79,subscription:{status:'no-subscription'}},60,0,false,now).total,79);
});
test('default plan does not prefer a long lock-in because of a cheaper monthly equivalent',()=>{
 assert.equal(defaultGpsPlan(sub([plan({commitmentMonths:60,billingPeriod:'term',featured:true,price:300}),plan({price:84})]),'fixture'),1);
});
test('shared minimum-two rule and numeric sorts preserve unknowns and active removal',()=>{
 const p=(slug,total,weight,cat)=>({kind:'gps',slug,total,initial:total,purchase:total,editorialOrder:Number(slug),facts:{weight,cat}});
 const rows=[p('0',200,20,true),p('1',100,30,true),p('2',null,null,null),p('3',400,90,false)];
 const opts=gpsOptions(rows),a=filterAvailability(rows,{}, {},opts);
 assert.equal(a.options.find(o=>o.key==='cat').visible,true);
 assert.equal(a.options.find(o=>o.key==='totalBudget'&&o.value==='100').visible,false);
 assert.deepEqual(selectProducts(rows,{totalBudget:'200'}).map(r=>r.product.slug),['0','1']);
 assert.equal(selectProducts(rows,{}, {},'total').at(-1).product.slug,'2');
 assert.equal(filterAvailability(rows,{totalBudget:'100'},{},opts).options.find(o=>o.key==='totalBudget'&&o.value==='100').visible,true);
});
test('GPS source animal identity wins over conflicting legacy UI classification',()=>{
 const data={slug:'synthetic-vhf',title:'Fixture',category:{key:'gps-tracker'},gps:{animal:['dog'],transmission:'vhf',deviceWeightGrams:253},comparisonFilters:{animal:['cat']},subscription:{status:'no-subscription'}};
 const original=JSON.stringify(data),p=buildGpsMarketProduct(data,{now:new Date(now)});
 assert.equal(p.facts.cat,false);assert.equal(p.requiredHardware,true);assert.equal(JSON.stringify(data),original);
});

test('hard feature requirements use the selected compatible tariff; device capability alone is insufficient',()=>{
 const p={slug:'fixture',defaultPlan:0,deviceCapabilities:{live:true,fence:true},subscription:sub([plan(),plan({features:{live:true,family:true}}),plan({features:{live:false}})])};
 assert.equal(gpsPlanFacts(p,0).live,null);assert.equal(gpsPlanFacts(p,1).live,true);assert.equal(gpsPlanFacts(p,1).family,true);assert.equal(gpsPlanFacts(p,2).live,false);
});
