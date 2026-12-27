const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,placeSite,houseContract,leaseDue,mortgageTerms}=require('./village')
function run(v,n){for(let i=0;i<n;++i){nextDay(v,true);assert(validVillage(v))}}
function start(mode){
 const v=createVillage(false)
 v.cash=500;v.boards=24;v.trust=80
 assert(placeSite(v,{},1,14));run(v,3)
 assert(houseContract(v,v.district.sites[0],5,mode,5,14,5))
 return JSON.parse(JSON.stringify(v))
}
assert.deepEqual(mortgageTerms(75,5,14,5),{left:74,rate:6,total:79})
let v=start(2),a=v.accounts[5],l=v.district.sites[0].leases[0]
assert.equal(a.downPayment,5);assert.equal(v.funds[5],15)
run(v,4);assert.equal(a.last.downPayment,5);assert.equal(a.downPayment,0)
run(v,2);v.funds[5]=4;run(v,1)
assert.equal(l.late,6);assert.equal(leaseDue(l),12)
run(v,4);assert.equal(a.last.downPayment,0);assert.equal(a.last.mortgagePaid,0)
v.funds[5]=100;run(v,7);assert.equal(a.last.mortgagePaid,12)
let paid=a.last.mortgagePaid+5
for(let i=0;i<12;i++){
 v.funds[5]=100;run(v,7);paid+=a.last.mortgagePaid
}
assert.equal(paid,79);assert.equal(l.mode,3);assert.equal(leaseDue(l),0)
v=start(1);a=v.accounts[5];run(v,11)
assert.equal(a.last.rentPaid,2);assert.equal(a.last.downPayment,0)
a.last.rentPaid=-1;assert(!validVillage(v))
delete a.last.rentPaid;assert(validVillage(v))
a.downPayment='5';assert(!validVillage(v))
