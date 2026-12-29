const assert=require('node:assert/strict')
const {createVillage,nextDay,buildService,recruit,transact,signToll,tollRate,validVillage}=require('./village')
for(const choice of [0,1,2]){
 const v=createVillage(false)
 v.boards=20;v.health.next=200;v.cash=3000;v.food=1000
 buildService(v,2)
 const days=n=>{while(n--)nextDay(v)}
 days(3)
 assert(!signToll(v,choice))
 assert(transact(v,'bridge'))
 for(const i of [undefined,false,3,1.5,-1])assert(!signToll(v,i))
 const full=tollRate(v,12).coins
 assert(signToll(v,choice))
 assert(!signToll(v,choice))
 days(7)
 const left=choice?3:0
 assert.equal(v.toll.left,left)
 assert(recruit(v,2,12))
 days(6);v.health.patients=[{id:12,type:0,left:1}]
 days(1)
 assert.equal(v.toll.left,left)
 days(6);v.cash=0;days(1)
 assert.equal(v.toll.left,left)
 v.cash=3000
 assert.equal(tollRate(v,12).coins,full-3*choice)
 days(1)
 assert.equal(v.grain,36+choice*2)
 assert.equal(v.toll.left,choice?2:0)
 days(14)
 assert.equal(v.toll.left,0)
 assert.equal(v.grain,36+choice*6)
 assert.equal(tollRate(v,12).coins,full)
 assert(validVillage(JSON.parse(JSON.stringify(v))))
 days(7)
 assert.equal(v.grain,36+choice*6)
 v.toll.left=4
 assert(!validVillage(v))
}
