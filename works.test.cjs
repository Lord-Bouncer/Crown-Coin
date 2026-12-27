const assert=require('node:assert/strict')
const {createVillage,nextDay,activeWorks,placeSite,buyFirstPlot,foundSchool,validVillage}=require('./village')
const v=createVillage(false)
v.cash=400;v.boards=30
assert(placeSite(v,{},7,14))
assert(foundSchool(v,-1))
assert(buyFirstPlot(v))
assert.deepEqual(activeWorks(v).map(j=>[j.type,j.due,j.crew]),[
 ['move',2,false],['site',3,true],['civil',3,false]
])
nextDay(v);nextDay(v)
assert.equal(activeWorks(v).length,2)
assert(validVillage(v))
nextDay(v);assert.deepEqual(activeWorks(v),[])
