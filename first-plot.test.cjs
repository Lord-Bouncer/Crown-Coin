const assert=require('node:assert/strict')
const {createVillage,buyFirstPlot,validVillage,nextDay,planFor}=require('./village')
let v=createVillage(false)
v.funds[0]=4;assert(!buyFirstPlot(v));assert.equal(v.cash,500)
v.funds[0]=12;assert(buyFirstPlot(v));assert.equal(v.cash,505);assert.equal(v.funds[0],7)
assert(!buyFirstPlot(v));assert.equal(planFor(v,0),null)
assert(!validVillage({...v,moveIn:3}));assert(!validVillage({...v,moveIn:-1}))
nextDay(v);v=JSON.parse(JSON.stringify(v))
assert(validVillage(v));assert.equal(v.moveIn,2)
nextDay(v);assert.equal(v.moveIn,0);assert(!buyFirstPlot(v))
assert.equal(v.cash,505);assert.equal(v.funds[0],7)
assert.equal(v.events.filter(e=>e.includes('переехала')).length,1)
for(let i=0;i<5;i++)nextDay(v)
assert.equal(v.accounts[0].last.landPaid,5)
for(let i=0;i<7;i++)nextDay(v)
assert.equal(v.accounts[0].last.landPaid,0)
assert(validVillage(v))
for(const price of [0,2,6,7,9,'3',null]){
 const a=createVillage(false)
 assert(!buyFirstPlot(a,price));assert.equal(a.cash,500);assert.equal(a.funds[0],12)
}
for(const price of [3,5,7]){
 const a=createVillage(false)
 a.funds[0]=13
 assert(buyFirstPlot(a,price))
 assert.equal(a.funds[0]+a.cash,513)
 assert.equal(a.accounts[0].landPaid,price)
 assert(!buyFirstPlot(a,3))
}
