const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,fulfill,claimCharter,acceptKnighthood,settleTrail,transact,orderCount}=require('./village')
const {advance,newClock,validClock}=require('./calendar')
// Play through the first royal title using only the opening stock and project actions.
const v=createVillage(false),t=newClock(0)
function until(day){
 while(v.days<day){
  advance(t,0,false,1,()=>nextDay(v,true,t.crown,t))
  assert(validVillage(v)&&validClock(t))
 }
}
assert(transact(v,'fields')&&transact(v,'mill'))
until(3)
assert(transact(v,'bridge')&&transact(v,'send'))
until(5)
assert(settleTrail(v,0,1))
until(8)
assert(settleTrail(v,1,0))
until(12)
assert(fulfill(v,0))
until(14)
assert(fulfill(v,1))
assert(claimCharter(v))
assert(!acceptKnighthood(v,t))
until(42)
assert(fulfill(v,3))
assert.equal(orderCount(v),3)
assert(acceptKnighthood(v,t))
const paid=t.paid
until(49)
assert.equal(t.paid,paid+12)
assert.equal(v.missed,0)
assert.equal(v.unfed,0)
