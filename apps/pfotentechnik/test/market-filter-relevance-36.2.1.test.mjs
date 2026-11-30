import test from'node:test';import assert from'node:assert/strict';
import{filterAvailability,preferenceUseful,feederOptions}from'../src/domain/market/filterRelevance.mjs';
const p=(slug,facts={},extra={})=>({slug,editorialOrder:Number(slug)||0,purchase:null,facts,...extra});
const option=(products,req,key,value)=>filterAvailability(products,req,{},[{key,value}]).options[0];
test('Inactive zero, singleton and unchanged product sets are hidden; two changed matches are shown',()=>{
 const products=[p('0',{camera:true,backup:true,withoutApp:true}),p('1',{camera:false,backup:true,withoutApp:true}),p('2',{camera:false,backup:false,withoutApp:true})];
 assert.equal(option(products,{},'separation','yes').visible,false);
 assert.equal(option(products,{},'camera','yes').visible,false);
 assert.equal(option(products,{},'backup','yes').visible,true);
 assert.equal(option(products,{},'withoutApp','yes').visible,false);
});
test('Equal cardinality but different sets are relevant; exclusive alternatives replace the same field',()=>{
 const products=[p('0',{food:['dry']}),p('1',{food:['dry']}),p('2',{food:['wet']}),p('3',{food:['wet']})];
 const alternative=option(products,{food:'dry'},'food','wet');assert.equal(alternative.count,2);assert.equal(alternative.visible,true);assert.deepEqual(alternative.slugs,['2','3']);
});
test('Active zero/singleton, editorial and restored requirements remain visible without mutation',()=>{
 const products=[p('0',{camera:true}),p('1',{camera:false})];const req={camera:'yes',food:'wet'};const before={...req};
 const r=filterAvailability(products,req,{},[{key:'camera',value:'yes'},{key:'food',value:'wet'}]);assert.ok(r.options.every(o=>o.visible&&o.active));assert.deepEqual(req,before);
 assert.equal(option(products,{camera:'yes'},'camera','yes').visible,true);
 assert.equal(option(products,{camera:'yes'},'camera','').visible,true);
});
test('Dynamic intersection hides newly pointless options but never relaxes active requirements',()=>{
 const products=[p('0',{backup:true,camera:true}),p('1',{backup:true,camera:true}),p('2',{backup:true,camera:false}),p('3',{backup:false,camera:false})];
 assert.equal(option(products,{},'backup','yes').visible,true);
 assert.equal(option(products,{camera:'yes'},'backup','yes').visible,false);
 assert.equal(option(products,{camera:'yes',backup:'yes'},'backup','yes').visible,true);
});
test('A useful filter reappears when the catalog gains a second documented match',()=>{
 const original=[p('0',{camera:true}),p('1',{camera:null}),p('2',{camera:false})];assert.equal(option(original,{},'camera','yes').visible,false);
 const extended=[...original,p('3',{camera:true})];assert.equal(option(extended,{},'camera','yes').visible,true);assert.equal(option(extended,{},'camera','yes').count,2);
});
test('Unknown does not increase a facet count, limited requirements do not pass',()=>{
 const products=[p('0',{separation:true}),p('1',{separation:'limited'}),p('2',{separation:null})];assert.equal(option(products,{},'separation','yes').count,1);assert.equal(option(products,{},'separation','yes').visible,false);
});
test('A preference can be useful with one positive match; an all-unknown or identical preference is not',()=>{
 const products=[p('0',{withoutApp:true}),p('1',{withoutApp:null})];assert.equal(preferenceUseful(products,{},'withoutApp'),true);assert.equal(preferenceUseful(products,{},'camera'),false);assert.equal(preferenceUseful([p('0',{withoutApp:true}),p('1',{withoutApp:true})],{},'withoutApp'),false);
});
test('Numeric thresholds are catalog derived and use the same relevance rule',()=>{
 const products=[p('0',{meals:2},{purchase:50}),p('1',{meals:6},{purchase:100}),p('2',{meals:10},{purchase:200}),p('3',{meals:null})];const rows=filterAvailability(products,{}, {},feederOptions(products)).options;
 assert.equal(rows.find(r=>r.key==='meals'&&r.value==='6').visible,true);assert.equal(rows.find(r=>r.key==='meals'&&r.value==='10').visible,false);assert.equal(rows.find(r=>r.key==='budget'&&r.value==='50').visible,false);assert.equal(rows.find(r=>r.key==='budget'&&r.value==='100').visible,true);
});
test('Restored thresholds absent from generated options remain visible and removable',()=>{
 const products=[p('0',{}, {purchase:80}),p('1',{}, {purchase:140})];const result=filterAvailability(products,{budget:'90'}, {},feederOptions(products));const active=result.options.find(o=>o.key==='budget'&&o.value==='90');assert.equal(active.visible,true);assert.equal(active.active,true);assert.equal(active.count,1);
});
