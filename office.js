// Display regions of the approved artwork as sprites. All labels and numbers are live.
const sheets={office:[898,1752],economy:[909,1731],village:[898,406]}
function artwork(sheet,x,y,w,h,kind='art'){
 const el=document.createElement('i'),[sw,sh]=sheets[sheet]
 el.className=kind
 el.setAttribute('aria-hidden','true')
 Object.assign(el.style,{aspectRatio:w+'/'+h,backgroundImage:'url('+sheet+'.webp)',
  backgroundSize:(100*sw/w)+'% '+(100*sh/h)+'%',backgroundPosition:(100*x/(sw-w))+'% '+(100*y/(sh-h))+'%'})
 return el
}
function shortCount(n){return n<100000?String(n):n<1e6?Math.floor(n/1000)+'к':Math.floor(n/1e6)+'М'}
function updateMapBar(){
 updateOutlook()
 for(const id of ['#funds','#food','#roster'])$(id).disabled=owned<0
 $('#food').lastChild.nodeValue=shortCount(town().food)
 $('#food').setAttribute('aria-label','Амбар · '+rationCount(town().food))
 $('#hero').replaceChildren(portraitOnMap)
 $('#manage').classList.toggle('testMode',current.testCopy===true)
}
function addBack(back){
 if(!back)return
 const b=button('‹',()=>back(),'back',$('.mast'))
 b.setAttribute('aria-label','Назад')
 $('.mast').prepend(b)
}
function heroView({returnTo=office}={}){
 boxMenu(current.name+' '+current.surname,(current.clock.independent?'Вольная земля':current.clock.titled?'Рыцарь короны':'Староста')+' · '+saveName(current),0,returnTo)
 $('.mast .stamp').replaceWith(portrait(current))
 personalTabs(0)
 const t=current.clock
 tiles(['Личные деньги',t.wallet,'purse'],['Жалованье',onPayroll(t)?'12 / нед.':'—','chest'])
 button('Внести в казну',()=>contribute(heroView),'primary')
 actionRow(0,'Король Эдрик','Жалованье и титул',kingMenu)
 freedomLink(heroView)
 actionRow(1,'Мой дом',owned>=0?(manorPrimary(town())?address(siteOf(town(),6)):streets[owned]):'Выбрать участок',()=>{leaveTown();center()})
 button('Календарь',timeMenu)
 if(owned>=0){
  button('Найти в деревне',()=>placesView(heroView))
  button('Карта края',()=>regionView(heroView))
 }
 const row=lineText('','row')
 button('− Масштаб',()=>{leaveTown();z/=1.28;draw()},'',row)
 button('+ Масштаб',()=>{leaveTown();z*=1.28;draw()},'',row)
 footer()
}
// Track every movement of treasury cash on a simulation copy, including multiple
// payments on the same day. The real save and the crown's account are untouched.
function nextWeek(detailed=false,decision=null){
 const days=[]
 const v=JSON.parse(JSON.stringify(town())),clock=JSON.parse(JSON.stringify(current.clock))
 if(decision&&!decision(v,clock))return null
 const initial={cash:v.cash,food:v.food,boards:v.boards}
 let cash=v.cash,income=0,cost=0,hunger=0
 const missed=v.missed,late=v.finance.misses
 Object.defineProperty(v,'cash',{enumerable:true,get:()=>cash,set:n=>{
  if(n>cash)income+=n-cash
  else cost+=cash-n
  cash=n
 }})
 for(let i=1;i<=7;i++){
  const start=cash,received=income,spent=cost,lateBefore=v.finance.misses,misses=v.missed+lateBefore
  const builds=detailed?activeWorks(v).filter(job=>job.due===v.days+1).map(job=>
   job.name+(job.type==='site'?' · '+address({id:job.id}):'')):[]
  if(detailed)v.events=[] // Only collect the simulated day’s journal entries.
  advance(clock,clock.at,false,1)
  nextDay(v,current.marta===-1,clock.crown,clock)
  if(!hunger&&v.unfed)hunger=i
  if(detailed)days.push({
   date:dateParts(clock),day:v.days+1,start,cash,income:income-received,cost:cost-spent,
   grain:v.grain,logs:v.logs,ore:v.ore,tools:v.finance.tools,food:v.food,boards:v.boards,unfed:v.unfed,miss:v.missed+v.finance.misses>misses,
   settlement:v.days%7===0,loanMiss:v.finance.misses>lateBefore,trust:v.trust,builds,events:v.events.map(e=>e.replace(/^День [0-9]+ · /,'')).reverse()
  })
 }
 return {wallet:clock.wallet,initial,days,income,cost,cash,hunger,food:v.food,boards:v.boards,grain:v.grain,ore:v.ore,tools:v.finance.tools,logs:v.logs,trust:v.trust,loan:v.finance.loan?.left??0,miss:v.missed>missed||v.finance.misses>late}
}
function counsel(){
 const v=town(),f=nextWeek(),h=v.health
 if(f.hunger)return ['Голод через '+f.hunger+' дн. Нужна еда.','К амбару',warehouse]
 if(v.service?.some(p=>p?.id>=0&&p.due<=v.days))return ['Есть долг по жалованью. Служба приостановлена.','К штату',civilList]
 if(f.miss)return ['На этой неделе не хватит денег на выплаты.','В казну',treasuryView]
 if(trailStage(v)===0)return ["За мостом видели гоблинов. Тарвен ждёт распоряжений.","К мосту",()=>trailView(0)]
 if(trailStage(v)===2)return ["В деревню прибыл сборщик дани. Как рассчитаемся с бароном?","На приём",()=>trailView(1)]
 if(h.patients.some(p=>!p.care&&p.left>2)){
  if(!h.level)return ['Болеют жители. Сильвэн может открыть лечебницу.','К лекарю',healthView]
  if(occupied(h)<h.level)return [h.medicine?'В лечебнице есть место. Кого принять?':'Нужно приготовить лекарство.','К лекарю',healthView]
 }
 if(v.land.parcels.some(p=>p.closed))return ['Лавка закрылась. Проверь её расходы.','К лавкам',landView]
 if(v.food>f.food&&v.fields!==1&&v.days<7)return ['За неделю запас еды сократится на '+rationCount(v.food-f.food)+'. Расширим посевы?','К полям',()=>project('fields')]
 if(v.food>f.food&&f.food<population(v)*7)return ['Через неделю останется меньше семи дней еды.','К амбару',warehouse]
 if(admissionOpen(v))return ['Новые семьи просят землю у тракта.','К участкам',growthView]
 if(v.bridge!==1&&v.boards>=12&&v.cash>=120)return ['Есть доски на мост. Откроем путь к руде?','К мосту',()=>project('bridge')]
 return null
}
const snoozed=new WeakMap()
function office(){
 returnToQueue=null
 if(owned<0){leaveTown();center();return}
 boxMenu('Канцелярия',saveName(current),0,null)
 const page=$('article')
 page.classList.add('office')
 page.refresh=office
 const tip=counsel()
 if(tip&&snoozed.get(current)!==town().days){
  const scene=lineText('','study')
  scene.append(artwork('office',16,84,866,293))
  lineText('Фаэрион','advisorName',scene)
  const advice=lineText(tip[0],'advice')
  const row=lineText('','row',advice)
  button(tip[1],tip[2],'primary',row)
  button('Позже',()=>{snoozed.set(current,town().days);office()},'',row)
 }else{
  const ribbon=button(tip?'Совет Фаэриона ›':'Фаэрион · всё спокойно',()=>{snoozed.delete(current);if(tip)office();else stats()},'ribbon')
  ribbon.prepend(artwork('office',100,87,224,210))
 }
 if(town().freedom)freedomLink(office)
 const grid=lineText('','departments')
 const buildRow=lineText('','row financeTabs')
 button('Строительство',construction,'primary',buildRow)
 button('Госслужба',civilList,'',buildRow)
 const list=[['Обзор',stats],['Экономика',economy],['Жители',()=>roster()],['Земли',territories],['Цеха',shopsView],['Торговля',()=>marketView()],['Амбар',warehouse],['Здоровье',healthView],['Прошения',inbox]]
 list.forEach(([name,open],i)=>{
  const b=button(name,open,'department',grid)
  b.prepend(artwork('office',23+291*(i%3),[659,929,1214][Math.floor(i/3)],266,[179,182,174][Math.floor(i/3)]))
  const badge=i===8?petitions().filter(p=>p.pending).length:i===7?town().health.patients.filter(p=>!p.care).length:0
  if(badge)lineText(badge,'count',b)
 })
 const mast=$('.mast')
 mast.prepend(button('Первые шаги',stepsView,'guideLink',mast))
}
function moneyTabs(active){
 const row=lineText('','row financeTabs moneyTabs')
 ;[['Бюджет',economy],['Зарплаты',manage],['Займы',treasuryView]].forEach(([name,open],i)=>{
  const b=button(name,open,i===active?'primary':'',row)
  if(i===active)b.setAttribute('aria-current','page')
 })
}
function economy(){
 const v=town(),f=nextWeek()
 boxMenu('Экономика','',0)
 const page=$('article')
 page.classList.add('economy')
 page.refresh=economy
 const scene=lineText('','treasure')
 scene.append(artwork('economy',13,96,883,286))
 const plaque=lineText('Казна','plaque',scene)
 lineText(v.cash+' мон.','sum',plaque)
 moneyTabs(0)
 const box=lineText('','outlook')
 lineText('Прогноз на 7 дней','period',box)
 for(const [name,n,sign] of [['Доходы',f.income,'+'],['Расходы',f.cost,'−']]){
  const row=lineText(name,'flow',box)
  lineText(sign+n,'value',row)
  const bar=lineText('','bar',row)
  bar.style.width=100*n/Math.max(1,f.income,f.cost)+'%'
 }
 const total=lineText('Итого','band',box)
 lineText(signedAmount(f.cash-v.cash),f.cash<v.cash?'warn':'good',total)
 if(f.miss)lineText('Риск пропуска выплаты','warn',box)
 button('Прогноз по дням',()=>weekView(economy),'plain forecastLink',box)
 const actions=lineText('','row')
 button('Внести в казну',()=>contribute(economy),'primary',actions)
 button('Госслужба',civilList,'',actions)
 if(serviceBill(v))lineText('Оклады учреждений · '+serviceBill(v)+' мон./нед.','hint')
 actionRow('purse','Мои владения','Личный бизнес и налоги',portfolio)
 const entries=[['Налоги',treasuryView,816],['Цены на товары',()=>marketView(),960],['Земля и аренда',territories,1103],['Частные лавки',landView,1252]]
 for(const [title,open,y] of entries){
  const row=button(title,open,'work budgetRow')
  row.prepend(artwork('economy',43,y,239,130))
 }
 button('Журнал операций',()=>ledger(economy),'primary')
}
function dockIcon(i){
 const rect=[[43,1541,178,115],[272,1534,151,124],[466,1534,179,122],[680,1521,190,139]][i]
 return artwork('office',...rect)
}
$('#manage').onclick=office
$('#funds').onclick=economy
$('#food').onclick=warehouse
$('#hero').onclick=heroView
$('#food i').replaceWith(artwork('village',184,10,57,45))
$('#requests i').replaceWith(artwork('village',789,301,82,89))
$('#manage i').replaceWith(dockIcon(0))
;[['Главная',office],['Казна',economy],['Жители',()=>roster()],['Карта',leaveTown]].forEach(([label,open],i)=>{
 const b=button(label,open,'',$('#dock'))
 b.prepend(dockIcon(i))
})
