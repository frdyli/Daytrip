import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,recipes,simulate,ips,prior,questions,retrieve,formatRange} from '../src/domain/food.ts'
import {validInk,validDetail} from '../src/domain/health.ts'
import {parseLabel,readFoods} from '../src/domain/importer.ts'
import {makeWeek,shortlist,swap} from '../src/domain/menu.ts'
import {chooseMove} from '../src/domain/movement.ts'
import {evaluateNutrition} from '../src/simulation/evaluation.ts'

test('regional aliases and saved barcode match. Empty input returns nothing',()=>{
 assert.equal(retrieve('  鸡饭! ')[0].food,recipes[0])
 assert.equal(retrieve('bee hoon')[0].food.name,'Tofu bee hoon')
 assert.deepEqual(retrieve(''),[])
 const own=readFoods('name,barcode,protein,fibre,sodium,basis\n"Tofu, silken",012345678912,6,,,per serving','2026-12-18')
 const food=retrieve('012345678912',own)[0].food
 assert.equal(food.name,'Tofu, silken')
 const a=simulate(food)
 assert.equal(a.ranges[1],null)
 assert.equal(formatRange(a.ranges[2],2),'Unavailable')
 assert.equal(a.basis,'per serving')
})
test('every bundled recipe and swap resolves to a source. Simulation is reproducible',()=>{
 for(const d of [...catalog(),...recipes.map(swap)]){
  const a=simulate(d)
  assert.deepEqual(a,simulate(d))
  assert.ok(validDetail({estimate:a}))
  assert.ok(a.source&&a.updated&&a.licence)
  for(const r of a.ranges)if(r)assert.ok(r[0]>=0&&r[0]<=r[1])
 }
})
test('corrections shrink toward the dish average, isolated by dish and venue',()=>{
 const history=[{dish:'Wrap',choice:'beans',answer:1.45,venue:'Place'}]
 const a=prior(history,'Wrap','place','beans'),b=prior(history,'Wrap','home','beans')
 assert.ok(1<b&&b<a&&a<1.45)
 assert.equal(prior(history,'Soup','Place','beans'),1)
 const q=questions(recipes[0],'',[],.91)
 assert.equal(q.part,q.best)
 assert.equal(q.propensity,.85+.15/recipes[0].parts.length)
 assert.equal(ips([]),null)
 assert.equal(ips([{choice:'a',query:'a',reward:2,propensity:.5},{choice:'b',query:'a',reward:2,propensity:.5}]).value,2)
})
test('label units, FoodData Central IDs, validation and unknowns',()=>{
 assert.deepEqual(parseLabel('Protein: 4,5 g\nDietary Fiber 1200 mg\nSodium 0.03g'),[4.5,1.2,30])
 assert.deepEqual(parseLabel('salt only'),[null,null,null])
 assert.deepEqual(readFoods(JSON.stringify({SRLegacyFoods:[{description:'Example',fdcId:998,foodNutrients:[{nutrient:{id:1079},amount:2}]}]}),'today')[0].values,[null,2,null])
 for(const s of ['name,protein\na,-1','name,barcode\na,broken','name\n"test','[]','{}'])assert.throws(()=>readFoods(s,'today'))
})
test('menu matching preserves unknowns and respects preferences in plans',()=>{
 const week=makeWeek('Plant-based','tofu','tofu')
 assert.equal(week.length,7)
 assert.ok(week.every(r=>r.kind==='Plant-based'))
 const results=shortlist(['Unknown stew',week[0].name],'Plant-based','','')
 assert.equal(results[0].line,week[0].name)
 assert.equal(results[1].recipe,undefined)
})
test('movement feedback affects choice within constraints and ink bounds are enforced',()=>{
 const r=chooseMove('Unwind','None',5,[{title:'A song break',score:1}],()=>.9)
 assert.equal(r.choice.title,'A song break')
 assert.notEqual(r.choice,r.base)
 assert.ok(r.valid.every(v=>v.minutes<=5&&v.kit==='None'))
 const stroke={tone:1,width:1,points:[[.1,.2,.5]]}
 assert.ok(validInk([stroke]));assert.ok(!validInk([{...stroke,points:[[.2,.3,2]]}]))
})
test('synthetic harness exposes all three baselines and finite calibration diagnostics',()=>{
 const r=evaluateNutrition()
 assert.equal(r.retrieval.length,3);assert.equal(r.policies.length,3)
 assert.ok(r.retrieval[2].hits>=14)
 for(const x of r.policies)assert.ok(x.normalizedMAE>=0&&x.calibrationGap>=0&&x.coverage<=1&&x.coverage>=0)
 assert.equal(r.policies[0].effort,0)
})
