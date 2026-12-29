const assert=require('node:assert/strict')
const {createVillage,validVillage,fulfill,orderCount,claimCharter,nextDay,transact,settleTrail,commissionPay,commissions}=require('./village')
const v=createVillage(false)
Object.assign(v,{boards:50,food:900,grain:60,trust:90})
assert(!claimCharter(v))
assert(fulfill(v,0))
assert(!fulfill(v,0))
delete v.finance.orders // prior saves retain the last successful period
assert.equal(orderCount(v),1)
assert(transact(v,'bridge')&&transact(v,'send'))
for(let i=0;i<14;i++)nextDay(v,true)
assert(fulfill(v,1))
assert(!claimCharter(v))
assert(settleTrail(v,0,1))
for(let i=0;i<3;i++)nextDay(v,true)
assert(settleTrail(v,1,1))
v.trust=69
assert(!claimCharter(v))
v.trust=70
assert(claimCharter(v))
assert(!claimCharter(v))
v.trust=55
assert.deepEqual(commissions.map(c=>commissionPay(v,c)),[59,53,101])
while(v.days<28)nextDay(v,true)
v.finance.tools=4
const cash=v.cash
assert(fulfill(v,2))
assert.equal(v.cash,cash+101)
assert.equal(orderCount(v),3)
assert(validVillage(JSON.parse(JSON.stringify(v))))
for(const patch of [{orders:1},{orders:4},{charter:16},{charter:29},{charter:null}]){
 const copy=structuredClone(v)
 Object.assign(copy.finance,patch)
 assert(!validVillage(copy))
}
