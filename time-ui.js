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
 const v=current.town,track=away&&!skipTown&&current.home>=0
 const previousStage=trailStage(v)
 const from=track?awaySnapshot(v,t):null,missed=track?v.missed+v.finance.misses:0
 const limit=track?awayLimit(v,t,now,current.marta===-1,nextDay):null
 if(limit)t.at=now-limit.ms
 let hungry=0
 const report=advance(t,now,away,0,()=>{
  if(skipTown||current.home<0)return
  nextDay(v,current.marta===-1,t.crown,t)
  if(v.unfed)hungry++
 })
 if(limit?.reason){
  t.previous=t.speed
  t.speed=0
 }
 if(track&&(report.days||limit.reason)){
  const events=v.events.filter(e=>Number(/^День (\d+)/.exec(e)?.[1])>from.day).slice(0,12)
  current.absence={from,stop:limit.reason,to:awaySnapshot(v,t),capped:report.capped,income:report.income,hungry,
   missed:v.missed+v.finance.misses-missed,events}
 }
 if(!skipTown&&report.days&&current.home>=0){
  updateTown();draw()
  if(placing)selectParcel(placing.id)
  if(!screenBox.hidden&&$("article")?.refresh){
   const at=screenBox.scrollTop
   $("article").refresh();screenBox.scrollTop=at
  }
 }
 clockLabel(t)
 if(!screenBox.hidden){$('article')?.updateCart?.();$('article')?.updateHall?.()}
 if(screenBox.hidden&&typeof lightLevel==='function'&&lastLight!==lightLevel())draw()
 if(away||save||report.days||now-lastWrite>=5000){persist();lastWrite=now}
 const text=[]
 if(limit?.reason)text.push('Пауза · '+absenceRisk(limit.reason)+'. Открой календарь.')
 if(previousStage!==trailStage(v)&&[0,2].includes(trailStage(v)))text.push(trailStage(v)===0?'Гоблины у моста. Открой прошения.':'В прошениях ждёт сборщик дани.')
 if(away&&report.days)text.push('Прошло дней · '+report.days+(track?'. Отчёт в календаре.':'.'))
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
 view('Календарь','<small id="clockSeason"></small><h2 id="clockDate"></h2><div class="row"></div><p>День длится 2 минуты на ×1. Сезон длится 90 дней. Пауза действует и после выхода.</p><div class="line" id="payInfo"></div>')
 for(const [i,label] of ['Пауза','×1','×2'].entries()){
  button(label,()=>{changeSpeed(i);screenBox.hidden=true},i===t.speed?'primary':'',$('.row'))
 }
 clockLabel(t)
 if(owned>=0)button('Вне игры · '+awayModes[t.awayMode??'normal'].title,awayOptions)
 if(current.absence)button('Отчёт за время отъезда',()=>absenceView(),'primary')
 if(owned>=0)button('Прогноз по дням',()=>weekView(),'primary')
 button('Король и жалованье',kingMenu)
 button('Жители · взросление',familyMenu)
 button('К деревне',()=>screenBox.hidden=true,'plain')
}
$('#calendar').onclick=timeMenu
function kingMenu(){
 const t=current.clock,c=t.crown,[title,cost,desc]=policies[c.policy]
 view('Король Эдрик','<small>Осторожный правитель</small><p>Ставит безопасность границ и торговых дорог выше новых завоеваний.</p><div class="line">Казна столицы · '+c.balance+' мон.</div><p>'+title+' · '+cost+' мон.<br>'+desc+'</p><p>Раз в месяц король распределяет доходы. При нехватке средств он откладывает проекты.</p><div class="line">Получено от столицы · '+t.paid+' мон.</div><p>Корона платит старосте из своей казны до получения титула и независимости. Задолженность короны — '+c.arrears+' мон.</p>')
 if(current.town?.finance){charterLink(kingMenu);knightLink(kingMenu)}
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

function awaySnapshot(v,t){
 return {day:v.days+1,cash:v.cash,wallet:t.wallet,food:v.food,boards:v.boards,people:population(v),trust:v.trust}
}
function absenceView(back=timeMenu){
 const r=current.absence
 if(!r)return timeMenu()
 boxMenu('За время отъезда',r.from.day===r.to.day?'День поселения · '+r.from.day:'Дни поселения · '+r.from.day+'–'+r.to.day,'chest',back)
 if(r.stop){
  lineText('Во время отъезда сработала пауза. На следующий день ожидалась '+absenceRisk(r.stop)+'.','warn')
  if(r.stop!=='pay')button('Открыть амбар',warehouse,'primary')
  if(r.stop!=='food')button('Проверить бюджет',treasuryView,'primary')
 }
 const grid=lineText('','awayLedger')
 for(const title of ['Запасы','Было','Стало','Итог'])lineText(title,'awayHead',grid)
 for(const [k,label] of [['cash','Казна'],['wallet','Кошелёк'],['food','Рационы'],['boards','Доски'],['people','Жители'],['trust','Доверие']]){
  const n=r.to[k]-r.from[k]
  lineText(label,'',grid)
  lineText(r.from[k],'',grid)
  lineText(r.to[k],'',grid)
  lineText(signedAmount(n),n>0?'gain':n<0?'loss':'',grid)
 }
 if(r.income)lineText('Жалованье от короны · +'+r.income+' мон. Уже учтено в кошельке.','hint')
 if(r.capped)lineText('Учтены первые 24 часа отсутствия.','hint')
 if(r.hungry)actionRow('meal','Дней без полной порции · '+r.hungry,'Проверить амбар',warehouse)
 if(r.missed)actionRow('purse','Пропущено выплат · '+r.missed,'Проверить бюджет',treasuryView)
 if(r.events.length){
  lineText('Последние события отъезда','band')
  for(const e of r.events)lineText(e)
 }
 button('К календарю',timeMenu)
}
const awayModes={
 normal:{title:'Обычный',icon:'sack',info:'Вне игры день проходит за 40 минут. Возможны голод и просрочки.'},
 safe:{title:'Спокойный',icon:'meal',info:'Тот же темп. Игра встанет на паузу до первого дня нехватки еды или пропуска выплаты.'},
 pause:{title:'Пауза',icon:'chest',info:'За время отъезда ничего не изменится. При возвращении восстановится выбранная скорость.'}
}
function absenceRisk(reason){
 return {food:'нехватка еды',pay:'задержка выплаты',both:'нехватка еды и задержка выплаты'}[reason]
}
function awayOptions(){
 const t=current.clock
 boxMenu('Вне игры',saveName(current),'chest',timeMenu)
 lineText('Выбери режим для этой партии. Он сохранится сразу.','hint')
 for(const [key,mode] of Object.entries(awayModes)){
  const b=actionRow(mode.icon,mode.title,mode.info,()=>{
   t.awayMode=key;persist();awayOptions()
  })
  const chosen=(t.awayMode??'normal')===key
  b.setAttribute('aria-pressed',String(chosen))
  if(chosen)b.classList.add('stepDone')
 }
 lineText('Учитываются первые 24 часа отсутствия. Обычная пауза на карте останавливает время при любом режиме.','hint')
 button('К календарю',timeMenu,'primary')
}

function knightLink(back){
 const t=current.clock
 actionRow(0,'Рыцарь короны',t.titled?'Титул получен':knightBlock(town(),t)||'Король готов принять присягу',()=>knightView(back))
}
function knightView(back,confirm=false){
 const v=town(),t=current.clock,block=knightBlock(v,t)
 boxMenu(confirm?'Присяга':'Рыцарь короны','Двор Эдрика',0,confirm?()=>knightView(back):back)
 $('.mast .stamp').replaceWith(portrait(current))
 $('article').refresh=()=>knightView(back,confirm)
 lineText(current.name+' '+current.surname,'band')
 if(t.titled){
  lineText('Рыцарский титул получен','good')
  lineText(t.independent?'Независимое владение. Жалованье прекращено.':'Ты служишь короне и управляешь деревней. Жалованье сохраняется · 12 мон. в неделю.')
  lineText('Личный кошелёк · '+t.wallet+' мон. Земельный сбор взимается по прежним правилам.','hint')
  freedomLink(()=>knightView(back))
  button('К портрету',heroView,'primary')
 }else{
  if(!confirm){
   gauge('Заказы короны',Math.min(3,orderCount(v)),3)
   gauge('Доверие',v.trust)
   lineText('Для посвящения нужно доверие от 80.','hint')
   if(v.finance.charter===undefined)charterLink(()=>knightView(back))
   else lineText('Грамота поставщика получена','good')
  }else lineText('«Клянусь служить короне и оберегать жителей деревни».')
  lineText('Король пожалует '+knightGift+' мон. в личный кошелёк. Деревня останется под властью барона. Жалованье сохранится.')
  if(block)lineText(block,'warn')
  if(confirm){
   lineText('Кошелёк · '+t.wallet+' → '+(t.wallet+knightGift)+' мон.','good')
   lineText('Отменить присягу нельзя.','hint')
   button('Принести присягу',()=>{
    if(acceptKnighthood(v,t)){persist();clockLabel(t);updateTown()}
    knightView(back)
   },'seal').disabled=!!block
   button('Отложить',()=>knightView(back))
  }else{
   button('К присяге',()=>knightView(back,true),'primary').disabled=!!block
   if(orderCount(v)<3)button('Заказ короны',()=>commissionView(()=>knightView(back)))
  }
 }
 footer()
}
