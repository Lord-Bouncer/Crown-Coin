const assert=require('node:assert/strict')
const {createVillage,nextDay,validVillage,facilityLevel,facilityQuote,startFacility,finishFacilities,activeWorks,healthDay}=require('./village')
const v=createVillage(false)
const q=facilityQuote(v,'well')
assert.equal(facilityLevel(v,'well'),0)
assert(!startFacility(v,'well',q))
v.boards=10
assert(startFacility(v,'well',q))
assert(!startFacility(v,'well',q))
assert.equal(activeWorks(v)[0].name,'Колодец')
nextDay(v,true)
assert.equal(facilityLevel(v,'well'),0)
nextDay(v,true)
assert.equal(facilityLevel(v,'well'),1)
assert(!startFacility(v,'well',q))
assert(startFacility(v,'well',facilityQuote(v,'well')))
assert(validVillage(JSON.parse(JSON.stringify(v))))
finishFacilities(v,true)
assert.equal(facilityLevel(v,'well'),2)
assert.equal(facilityQuote(v,'well'),null)
assert.equal(v.cash,400)
v.health.next=v.days
healthDay(v)
assert(v.health.patients.every(p=>p.left===4))
v.improvements.well.ready=4
assert(!validVillage(v))
v.improvements.well={level:1,ready:0}
v.health.patients=[];v.health.next=v.days;v.unfed=2
healthDay(v)
assert(v.health.patients.every(p=>p.left===8))

const {production,weekOutput}=require('./village')
const m=createVillage(false)
assert.equal(facilityQuote(m,'mill'),null)
m.mill=1
m.boards=20
assert(startFacility(m,'mill',facilityQuote(m,'mill')))
assert(!startFacility(m,'well',facilityQuote(m,'well')))
assert.equal(production(m).boards,5)
assert.equal(nextDay(m).boards,5)
assert.equal(nextDay(m).boards,5)
assert.equal(nextDay(m).boards,6)
assert(startFacility(m,'mill',facilityQuote(m,'mill')))
finishFacilities(m,true)
assert(validVillage(m))
assert.equal(production(m,1).boards,7)
assert.equal(production(m,6).boards,0)
m.wage=25
assert.equal(production(m,1).boards,9)
m.logs=1
assert.equal(production(m,1).boards,0)
assert.equal(production(m,1).logs,8)
m.wage=15
assert.equal(production(m,1).boards,0)
m.wage=20
m.logs=100
m.days=0
assert.equal(weekOutput(m,20).boards,42)
m.mill=0
assert(!validVillage(m))
