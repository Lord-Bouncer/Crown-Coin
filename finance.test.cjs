const assert=require('node:assert/strict')
const {createVillage,transact,validVillage,nextDay,initFinance,borrow,payDebt,priceAt,dispatch,autoTrade,toggleShop,fulfill,aid,projection}=require('./village')
function run(v,n,crown){for(let i=0;i<n;i++){nextDay(v,true,crown);assert(validVillage(v))}}
for(let id=0;id<2;id++){
 const v=createVillage(false),crown={balance:1000}
 assert(borrow(v,id,crown));assert(!borrow(v,1-id,crown))
 run(v,6,crown)
 const copy=JSON.stringify(v),forecast=projection(v,true)
 assert.equal(JSON.stringify(v),copy)
 run(v,7,crown);assert.equal(v.cash,forecast.cash)
 assert(payDebt(v,crown,true));assert(!payDebt(v,crown,true))
 assert.equal(v.cash,500-30-(id?16:12))
 assert.equal(crown.balance,id?1000:1012)
 assert.equal(v.finance.loan,null)
}
{
 const v=createVillage(false);delete v.finance
 assert(validVillage(v));initFinance(v)
 assert(!borrow(v,0,{balance:10}));borrow(v,1);v.cash=0
 run(v,7);assert.equal(v.finance.misses,1);assert.equal(v.finance.loan.left,4)
 assert(aid(v));assert(!aid(v));run(v,3);assert.equal(v.cash,70)
 run(v,4);assert.equal(v.finance.loan.left,3)
 v.finance.loan.left=12;assert(!validVillage(v))
}
{
 const v=createVillage(false)
 assert(!dispatch(v,4,priceAt(v.days,4)))
 const cost=priceAt(v.days,0)
 assert(dispatch(v,0,cost));assert(!dispatch(v,0,cost))
 run(v,1);assert.equal(v.food,248)
 run(v,1);assert.equal(v.food,298);assert.equal(v.cash,500-cost)
 v.boards=24;v.finance.auto=true;autoTrade(v);assert.equal(v.boards,12)
 const price=v.finance.caravan.price
 assert(!transact(v,'send'));assert(!dispatch(v,2,price))
 run(v,2);assert.equal(v.cash,500-cost+price);assert.equal(v.boards,12)
 v.food=3;v.cash=35;autoTrade(v);assert(!v.finance.caravan)
 v.cash=90;autoTrade(v);assert.equal(v.finance.caravan.id,0)
 assert(!validVillage({...v,finance:{...v.finance,caravan:{id:5,price:9999,days:2}}}))
}
{
 const v=createVillage(false)
 assert(!fulfill(v,0));v.boards=60;assert(fulfill(v,0));assert(!fulfill(v,0))
 toggleShop(v,0);toggleShop(v,1)
 v.food=1;v.ore=6;run(v,3)
 assert.deepEqual([v.finance.tools,v.ore,v.logs,v.food,v.grain],[3,0,15,13,30])
 toggleShop(v,0);run(v,2);assert.equal(v.grain,30)
 run(v,9);assert(!fulfill(v,0));assert(fulfill(v,1))
}
for(const wage of [15,20,25])for(const tax of [1,2,3]){
 const v=createVillage(false)
 v.wage=wage;v.finance.tax=tax
 for(const k of ['fields','mill'])transact(v,k)
 run(v,3);if(v.boards>=12)transact(v,'bridge')
 v.finance.auto=true
 run(v,357)
 assert(v.cash>=0)
 console.log({wage,tax,cash:v.cash,miss:v.missed,trust:v.trust,food:v.food})
}
console.log('Finance OK')
// Outstanding barter in a pre-0.0.7 save cannot be double-booked.
{
 const v=createVillage(false);v.bridge=1
 transact(v,'send');delete v.finance
 initFinance(v);assert(!dispatch(v,0,priceAt(0,0)))
 run(v,2);assert.equal(v.ore,6)
 const old=priceAt(v.days,0);run(v,5);assert(!dispatch(v,0,old))
}
for(const strategy of ['idle','auto','contracts']){
 const v=createVillage(false)
 for(const k of ['fields','mill'])transact(v,k)
 run(v,3);transact(v,'bridge')
 v.finance.auto=strategy!=='idle'
 for(let i=3;i<360;i++){
  if(strategy==='contracts')fulfill(v,Math.floor(v.days/14))
  if(i%7===0){
   const f=projection(v,true)
   const check=JSON.parse(JSON.stringify(v))
   run(check,7)
   assert.equal(f.cash,check.cash)
   assert.equal(f.food,check.food)
  }
  run(v,1)
 }
 if(strategy==='idle')assert(v.missed>0)
 else assert.equal(v.missed,0)
 console.log(strategy,{cash:v.cash,miss:v.missed,trust:v.trust})
}
