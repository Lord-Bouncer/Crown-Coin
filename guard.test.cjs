const assert=require('node:assert/strict')
const {createVillage,buildService,recruit,toggleShop,nextDay,validVillage,guardReady,supplyGuard,patrolEffect}=require('./village')
for(const choice of [0,1,2]){
 const v=createVillage(false)
 v.boards=4
 assert(!guardReady(v))
 buildService(v,1);toggleShop(v,1)
 assert(!supplyGuard(v,choice))
 for(let i=0;i<3;i++)nextDay(v)
 assert(guardReady(v))
 assert(!supplyGuard(v,2))
 v.finance.tools=2
 for(const n of [null,-1,3,1.5,'1'])assert(!supplyGuard(v,n))
 toggleShop(v,1);assert(!supplyGuard(v,1));toggleShop(v,1)
 const cash=v.cash,smith=()=>v.funds[3]+v.people[10].money,old=smith()
 assert(supplyGuard(v,choice))
 assert.equal(smith(),old+choice*4)
 assert.equal(v.cash,cash-choice*4)
 assert.equal(v.finance.tools,2-choice)
 assert(!supplyGuard(v,1))
 assert(validVillage(JSON.parse(JSON.stringify(v))))
 assert(recruit(v,1,12))
 for(let i=0;i<6;i++)nextDay(v)
 v.trust=79;v.health.patients=[];v.food=100
 nextDay(v)
 assert.equal(v.trust,choice===2?81:80)
 v.trust=89
 assert.equal(patrolEffect(v),choice?1:0)
 v.trust=92
 assert.equal(patrolEffect(v),0)
 v.guardOrder.day=v.days+1
 assert(!validVillage(v))
}
const g=createVillage(false)
g.boards=4
buildService(g,1);toggleShop(g,1)
for(let d=0;d<3;d++)nextDay(g)
g.finance.tools=2
g.health.patients=[{id:10,left:3,type:0}]
assert(!supplyGuard(g,1))
g.health.patients=[]
assert(supplyGuard(g,2))
assert(recruit(g,1,12))
for(let d=0;d<6;d++)nextDay(g)
g.trust=64;g.food=240;g.cash=0
nextDay(g)
assert.equal(g.trust,64)
g.cash=300;g.health.patients=[{id:12,left:2,type:0}]
nextDay(g)
assert.equal(g.trust,64)
assert(g.service[1].due>g.days)
