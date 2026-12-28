const assert=require('node:assert/strict')
const {fieldYield,production,createVillage,transact}=require('./village')
for(const [wage,base,food,grain] of [[15,10,15,1],[20,12,18,2],[25,17,25,3]]){
 const v=createVillage(false)
 v.wage=wage
 assert.equal(fieldYield(v).food,base)
 assert.equal(fieldYield(v).grain,0)
 const old=production(v)
 assert(transact(v,'fields'))
 assert.equal(fieldYield(v).food,food)
 assert.equal(production(v).food-old.food,food-base)
 assert.equal(fieldYield(v).grain,grain)
 assert.equal(production(v).grain,grain)
 assert.equal(fieldYield(v,7).food,0)
 if(wage===25){
  assert.equal(fieldYield(v,3).grain,0)
  v.work.unpaid=true
  assert.equal(fieldYield(v).food,18)
 }
 v.health.patients.push({id:6,left:2,type:0})
 assert.equal(fieldYield(v).grain,0)
 assert.equal(fieldYield(v).food,0)
}
