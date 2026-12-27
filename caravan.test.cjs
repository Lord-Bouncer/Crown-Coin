const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,dispatch,transact,priceAt}=require('./village')
for(let id=-1;id<=6;id++){
 const v=createVillage(false)
 v.cash=2500
 assert(transact(v,'mill'))
 for(let i=0;i<6;i++)nextDay(v,true)
 v.boards+=30
 assert(transact(v,'bridge'))
 v.finance.tools=12
 const price=id<0?0:priceAt(v.days,id)
 assert(id<0?transact(v,'send'):dispatch(v,id,price))
 v.finance.departure=.65
 assert(validVillage(v))
 assert(!dispatch(v,0,priceAt(v.days,0)))
 nextDay(v,true)
 const w=JSON.parse(JSON.stringify(v))
 assert(validVillage(w));assert(!w.finance.delivery)
 nextDay(w,true)
 assert(validVillage(w));assert.equal(w.finance.departure,undefined)
 assert.deepEqual(w.finance.delivery,{day:8,id,price})
 if(id>=0)assert.notEqual(price,priceAt(w.days,id))
 if(id===-1)assert.equal(w.ore,6)
 w.finance.delivery.id=18
 assert(!validVillage(w))
}
