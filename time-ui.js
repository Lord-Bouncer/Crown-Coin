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
 if(owned>=0)button('Прогноз по дням',()=>weekView(),'primary')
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
function weekView(back=timeMenu,openDay=null){
 const f=nextWeek(true),v=town()
 boxMenu('Ближайшие дни','Прогноз на неделю','chest',back)
 const article=$('article')
 article.classList.add('forecast')
 article.refresh=()=>weekView(back,openDay)
 tiles(['Казна сейчас',v.cash,'chest'],['Через неделю',f.cash,'chest'])
 lineText('Остатки к концу дня. Выбери дату, чтобы увидеть расчёт и события.','hint')
 const labels=lineText('','dayHead')
 for(const label of ['Дата','Казна','Еда',''])lineText(label,'',labels)
 for(const d of f.days){
  const alert=d.miss||d.unfed
  const group=lineText('','dayGroup'+(alert?' atRisk':''))
  const btn=button('',toggleDay,'dayLine',group)
  const date=d.date.day+'.'+String(d.date.month).padStart(2,'0')
  lineText(date,'',btn)
  lineText(shortCount(d.cash),'',btn)
  lineText(shortCount(d.food),'',btn)
  lineText('›','chevron',btn).setAttribute('aria-hidden','true')
  const risk=[d.unfed?'Не хватит еды · '+d.unfed+' чел.':'',d.miss?'Пропуск выплаты':''].filter(Boolean)
  const highlights=[d.settlement?'Расчёт недели':'',...d.builds].filter(Boolean)
  const summary=[...risk,...highlights].join(' · ')
  if(summary)lineText(summary,'dayNote',btn)
  btn.setAttribute('aria-label',date+' · казна '+d.cash+' · еда '+d.food+' · '+summary)
  const info=lineText('','dayInfo',group)
  info.id='forecast-'+d.day
  btn.setAttribute('aria-controls',info.id)
  function show(visible){
   info.hidden=!visible
   btn.setAttribute('aria-expanded',String(visible))
  }
  show(openDay===d.day)
  function toggleDay(){
   const visible=info.hidden
   for(const el of article.querySelectorAll('.dayLine[aria-expanded=true]')){
    el.setAttribute('aria-expanded','false');el.nextElementSibling.hidden=true
   }
   show(visible);openDay=visible?d.day:null
   if(visible)btn.scrollIntoView({block:'start'})
  }
  lineText(d.date.season+' · год '+d.date.year+' · день поселения '+d.day,'hint',info)
  lineText('Казна · '+d.start+' + '+d.income+' − '+d.cost+' = '+d.cash,'band',info)
  lineText('Еда · '+d.food+' рац. · Доски · '+d.boards,'hint',info)
  for(const event of d.events)lineText(event,'line',info)
  if(!d.events.length)lineText('Записей в журнале нет.','hint',info)
  if(d.unfed)button('Открыть амбар',warehouse,'primary',info)
  if(d.miss)button('Проверить бюджет',treasuryView,'primary',info)
 }
 lineText('Прогноз учитывает текущие решения. После покупки, найма или смены налогов цифры изменятся.','hint')
}
