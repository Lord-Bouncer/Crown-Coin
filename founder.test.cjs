const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,placeSite,startFounder,founderQuote,manorPrimary,district}=require('./village')
let v=createVillage(false),t={wallet:25}
const run=n=>{while(n--){nextDay(v,true);assert(validVillage(v))}}
assert(!startFounder(v,t,0))
assert.equal(t.wallet,25);assert.equal(v.founder,undefined)
v.boards=20;v.cash=400;t.wallet=400
assert(!startFounder(v,t,1))
assert(startFounder(v,t,0))
assert.equal(v.boards,20);assert.equal(v.cash,400);assert.equal(t.wallet,372)
assert(!startFounder(v,t,0))
assert(!placeSite(v,t,6,14))
v=JSON.parse(JSON.stringify(v));run(2)
assert.deepEqual(v.founder.completed,[2])
assert(placeSite(v,t,6,14));assert.equal(founderQuote(v).busy,5)
assert(!startFounder(v,t,1));assert(!manorPrimary(v))
run(5);assert(manorPrimary(v))
v.founder.primary=true;assert(!manorPrimary(v))
assert(startFounder(v,t,1));run(4)
assert.equal(t.wallet,177);assert.equal(founderQuote(v),null)
assert.deepEqual(v.founder.completed,[2,11]);assert(!startFounder(v,t,2))
for(const completed of [[3,2],[8,7],[12],null,[1,2,3],['1']]){
 assert(!validVillage({...v,founder:{...v.founder,completed}}))
}
v=createVillage(false);v.cash=500;v.boards=30
assert(placeSite(v,t,5,14));run(3)
district(v).master=12;v.district.renew=v.days+7
assert(placeSite(v,t,1,13));assert(startFounder(v,t,0))
assert(!placeSite(v,t,2,15));run(1);assert.equal(v.founder.completed[0],4)
// Test copies can finish both projects on the same day.
assert(validVillage({...v,founder:{...v.founder,completed:[4,4]}}))
