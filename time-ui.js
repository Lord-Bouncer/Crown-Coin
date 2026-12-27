let running=false, lastWrite=0
function clockLabel(t){
 const {season,day,time}=dateParts(t)
 const compact=t.wallet>=10000?(t.wallet/1000).toFixed(1)+'т':t.wallet
 const purse=$('#purse').parentElement
 purse.lastChild.nodeValue=compact
 purse.setAttribute('aria-label','Личные деньги · '+t.wallet)
 const cal=$('#calendar'),index=Math.floor(daysDone(t)/90)%4
 cal.dataset.season=index
 cal.textContent=(daysDone(t)%90+1)+'  '+time
 cal.setAttribute('aria-label',season+' '+(daysDone(t)%90+1)+' · '+time)
 if(!screenBox.hidden&&$('#clockDate')){
  const p=dateParts(t)
  $('#clockSeason').textContent=p.season+' · Год '+p.year
  $('#clockDate').textContent=p.day+' / '+p.month+' · '+p.time
  const rest=t.treatmentEnd-daysDone(t)
  $('#payInfo').textContent='Личные деньги · '+t.wallet+' мон. '+(onPayroll(t)?'До выплаты 12 мон. осталось '+(7-daysDone(t)%7)+' дн.':'Выплаты короны прекращены.')+(rest>0?' Лечение ещё '+rest+' дн. Дела ведёт заместитель.':'')
 }
 $('#speed').textContent=['II','×1','×2'][t.speed]
 $('#speed').setAttribute('aria-label',t.speed?'Поставить на паузу':'Продолжить время')
}
function tick(away=false,save=false,skipTown=false){
 if(!running)return
 const now=Date.now(),t=current.clock
 const report=advance(t,now,away,0,()=>{if(!skipTown&&current.home>=0)nextDay(current.town,current.marta===-1,t.crown,t)})
 if(!skipTown&&report.days&&current.home>=0){
  updateTown();draw()
  if(placing)selectParcel(placing.id)
  if(!screenBox.hidden&&$("article")?.refresh){
   const at=screenBox.scrollTop
   $("article").refresh();screenBox.scrollTop=at
  }
 }
 clockLabel(t)
 if(away||save||report.days||now-lastWrite>=5000){persist();lastWrite=now}
 const text=[]
 if(away&&report.days)text.push('Пока тебя не было, сменилось дней — '+report.days+'.')
 if(report.income)text.push('Жалованье от столицы +'+report.income+' мон.')
 if(report.capped&&t.speed)text.push('Учтены первые 24 часа отсутствия.')
 for(const [name,stage] of report.changes)text.push(name+' — '+stage+'.')
 if(text.length)note(text.join(' '),true)
}
function beginTime(firstVillage){
 current.clock??=newClock(Date.now())
 running=true;tick(true,false,firstVillage)
}
function stopTime(){
 tick(false,true);running=false
}
function changeSpeed(speed){
 tick()
 const t=current.clock
 t.speed=speed
 if(speed)t.previous=speed
 clockLabel(t);persist()
}
$('#speed').onclick=()=>{
 const t=current.clock
 changeSpeed(t.speed?0:t.previous===2?2:1)
}
function timeMenu(){
 tick()
 const t=current.clock
 view('Календарь','<small id="clockSeason"></small><h2 id="clockDate"></h2><div class="row"></div><p>День длится 2 минуты на ×1. Вне игры время идёт в 20 раз медленнее, до суток отсутствия. Пауза действует и после выхода.</p><div class="line" id="payInfo"></div>')
 for(const [i,label] of ['Пауза','×1','×2'].entries()){
  button(label,()=>{changeSpeed(i);screenBox.hidden=true},i===t.speed?'primary':'',$('.row'))
 }
 clockLabel(t)
 button('Король и жалованье',kingMenu)
 button('Жители · взросление',familyMenu)
 button('К деревне',()=>screenBox.hidden=true,'plain')
}
$('#calendar').onclick=timeMenu
function kingMenu(){
 const t=current.clock,c=t.crown,[title,cost,desc]=policies[c.policy]
 view('Король Эдрик','<small>Осторожный правитель</small><p>Ставит безопасность границ и торговых дорог выше новых завоеваний.</p><div class="line">Казна столицы · '+c.balance+' мон.</div><p>'+title+' · '+cost+' мон.<br>'+desc+'</p><p>Раз в месяц король распределяет доходы. При нехватке средств он откладывает проекты.</p><div class="line">Получено от столицы · '+t.paid+' мон.</div><p>Корона платит старосте из своей казны до получения титула и независимости. Задолженность короны — '+c.arrears+' мон.</p>')
 button('К календарю',timeMenu)
}
function familyMenu(){
 const d=daysDone(current.clock)
 view('Взросление','<small>Семьи деревни</small><p>Трое младших жителей деревни. После совершеннолетия возраст перестаёт меняться.</p>')
 census(d).forEach(([name,stage],i)=>{
  const age=Math.min(18*YEAR,children[i][1]+d)
  const next=[2,12,18].find(n=>n*YEAR>age)
  const line=document.createElement('div');line.className='line'
  line.textContent=name+' · '+stage+(next?' · до перехода '+(next*YEAR-age)+' дн.':'')
  $('article').append(line)
 })
 button('К календарю',timeMenu)
}
setInterval(()=>{if(!document.hidden)tick()},500)
let sleeping=document.hidden
function visibility(hidden){
 if(hidden===sleeping)return
 sleeping=hidden
 tick(!hidden,true)
}
document.addEventListener('visibilitychange',()=>visibility(document.hidden))
window.addEventListener('pagehide',()=>visibility(true))
window.addEventListener('pageshow',()=>visibility(document.hidden))
