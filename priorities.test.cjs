const assert=require('node:assert/strict')
const {priorities}=require('./priorities')
const {createVillage}=require('./village')
const v=createVillage(false)
const days=Array.from({length:7},()=>({unfed:0,miss:false}))
assert.deepEqual(priorities(v,days,[]),[])
days[0].unfed=4
days[5].miss=days[5].loanMiss=true
const codes=()=>priorities(v,days,[]).map(r=>r.code)
assert.deepEqual(codes(),['food','cash'])
assert.match(priorities(v,days,[])[1].detail,/займу/)
v.health.patients=[{id:0,left:5,care:false},{id:1,left:2,care:false}]
assert.deepEqual(codes(),['health','food','cash'])
v.unfed=2
v.service=[{id:0,due:0}]
assert.deepEqual(priorities(v,days,[1,2]).map(r=>r.code),['food','staff','health'])
v.health.patients[0].care=true
assert.deepEqual(priorities(v,days,[1,2]).map(r=>r.code),['food','staff','families'])
