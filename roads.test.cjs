const assert=require('node:assert/strict')
const {roadLines,itineraries,position}=require('./roads')
const edges=lines=>new Set(lines.flatMap(s=>Array.from(s.slice(1),(v,i)=>[v,s[i]].sort().join(''))))
assert.deepEqual(edges([...itineraries,'ST']),edges(roadLines))
for(let i=0;i<itineraries.length;i++){
 let prev=position(i,0,false)
 for(let t=100;t<200000;t+=100){
  const p=position(i,t,false)
  assert(Math.hypot(p.x-prev.x,p.y-prev.y)<2.3)
  assert(p.y<220||p.x<-190)
  prev=p
 }
}
for(const id of [13,16]){
 let beyond=false
 for(let t=0;t<200000;t+=150){
  const p=position(id,t,true)
  if(p.y>290-p.x*.25+65){assert(Math.abs(p.x)<10);beyond=true}
 }
 assert(beyond)
}
console.log('Roads OK')
