const assert=require('node:assert/strict')
const {createVillage,nextDay,weekOutput,validVillage,crew,workers,duty,setRate,initWork,transact}=require('./village')
for(const wage of [15,20,25]){
 const v=createVillage(false)
 setRate(v,wage)
 transact(v,'fields');transact(v,'mill')
 const preview=weekOutput(v,wage)
 for(const id of workers(v)){
  assert.equal(Array.from({length:7},(_,i)=>duty(v,id,i+1)).filter(x=>x==='rest').length,wage===25?2:1)
 }
 const food=v.food
 for(let i=0;i<7;i++)nextDay(v)
 assert.equal(v.food-food+126,preview.food)
 assert.equal(v.boards,preview.boards)
 assert.equal(v.paid,preview.bill)
 assert(validVillage(v))
}
const v=createVillage(false)
setRate(v,25)
for(let i=0;i<6;i++)nextDay(v)
setRate(v,15)
assert.equal(v.wage,25)
const copy=JSON.parse(JSON.stringify(v))
nextDay(copy)
assert.equal(copy.wage,15);assert.equal(copy.paid,50)
delete v.work;initWork(v);nextDay(v);assert.equal(v.paid,50)
assert(!validVillage({...v,work:{...v.work,pending:99}}))
console.log('Weekly schedules OK')
