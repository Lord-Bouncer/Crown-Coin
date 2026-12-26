const assert=require('node:assert/strict')
const {createVillage,nextDay,initHealth,clinicAction,validVillage,production,duty,projection,transact,patient}=require('./village')
const v=createVillage(false)
const act=(a,id)=>clinicAction(v,a,id)
assert(!act('build'));v.boards=20
assert(act('build'));assert(!act('build'))
assert.equal(v.cash,452)
for(let i=0;i<3;i++)nextDay(v)
assert.equal(v.health.patients.length,2)
assert(act('treat',5));assert(!act('treat',5));assert(!act('treat',14))
assert(act('brew'))
assert(!act('expand'));v.finance.tools=2
assert(act('expand'));assert(!act('expand'))
assert(act('treat',14));assert(validVillage(v))
assert.equal(v.finance.tools,0)
nextDay(v);nextDay(v)
assert.equal(v.health.recovered,2)
assert.equal(v.trust,62)
assert(!validVillage({...v,health:{...v.health,patients:[{id:99}]}}))
const legacy=createVillage(false);delete legacy.health
assert(validVillage(legacy));initHealth(legacy)
legacy.health.patients.push({id:6,left:5,type:1,care:false})
assert.equal(duty(legacy,6),'off');assert.equal(production(legacy).food,5)
for(let i=0;i<5;i++)nextDay(legacy)
assert(!patient(legacy,6))
for(const auto of [true,false]){
 const g=createVillage(false)
 transact(g,'fields');transact(g,'mill')
 g.finance.auto=true
 g.boards=8;clinicAction(g,'build')
 if(auto)clinicAction(g,'auto')
 for(let week=0;week<52;week++){
  if(auto)clinicAction(g,'brew')
  const estimate=projection(g,true)
  for(let n=0;n<7;n++)nextDay(g,true)
  assert.equal(estimate.cash,g.cash);assert.equal(estimate.food,g.food)
  assert(validVillage(JSON.parse(JSON.stringify(g))))
 }
 console.log({auto,treated:g.health.treated,recovered:g.health.recovered,miss:g.missed,cash:g.cash})
}
console.log('Health OK')
