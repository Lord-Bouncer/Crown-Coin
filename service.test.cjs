const assert=require('node:assert/strict')
const {createVillage,validVillage,investCash,buildService,recruit,serviceBill,nextDay,foundSchool,acquire,buyPrice,businessTransfer,schoolChoice,landDeal}=require('./village')
const fresh=()=>{const v=createVillage(false);v.boards=50;v.health.next=800;return v}
const t={wallet:600},v=fresh()
for(const n of [0,-5,2.4,601,NaN])assert(!investCash(v,t,n))
assert(investCash(v,t,20));assert.equal(v.cash,520);assert.equal(t.wallet,580)
assert(buildService(v,0));assert(!buildService(v,0));assert(!recruit(v,0,12))
assert(buildService(v,1))
v.funds[4]=120
assert(foundSchool(v,4));assert.equal(v.funds[4],30);assert(!foundSchool(v,-1))
for(let i=0;i<3;i++)nextDay(v)
assert(recruit(v,0,12));assert(!recruit(v,1,12));assert(!recruit(v,1,5))
const cost=serviceBill(v)
v.funds[1]=100;v.funds[2]=15
assert.equal(schoolChoice(v,5),'Частная школа');assert.equal(schoolChoice(v,8),'Государственная школа')
const old=v.cash
assert(!acquire(v,{wallet:99},2,100));assert(!acquire(v,t,2,99));assert(acquire(v,t,2,100));assert(!acquire(v,t,2,100))
assert.equal(v.funds[4],130);assert.equal(v.cash,old);assert.equal(t.wallet,480)
for(let i=0;i<4;i++)nextDay(v,false,undefined,t)
assert.equal(t.wallet,477);assert.equal(v.lastPersonal,3)
assert.equal(v.academy.last,10)
assert(businessTransfer(v,t,2,true));assert.equal(v.academy.cash,8)
assert(!businessTransfer(v,t,2,true));assert(businessTransfer(v,t,2,false))
v.cash=0
for(let i=0;i<3;i++)nextDay(v)
assert.equal(v.service[0].due,10)
assert(investCash(v,t,cost));nextDay(v)
assert.equal(v.service[0].due,18);assert.equal(v.cash,0)
v.cash=500;v.funds[1]=200;v.funds[2]=200
assert(landDeal(v,0,'survey'));assert(landDeal(v,0,'lease'));assert(landDeal(v,1,'sell'))
for(let i=0;i<4;i++)nextDay(v)
for(const i of [0,1]){
 const cash=v.cash,price=buyPrice(v,i)
 assert(acquire(v,t,i,price));assert.equal(v.cash,cash)
 assert(!landDeal(v,i,'rescue'))
}
t.wallet=0
for(let i=0;i<6;i++)nextDay(v,false,undefined,t)
assert.equal(v.personalDue,6);assert.equal(t.wallet,0)
t.wallet=20
for(let i=0;i<7;i++)nextDay(v,false,undefined,t)
assert.equal(t.wallet,8);assert.equal(v.personalDue,0)
for(let i=0;i<364;i++){nextDay(v,false,undefined,t);assert(validVillage(JSON.parse(JSON.stringify(v))))}
console.log('Ownership, public service, school choice and taxes OK')
