// Fixed identities keep family ties and saved records stable.
const families=['Фэрроу','Торнвуд','Эшвик','Дрейвен','Мерроу']
const villagers=[
 ['Эйлин',0,'Швея','Бережливая'],['Роуэн',0,'Мельник','Упрямый'],['Лиэль',0,'Младенец','Спокойная',0],
 ['Браннор',1,'Лесопильщик','Основательный'],['Кэйра',1,'Плотник','Находчивая'],['Финрик',1,'Ученик','Любознательный',1],
 ['Элара',2,'Земледелец','Заботливая'],['Орин',2,'Гончар','Честный'],['Нимэй',2,'Ученица','Смелая',2],['Сильвэн',2,'Травница','Терпеливая'],
 ['Гаррик',3,'Кузнец','Требовательный'],['Истрель',3,'Хранитель амбара','Педантичная'],['Тарвен',3,'Стражник','Верный'],['Vladi Spididi',3,'Возчик','Рыжий балагур · алкогольная зависимость'],
 ['Келлан',4,'Рыбак','Тихий'],['Айвис',4,'Пекарь','Щедрая'],['Рондар',4,'Стражник','Бдительный'],['Вэллис',4,'Торговка','Расчётливая']
]
function createVillage(sold){
 const v={driver:0,debt:0,cash:500+(sold?5:0),food:252,grain:36,boards:0,ore:0,logs:18,trust:60,
  wage:20,mill:0,bridge:0,fields:0,order:0,days:0,unfed:0,paid:0,missed:0,
  funds:[sold?7:12,28,21,32,19],people:villagers.map((v,i)=>({
   skill:1+Math.floor(Math.random()*5),rank:45+Math.floor(Math.random()*31),money:v[4]===undefined?5+i%7:0
  })),events:['Стартовая казна 500 · включая помощь короны 492']}
 initHomes(v);return v
}
const naturalNumber=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9
function validVillage(v){
 if(v===undefined)return true
 return !!v&&validHomes(v)&&[0,1,2,3].includes(v.driver)&&naturalNumber(v.debt)&&v.debt<=12&&['cash','food','grain','boards','ore','logs','trust','days','unfed','paid','missed','order'].every(k=>naturalNumber(v[k]))&&
  v.trust<=100&&v.order<=2&&[15,20,25].includes(v.wage)&&['fields','mill','bridge'].every(k=>[0,1,2].includes(v[k]))&&
  Array.isArray(v.funds)&&v.funds.length===5&&v.funds.every(naturalNumber)&&
  Array.isArray(v.people)&&v.people.length===18&&v.people.every(p=>p&&naturalNumber(p.money)&&naturalNumber(p.rank)&&p.rank<=100&&naturalNumber(p.skill)&&p.skill<=5)&&
  Array.isArray(v.events)&&v.events.length<=24&&v.events.every(e=>typeof e==='string'&&e.length<180)
}
function record(v,msg){
 v.events.unshift('День '+(v.days+1)+' · '+msg)
 v.events.length=Math.min(24,v.events.length)
}
function give(v,id,amount){
 const family=Math.round(amount*.7)
 v.funds[villagers[id][1]]+=family
 v.people[id].money+=amount-family
}
function workers(v){
 const ids=[6,11]
 if(v.mill===1)ids.push(3)
 return ids.filter(id=>v.wage>=20||id===6)
}
function foodRate(v){return (v.fields===1?16:10)+(workers(v).includes(11)?4:0)}
function nextDay(v,reserve=false){
 initHomes(v)
 v.days++
 housingDay(v)
 const staff=workers(v)
 const total=v.food+foodRate(v)
 v.unfed=Math.max(0,18-total)
 v.food=Math.max(0,total-18)
 if(v.unfed){
  v.trust=Math.max(0,v.trust-3)
  record(v,'Не хватило порций · '+v.unfed)
 }
 if(v.fields===1)v.grain+=2
 if(staff.includes(3)){
  if(v.logs<2)v.logs+=6
  else {v.logs-=2;v.boards+=4}
 }
 if(v.order>0&&--v.order===0){v.ore+=6;record(v,'Доставка из Каменного Лога · +6 медной руды')}
 if(v.days%7===0){
  if(v.bridge===1&&[1,2].includes(v.driver)){
   const share=v.driver===1?Math.min(v.debt,4):2
   if(v.driver===1)v.debt-=share
   v.cash+=share;give(v,13,8-share)
   if(v.driver===1&&!v.debt&&share)v.people[13].rank=Math.min(100,v.people[13].rank+5)
   record(v,'Vladi · фрахт 8, в казну '+share)
  }
  const taxes=v.funds.map((n,i)=>Math.min(2,Math.max(0,n-(reserve&&i===0?5:0))))
  const tax=taxes.reduce((a,b)=>a+b,0)
  v.funds=v.funds.map((n,i)=>n-taxes[i]);v.cash+=tax
  const bill=staff.length*v.wage
  if(v.cash>=bill){
   for(const id of staff)give(v,id,v.wage)
   v.cash-=bill;v.paid+=bill
   record(v,'Земельный сбор +'+tax+' · зарплаты −'+bill)
  }else{
   v.missed++;v.trust=Math.max(0,v.trust-5)
   record(v,'Сбор +'+tax+' · пропущена оплата работ на '+bill)
  }
 }
}
const projects={
 fields:{id:6,title:'Расширить посевы',cost:50,desc:'Амбар пустеет. Купим семена у соседей и освоим второй урожай. Каждый день получим ещё 6 порций и 2 мешка зерна.'},
 mill:{id:3,title:'Запустить лесопилку',cost:65,desc:'Закажем новую ось и наймём меня. За смену я превращу 2 бревна в 4 доски. Когда лес кончится, потрачу день на заготовку 6 брёвен. Согласен на ставку от 20.'},
 bridge:{id:4,title:'Починить мост',cost:120,desc:'Нужно 12 досок. По мосту сможем обменивать зерно на медную руду. Можно купить доски у местных плотников или дождаться своих.'}
}
function transact(v,k){
 const p=Object.hasOwn(projects,k)?projects[k]:null
 if(p){
  if(v[k]===1||v.cash<p.cost||k==='bridge'&&v.boards<12)return false
  v[k]=1;v.cash-=p.cost
  if(k==='bridge'){v.boards-=12;give(v,4,120)}
  v.trust=Math.min(100,v.trust+3)
  record(v,p.title+' · −'+p.cost)
 }else if(k==='boards'&&v.cash>=72&&v.bridge!==1&&v.boards<12){
  v.cash-=72;give(v,4,72);v.boards+=12;record(v,'Семья Торнвуд · +12 досок за 72')
 }else if(k==='food'&&v.cash>=30){
  v.cash-=30;v.food+=54;record(v,'Куплены 54 порции за 30')
 }else if(k==='send'&&v.bridge===1&&!v.order&&v.grain>=12){
  v.grain-=12;v.order=2;record(v,'Караван · отправлено 12 мешков зерна')
 }else if(k==='sell'&&v.ore>=6){
  v.ore-=6;v.cash+=42;record(v,'Продано 6 медной руды короне · +42')
 }else return false
 return true
}
if(typeof module!=='undefined')module.exports={createVillage,validVillage,transact,nextDay,workers,foodRate,helpDriver}

// A cart can only earn its keep after the crossing reopens.
function helpDriver(v,plan){
 if(v.driver!==0||![1,2,3].includes(plan))return false
 const cost=[0,12,16,0][plan]
 if(cost>v.cash)return false
 v.driver=plan;v.cash-=cost
 if(plan===1){v.debt=12;record(v,'Vladi · заём на упряжь −12')}
 if(plan===2)record(v,'Куплена общинная упряжь −16')
 if(plan===3)record(v,'Vladi · в помощи отказано')
 return true
}

// Family workshops sell their own work to passing merchants once per week.
const trades=['Пошив одежды','Столярные изделия','Глиняная посуда','Кузнечные работы','Рыбный промысел']
function workshop(v,j){
 const id=[0,4,7,10,14][j],skill=v.people[id].skill
 const gross=9+skill*2+(v.bridge===1?4:0)
 const costs=[4,5,5,6,5][j]
 return {gross,costs,net:gross-costs}
}
const homeNames=['Скромный дом','Добротный дом','Особняк']
const plans=[{boards:6,labor:10,days:2,reserve:8},{boards:16,labor:32,days:4,reserve:20}]
const initialLevels=[0,1,0,1,0]
function initHomes(v){
 if(v.homes)return
 v.homes=initialLevels.slice()
 v.buildUntil=[0,0,0,0,0]
 v.retry=[0,0,0,0,0]
}
function validHomes(v){
 if(v.homes===undefined)return v.buildUntil===undefined&&v.retry===undefined
 const five=a=>Array.isArray(a)&&a.length===5&&a.every(naturalNumber)
 return five(v.homes)&&five(v.buildUntil)&&five(v.retry)&&
  v.homes.every((n,j)=>n<=2&&(!v.buildUntil[j]||n<2&&v.buildUntil[j]>v.days&&v.buildUntil[j]<=v.days+4))
}
function planFor(v,j){
 const level=v.homes[j],p=plans[level]
 if(!p)return null
 const materials=p.boards*3,total=materials+p.labor,goal=total+p.reserve
 const pending=!v.buildUntil[j]&&v.retry[j]<=v.days&&v.days>=7&&v.funds[j]>=goal
 return {...p,materials,total,goal,pending,level}
}
function permit(v,j,level,yes){
 const p=planFor(v,j)
 if(!p?.pending||level!==p.level)return false
 if(!yes){
  v.retry[j]=v.days+14
  record(v,families[j]+' · отказ в перестройке на 14 дней')
  return true
 }
 if(v.boards<p.boards)return false
 v.funds[j]-=p.total
 v.cash+=p.materials
 v.boards-=p.boards
 give(v,j===1?10:4,p.labor)
 v.buildUntil[j]=v.days+p.days
 record(v,families[j]+' · стройка, казна +'+p.materials+', доски −'+p.boards)
 return true
}
function housingDay(v){
 if(v.days%7===0){
  const profits=v.funds.map((_,j)=>workshop(v,j).net)
  v.funds=v.funds.map((sum,j)=>sum+profits[j])
  record(v,'Семейные промыслы · чистый доход семей +'+profits.reduce((a,b)=>a+b,0))
 }
 v.buildUntil.forEach((until,j)=>{
  if(!until||until>v.days)return
  v.buildUntil[j]=0
  v.homes[j]++
  v.trust=Math.min(100,v.trust+2)
  record(v,families[j]+' · '+homeNames[v.homes[j]]+' готов, доверие +2')
 })
}
if(typeof module!=='undefined')Object.assign(module.exports,{initHomes,workshop,planFor,permit})
