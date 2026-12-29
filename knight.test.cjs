const assert=require('node:assert/strict')
const {createVillage,acceptKnighthood}=require('./village')
const {newClock,advance,validClock}=require('./calendar')
const v=createVillage(false),t=newClock(0)
v.trust=80
assert(!acceptKnighthood(v,t))
Object.assign(v.finance,{charter:14,orders:2})
assert(!acceptKnighthood(v,t))
v.finance.orders=3
v.trust=79
assert(!acceptKnighthood(v,t))
v.trust=80
t.crown.arrears=4;t.crown.balance=27
assert(!acceptKnighthood(v,t))
assert.equal(t.wallet,25)
t.crown.balance=28
assert(acceptKnighthood(v,t))
assert(!acceptKnighthood(v,t))
assert.equal(t.wallet,49)
assert.equal(t.crown.balance,4)
assert.equal(v.cash,500)
assert(validClock(t))
t.crown.balance+=12
advance(t,0,false,7)
assert.equal(t.wallet,65)
assert.equal(t.paid,16)
assert.equal(t.crown.balance,0)
t.independent=true
advance(t,0,false,7)
assert.equal(t.crown.arrears,0)
