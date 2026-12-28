function saveName(g){return (g.testCopy===true?'Тест · ':'')+g.village}

function openTests(g){
 if(g.testCopy===true){activate(g);testPanel();return}
 view('Читы для тестов','<p>Создать отдельную копию деревни? Читы действуют только в ней. Исходная партия останется в «Сохранениях».</p>')
 button('Создать копию',()=>{
  const copy=JSON.parse(JSON.stringify(g))
  copy.testCopy=true
  activate(copy)
  testPanel()
 },'primary')
 button('Назад',mainMenu,'plain')
}

function runCheat(label,apply){
 if(current.testCopy!==true)return
 const scroll=screenBox.scrollTop
 const copy=JSON.parse(JSON.stringify(current))
 apply(copy.town,copy.clock)
 record(copy.town,'Тест · '+label)
 if(!valid(copy)){note('Достигнут предел сохранения. Изменения отменены.');return}
 current.town=copy.town
 current.clock=copy.clock
 persist();updateTown();clockLabel(current.clock);draw()
 testPanel();screenBox.scrollTop=scroll
}

function testPanel(){
 if(current.testCopy!==true)return
 const v=town(),t=current.clock
 boxMenu('Читы','Тест · День '+(v.days+1),'tools')
 $('article').refresh=testPanel
 button('К деревне',leaveTown,'primary')
 lineText('Пропустить дни','band')
 const row=lineText('','row')
 for(const n of [1,7,30])button('+'+n,()=>runCheat('Пропущено дней · '+n,(a,c)=>{
  for(let i=0;i<n;i++){
   advance(c,c.at,false,1)
   nextDay(a,current.marta===-1,c.crown,c)
  }
 }),'',row)
 lineText('Еда, зарплаты и события учитываются даже на паузе.','hint')
 const count=activeWorks(v).length
 actionRow(1,'Завершить стройки',count?'Строек · '+count:'Нет одобренных строек',()=>runCheat('Завершены стройки',finishTestWorks)).disabled=!count
 lineText('Пополнить запасы','band')
 for(const [icon,label,amount,key,target] of [
  ['purse','Казна',1000,'cash'],['purse','Кошелёк',100,'wallet','clock'],
  ['meal','Рационы',500,'food'],['sack','Зерно',100,'grain'],
  ['boards','Доски',100,'boards'],[3,'Брёвна',100,'logs'],
  [8,'Руда',50,'ore'],['tools','Инструменты',20,'tools','finance']
 ]){
  const source=(a,c)=>target==='clock'?c:target?a[target]:a
  const title=label+' +'+amount
  actionRow(icon,title,'Сейчас · '+source(v,t)[key],()=>runCheat(title,(a,c)=>source(a,c)[key]+=amount))
 }
 actionRow(1,'Нужда в Мерроу',v.accounts[4].last?'4 мон. и сброс займа':'Сначала пропусти неделю',()=>runCheat('Мерроу · 4 мон.',a=>{a.funds[4]=4;a.accounts[4].debt=0;a.accounts[4].again=0;a.accounts[4].result=0})).disabled=!v.accounts[4].last
 actionRow(1,'Семьям по 100 мон.','Для проверки прошений',()=>runCheat('По 100 мон. семьям',a=>a.funds=a.funds.map(x=>x+100)))
 actionRow('medicine','Лекарства и травы','До 12 каждого вида',()=>runCheat('Аптека пополнена',a=>{a.health.medicine=a.health.herbs=12}))
 actionRow('clinic','Вылечить жителей','Болеют · '+v.health.patients.length,()=>runCheat('Жители вылечены',a=>{
  a.health.recovered+=a.health.patients.length
  a.health.patients=[]
 })).disabled=!v.health.patients.length
 button('Доверие до 100',()=>runCheat('Доверие 100',a=>a.trust=100)).disabled=v.trust===100
 button('К деревне',leaveTown,'primary')
 button('Сохранения',()=>{stopTime();library()},'plain')
}

// Never run a whole day for this shortcut. Payments and health timers stay put.
function finishTestWorks(v){
 finishHomes(v,true)
 finishFacilities(v,true)
 finishFounder(v,true)
 if(v.moveIn){v.moveIn=0;record(v,'Фэрроу · семья Эйлин переехала в новый дом')}
 for(const p of v.land.parcels)p.until=0
 if(v.growth.site>=0){v.growth.until=v.days;arrivalDay(v)}
 for(const a of v.district?.sites??[]){
  if(a.ready<=v.days)continue
  a.ready=v.days
  finishSite(v,a)
 }
 for(const p of [...(v.service??[]),v.academy])if(p?.ready>v.days)p.ready=v.days
}
