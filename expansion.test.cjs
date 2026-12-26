const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,placeSite,houseContract,demolish,expansionQuote,expandHome,vacancies}=require('./village')
let v=createVillage(false)
v.cash=2000;v.boards=200;v.health.next=800;v.trust=80
const run=n=>{while(n--){nextDay(v,true);assert(validVillage(v))}}
assert(placeSite(v,{},1,14))
let a=v.district.sites[0]
assert(!expandHome(v,a,2))
run(3)
assert(houseContract(v,a,5,1))
for(const k of [1,-1,5,2.1,'2'])assert(!expandHome(v,a,k))
assert(!expandHome(v,{...a},3))
const {cash,boards}=v
v.cash=10;v.boards=0
assert.equal(expansionQuote(v,a,3).problems.length,2)
assert(!expandHome(v,a,3))
assert.equal(v.cash,10)
Object.assign(v,{cash,boards})
assert(expandHome(v,a,3))
assert.equal(v.cash,cash-125);assert.equal(v.boards,boards-10)
assert(!expandHome(v,a,4));assert(!demolish(v,a));assert(!placeSite(v,{},0,15))
assert.equal(vacancies(v,a),0)
v=JSON.parse(JSON.stringify(v));a=v.district.sites[0]
assert(validVillage(v))
for(const bad of [0,null,5,2.5]){a.upgrade=bad;assert(!validVillage(v))}
a.upgrade=3
run(3)
assert.equal(a.kind,3);assert.equal(a.upgrade,undefined)
assert.equal(vacancies(v,a),10)
v.funds[5]=90;run(4);assert.equal(a.leases[0].paid,2)
assert(placeSite(v,{},2,15));run(4)
const home=v.district.sites[1]
v.funds[0]=10
assert(houseContract(v,home,0,2))
assert.equal(vacancies(v,home),0);assert(!expandHome(v,home,4))
for(let i=0;i<14;i++){v.funds[0]=100;run(7)}
assert.equal(home.leases[0].mode,3)
assert.equal(vacancies(v,home),0);assert(!expandHome(v,home,3))
