function town(){return current.town}
function leaveTown(){screenBox.hidden=true;panel()}
function lineText(str,kind='line',parent=$('article')){
 const el=document.createElement('div');el.className=kind;el.textContent=str;parent.append(el);return el
}
function stamp(id){
 const c=document.createElement('canvas'),b=c.getContext('2d')
 c.width=c.height=64;c.className='stamp'
 if(typeof id==='number')b.drawImage(atlas,...rects[id],0,0,64,64)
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
function boxMenu(title,caption,id=0){
 view('','<div class="mast"><div><h2></h2><small></small></div></div>','book')
 $('.mast').prepend(stamp(id));$('.mast h2').textContent=title;$('.mast small').textContent=caption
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
function actionRow(id,label,detail,fn){
 const b=button('',fn,'work')
 b.append(stamp(id))
 const text=lineText(label,'',b)
 lineText(detail,'detail',text)
 return b
}
function stats(){
 const v=town(),net=foodRate(v)-18
 boxMenu('Состояние',current.village+' · День '+(daysDone(current.clock)+1))
 tiles(['Жители',18,'people'],['Дома',5+(owned>=0?1:0)+(current.marta>=0?1:0),1],['Казна',v.cash,'chest'],['В штате',workers(v).length,3])
 gauge('Доверие жителей',v.trust)
 const food=lineText('','ration')
 food.append(stamp(5))
 const desc=lineText('Еда · '+v.food+' порций','',food)
 lineText('Готовим '+foodRate(v)+' · нужно 18 в день','detail',desc)
 lineText(v.unfed?'Не хватило порций · '+v.unfed:net<0?'Запас на '+Math.floor(v.food/-net)+' дн.  (−'+(-net)+' в день)':'Запас растёт на '+net+' в день',net<0?'warn':'good',desc)
 actionRow(3,'Лесопилка',v.mill!==1?'Остановлена':workers(v).includes(3)?'Работает':'Нужна ставка от 20',()=>v.mill===1?manage():project('mill'))
 actionRow('bridge','Мост',v.bridge===1?'Открыт · торговать':'Разрушен · нужен ремонт',()=>v.bridge===1?warehouse():project('bridge'))
 button('Амбар и торговля',warehouse,'primary')
 const row=lineText('','row')
 button('Управление',manage,'',row);button('Журнал',ledger,'',row)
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
 boxMenu('Амбар','Казна · '+v.cash+' мон.',5)
 lineText('Продовольствие','band')
 tiles(['Порции',v.food,5],['Зерно',v.grain,'fields'])
 lineText('Готовим '+foodRate(v)+' порций, нужно 18 в день. Новые посевы дают зерно для обмена.','hint')
 lineText('Материалы','band')
 tiles(['Брёвна',v.logs,3],['Доски',v.boards],['Медная руда',v.ore,8])
 lineText('Местный рынок','band')
 button('Купить 54 порции · 30 мон.',()=>execute('food',warehouse)).disabled=v.cash<30
 if(v.bridge!==1&&v.boards<12)button('Купить 12 досок · 72 мон.',()=>execute('boards',warehouse)).disabled=v.cash<72
 lineText('Караван · Каменный Лог','band')
 if(v.bridge!==1)actionRow('bridge','Проект моста','Откроет торговый путь',()=>project('bridge'))
 else if(v.order)lineText('Караван в пути · до поставки руды '+v.order+' дн.')
 else button('12 зерна → 6 руды за 2 дня',()=>execute('send',warehouse),'primary').disabled=v.grain<12
 if(v.ore>=6)button('Продать 6 руды короне · +42',()=>execute('sell',warehouse))
 button('К состоянию',stats);button('К деревне',leaveTown,'plain')
}
const worksArt={mill:3,bridge:'bridge',fields:'fields'}
function manage(){
 const v=town(),bill=workers(v).length*v.wage
 boxMenu('Управление','Казна · '+v.cash+' мон.', 'chest')
 lineText('Ставка за неделю · в монетах','band')
 const row=lineText('','row rates')
 for(const [wage,tag] of [[15,'Экономия'],[20,'Советуем'],[25,'Щедро']]){
  const b=button(String(wage),()=>{
   if(wage!==v.wage){v.wage=wage;record(v,'Новая ставка · '+wage);persist();manage()}
  },v.wage===wage?'primary':'',row)
  b.setAttribute('aria-pressed',wage===v.wage)
  lineText(tag,'tag',b)
 }
 tiles(['Работники',workers(v).length,'people'],['Через '+(7-v.days%7)+' дн.','−'+bill,'purse'])
 lineText(v.wage===15?'Останется только земледелец.':v.wage===20?'Все доступные работники согласны.':'Каждый получает на 5 монет больше нормы.',v.wage===15?'warn':'good')
 const details=document.createElement('details')
 details.innerHTML='<summary>Земельный сбор и риск невыплаты</summary>До 2 монет с семьи в неделю. Если на зарплаты не хватит денег, работники пропустят выплату, а доверие упадёт на 5.'
 $('article').append(details)
 lineText('Работы в деревне','band')
 if(owned<0)lineText('Сначала построй свой дом.')
 else for(const [k,p] of Object.entries(projects)){
  const benefit={fields:'+6 порций в день',mill:'4 доски за смену',bridge:'Торговля · 12 досок'}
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
 if(owned<0||v[k]===1){manage();return}
 const speech={
  fields:'Дайте нам семена для второго посева. И в амбаре будет хлеб, и на обмен останется.',
  mill:'На лесопилке треснула ось. Купите новую, а я возьмусь за работу за 20 монет в неделю.',
  bridge:'Дайте мне доски и деньги на ремонт. Откроем дорогу к рудникам Каменного Лога!'
 }
 const terms={
  fields:'+6 порций и +2 мешка зерна в день',
  mill:'2 бревна → 4 доски за смену. Заготовка 6 брёвен занимает день.'+(v.wage<20?' Подними ставку до 20.':''),
  bridge:'Доски · '+v.boards+' из 12  ·  Зерно в обмен на руду'
 }
 const paper=receive(p.id,terms[k],speech[k],()=>project(k))
 if(blocked)button('Открыть амбар',warehouse,'',paper)
 if(v.cash<p.cost)lineText('Не хватает монет.','warn',paper)
 button('Утвердить · '+p.cost+' мон.',()=>execute(k,stats),'seal',paper).disabled=blocked||v.cash<p.cost
 const row=lineText('','row',paper)
 button(v[k]===0?'Отложить':'К управлению',v[k]===0?inbox:manage,'',row)
 if(v[k]===0)button('Отказать (−2 доверия)',()=>{
  if(v[k]!==0)return
  v[k]=2;v.trust=Math.max(0,v.trust-2);record(v,'Отказ · '+p.title);persist();refreshInbox();inbox()
 },'',row).title='Доверие снизится на 2'
}
function face(i){
 if(i===0||i in seats)return visitor(i,true)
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
  lineText(f+" · "+town().funds[j]+" мон.","band")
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
 $(".mast .stamp").replaceWith(face(i))
 lineText(trait,"hint")
 gauge("Навык",p.skill,5)
 if(i===13){
  lineText(['Нет упряжи','Долг общине · '+v.debt,'Арендует упряжь общины','В помощи отказано'][v.driver])
  if(!v.driver&&owned>=0)button('Прошение возчика',driverRequest)
 }
 gauge("Репутация",p.rank)
 tiles(["Лично",p.money,"purse"],["Семья",v.funds[f],"chest"])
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
