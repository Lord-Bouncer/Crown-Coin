const assert=require('node:assert/strict')
const {createVillage,siteOrder,supplySite,validVillage,district,placeSite,nextDay}=require('./village')
for(const kind of [0,1,2,3,4,5,7,8,9,10]){
 const v=createVillage(false),id=12,t={wallet:22}
 v.cash=1200
 const offer=siteOrder(v,kind,id)
 assert(offer)
 v.cash=offer.total-1
 let before=JSON.stringify(v)
 assert(!supplySite(v,t,kind,id,null,offer))
 assert.equal(JSON.stringify(v),before)
 v.cash++;v.boards++
 assert(!supplySite(v,t,kind,id,null,offer))
 v.boards--
 const family=v.funds[1]+v.people[4].money
 assert(supplySite(v,t,kind,id,null,offer))
 assert.equal(v.cash,0)
 assert.equal(t.wallet,22)
 assert.equal(v.boards,0)
 assert.equal(v.logs,22)
 assert.equal(v.funds[1]+v.people[4].money-family,offer.price+(kind===10?48:0))
 assert(validVillage(v))
 before=JSON.stringify(v)
 assert(!supplySite(v,t,kind,id,null,offer))
 assert.equal(JSON.stringify(v),before)
}
const v=createVillage(false)
assert.equal(siteOrder(v,6,14),null)
v.boards=4
assert(placeSite(v,{},0,14))
for(let i=0;i<2;i++)nextDay(v,true)
const a=district(v).sites[0],quote=siteOrder(v,0,15,a)
assert.equal(quote.total,24)
const before=JSON.stringify(v)
assert(!supplySite(v,{},0,15,{...a},quote))
assert.equal(JSON.stringify(v),before)
assert(supplySite(v,{},0,15,a,quote))
assert.equal(a.id,15)
assert(validVillage(v))
