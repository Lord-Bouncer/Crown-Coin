// One game day at normal speed. Offline progression is independent of ×2.
const DAY=120000, YEAR=360, WEEK=7, PAY=12, MAX_AWAY=86400000
const seasons=['Весна','Лето','Осень','Зима']
const children=[['Лиэль',2*YEAR-9],['Финрик',12*YEAR-25],['Нимэй',18*YEAR-55]]
function stageAt(age){
 return age<2*YEAR?'младенец':age<12*YEAR?'ребёнок':age<18*YEAR?'подросток':'взрослый'
}
function census(days){
 return children.map(([name,age])=>[name,stageAt(Math.min(18*YEAR,age+days))])
}
function newClock(now){
 return {at:now,elapsed:0,speed:1,wallet:25,paid:0,titled:false,independent:false,
  treatmentEnd:0, crown:{balance:2400,policy:0,arrears:0}}
}
function validClock(t){
 if(t===undefined)return true
 const natural=x=>Number.isSafeInteger(x)&&x>=0
 return t&&(t.awayMode===undefined||['normal','pause','safe'].includes(t.awayMode))&&natural(t.at)&&Number.isFinite(t.elapsed)&&t.elapsed>=0&&t.elapsed<DAY*1e7&&
  [0,1,2].includes(t.speed)&&[t.wallet,t.paid,t.treatmentEnd,t.crown?.balance,t.crown?.arrears].every(natural)&&
  [0,1,2].includes(t.crown.policy)&&typeof t.titled==='boolean'&&typeof t.independent==='boolean'
}
const daysDone=t=>Math.floor(t.elapsed/DAY)
const onPayroll=t=>!(t.titled&&t.independent)
const policies=[
 ['Резерв короны',0,'Король копит средства на случай неурожая.'],
 ['Ремонт трактов',180,'Двор выделил средства на торговые дороги.'],
 ['Укрепление границ',320,'Казна оплачивает работы на границе.']
]
// First model of the royal budget. Local taxes remain disabled.
function council(crown,month){
 crown.balance+=120
 crown.policy=crown.balance<1800?0:month%3===0?2:1
 crown.balance-=policies[crown.policy][1]
}
function pay(t){
 if(onPayroll(t))t.crown.arrears+=PAY
 const amount=Math.min(t.crown.arrears,t.crown.balance)
 t.crown.balance-=amount
 t.crown.arrears-=amount
 t.wallet+=amount
 t.paid+=amount
}
function treatHero(t){
 if(t.treatmentEnd>daysDone(t))return
 t.wallet=Math.max(0,t.wallet-6)
 t.treatmentEnd=daysDone(t)+14
}
function advance(t,now,away,extraDays=0,afterDay){
 const dt=Math.max(0,now-t.at)
 t.at=now
 const start=daysDone(t),before=t.paid
 if(t.speed)t.elapsed+=away?Math.min(MAX_AWAY,dt)/20:dt*t.speed
 t.elapsed+=extraDays*DAY
 const end=daysDone(t)
 for(let d=start+1;d<=end;d++){
  if(d%30===0)council(t.crown,d/30)
  if(d%WEEK===0)pay(t)
  afterDay?.()
 }
 const changes=census(end).filter(([,s],i)=>s!==census(start)[i][1])
 return {days:end-start,income:t.paid-before,changes,capped:away&&dt>MAX_AWAY}
}
function dateParts(t){
 const d=daysDone(t)
 const mins=Math.floor(t.elapsed%DAY*1440/DAY)
 const pad=n=>String(n).padStart(2,'0')
 return {season:seasons[Math.floor(d/90)%4],day:d%30+1,month:Math.floor(d/30)%12+1,
  year:Math.floor(d/YEAR)+1,time:pad(Math.floor(mins/60))+':'+pad(mins%60)}
}
if(typeof module!=='undefined')module.exports={newClock,advance,daysDone,treatHero,dateParts,census,DAY,validClock}

// Simulate complete days before committing any offline time. Leave the real
// clock at the same time of day on the last safe day if the next one is risky.
function awayLimit(v,clock,now,reserve,step){
 const dt=Math.max(0,now-clock.at)
 if(!clock.speed||clock.awayMode==='pause')return {ms:0}
 if(clock.awayMode!=='safe')return {ms:dt}
 const days=Math.floor((clock.elapsed%DAY+Math.min(dt,MAX_AWAY)/20)/DAY)
 if(!days)return {ms:dt}
 const town=JSON.parse(JSON.stringify(v)),t=JSON.parse(JSON.stringify(clock))
 const before=town.missed+town.finance.misses
 for(let d=0;d<days;d++){
  advance(t,t.at,false,1)
  step(town,reserve,t.crown,t)
  const hunger=town.unfed>0,late=town.missed+town.finance.misses>before
  if(hunger||late)return {ms:d*DAY*20,reason:hunger&&late?'both':hunger?'food':'pay'}
 }
 return {ms:dt}
}
if(typeof module!=='undefined')Object.assign(module.exports,{awayLimit})
