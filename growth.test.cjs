const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,admissionOpen,admit,transact,population,mealCost,projection,initGrowth,permit}=require('./village')
function run(v,n){
 for(let d=0;d<n;d++){
  nextDay(v,true)
  assert(validVillage(v))
  assert.equal(v.people.length,population(v))
 }
}
for(const site of [0,1]){
 let v=createVillage(false)
 delete v.growth;assert(validVillage(v));initGrowth(v)
 assert(!admit(v,0,site))
 run(v,3)
 assert(!admit(v,0,site))
 assert(admit(v,0,-1));run(v,13);assert(!admissionOpen(v))
 run(v,1);v.boards=50;assert(admit(v,0,site));assert(!admit(v,0,site))
 run(v,2);assert.equal(population(v),18)
 v=JSON.parse(JSON.stringify(v));run(v,1);assert.equal(population(v),20)
 run(v,7);assert(!admissionOpen(v))
 assert(transact(v,'bridge'));assert(admissionOpen(v))
 assert(!admit(v,1,site));assert(admit(v,1,1-site))
 run(v,4);assert.equal(population(v),23)
 assert(!admissionOpen(v))
 const before=v.food,cash=v.cash
 assert(transact(v,'food'))
 assert.equal(v.food-before,69);assert.equal(cash-v.cash,mealCost(v))
 v.funds[6]=100;assert(permit(v,6,0,true));run(v,2);assert.equal(v.homes[6],1)
 assert(!validVillage({...v,growth:{...v.growth,lots:[0,0]}}))
 assert(!validVillage({...v,people:v.people.slice(0,20)}))
}
function year(wage,expand){
 const v=createVillage(false)
 v.people.forEach(p=>p.skill=3)
 v.wage=wage
 transact(v,'mill');transact(v,'fields')
 run(v,3);assert(transact(v,'bridge'))
 if(expand){
  run(v,4);assert(admit(v,0,1))
  run(v,10);assert(admit(v,1,0))
  run(v,4)
 }
 v.finance.auto=true
 while(v.days<364){
  const n=Math.min(7,364-v.days),estimate=projection(v,true)
  run(v,n)
  if(n===7)assert.equal(estimate.cash,v.cash)
  if(v.days%7===0&&v.days>=28)assert.equal(v.accounts.reduce((s,a)=>s+a.last.meals,0),7*population(v))
 }
 console.log({wage,expand,miss:v.missed,food:v.food,cash:v.cash,funds:v.funds})
 return v
}
for(const expand of [false,true]){
 const base=year(20,expand),high=year(25,expand)
 for(const j of [1,2,3]){
  assert(base.funds[j]<300)
  assert(high.funds[j]>base.funds[j])
 }
}
{
 const v=createVillage(false)
 v.funds.fill(0);v.people.forEach(p=>{p.skill=1;p.money=10})
 v.funds[0]=5;v.funds[1]=1000;v.people[3].money=120
 run(v,7)
 assert.equal(v.accounts[0].last.upkeep,0)
 assert.equal(v.accounts[0].last.extras,0)
 assert(v.funds[0]>=5)
 assert.equal(v.accounts[1].last.upkeep,3)
 assert(v.accounts[1].last.extras>0)
 assert(v.people[3].money<120&&v.people[3].money>=12)
 assert.equal(v.people[2].spent,0)
}
