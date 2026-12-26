const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,workshop,transact,projection,initAccounts,supportFamily,needsHelp,investFamily}=require('./village')
function run(v,n){for(let d=0;d<n;d++){nextDay(v,true);assert(validVillage(v))}}
function start(skill=1){
 const v=createVillage(false)
 v.people.forEach(p=>p.skill=skill)
 return v
}
const old=start()
delete old.accounts
assert(validVillage(old))
initAccounts(old)
assert(!validVillage({...old,accounts:[{}]}))
const empty=start()
empty.food=0;empty.wage=15
run(empty,7)
assert.equal(empty.accounts.reduce((s,a)=>s+a.last.meals,0),60)
assert(empty.accounts.reduce((s,a)=>s+a.last.bill,0)<=17)
for(const choice of [1,2,3]){
 const v=start()
 run(v,7)
 assert.equal(v.accounts[0].last.food,6)
 assert.equal(v.accounts[2].last.food,8)
 assert(needsHelp(v,0,true))
 const sum=v.cash+v.funds[0]
 assert(supportFamily(v,0,choice,true))
 assert.equal(v.cash+v.funds[0],sum)
 assert(!supportFamily(v,0,choice,true))
 if(choice===2){
  v.funds[0]=5;run(v,7)
  assert.equal(v.accounts[0].debt,27)
  assert.equal(v.funds[0],5)
  v.funds[0]=100;run(v,63)
  assert.equal(v.accounts[0].debt,0)
 }
}
const v=start()
const before=workshop(v,0)
assert(investFamily(v,0,0))
assert(!investFamily(v,0,0))
assert.equal(workshop(v,0).net,before.net+1)
assert.equal(workshop(v,0).dividend,1)
v.health.patients.push({id:0,type:0,left:5,care:false})
assert.equal(workshop(v,0).dividend,0)
run(v,7)
assert.equal(v.cash,435)
for(const skill of [1,3,5])for(const bridge of [0,1]){
 const g=start(skill)
 transact(g,'fields');transact(g,'mill');g.finance.auto=true
 run(g,3)
 if(bridge)transact(g,'bridge')
 run(g,4)
 for(let week=1;week<52;week++){
  const estimate=projection(g,true)
  run(g,7)
  assert.equal(g.cash,estimate.cash)
  const reports=g.accounts.map(a=>a.last)
  assert.equal(reports.reduce((s,l)=>s+l.sales-l.goods,0),0)
  assert.equal(reports.reduce((s,l)=>s+l.meals,0),126)
  assert(validVillage(JSON.parse(JSON.stringify(g))))
 }
 assert.equal(g.missed,0)
 console.log({skill,bridge,cash:g.cash,trust:g.trust,funds:g.funds})
}
