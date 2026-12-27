const assert=require('node:assert/strict')
const {newClock,advance,DAY,MAX_AWAY,validClock,awayLimit}=require('./calendar')
const {createVillage,nextDay}=require('./village')
const t=newClock(0),v=createVillage(false)
const now=DAY*20*8
assert.deepEqual(awayLimit(v,t,now,true,nextDay),{ms:now})
t.awayMode='pause'
assert.deepEqual(awayLimit(v,t,now,true,nextDay),{ms:0})
t.awayMode='safe';t.speed=2;t.elapsed=DAY*.75
v.food=0
assert.equal(awayLimit(v,t,DAY*4,true,nextDay).reason,undefined)
assert.deepEqual(awayLimit(v,t,DAY*5,true,nextDay),{ms:0,reason:'food'})
v.food=500;v.cash=0
const snap=JSON.stringify([v,t])
const result=awayLimit(v,t,now,true,nextDay)
assert.deepEqual(result,{ms:6*DAY*20,reason:'pay'})
assert.equal(JSON.stringify([v,t]),snap)
advance(t,result.ms,true,0,()=>nextDay(v,true,t.crown,t))
assert.equal(t.elapsed,DAY*6.75)
assert.equal(v.days,6)
assert.equal(v.missed,0)
assert.equal(t.paid,0)
v.food=0
assert.equal(awayLimit(v,t,now,true,nextDay).reason,'both')
v.cash=5000;v.food=5000
assert.equal(awayLimit(v,t,MAX_AWAY*2,true,nextDay).ms,MAX_AWAY*2-t.at)
assert(validClock(t))
t.awayMode='bogus'
assert(!validClock(t))
