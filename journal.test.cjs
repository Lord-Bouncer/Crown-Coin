const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,weekOutput}=require('./village')
const v=createVillage(false)
assert(validVillage(v))
v.mill=1
v.cash-=65
nextDay(v)
assert.deepEqual(v.balances[0],{day:2,
 before:{cash:435,food:252,grain:36,logs:18,boards:0,ore:0},
 after:{cash:435,food:251,grain:36,logs:16,boards:5,ore:0}})
for(let i=0;i<8;i++)nextDay(v)
assert.deepEqual(v.balances.map(e=>e.day),[10,9,8,7,6,5,4])
const copy=JSON.parse(JSON.stringify(v))
assert(validVillage(copy))
weekOutput(v,25)
assert.deepEqual(v.balances,copy.balances)
copy.balances[0].before.cash=-1
assert(!validVillage(copy))
delete copy.balances
assert(validVillage(copy))
nextDay(copy)
assert(validVillage(copy))
