// A miniature of the same crossing on the night of the watch and on collection day.
function trailPicture(day){
 const picture=document.createElement('canvas')
 picture.width=176;picture.height=54;picture.className='trailArt'
 picture.setAttribute('role','img')
 picture.setAttribute('aria-label',day?'Королевский штандарт на мосту под утренним солнцем':'Гоблины за рекой у моста в лунном свете')
 const c=picture.getContext('2d')
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const disk=(x,y,r,color)=>{
  for(let i=-r;i<=r;i++){
   const k=Math.round(Math.sqrt(r*r-i*i))
   rect(x-k,y+i,2*k+1,1,color)
  }
 }
 const ink='#1c192a',tree=day?'#264936':'#161e39',light=day?'#fff5b2':'#ffb341'
 const sky=day?['#6eb6ce','#95d2da','#ffc88c','#fca766']:['#171b45','#2c396a','#56558b','#956087']
 sky.forEach((s,i)=>rect(0,i*7,176,7,s))
 if(!day)for(let i=0;i<32;i++)rect((i*73)%176,(i*i+3*i)%19,1,1,'#ffecb9')
 disk(120,12,8,day?'#ffde87':'#7182ae')
 disk(120,12,6,'#fff5ce')
 for(const x of [18,62,132]){
  rect(x,10,19,1,day?'#feefd6':'#465486');rect(x+5,9,10,1,day?'#feefd6':'#465486')
 }
 for(let x=0;x<176;x++){
  const h=4+Math.floor(4*Math.sin(x/11)+4*Math.abs(Math.cos(x/8)))
  rect(x,26-h,1,h+3,day?'#748a72':'#373358')
 }
 // Keep with crenellations.
 for(const x of [43,51,59]){
  const y=x===51?6:11
  rect(x,y,7,21,ink);rect(x+1,y+1,5,20,day?'#9b795a':'#45425c')
  for(let i=0;i<3;i++)rect(x+3*i,y-2,1,3,ink)
  for(const i of [2,4])rect(x+i,y+3,1,2,light)
 }
 rect(54,0,1,6,ink);rect(55,0,7,3,'#b13229')
 function pine(x,y,h,color){
  rect(x,y-h,1,h,color)
  for(let i=2;i<h;i++){
   const w=Math.floor(i*.29)-(i%5===0?1:0)
   if(w>0)rect(x-w,y-h+i,2*w+1,1,color)
  }
 }
 for(let i=0;i<47;i++)pine(i*4,28,5+i*17%11,tree)
 rect(0,27,176,27,day?'#34818c':'#283a61')
 for(let i=0;i<80;i++)rect(i*71%176,28+(i*19%25),i%7+2,1,day?'#65b4ae':'#405582')
 for(let i=0;i<9;i++)rect(116+(i*5%7),28+i*3,2+i%6,1,day?'#f9d187':'#8586b7')
 for(let i=0;i<15;i++){
  const w=60-i*2
  rect(0,39+i,w,1,i<3?(day?'#a1ad55':'#464669'):tree)
  rect(176-w,39+i,w,1,i<3?(day?'#a1ad55':'#464669'):tree)
 }
 for(const x of [3,12,160,169,174])pine(x,46,26+x%12,tree)
 rect(38,36,16,5,tree);rect(122,36,16,5,tree)
 for(let i=0;i<8;i++){
  const x=48+10*i
  rect(x,36,3,10,ink);rect(x+1,37,1,6,'#9b5938')
  rect(x,32,1,6,ink)
 }
 rect(43,36,90,4,ink);rect(43,36,90,2,'#ac6539');rect(43,32,90,1,'#a06948')
 for(const x of [48,127]){
  rect(x,22,2,15,ink);rect(x-1,23,4,2,'#ab6531')
  disk(x+1,21,3,'#d95124');disk(x+1,21,1,'#fff6a1')
  rect(x,18,1,3,light)
 }
 if(day){
  for(const x of [77,91]){
   rect(x,12,2,25,ink);rect(x-2,12,6,2,'#ffdd72')
  }
  rect(76,14,18,16,ink);rect(77,15,16,14,'#ecac47');rect(78,16,14,12,'#952b2f')
  rect(81,21,8,4,light)
  for(let x=81;x<=88;x+=3)rect(x,19,2,3,light)
  for(let i=0;i<6;i++)rect(78+i,28+i,14-2*i,1,'#962f30')
 }else{
  for(const [x,y] of [[22,33],[36,36],[13,42]]){
   rect(x-6,y+3,13,9,ink);rect(x-3,y+4,7,5,'#8e3e32')
   rect(x-8,y-4,17,3,ink);rect(x-5,y-6,11,10,ink)
   rect(x-7,y-3,15,1,'#82a343');rect(x-4,y-5,9,7,'#729845')
   rect(x-3,y-2,7,3,'#28342d');rect(x-2,y-1,2,1,light);rect(x+2,y-1,2,1,light)
   rect(x-2,y+2,5,1,'#adc159');rect(x-1,y+2,1,2,'#fff2c9')
   rect(x+6,y-9,1,21,ink);rect(x+5,y-10,3,4,'#a3bcc6');rect(x+6,y-12,1,3,'#edf6d8')
  }
 }
 $('article').append(picture)
}
const trailTitles=['Гоблины у моста','Дань барону']
function trailCases(list){
 const v=town(),stage=trailStage(v)
 if(stage<0)return
 for(let i=0;i<2;i++){
  if(i*2>stage)break
  const saved=i?v.trail?.tribute:v.trail?.watch
  const task={story:true,chapter:i,id:i?17:12,title:trailTitles[i],pending:!saved,open:()=>trailView(i)}
  if(saved){
   task.result=trailChoices[i][saved.choice].title+' · день '+(saved.day+1)
   list.push(task)
  }else list.unshift(task)
 }
}
function trailLink(){
 const stage=trailStage(town())
 lineText('Дорога к замку','band')
 if(stage<0)lineText('Восстанови мост и дождись первой доставки каравана.','hint')
 else if(stage===1)actionRow('bridge','Дозор у моста','Сборщик прибудет через '+(town().trail.watch.day+3-town().days)+' дн.',()=>trailOutcome(0))
 else if(stage===3)actionRow('chest','Дань уплачена','Вспомнить решения пролога',()=>trailOutcome(1))
 else actionRow(stage?'chest':'bridge',trailTitles[stage/2],'Открыть прошение',()=>trailView(stage/2))
}
function trailCost(a){
 return ({boards:'Доски',grain:'Зерно',cash:'Монеты'})[a.key]+' · нужно '+a.cost
}
function trailTerms(v,a){
 const trust=Math.min(100,Math.max(0,v.trust+a.trust))
 const resource={boards:'Доски',cash:'Казна',grain:'Зерно'}[a.key]
 return (resource?resource+' '+v[a.key]+' → '+(v[a.key]-a.cost):'Без расходов')+' · Доверие '+v.trust+' → '+trust
}
function trailView(i,choice=null){
 const v=town()
 if(trailStage(v)!==i*2)return inbox()
 const back=choice===null?inbox:()=>trailView(i)
 boxMenu(trailTitles[i],i?'Сборщик барона':'Донесение Тарвена',i?'chest':'bridge',back)
 $('article').refresh=()=>trailView(i,choice)
 trailPicture(i)
 const all=trailChoices[i]
 if(choice===null){
  lineText(i?'«Тракт снова открыт. Барон ждёт тридцать монет или восемнадцать мешков зерна. За службу на дороге тоже можно получить зачёт».':'«Купцы заметили следы гоблинов за рекой. Если ночью они подойдут к переправе, кто встретит их у моста?»','trailText')
  const order=all.map((a,k)=>({a,k,blocked:!!trailBlock(v,i,k)}))
  order.sort((x,y)=>Number(x.blocked)-Number(y.blocked))
  order.forEach(({a,k})=>{
   const reason=trailBlock(v,i,k)
   const b=actionRow(a.icon,a.title,reason?(a.key?trailCost(a)+' · '+reason:reason):trailTerms(v,a),()=>trailView(i,k))
   if(reason)b.classList.add('notReady')
  })
  lineText('Выбери вариант, чтобы узнать подробности. Решение может подождать.','hint')
  button('Отложить',inbox,'plain')
  return
 }
 const a=all[choice],reason=trailBlock(v,i,choice)
 lineText(a.title,'band')
 const explanation=i?['Сбор заплатит община из казны. Личные деньги останутся у тебя.','Зерно из амбара отправится барону. Проверь, хватит ли остатка пекарне.','Жителям придётся нести службу на тракте без платы. Доверие снизится, если оно ещё не на нуле.']:
 ['Начальник стражи отправит людей к переправе. Патруль входит в обычное жалованье.','Плотники укрепят ворота у моста. Доски возьмут из амбара.','Соседи по очереди будут дежурить на берегу до рассвета.']
 lineText(explanation[choice],'hint')
 lineText(reason?(a.key?trailCost(a)+' · '+reason:reason):trailTerms(v,a),reason?'warn':'good')
 if(!reason){
  const confirm=button('Подтвердить решение',()=>{
   if(!confirm.isConnected||confirm.disabled)return
   confirm.disabled=true
   if(!settleTrail(v,i,choice))return trailView(i,choice)
   if($('output').classList.contains('calendarNotice'))$('output').hidden=true
   persist();updateTown();trailOutcome(i)
  },'primary')
 }else if(!i&&!choice)button('Сторожевой пост',()=>civilView(1))
 else if(a.key==='cash')button('Открыть казну',treasuryView)
 else button('Открыть амбар',warehouse)
 button('Другие варианты',back,'plain')
}
function trailOutcome(i,back=inbox){
 const v=town(),saved=i?v.trail?.tribute:v.trail?.watch
 if(!saved)return inbox()
 const a=trailChoices[i][saved.choice]
 boxMenu(trailTitles[i],'Решено · день '+(saved.day+1),i?'chest':'bridge',back)
 $('article').refresh=()=>trailOutcome(i,back)
 trailPicture(i)
 lineText(a.title,'band')
 lineText(a.result,'trailText')
 if(i){
  lineText('Пролог завершён. Дань за этот раз зачтена полностью.','good')
  futureLink(()=>trailOutcome(i,back))
  button('Как защитили мост',()=>trailOutcome(0))
 }else trailLink()
 button('Показать переправу',locateCrossing)
 button('К прошениям',inbox,'primary')
}
function locateCrossing(){
 leaveTown();X=0;Y=277;z=Math.min(2.1,W/165,(H-92)/220);draw()
}
function crossingView(back=null){
 const v=town(),stage=trailStage(v)
 boxMenu('Переправа','Путь в Каменный Лог','bridge',back)
 const again=()=>crossingView(back)
 $('article').refresh=again
 if(stage<0)lineText('Мост открыт. Для продолжения пролога дождись первой доставки.','hint')
 else if(stage===0)actionRow('bridge',trailTitles[0],'Тарвен ждёт распоряжений',()=>trailView(0))
 else{
  const c=v.trail.watch.choice
  actionRow('bridge',['Патруль стражи','Укреплённые ворота','Ночной дозор'][c],'Решение от дня '+(v.trail.watch.day+1),()=>trailOutcome(0))
  trailLink()
 }
 lineText('Торговый путь','band')
 if(v.order||v.finance.caravan)shipmentInfo(again)
 else lineText('Караван свободен · доставка за 2 дня','good')
 mineLink(again)
 button('Рынок Каменного Лога',()=>marketView(true),'primary')
 button('Амбар и обмен зерна',warehouse)
 button('К карте',leaveTown,'plain')
}
function paintWatch(story){
 const choice=story.watch.choice
 const ink='#392330',wood='#955028',sun='#ffcf61',red='#af3224'
 function rect(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 ctx.save()
 for(const side of [-1,1]){
  ctx.save();ctx.scale(side,1)
  for(const y of [216,360]){
   if(choice===1){
    for(let i=0;i<3;i++){
     const x=27+i*5,top=y-16-i%2*4
     rect(x,top,6,y-top+2,ink);rect(x+1,top+1,4,y-top,wood)
     rect(x+2,top-3,2,4,ink);rect(x+1,top+1,1,y-top,'#f1af5f')
    }
    rect(26,y-10,17,5,ink);rect(27,y-9,15,2,'#de944d')
   }
   rect(19,y-4,9,7,ink);rect(20,y-3,7,4,wood)
   rect(21,y-15,5,15,ink);rect(22,y-15,2,14,'#dc843e')
   rect(18,y-23,11,11,ink);rect(20,y-22,7,8,'#e4772d')
   rect(22,y-21,3,6,sun);rect(17,y-24,13,2,ink)
   rect(20,y-26,7,2,ink);rect(22,y-28,3,2,sun)
   if(choice===0){
    rect(29,y-15,10,12,ink);rect(30,y-14,8,10,'#7c9fbb')
    rect(31,y-13,6,8,'#18596b');rect(33,y-12,2,7,sun);rect(31,y-10,6,2,sun)
    rect(31,y-3,6,2,ink);rect(32,y-4,4,2,'#b8e3e3')
   }
  }
  if(story.tribute){
   rect(34,176,3,40,ink);rect(35,176,1,39,'#dc8e42')
   rect(33,174,5,4,ink);rect(34,174,3,3,sun)
   rect(36,179,17,14,ink);rect(37,180,15,12,red)
   rect(37,190,15,2,sun);rect(42,185,6,3,sun)
   for(let i=0;i<3;i++)rect(41+i*3,183,2,3,sun)
  }
  ctx.restore()
 }
 ctx.restore()
}

// Post-prologue suggestions are shortcuts. No permanent path selection.
function futureLink(back){
 actionRow('bridge','Что дальше?','Служба короне, торговля или развитие деревни',()=>futureView(back))
}
function futureView(back){
 const v=town(),t=current.clock,again=()=>futureView(back)
 boxMenu('Что дальше?',saveName(current),'bridge',back)
 $('article').refresh=again
 lineText('Занятия можно совмещать.','hint')
 lineText('Служба короне','band')
 if(t.titled)actionRow(0,'Рыцарь короны','Титул получен · открыть профиль',()=>heroView({returnTo:again}))
 else{
  const charter=v.finance.charter!==undefined,count=orderCount(v)
  const goal=charter?3:2,trust=charter?80:70
  if(count<goal){
   const done=v.finance.contract===Math.floor(v.days/14)
   actionRow('sack',done?'Следующая поставка':'Заказ короны','Выполнено · '+count+' из '+goal+(done?' · через '+(14-v.days%14)+' дн.':''),()=>done?orderSchedule(again):commissionView(again))
  }
  if(v.trust<trust)actionRow('people','Доверие · '+v.trust+' из '+trust,'Льготный сбор даёт +1 в неделю. Проверить налоги',()=>treasuryView({returnTo:again}))
  if(charter)knightLink(again)
  else actionRow(0,'Грамота поставщика',charterReady(v)?'Получить у короля':'Надбавка к заказам · +10%',()=>charterView(again))
 }
 lineText('Торговля','band')
 actionRow('purse','Карта края',v.finance.caravan||v.order?'Показать караван':'Посмотреть рынки соседей',()=>regionView(again))
 lineText('Развитие деревни','band')
 actionRow('tools','Цеха','Пекарня и кузница · планы выпуска',()=>shopsView({returnTo:again}))
 actionRow(1,'Мои владения','Участки и личные доходы',()=>portfolio({returnTo:again}))
 footer()
}
