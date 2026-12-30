const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,declareFreedom,adoptLaw,lawWait}=require('./village')
const {newClock,advance,validClock}=require('./calendar')
const v=createVillage(false),t=newClock(0)
assert(!declareFreedom(v,t,0))
for(let i=0;i<56;i++)nextDay(v,true)
Object.assign(v,{trust:89,food:900,bridge:1,trail:{watch:{day:3,choice:1},tribute:{day:6,choice:1}}})
Object.assign(v.finance,{delivery:{id:-1,day:2,price:0},contract:4,orders:4,charter:14})
Object.assign(t,{titled:true,wallet:99})
assert(validVillage(v))
assert(!declareFreedom(v,t,0))
assert(!declareFreedom(v,t,1))
v.finance.orders++
assert(!declareFreedom(v,t,1))
v.trust=90
assert(!declareFreedom(v,t,-1))
for(const route of [0,1]){
 const town=structuredClone(v),clock=structuredClone(t)
 clock.wallet=100;clock.crown.arrears=4
 assert(declareFreedom(town,clock,route))
 assert(!declareFreedom(town,clock,1-route))
 assert.equal(clock.wallet,route*100)
 assert.equal(town.cash,v.cash)
 assert(validVillage(town)&&validClock(clock))
 advance(clock,0,false,7)
 assert.equal(clock.wallet,route*100+4)
 assert.equal(clock.paid,4)
 assert.equal(clock.crown.arrears,0)
 const copy=structuredClone(town)
 assert(!adoptLaw(copy,0))
 assert(!adoptLaw(copy,3))
 assert(adoptLaw(copy,1))
 assert.equal(lawWait(copy),7)
 for(let i=0;i<7;i++){
  assert(!adoptLaw(copy,2))
  nextDay(town,true);nextDay(copy,true)
 }
 assert.equal(copy.cash,town.cash+6)
 town.accounts.forEach((a,i)=>assert.equal(a.last.profit,copy.accounts[i].last.profit+2))
 assert(adoptLaw(copy,2))
 for(let i=0;i<7;i++){nextDay(copy,true);nextDay(town,true)}
 assert.equal(copy.trust,Math.min(100,town.trust+2))
 assert(validVillage(JSON.parse(JSON.stringify(copy))))
 for(const patch of [{law:4},{route:3},{since:99},{chosen:null},{day:0}]){
  const bad=structuredClone(copy)
  Object.assign(bad.freedom,patch)
  assert(!validVillage(bad))
 }
}
