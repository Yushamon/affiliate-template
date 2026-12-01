import test from 'node:test';import assert from 'node:assert/strict';
import {categoryCriteria,categoryOptions,outerDimensions,spaceAssessment} from '../src/domain/market/categoryDecision.mjs';
import {buildCategoryProduct} from '../src/domain/market/buildCategoryProduct.mjs';
import {selectProducts} from '../src/domain/market/smartMatch.mjs';
import {filterAvailability} from '../src/domain/market/filterRelevance.mjs';
const base={slug:'explicit-synthetic-fixture',title:'Synthetic fixture',category:{key:'trinkbrunnen'},specs:[],comparisonData:{},evidenceSources:[],ratings:{}};
const make=(kind,patch={})=>buildCategoryProduct({...base,...patch},{kind});
test('wireless pump does not imply battery operation; structured unknown wins over legacy words',()=>{
 let p=make('fountain',{comparisonData:{custom:{pumpe:'Kabellose Pumpe',stromversorgung:'Akku'},fountain:{powerType:{status:'unknown'}}}});
 assert.equal(p.facts.wirelessPump,true);assert.equal(p.facts.battery,null);assert.equal(selectProducts([p],{battery:'yes'}).length,0);
});
test('documented battery is independent of removable pump and dishwasher permission',()=>{
 let p=make('fountain',{comparisonData:{fountain:{powerType:{status:'known',value:'battery'},pumpRemovable:{status:'known',value:false},dishwasherSafeParts:{status:'known',value:[]}}}});
 assert.equal(p.facts.battery,true);assert.equal(p.facts.removablePump,false);assert.equal(p.facts.dishwasher,false);
});
test('conditional litter compatibility does not meet a hard requirement',()=>{
 let p=make('litter',{litterCompatibility:{status:'partial',compatibleTypes:['mineral-clumping'],conditionalTypes:['tofu'],evidence:[{}]}});
 assert.equal(selectProducts([p],{mineral:'yes'}).length,1);assert.equal(selectProducts([p],{tofu:'yes'}).length,0);
});
test('camera local storage does not assert offline operation or free recordings',()=>{
 let p=make('camera',{comparisonData:{camera:{localStorage:'supported'}},subscription:{status:'unknown'}});
 assert.equal(p.facts.localStorage,true);assert.equal(p.facts.noSubscription,null);assert.equal(p.facts.withoutApp,undefined);
});
test('unknown chip and unknown hub do not pass compatibility requirements',()=>{
 let p=make('flap');assert.equal(selectProducts([p],{microchip:'yes'}).length,0);assert.equal(selectProducts([p],{noHub:'yes'}).length,0);
});
test('only explicit dimension axes can be checked; order and unit conversion are retained',()=>{
 assert.deepEqual(outerDimensions('75 × 56 × 68,6 cm (H × B × T)'),{height:75,width:56,depth:68.6});
 assert.deepEqual(outerDimensions('750 x 560 x 686 mm (H x B x T)'),{height:75,width:56,depth:68.6});
 assert.equal(outerDimensions('620 × 538 × 552 mm'),null);assert.equal(outerDimensions('Je nach Quelle 75 × 56 × 68 cm (H × B × T)'),null);
 assert.match(spaceAssessment({width:56,depth:68.6,height:75},{width:'55'}),/überschreitet/);
 assert.match(spaceAssessment({width:56,depth:68.6,height:75},{width:'60'}),/keine Passgarantie/);
 assert.match(spaceAssessment(null,{width:'60'}),/Keine eindeutig/);
});
for(const kind of ['fountain','litter','flap','camera'])test(kind+': shared minimum-two filter rule, active retention and wish sorting',()=>{
 const key=categoryCriteria(kind)[0].key;
 const products=[true,true,false,null].map((v,i)=>({kind,slug:'fixture'+i,editorialOrder:i,score:80+i,purchase:i?50+i:null,facts:{[key]:v}}));
 const available=filterAvailability(products,{}, {},categoryOptions(products)).options.find(o=>o.key===key);assert.equal(available.visible,true);assert.equal(available.count,2);
 const matches=selectProducts(products,{[key]:'yes'});assert.equal(matches.length,2);
 assert.equal(filterAvailability(products,{[key]:'yes'}, {},categoryOptions(products)).options.find(o=>o.key===key).visible,true);
 assert.equal(selectProducts(products,{}, {[key]:'yes'},'fit').length,4);assert.equal(selectProducts(products,{}, {[key]:'yes'},'fit')[0].product.slug,'fixture0');
 const one=products.map((p,i)=>({...p,facts:{[key]:i===0}}));assert.equal(filterAvailability(one,{}, {},categoryOptions(one)).options.find(o=>o.key===key).visible,false);
});
test('accessory relationships require existing exact model compatibility, never name similarity',()=>{
 let p=make('fountain',{consumables:[{id:'same-name',name:'Similar name',compatibility:{status:'known',value:['another-product']}}]});
 assert.equal(p.accessories.length,0);assert.equal(p.consumables[0].cost,null);
});
test('unknown litter status and explicitly absent microchip never become a hard compatibility claim',()=>{
 let l=make('litter',{litterCompatibility:{status:'unknown',compatibleTypes:['mineral-clumping'],evidence:[{}]}});assert.equal(l.facts.mineral,null);
 let f=make('flap',{comparisonData:{custom:{zugang:'Keine Mikrochip-Erkennung'}},multiPet:{identificationMethods:['microchip'],identifiesIndividual:'supported'}});assert.equal(f.facts.microchip,false);
});
