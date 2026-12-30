function town(){return current.town}
function leaveTown(){returnToQueue=null;updateOutlook();screenBox.hidden=true;panel()}
function lineText(str,kind='line',parent=$('article')){
 const el=document.createElement('div');el.className=kind;el.textContent=str;parent.append(el);return el
}
function stamp(id){
 const medical=['clinic','hospital','herbs','medicine'].indexOf(id)
 if(medical>=0){
  const art=document.createElement('span')
  art.className='stamp craftArt'
  art.style.backgroundImage='url(clinic.png)'
  art.style.backgroundPosition=(medical%2?'right':'left')+' '+(medical>1?'bottom':'top')
  return art
 }
 const slot=['oven','forge','meal','sack'].indexOf(id)
 if(slot>=0){
  const art=document.createElement('span')
  art.className='stamp craftArt'
  art.style.backgroundPosition=(slot%2?'right':'left')+' '+(slot>1?'bottom':'top')
  return art
 }
 const c=document.createElement('canvas'),b=c.getContext('2d')
 c.width=c.height=64;c.className='stamp'
 if(id==='tools'||id==='boards'){
  b.scale(4,4)
  if(id==='boards'){
   for(let i=0;i<3;i++){
    const x=i%2*2,y=i*4+2
    b.fillStyle='#542717';b.fillRect(x,y,14,5)
    b.fillStyle='#c9702e';b.fillRect(x+1,y+1,12,3)
    b.fillStyle='#ffd480';b.fillRect(x+1,y+1,12,1);b.fillRect(x+2,y+2,1,2)
    b.fillStyle='#813413';b.fillRect(x+6,y+3,5,1)
   }
  }else{
   b.translate(8,8);b.rotate(Math.PI/4)
   b.fillStyle='#341920';b.fillRect(-2,-5,4,14)
   b.fillStyle='#e49a42';b.fillRect(-1,-5,2,13)
   b.fillStyle='#321827';b.fillRect(-6,-7,12,6)
   b.fillStyle='#55718e';b.fillRect(-5,-6,10,4)
   b.fillStyle='#b9e3ed';b.fillRect(-5,-6,10,2)
   b.fillStyle='#ffba43';b.fillRect(-1,-5,2,3)
  }
 }else if(typeof id==='number')b.drawImage(atlas,...rects[id],0,0,64,64)
 else if(id==='fields')b.drawImage(wheat,0,9,64,46)
 else if(id==='bridge'){
  b.scale(4,4)
  for(let i=0;i<5;i++){
   b.fillStyle=i%2?'#25819a':'#54c1c6';b.fillRect(0,9+i,16,1)
  }
  for(const x of [1,12]){
   b.fillStyle='#542a20';b.fillRect(x,3,3,10)
   b.fillStyle='#e49b45';b.fillRect(x,3,2,8)
  }
  for(let x=0;x<16;x+=2){
   b.fillStyle='#693518';b.fillRect(x,6,2,4)
   b.fillStyle='#e89b41';b.fillRect(x,6,1,3)
   b.fillStyle='#ffe085';b.fillRect(x,6,1,1)
  }
 }else{
  const src=$('#'+id+' canvas');b.imageSmoothingEnabled=false;b.drawImage(src,0,0,64,64)
 }
 return c
}
function boxMenu(title,caption,id=0,back=office){
 view('','<div class="mast"><div><h2></h2><small></small></div></div>','book')
 const close=button('×',leaveTown,'dismiss',$('.mast'))
 close.setAttribute('aria-label','Закрыть окно')
 $('.mast').prepend(stamp(id))
 addBack(back)
 $('.mast h2').textContent=title;$('.mast small').textContent=caption
}
function tiles(...items){
 const grid=lineText('','tiles')
 for(const [label,value,id] of items){
  const cell=lineText('','tile',grid)
  if(id!==undefined)cell.append(stamp(id))
  const copy=lineText(label,'',cell)
  lineText(value,'number',copy)
 }
}
function gauge(title,value,max=100){
 const row=lineText(title,'band')
 const n=document.createElement('b');n.textContent=value+' / '+max;row.append(n)
 const bar=lineText('','gauge')
 bar.style.setProperty('--level',value/max*100+'%')
}
function actionRow(id,label,detail,fn,parent=$('article')){
 const b=button('',fn,'work',parent)
 b.append(stamp(id))
 const text=lineText(label,'',b)
 lineText(detail,'detail',text)
 return b
}
function stats({returnTo=office}={}){
 const again=()=>stats({returnTo})
 const v=town()
 boxMenu('Состояние',current.village+' · День '+(daysDone(current.clock)+1),0,returnTo)
 $('.mast .stamp').replaceWith(armsIcon(current.arms??0))
 $('article').refresh=again
 tiles(['Жители',population(v),'people'],['Дома',objects.filter(o=>o.t===1&&!o.building&&o.store===undefined&&o.parcel?.kind!==5).length,1],['Казна',v.cash,'chest'],['В штате',workers(v).length+(v.district?.master>=0?1:0)+(v.service?.filter(p=>p?.id>=0).length??0),3])
 const estimate=nextWeek()
 if(estimate.miss||v.cash<=30||v.finance.relief)actionRow('purse',estimate.miss?'Риск невыплаты':'Малая казна','Проверить бюджет',treasuryView)
 gauge('Доверие жителей',v.trust)
 actionRow('people','Доверие через неделю · '+estimate.trust+' / 100','Прогноз по дням и влияние сборов',()=>trustView(again))
 healthLink()
 growthLink()
 landLink()
 familyLink()
 foodSummary(v)
 actionRow(3,'Лесопилка',v.mill!==1?'Остановлена':patient(v,3)?'Больничный':duty(v,3)==='rest'?'Выходной':workers(v).includes(3)?'Работает':'Нужна ставка от 20',()=>v.mill===1?facilityView('mill',stats):project('mill'))
 actionRow('bridge','Мост',v.bridge===1?'Открыт · торговать':'Разрушен · нужен ремонт',()=>v.bridge===1?warehouse():project('bridge'))
 button('Амбар и торговля',warehouse,'primary')
 const row=lineText('','row')
 button('Зарплаты',manage,'',row);button('Журнал',()=>ledger(stats),'',row)
 button('К деревне',leaveTown,'plain')
}
function execute(k,back){
 if(!transact(town(),k)){note('Условия изменились. Проверь запасы и казну.');back();return}
 if(k==='send')town().finance.departure=(current.clock.elapsed%DAY)/DAY
 updateTown();persist();draw();back()
}
function rationCount(n){
 const unit=n%10===1&&n%100!==11?'рацион':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'рациона':'рационов'
 return n+' '+unit
}
function foodDays(amount){
 const days=Math.floor(amount/population(town()))
 if(!amount)return 'Запас исчерпан'
 if(!days)return 'Меньше суток'
 const suffix=days%10===1&&days%100!==11?'день':[2,3,4].includes(days%10)&&![12,13,14].includes(days%100)?'дня':'дней'
 return 'На '+days+' '+suffix
}
function foodSummary(v){
 const card=lineText('','provisions')
 const top=lineText('','craftHead',card)
 top.append(stamp('meal'))
 const title=lineText(foodDays(v.food),'craftTitle',top)
 const rest=v.food%population(town())
 if(v.food>population(town())&&rest)lineText('И ещё '+rationCount(rest),'caption',title)
 lineText('Всего '+rationCount(v.food),'caption',title)
 lineText('Без новых поставок и выпуска','caption',title)
 const forecast=JSON.parse(JSON.stringify(v))
 nextDay(forecast,current.marta===-1)
 const net=forecast.food-v.food,eaten=population(v)-forecast.unfed
 const split=lineText('','daily',card)
 for(const [text,num] of [['Поступит','+'+(net+eaten)],['Съедят','−'+eaten],['Итог за день',(net>0?'+':'')+net]]){
  const cell=lineText(text,'',split)
  lineText(num,text==='Итог за день'&&net<0?'warn':'number',cell)
 }
 lineText('По 1 рациону на жителя в день','caption',card)
 if(forecast.unfed)lineText('Завтра не хватит еды для '+forecast.unfed+' жителей.','warn',card)
 if(v.unfed)lineText('Сегодня без еды · '+v.unfed,'warn',card)
}
function warehouse(){
 const v=town()
 boxMenu('Амбар','Казна · '+v.cash+' мон.',5)
 financeTabs(0)
 $('article').refresh=warehouse
 foodSummary(v)
 button('Купить еду на 3 дня · '+mealCost(v)+' мон.',()=>execute('food',warehouse),'primary').disabled=v.cash<mealCost(v)
 lineText(population(v)+' чел. × 3 дня · '+rationCount(population(v)*3),'caption localBuy')
 inventoryGrid(v)
 actionRow('sack','Местный рынок',v.bridge!==1&&v.boards<12?'До ремонта моста нужно досок · '+(12-v.boards):'Еда и доски в нужном количестве',()=>localMarket(warehouse))
 if(v.mill===1)facilityRow('mill',warehouse)
 lineText(v.finance.caravan?'Текущая поставка':'Обмен · Каменный Лог','band')
 if(v.finance.caravan||v.order)shipmentInfo(warehouse)
 else deliveryReceipt()
 if(v.bridge===1)actionRow('bridge','Переправа','Показать мост на карте',locateCrossing)
 if(v.bridge!==1)actionRow('bridge','Проект моста','Откроет торговый путь',()=>project('bridge'))
 else if(!v.order&&!v.finance.caravan)button('12 зерна → 6 руды за 2 дня',()=>execute('send',warehouse),'primary').disabled=v.grain<12
 if(v.bridge===1)mineLink(warehouse)
 if(v.ore>=6)button('Продать 6 руды короне · +42',()=>execute('sell',warehouse))
 button('К состоянию',stats);button('К деревне',leaveTown,'plain')
}
const worksArt={mill:3,bridge:'bridge',fields:'fields'}
function rota(v,id,parent){
 const row=lineText('','rota',parent)
 lineText(villagers[id][0],'staffName',row)
 for(let day=1;day<=7;day++){
  const rest=restDays[id][0]===day||v.wage===25&&restDays[id][1]===day
  const cell=lineText(rest?'×':day,'shift'+(rest?' free':''),row)
  cell.setAttribute('aria-label','День '+day+(rest?' · выходной':' · смена'))
 }
}
function manage(candidate){
 const v=town(),target=v.work.pending??v.wage
 const wage=[15,20,25].includes(candidate)?candidate:target
 const preview=wage!==target,policy={...v,wage}
 const now=weekOutput(v,v.wage),plan=wage===v.wage?now:weekOutput(v,wage)
 boxMenu('Зарплаты','Казна · '+v.cash+' мон.', 'chest',economy)
 $('article').refresh=()=>manage(wage)
 financeTabs(1)
 button('Оклады госслужбы',civilList)
 lineText('Ставка · '+v.wage+' мон. за неделю','band')
 const row=lineText('','row rates')
 for(const [rate,tag] of [[15,'Экономия'],[20,'Обычная'],[25,'Усиленная']]){
  const b=button(String(rate),()=>manage(rate),wage===rate?'primary':'',row)
  b.setAttribute('aria-pressed',wage===rate)
  lineText(tag,'tag',b)
 }
 const card=lineText('','provisions shiftPlan')
 const delay=v.days%7?7-v.days%7:0
 lineText(wage===25?'5 смен · 2 выходных':'6 смен · 1 выходной','band',card)
 if(wage!==v.wage&&delay)lineText('Ставка '+wage+' через '+delay+' дн.','good',card)
 const split=lineText('','daily',card)
 for(const [key,label,art] of [['food','Рационы','meal'],['grain','Зерно','sack'],['boards','Доски','boards']]){
  const cell=lineText('','',split)
  cell.append(stamp(art),document.createElement('br'),label)
  lineText(plan[key]!==now[key]?now[key]+' → '+plan[key]:String(plan[key]),'number',cell)
 }
 lineText('За полную неделю · '+(now.bill!==plan.bill?now.bill+' → ':'')+plan.bill+' мон.','balance',card)
 if(wage===15)lineText('Только Элара. Урожай за смену ниже нормы.','warn',card)
 if(v.work.unpaid)lineText('После невыплаты допвыработка приостановлена до расчёта.','warn',card)
 if(preview){
  for(const id of workers(policy))rota(policy,id,card)
  lineText('× — оплачиваемый выходной','caption',card)
  const confirm=lineText('','row',card)
  button('Отмена',()=>manage(),'',confirm)
  button(v.work.pending&&wage===v.wage?'Снять указ':'Применить',()=>{
   setRate(v,wage);persist();manage()
  },'primary',confirm)
  footer()
  return
 }
 const info=document.createElement('details')
 info.innerHTML='<summary>График · день '+(v.days%7+1)+' из 7</summary>'
 $('article').append(info)
 for(const id of workers(v))rota(v,id,info)
 lineText('× — оплачиваемый выходной. В этот день работник ничего не производит.','hint',info)
 lineText('Через '+(7-v.days%7)+' дн. выплата '+payroll(v).bill+' мон. График меняется в начале недели. Цеха оплачиваются отдельно.','hint',info)
 if(v.work.pending)button('Отменить смену ставки',()=>{setRate(v,v.wage);persist();manage()},'',info)
 footer()
}
function territories(){
 const v=town()
 boxMenu('Земли',current.village,1)
 button('Строительство',construction,'primary')
 button('Государственные здания',civilList,'primary')
 button('Образование',schools)
 $('article').refresh=territories
 growthLink()
 landLink()
 button('Дома и доходы',estateList)
 lineText('Работы в деревне','band')
 if(owned>=0)facilityRow('well',territories)
 if(owned<0)lineText('Сначала построй свой дом.')
 else for(const [k,p] of Object.entries(projects)){
  if(k==='fields'&&v.fields===1){actionRow('fields','Пшеничные поля','Второй посев · узнать урожай',()=>fieldView(territories));continue}
  if(k==='mill'&&v.mill===1){facilityRow(k,territories);continue}
  const benefit={fields:'Больше еды и зерно',mill:'Доски для строек',bridge:'Торговля · 12 досок'}
  actionRow(worksArt[k],p.title,v[k]===1?'Готово':p.cost+' мон. · '+benefit[k],()=>project(k)).disabled=v[k]===1
 }
 button('Амбар и торговля',warehouse,'primary')
 button('К деревне',leaveTown,'plain')
}
// The same sheet supplies a full audience and the corresponding face in the queue.
const seats={13:0,3:1,6:2,4:3}
function visitor(i,thumb=false){
 const el=document.createElement('div')
 el.className=thumb?'cameo':'scene'
 el.setAttribute('role','img');el.setAttribute('aria-label',villagers[i][0])
 if(i===9){
  if(!thumb){const img=new Image();img.src='healer.png';img.alt='Сильвэн';return img}
  el.style.backgroundImage='url(healer.png)';el.style.backgroundSize='320% auto';el.style.backgroundPosition='50% 12%'
  return el
 }
 if(i===0&&!thumb){const img=new Image();img.src='marta.png?v=002b';img.alt='Эйлин';return img}
 if(i===0)el.style.backgroundImage='url(marta.png?v=002b)'
 else{
  const slot=seats[i]
  el.style.backgroundPosition=thumb?
   (slot%2?79:21)+'% '+(slot>1?68:3)+'%':
   (slot%2?99.3:0.7)+'% '+(slot>1?99.3:0.7)+'%'
 }
 return el
}
function receive(i,subject,speech,again){
 view('','<div class="paper"><small></small><h2></h2><p></p></div>','court')
 $('article').prepend(visitor(i))
 const paper=$('.paper')
 $('.paper small').textContent='Приём старосты · '+job(i)
 $('.paper h2').textContent=villagers[i][0]
 $('.paper p').textContent='«'+speech+'»'
 const row=lineText('','row',paper)
 button('Репутация '+town().people[i].rank+' ›',()=>resident(i,again),'bio',row)
 lineText('Казна · '+town().cash,'balance',row)
 lineText(subject,'terms',paper)
 return paper
}
function project(k){
 const v=town(),p=projects[k],blocked=k==='bridge'&&v.boards<12
 if(owned<0||v[k]===1){territories();return}
 const speech={
  fields:'Дайте нам семена для второго посева. И в амбаре будет хлеб, и на обмен останется.',
  mill:'На лесопилке треснула ось. Купите новую, а я возьмусь за работу за 20 монет в неделю.',
  bridge:'Дайте мне доски и деньги на ремонт. Откроем дорогу к рудникам Каменного Лога!'
 }
 const terms={
  fields:'При ставке 20 за смену получим ещё 6 рационов и 2 мешка зерна.',
  mill:(v.wage===25&&!v.work.unpaid?'2 бревна → '+(7+facilityLevel(v,'mill'))+' досок. Заготовка 8 брёвен за день.':'2 бревна → '+(5+facilityLevel(v,'mill'))+' досок за смену. Заготовка 6 брёвен занимает день.')+(v.wage<20?' Подними ставку до 20.':''),
  bridge:'Доски · '+v.boards+' из 12  ·  Зерно в обмен на руду'
 }
 const paper=receive(p.id,terms[k],speech[k],()=>project(k))
 if(blocked)button('Открыть амбар',warehouse,'',paper)
 if(v.cash<p.cost)lineText('Не хватает монет.','warn',paper)
 button('Утвердить · '+p.cost+' мон.',()=>execute(k,stats),'seal',paper).disabled=blocked||v.cash<p.cost
 const row=lineText('','row',paper)
 button(v[k]===0?'Отложить':'К землям',v[k]===0?inbox:territories,'',row)
 if(v[k]===0)button('Отказать (−2 доверия)',()=>{
  if(v[k]!==0)return
  v[k]=2;v.trust=Math.max(0,v.trust-2);record(v,'Отказ · '+p.title);persist();refreshInbox();inbox()
 },'',row).title='Доверие снизится на 2'
}
function face(i){
 if(i===0||i===9||i in seats)return visitor(i,true)
 return portrait({...defaults,sex:+[2,4,6,8,9,11,15,17,18,21].includes(i),style:(i*5)%3,hair:i%4,skin:(i+1)%3,coat:(i*3)%4})
}
function job(i){
 if(town().district?.master===i)return 'Мастер артели'
 const post=town().service?.findIndex(p=>p?.id===i)
 if(post>=0)return services[post].role
 const child=villagers[i][4]
 return child===undefined?villagers[i][2]:census(daysDone(current.clock))[child][1]
}
function roster(family=-1){
 boxMenu('Население','Жителей · '+population(town())+' · Семей · '+households(town()),0,family<0?office:budgets)
 $('article').classList.add('population')
 if(family<0){
  button('Дома и доходы',estateList,'primary')
  button("Семейные бюджеты",budgets)
  button('К деревне',leaveTown,'plain')
 }else{homeSummary(family);$('article').refresh=()=>roster(family)}
 families.slice(0,households(town())).forEach((f,j)=>{
  if(family!==-1&&j!==family)return
  lineText(f+" · "+town().funds[j]+" мон.","band")
  villagers.slice(0,population(town())).forEach(([name,id],i)=>{
   if(id!==j)return
   const b=button(name+' · '+(patient(town(),i)?'Больничный':job(i)),()=>resident(i,()=>roster(j)),'entry')
   b.prepend(face(i))
  })
 })
 if(family>=0)button('Все семьи',()=>roster())
 button('К деревне',leaveTown,'plain')
}
function resident(i,back=()=>roster()){
 const v=town(),p=v.people[i], [name,f,,trait]=villagers[i]
 boxMenu(name,families[f]+' · '+job(i),0,back)
 $(".mast .stamp").replaceWith(face(i))
 lineText(trait,"hint")
 const ill=patient(v,i)
 if(ill)actionRow('medicine',ailments[ill.type],'До выздоровления '+ill.left+' дн.',healthView)
 if(i===9)healthLink()
 if(schoolAge(i,v.days))lineText(schoolChoice(v,i),'band')
 if(i===18||i===20)lineText((i===18?'Сады · +3 рациона':'Лес · +1 бревно')+' в день без болезни','good')
 gauge("Навык",p.skill,5)
 if(i===13){
  lineText(['Нет упряжи','Долг общине · '+v.debt,'Арендует упряжь общины','В помощи отказано'][v.driver])
  if(!v.driver&&owned>=0)button('Прошение возчика',driverRequest)
 }
 gauge("Репутация",p.rank)
 tiles(["Лично",p.money,"purse"],["Семья",v.funds[f],"chest"])
 if(p.spent)lineText('Личные покупки за прошлую неделю · −'+p.spent+' мон. Житель оставляет 12 монет и тратит шестую часть остатка.','hint')
 if(crew.includes(i)&&workers(v).includes(i)){
  $('article').refresh=()=>resident(i,back)
  lineText('Неделя · день '+(v.days%7+1)+' из 7','band')
  rota(v,i,$('article'))
  lineText('× — оплачиваемый выходной','caption')
 }
 const post=v.service?.findIndex(q=>q?.id===i)
 if(post>=0)button(services[post].name+' · '+salary(v,i)+' мон./нед.',()=>civilView(post))
 else if(v.district?.master===i)button('Артель · '+salary(v,i)+' мон./нед.',()=>siteDetails(siteOf(v,5)))
 else lineText(workers(v).includes(i)?'Ближайшая выплата · '+payroll(v).pay[crew.indexOf(i)]+' мон. Семье достанется '+Math.round(payroll(v).pay[crew.indexOf(i)]*.7)+' мон.':([11,3].includes(i)&&v.wage<20?'Не принимает ставку ниже 20.':'Вне штата общины.'),'hint')
 const cases=petitions().filter(item=>caseOwner(item)===i)
 if(cases.length)button('Обращения · '+cases.length,()=>caseList(i,()=>resident(i,back)))
 button('Семья и бюджет',()=>roster(f))
 button('Показать дом',()=>{
  const [x,y]=residentHome(i);leaveTown();X=x;Y=y-28;z=1.6;draw()
 },'primary')
 button('Назад',back,'plain')
}
$('#roster').onclick=()=>roster()
function driverRequest(){
 const v=town()
 if(v.driver){inbox();return}
 const paper=receive(13,(v.bridge===1?'Мост открыт.':'До ремонта моста дохода нет.')+' Перевозки принесут 8 монет в неделю.',
  'Упряжь порвалась. Одолжите на новую? Верну с первых рейсов, даю слово.',driverRequest)
 lineText('Алкогольная зависимость','warn',paper)
 function resolve(choice){
  if(!helpDriver(v,choice))return
  updateTown();persist();inbox()
 }
 button('Заём 12 · по 4 в неделю',()=>resolve(1),'seal',paper).disabled=v.cash<12
 button('Купить за 16 · сдавать за 2 в неделю',()=>resolve(2),'primary',paper).disabled=v.cash<16
 const row=lineText('','row',paper)
 button('Отложить',inbox,'',row)
 button('Отказать',()=>resolve(3),'',row)
}

// Representatives at the hearing. The carpenter speaks for the fisherfolk.
const sponsors=[0,3,6,13,4,6,3]
function facadeFor(j,level){
 return 3*level+[[0,2,1,0,2],[0,1,1,0,2],[0,2,1,0,2]][level][j%5]
}
function model(j,level){
 const el=document.createElement('canvas')
 el.width=el.height=144
 el.className='stamp'
 const rect=homeRects[facadeFor(j,level)],h=Math.min(144,144*rect[3]/rect[2]),w=h*rect[2]/rect[3]
 el.getContext('2d').drawImage(dwellings,...rect,(144-w)/2,144-h,w,h)
 return el
}
function progressLabel(j){
 if(!j&&town().moveIn)return 'Переезд через '+(town().moveIn-town().days)+' дн.'
 const a=tenancy(town(),j);if(a)return address(a)+' · '+leaseTypes[a.leases.find(l=>l.j===j).mode]
 const v=town(),p=planFor(v,j)
 if(v.buildUntil[j])return 'Стройка · ещё '+(v.buildUntil[j]-v.days)+' дн.'
 if(!p)return 'Особняк · высший уровень'
 if(v.retry[j]>v.days)return 'Повтор через '+(v.retry[j]-v.days)+' дн.'
 if(!j&&current.marta===-1)return 'Сначала реши вопрос с землёй'
 if(p.pending&&owned>=0)return 'На приёме · нужно досок '+p.boards
 return homeNames[p.level]+' · '+v.funds[j]+' / '+p.goal+' мон.'
}
function estateList(){
 boxMenu('Дома и доходы','Семей · '+households(town())+' · '+town().boards+' досок',1,territories)
 button("Семейные бюджеты",budgets,"primary")
 lineText('Семьи копят на улучшение дома. Монеты за доски поступят в казну.','hint')
 families.slice(0,households(town())).forEach((name,j)=>{
  const b=actionRow(1,name,progressLabel(j),()=>roster(j))
  b.firstChild.replaceWith(model(j,town().homes[j]))
 })
 button('К землям',territories)
 button('К деревне',leaveTown,'plain')
}
function homeSummary(j){
 const v=town(),p=planFor(v,j),work=workshop(v,j)
 $('.mast h2').textContent=families[j]
 const a=tenancy(v,j)
 $('.mast small').textContent=a?address(a):homeNames[v.homes[j]]
 $('.mast .stamp').replaceWith(a?siteIcon(a.kind):model(j,v.homes[j]))
 if(!j&&current.marta>=0&&!a)button(v.moveIn?'Стройка · '+streets[current.marta]:'Дом Эйлин · '+streets[current.marta],firstPlotView)
 if(a)button('Жилищный договор',()=>siteDetails(a),'primary')
 button("Бюджет семьи",()=>familyBook(j))
 lineText(trades[j]+' · за неделю','band')
 tiles(['Заказы','+'+work.gross,'purse'],['Затраты','−'+(work.costs+work.dividend)])
 lineText('От промысла в семью +'+work.net+' мон. Сбор до '+v.finance.tax+' мон. Зарплаты идут отдельно.','hint')
 if(p&&!v.buildUntil[j]){
  gauge('На '+homeNames[p.level+1].toLowerCase(),Math.min(v.funds[j],p.goal),p.goal)
  lineText('Цена '+p.total+' мон. и ещё '+p.reserve+' останется у семьи.','hint')
 }
 if(p?.pending&&owned>=0&&(j!==0||current.marta!==-1))button('На приём · '+p.boards+' досок',()=>buildingRequest(j),'primary')
 else lineText(progressLabel(j),'good')
 button('Дома и доходы',estateList)
}
function buildingRequest(j){
 const v=town(),p=planFor(v,j)
 if(!p?.pending||(!j&&current.marta===-1))return inbox()
 const id=sponsors[j],remaining=v.boards-p.boards
 const paper=receive(id,homeNames[p.level+1]+' · '+p.days+' дн. · доверие +2',
  (j>=4?'Семья '+families[j]+' просит помочь с перестройкой дома.':'Мы из семьи '+families[j]+'. Хотим перестроить дом.')+' Продашь нам '+p.boards+' досок?',()=>buildingRequest(j))
 const pair=lineText('','models',paper)
 pair.append(model(j,p.level),'➜',model(j,p.level+1))
 lineText('Семья заплатит '+p.total+' мон. Из них '+p.materials+' в казну и '+p.labor+' мастеру.','balance',paper)
 lineText(remaining<0?'Не хватает досок · '+(-remaining):'Доски · '+v.boards+' → '+remaining+(v.bridge!==1&&remaining<12?' · на мост нужно 12':''),remaining<0||v.bridge!==1&&remaining<12?'warn':'good',paper)
 function decide(yes){
  if(!permit(v,j,p.level,yes)){note('Условия стройки изменились.');inbox();return}
  updateTown();persist()
  if(!yes)return inbox()
  leaveTown();[X,Y]=residentHome(owners[j]);Y-=30;z=1.65;draw()
 }
 if(remaining<0)button('К лесопилке',()=>v.mill===1?manage():project('mill'),'',paper)
 else button('Разрешить стройку',()=>decide(true),'seal',paper)
 const row=lineText('','row',paper)
 button('Отложить',inbox,'',row)
 button('Отказ на 14 дн.',()=>decide(false),'',row)
}

function updateOutlook(){
 const b=$('#outlook')
 b.hidden=owned<0||!current?.town
 if(b.hidden)return
 const id=current.arms??0
 if(b.dataset.arms!==String(id)){
  b.querySelector('canvas')?.remove()
  b.prepend(armsIcon(id));b.dataset.arms=id
 }
 const trust=town().trust
 b.querySelector('b').textContent=trust+'%'
 b.setAttribute('aria-label','Состояние деревни · доверие '+trust+'%')
}
$('#outlook').onclick=()=>stats({returnTo:leaveTown})
function trustView(back){
 const v=town(),again=()=>trustView(back),base=nextWeek(true)
 boxMenu('Доверие жителей','Прогноз на семь дней','people',back)
 $('article').refresh=again
 gauge('Сегодня',v.trust)
 const graph=lineText('','stockWeek')
 let previous=v.trust
 for(const d of base.days){
  const cell=lineText('','stockDay',graph)
  lineText(String(d.trust),'',cell)
  const track=lineText('','stockTrack',cell)
  lineText('',d.trust<previous?'fall':'',track).style.height=d.trust+'%'
  lineText(d.date.day+'.'+String(d.date.month).padStart(2,'0'),'',cell)
  previous=d.trust
 }
 if(base.hunger)actionRow('meal','Голод через '+base.hunger+' дн.','Проверить еду · доверие −3 за день',()=>stockView('food',again))
 if(base.miss)actionRow('chest','Риск просрочки','Проверить бюджет',()=>treasuryView({returnTo:again}))
 lineText('Как влияет земельный сбор','band')
 lineText('Прогноз на неделю. Галочкой отмечена действующая ставка.','hint')
 const table=document.createElement('table')
 table.className='scenario'
 $('article').append(table)
 function row(items,head=false,active=false){
  const tr=table.insertRow()
  items.forEach((value,i)=>{
   const cell=document.createElement(head||i===0?'th':'td')
   if(head||i===0)cell.scope=head?'col':'row'
   cell.textContent=value
   if(active)cell.className='changed'
   tr.append(cell)
  })
 }
 row(['С семьи','Казна','Доверие'],true)
 for(const tax of [1,2,3]){
  const active=tax===v.finance.tax
  const p=active?base:nextWeek(false,copy=>{copy.finance.tax=tax;return true})
  row([tax+' мон.'+(active?' ✓':''),p.cash,p.trust],false,active)
 }
 lineText('Льгота даёт +1, обычная ставка сохраняет доверие, высокий сбор отнимает 2. Итог также зависит от питания, выплат и решений деревни.','hint')
 button('Налоги и займы',()=>treasuryView({returnTo:again}),'primary')
 footer()
}
