const assert=require('node:assert/strict')
const {createVillage,autoPlan,tradeRules,autoTrade,nextDay,validVillage,fulfill,priceAt,transact}=require('./village')
const v=createVillage(false),f=v.finance
assert.deepEqual(tradeRules(v),{stock:12,foodDays:4,keepOrder:false,floorPrice:25})
v.boards=24
assert.equal(autoPlan(v).route,2)
f.keepOrder=true
assert.equal(autoPlan(v).threshold,42)
assert.equal(autoPlan(v).route,-1)
v.boards=42
f.floorPrice=28
assert.equal(autoPlan(v).route,-1)
assert(fulfill(v,0))
assert.equal(autoPlan(v).threshold,24)
f.floorPrice=25
assert.equal(autoPlan(v).route,2)
v.food=90;f.foodDays=6
assert.equal(autoPlan(v).route,0)
f.auto=true;autoTrade(v)
assert.equal(f.caravan.id,0)
assert.equal(autoPlan(v).route,-1)
for(const [k,value] of [['keepOrder',1],['floorPrice',0],['foodDays',3],['stock',1]]){
 const old=f[k];f[k]=value;assert(!validVillage(v));f[k]=old
}
for(const floorPrice of [25,28,30,31]){
 const a=createVillage(false)
 Object.assign(a.finance,{auto:true,keepOrder:true,foodDays:6,floorPrice})
 transact(a,'mill');transact(a,'fields')
 for(let n=0;n<360;n++){
  nextDay(a,true)
  const c=a.finance.caravan
  if(c?.id===2&&c.days===2){
   assert(c.price>=floorPrice&&c.price===priceAt(a.days,2))
   assert(a.boards>=12+autoPlan(a).held)
  }
  assert(validVillage(a))
 }
}
