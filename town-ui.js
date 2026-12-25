function town(){return current.town}
function leaveTown(){screenBox.hidden=true;panel()}
function lineText(str,kind='line'){
 const el=document.createElement('div');el.className=kind;el.textContent=str;$('article').append(el)
}
function boxMenu(title,caption){
 view(title,'<small></small>');$('article small').textContent=caption
}
function stats(){
 const v=town(),net=foodRate(v)-18
 boxMenu('Состояние',current.village+' · День '+(daysDone(current.clock)+1))
 lineText('Доверие '+v.trust+' / 100 · В штате '+workers(v).length)
 lineText('Еда · '+v.food+' порций  ('+(net>=0?'+':'')+net+' в день)')
 lineText(v.unfed?'Сегодня не хватило '+v.unfed+' порций.':net<0?'До нехватки еды '+Math.floor(v.food/-net)+' полных дней.':'Ежедневный рацион обеспечен.','hint')
 lineText('Дома · '+(5+(owned>=0?1:0)+(current.marta>=0?1:0))+'  ·  Жителей 18')
 lineText('Лесопилка · '+(v.mill!==1?'остановлена':workers(v).includes(3)?'работает':'нет рабочего'))
 lineText('Мост · '+(v.bridge===1?'открыт':'разрушен'))
 button('Амбар и торговля',warehouse,'primary')
 button('Управление',manage)
 button('Журнал',ledger)
 button('К деревне',leaveTown,'plain')
}
function ledger(){
 boxMenu('Журнал','Последние 24 операции')
 button('К состоянию',stats,'primary')
 for(const e of town().events)lineText(e)
 button('К деревне',leaveTown,'plain')
}
function execute(k,back){
 if(!transact(town(),k)){note('Условия изменились. Проверь запасы и казну.');back();return}
 updateTown();persist();draw();back()
}
function warehouse(){
 const v=town()
 boxMenu('Амбар','Казна · '+v.cash+' мон.')
 lineText('Еда '+v.food+'  ·  Зерно '+v.grain)
 lineText('Брёвна '+v.logs+'  ·  Доски '+v.boards)
 lineText('Медная руда · '+v.ore)
 lineText('В день готовим '+foodRate(v)+' порций, расходуем 18. Земледельцы дают зерно на обмен после расширения посевов.','hint')
 button('Купить 54 порции · 30 мон.',()=>execute('food',warehouse)).disabled=v.cash<30
 if(v.bridge!==1){
  if(v.boards<12)button('Купить 12 досок · 72 мон.',()=>execute('boards',warehouse)).disabled=v.cash<72
  lineText('Каменный Лог за рекой. Для торговли нужен мост.','hint')
  button('Проект моста',()=>project('bridge'))
 }else if(v.order)lineText('Караван в пути · до поставки руды '+v.order+' дн.')
 else button('12 зерна → 6 руды за 2 дня',()=>execute('send',warehouse),'primary').disabled=v.grain<12
 if(v.ore>=6)button('Продать 6 руды короне · +42',()=>execute('sell',warehouse))
 button('К состоянию',stats);button('К деревне',leaveTown,'plain')
}
function manage(){
 const v=town()
 boxMenu('Управление','Казна · '+v.cash+' мон.')
 lineText('Ставка · '+v.wage+' мон. в неделю')
 lineText('Рекомендуем 20. При 15 останется только земледелец. Повышение до 25 увеличит доход семей и расходы казны.','hint')
 const row=document.createElement('div');row.className='row';$('article').append(row)
 for(const wage of [15,20,25])button(String(wage),()=>{
  if(wage!==v.wage){v.wage=wage;record(v,'Новая ставка · '+wage);persist();manage()}
 },v.wage===wage?'primary':'',row)
 lineText('Ближайшая выплата через '+(7-v.days%7)+' дн. · '+workers(v).length*v.wage+' мон.')
 lineText('Земельный сбор до 2 с семьи в неделю. При нехватке денег выплата пропускается, доверие падает на 5.','hint')
 if(owned<0)lineText('Сначала построй свой дом.')
 else for(const [k,p] of Object.entries(projects))button((v[k]===1?'✓ ':'')+p.title+(v[k]===1?'':' · '+p.cost),()=>project(k)).disabled=v[k]===1
 button('Амбар и торговля',warehouse)
 button('К деревне',leaveTown,'plain')
}
function project(k){
 const v=town(),p=projects[k],blocked=k==='bridge'&&v.boards<12
 if(owned<0||v[k]===1){manage();return}
 boxMenu(p.title,'Прошение · '+villagers[p.id][0])
 $('article').prepend(face(p.id))
 lineText(p.desc,'hint')
 lineText('Казна '+v.cash+' · Расход '+p.cost)
 if(blocked){
  lineText('Доски '+v.boards+' / 12','hint')
  button('Открыть амбар',warehouse)
 }
 if(v.cash<p.cost)lineText('Не хватает монет.','hint')
 button('Утвердить · '+p.cost,()=>execute(k,stats),'primary').disabled=blocked||v.cash<p.cost
 button('Карточка просителя',()=>resident(p.id,()=>project(k)))
 if(v[k]===0)button('Отказать · −2 доверия',()=>{
  if(v[k]!==0)return
  v[k]=2;v.trust=Math.max(0,v.trust-2);record(v,'Отказ · '+p.title);persist();refreshInbox();inbox()
 })
 button('К прошениям',inbox,'plain')
}
function face(i){
 if(i===13)return portrait({...defaults,style:0,hair:2,coat:2})
 if(i===0)return portrait({...defaults,sex:1,style:1,hair:0,coat:1})
 return portrait({...defaults,sex:+[2,4,6,8,9,11,15,17].includes(i),style:(i*5)%3,hair:i%4,skin:(i+1)%3,coat:(i*3)%4})
}
function job(i){
 const child=villagers[i][4]
 return child===undefined?villagers[i][2]:census(daysDone(current.clock))[child][1]
}
function roster(family=-1){
 boxMenu('Население','18 жителей · 5 семей')
 button('К деревне',leaveTown,'primary')
 families.forEach((f,j)=>{
  if(family!==-1&&j!==family)return
  lineText(f+' · '+town().funds[j]+' мон.')
  villagers.forEach(([name,id],i)=>{
   if(id!==j)return
   const b=button(name+' · '+job(i),()=>resident(i,()=>roster(j)),'entry')
   b.prepend(face(i))
  })
 })
 if(family>=0)button('Все семьи',()=>roster())
 button('К деревне',leaveTown,'plain')
}
function resident(i,back=()=>roster()){
 const v=town(),p=v.people[i], [name,f,,trait]=villagers[i]
 boxMenu(name,families[f]+' · '+job(i))
 $('article').prepend(face(i))
 lineText(trait+' · Навык '+p.skill+' / 5')
 if(i===13){
  lineText(['Нет упряжи','Долг общине · '+v.debt,'Арендует упряжь общины','В помощи отказано'][v.driver])
  if(!v.driver&&owned>=0)button('Прошение возчика',driverRequest)
 }
 lineText('Репутация '+p.rank+' / 100')
 lineText('Лично '+p.money+' · У семьи '+v.funds[f])
 lineText(workers(v).includes(i)?'Община платит '+v.wage+' в неделю. В семью идёт '+Math.round(v.wage*.7)+' мон.':([11,3].includes(i)&&v.wage<20?'Не принимает ставку ниже 20.':'Вне штата общины.'),'hint')
 button('Семья и бюджет',()=>roster(f))
 button('Показать дом',()=>{
  const [x,y]=residentHome(i);leaveTown();X=x;Y=y-28;z=1.6;draw()
 },'primary')
 button('Назад',back,'plain')
}
$('#stats').onclick=stats
$('#manage').onclick=manage
$('#roster').onclick=()=>roster()
const rosterIcon=$('#people canvas').cloneNode()
rosterIcon.getContext('2d').drawImage($('#people canvas'),0,0)
$('#roster').append(rosterIcon)
function driverRequest(){
 const v=town()
 if(v.driver){inbox();return}
 boxMenu('Vladi Spididi','Возчик · Прошение')
 $('article').prepend(face(13))
 lineText('«Упряжь порвалась. Дайте взаймы на новую, и я верну деньги из выручки за перевозки».','hint')
 lineText('Репутация '+v.people[13].rank+' · Алкогольная зависимость')
 lineText((v.bridge===1?'Мост открыт.':'Пока мост разрушен, дохода не будет.')+' После открытия заказчики платят 8 монет в неделю.','hint')
 lineText('Казна · '+v.cash)
 function resolve(choice){
  if(!helpDriver(v,choice))return
  updateTown();persist();inbox()
 }
 button('Заём 12 · вернёт по 4 за 3 недели',()=>resolve(1),'primary').disabled=v.cash<12
 button('Купить за 16 · сдавать за 2 в неделю',()=>resolve(2)).disabled=v.cash<16
 button('Отказать',()=>resolve(3))
 button('Отложить',inbox,'plain')
}
