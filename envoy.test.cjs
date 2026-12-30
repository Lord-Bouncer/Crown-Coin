const assert=require('node:assert/strict')
const {createVillage,transact,mineDispatch,mineQuote,signOreDeal,validVillage,nextDay}=require('./village')
for(const choice of [0,1,2]){
 const v=createVillage(false)
 Object.assign(v,{boards:12,grain:240,food:3000})
 function wait(n){for(let i=0;i<n;i++){nextDay(v,true);assert(validVillage(v))}}
 assert(!signOreDeal(v,choice))
 assert(transact(v,'bridge')&&mineDispatch(v,10))
 wait(2)
 assert(!signOreDeal(v,3))
 if(choice)assert(!signOreDeal(v,choice))
 v.finance.tools=4
 assert(signOreDeal(v,choice))
 assert(!signOreDeal(v,choice))
 assert.equal(v.finance.tools,4-choice*2)
 assert(!mineDispatch(v,16))
 wait(23)
 assert(mineDispatch(v,16))
 const m=v.mine
 assert.equal(m.deal.left,choice?3:0)
 wait(2)
 assert(transact(v,'send'))
 wait(2)
 assert.equal(m.deal.left,choice?3:0)
 assert.equal(v.ore,32)
 for(let i=0;i<3;i++){
  while(m.grain>30)wait(1)
  const q=mineQuote(v)
  assert.equal(q.ore,10+choice*3)
  assert(!mineDispatch(v,q.ore+1))
  assert(mineDispatch(v,q.ore))
  assert.equal(m.deal.left,choice?2-i:0)
  assert.equal(m.deal.bonus,choice*3*(i+1))
  wait(2)
 }
 assert.equal(mineQuote(v).ore,10)
 assert.equal(v.ore,62+choice*9)
 for(const patch of [{choice:3},{left:4},{bonus:1},{day:v.days+1}]){
  const copy=structuredClone(v)
  Object.assign(copy.mine.deal,patch)
  assert(!validVillage(copy))
 }
}
