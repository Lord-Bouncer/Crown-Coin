const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,district,placeSite,houseContract,demolish,siteOf,capacity,estimateSite}=require('./village')
function fresh(){
 const v=createVillage(false)
 v.cash=2000;v.boards=200;v.health.next=800;v.trust=80
 district(v);return v
}
const t={wallet:250}
function run(v,n){for(let i=0;i<n;i++){nextDay(v,true);assert(validVillage(JSON.parse(JSON.stringify(v))))}}
let v=fresh()
assert(!placeSite(v,t,0,0));assert(placeSite(v,t,1,12))
assert.equal(v.logs,22);assert.equal(v.cash,1920)
assert(!placeSite(v,t,2,14));assert(!demolish(v,siteOf(v,1)))
run(v,3)
assert.equal(v.district.paving,2)
const a=siteOf(v,1)
assert(placeSite(v,t,1,14,a));assert.equal(a.id,14)
assert(!placeSite(v,t,0,14))
assert(houseContract(v,a,5,2,5,14,5));assert.equal(v.people.length,20)
assert(!placeSite(v,t,1,15,a));assert(!demolish(v,a))
assert.equal(a.leases[0].left,74)
for(let week=0;week<14;week++){v.funds[5]=100;run(v,7)}
assert.equal(a.leases[0].mode,3);assert.equal(a.leases[0].paid,79)
assert.equal(a.leases[0].left,0)
const cash=v.cash
assert(placeSite(v,t,6,15));assert.equal(t.wallet,135);assert.equal(v.cash,cash)
run(v,5);assert(!demolish(v,siteOf(v,6)))
v=fresh()
assert(placeSite(v,t,5,14));run(v,3)
v.district.master=12;v.district.renew=v.days+7
assert.equal(estimateSite(v,1,13).cost,68)
assert(placeSite(v,t,3,13));assert(placeSite(v,t,7,15));assert(!placeSite(v,t,4,16))
run(v,4)
assert(demolish(v,siteOf(v,7)));assert(!v.service[0])
const dorm=siteOf(v,3)
v.funds[0]=10;v.funds[2]=15
assert(houseContract(v,dorm,0,4))
assert(houseContract(v,dorm,2,1))
assert(houseContract(v,dorm,5,0))
assert.equal(capacity(dorm),3)
assert(!houseContract(v,dorm,4,3))
run(v,28);assert.equal(capacity(dorm),6)
assert.equal(dorm.leases[0].paid,8)
assert(!demolish(v,dorm))
const corrupt=structuredClone(v);corrupt.district.sites.push(corrupt.district.sites[0])
assert(!validVillage(corrupt))
run(v,336)
console.log('District contracts and year simulation OK')
