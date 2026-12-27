const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,localOffer,localQuote,buyLocal,mealCost}=require('./village')
const v=createVillage(false)
function reject(...args){
 const before=JSON.stringify(v)
 assert.equal(buyLocal(v,...args),false)
 assert.equal(JSON.stringify(v),before)
}
for(const key of ['food','boards','medicine','timber','unknown']){
 for(const n of [-1,0,1.5,NaN,13])reject(key,n,0,0)
}
assert.equal(localQuote(v,'food',3).cost,mealCost(v))
reject('food',1,11,0)
reject('timber',1,6,1)
reject('boards',1,5,0)
assert(buyLocal(v,'timber',3,18,0))
assert.equal(v.boards,3)
v.land.open=true
const [wood,herb]=v.land.parcels
Object.assign(wood,{mode:1,float:13})
Object.assign(herb,{mode:2,float:16})
reject('medicine',1,8,0)
v.health.level=1
v.health.medicine=11
reject('medicine',2,16,0)
assert(buyLocal(v,'medicine',1,8,0))
reject('medicine',1,8,0)
wood.mine=true;wood.proceeds=0
reject('boards',1,5,0)
delete wood.mine
wood.closed=true
reject('boards',1,5,0)
wood.closed=false
v.health.patients.push({id:4,type:1,left:2,care:false})
reject('boards',1,5,0)
v.health.patients=[]
const before=v.cash+v.funds[1]+wood.float
assert(buyLocal(v,'boards',12,60,0))
assert.equal(v.cash+v.funds[1]+wood.float,before)
assert.equal(v.accounts[1].orders,57)
assert.equal(localOffer(v,0).left,0)
reject('boards',1,5,0)
assert(validVillage(JSON.parse(JSON.stringify(v))))
wood.counter.sold=13
assert(!validVillage(v))
wood.counter.sold=12
for(let day=0;day<7;day++)nextDay(v,true)
assert.equal(localOffer(v,0).left,12)
assert.equal(v.accounts[1].last.orders,57)
assert.equal(v.accounts[1].orders,0)
v.cash=0
reject('timber',1,6,7)
assert(validVillage(v))
