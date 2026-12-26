const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,initLand,landDeal,canApply,transact,projection}=require('./village')
function run(v,n){
 for(let d=0;d<n;d++){
  nextDay(v,true)
  assert(validVillage(v))
  if(v.days%7===0){
   const sum=v.accounts.reduce((s,a)=>s+(a.last?.local??0),0)
   assert(v.accounts.every(a=>!a.last||a.last.local<=a.last.extras))
   assert.equal(sum,v.land.parcels.reduce((s,p)=>s+(!p.mode||p.closed||p.until?0:p.last?.local??0),0))
  }
 }
}
function village(skill=3){
 const v=createVillage(false)
 v.people.forEach(p=>p.skill=skill)
 return v
}
const v=village()
delete v.land
assert(validVillage(v))
initLand(v)
v.boards=20
assert(!landDeal(v,0,'survey'))
run(v,7)
assert(landDeal(v,0,'survey'))
assert(!landDeal(v,0,'survey'))
v.funds[1]=46
assert(canApply(v,0))
assert(!landDeal(v,0,'sell'))
assert(landDeal(v,0,'lease'))
assert.equal(v.funds[1],12)
assert(!landDeal(v,0,'sell'))
assert(!landDeal(v,0,'buyout'))
run(v,3)
v.funds[1]=36
assert(landDeal(v,0,'buyout'))
assert(!landDeal(v,0,'buyout'))
v.funds[2]=130
assert(landDeal(v,1,'reject'));run(v,13);assert(!canApply(v,1))
run(v,1);v.funds[2]=100
assert(landDeal(v,1,'sell'));assert.equal(v.funds[2],24)
assert(!validVillage({...v,land:{open:true,parcels:[]}}))
const poor=village(1)
poor.boards=12;run(poor,7)
landDeal(poor,0,'survey');poor.funds[1]=50;landDeal(poor,0,'lease')
run(poor,28)
assert(poor.land.parcels[0].closed)
assert(landDeal(poor,0,'decline'));assert(!landDeal(poor,0,'rescue'));run(poor,14)
assert(landDeal(poor,0,'rescue'))
assert(!landDeal(poor,0,'rescue'))
for(const skill of [1,3,5])for(const type of ['sell','lease']){
 const a=village(skill)
 transact(a,'mill');transact(a,'fields');run(a,3);transact(a,'bridge')
 run(a,4);landDeal(a,0,'survey');a.finance.auto=true
 let rents=0,net=0
 for(let w=1;w<52;w++){
  for(const i of [0,1])landDeal(a,i,type)
  const f=projection(a,true)
  run(a,7);assert.equal(a.cash,f.cash)
  for(const p of a.land.parcels)if(!p.closed&&p.last){rents+=p.last.rent;net+=p.last.profit}
 }
 assert(a.land.parcels.every(p=>p.mode>0))
 console.log({skill,type,rents,net,cash:a.cash,miss:a.missed,closed:a.land.parcels.filter(p=>p.closed).length})
}
