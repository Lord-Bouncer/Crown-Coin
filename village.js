// Fixed identities keep family ties and saved records stable.
const families=['Фэрроу','Торнвуд','Эшвик','Дрейвен','Мерроу','Линвейн','Росвальд']
const villagers=[
 ['Эйлин',0,'Швея','Бережливая'],['Роуэн',0,'Мельник','Упрямый'],['Лиэль',0,'Младенец','Спокойная',0],
 ['Браннор',1,'Лесопильщик','Основательный'],['Кэйра',1,'Плотник','Находчивая'],['Финрик',1,'Ученик','Любознательный',1],
 ['Элара',2,'Земледелец','Заботливая'],['Орин',2,'Гончар','Честный'],['Нимэй',2,'Ученица','Смелая',2],['Сильвэн',2,'Травница','Терпеливая'],
 ['Гаррик',3,'Кузнец','Требовательный'],['Истрель',3,'Хранитель амбара','Педантичная'],['Тарвен',3,'Стражник','Верный'],['Vladi Spididi',3,'Возчик','Рыжий балагур · алкогольная зависимость'],
 ['Келлан',4,'Рыбак','Тихий'],['Айвис',4,'Пекарь','Щедрая'],['Рондар',4,'Стражник','Бдительный'],['Вэллис',4,'Торговка','Расчётливая'],
 ['Фэйра',5,'Садовница','Терпеливая'],['Каэль',5,'Пасечник','Наблюдательный'],
 ['Элрон',6,'Лесник','Решительный'],['Мейлис',6,'Резчица','Осторожная'],['Тирион',6,'Следопыт','Любопытный']
]
function createVillage(sold){
 const v={driver:0,debt:0,cash:500+(sold?5:0),food:252,grain:36,boards:0,ore:0,logs:18,trust:60,
  wage:20,mill:0,bridge:0,fields:0,order:0,days:0,unfed:0,paid:0,missed:0,
  funds:[sold?7:12,28,21,32,19],people:villagers.slice(0,18).map((v,i)=>({
   skill:1+Math.floor(Math.random()*5),rank:45+Math.floor(Math.random()*31),money:v[4]===undefined?5+i%7:0
  })),events:['Стартовая казна 500 · включая помощь короны 492']}
 initHomes(v);initFinance(v);initWork(v);initHealth(v);initAccounts(v);initGrowth(v);initLand(v);return v
}
const naturalNumber=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9
function validVillage(v){
 if(v===undefined)return true
 return !!v&&validFreedom(v)&&validBalances(v)&&validFacilities(v)&&validMine(v)&&validTrail(v)&&validService(v)&&validLand(v)&&validBusinesses(v)&&validGrowth(v)&&validDistrict(v)&&validFounder(v)&&validAccounts(v)&&validHealth(v)&&validWork(v)&&validFinance(v)&&validHomes(v)&&[0,1,2,3].includes(v.driver)&&naturalNumber(v.debt)&&v.debt<=12&&['cash','food','grain','boards','ore','logs','trust','days','unfed','paid','missed','order'].every(k=>naturalNumber(v[k]))&&
  v.trust<=100&&v.order<=2&&[15,20,25].includes(v.wage)&&['fields','mill','bridge'].every(k=>[0,1,2].includes(v[k]))&&
  Array.isArray(v.funds)&&v.funds.length===households(v)&&v.funds.every(naturalNumber)&&
  Array.isArray(v.people)&&v.people.length===population(v)&&v.people.every(p=>p&&naturalNumber(p.spent??0)&&naturalNumber(p.money)&&naturalNumber(p.rank)&&p.rank<=100&&naturalNumber(p.skill)&&p.skill<=5)&&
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
const crew=[6,11,3]
// Day numbers within a seven-day payroll period. Additional rest is staggered.
const restDays={6:[7,3],11:[5,2],3:[6,4]}
function initWork(v){
 if(v.work)return
 const hired=workers(v)
 v.work={pending:null,earned:crew.map(id=>hired.includes(id)?v.wage*(v.days%7):0),unpaid:false}
}
function validWork(v){
 const w=v.work
 if(w===undefined)return true
 return !!w&&typeof w.unpaid==='boolean'&&[null,15,20,25].includes(w.pending)&&
  Array.isArray(w.earned)&&w.earned.length===3&&w.earned.every(x=>naturalNumber(x)&&x<=25*(v.days%7))
}
function setRate(v,wage){
 if(![15,20,25].includes(wage))return false
 initWork(v)
 if(v.days%7===0)v.wage=wage
 v.work.pending=wage===v.wage?null:wage
 record(v,v.work.pending?'Ставка со следующей недели · '+wage:'Ставка на неделю · '+wage)
 return true
}
function payroll(v,days=7-v.days%7){
 const hired=workers(v)
 const pay=crew.map((id,i)=>Math.round(((v.work?.earned[i]??0)+(hired.includes(id)?days*v.wage:0))/7))
 return {pay,bill:pay.reduce((a,b)=>a+b,0)}
}
function duty(v,id,day=v.days%7+1){
 if(!workers(v).includes(id)||patient(v,id))return 'off'
 const [normal,extra]=restDays[id]
 if(day===normal||v.wage===25&&day===extra)return 'rest'
 return v.wage===25&&!v.work?.unpaid?'extra':v.wage===15?'low':'normal'
}
const outputRates={
 off:[0,0,0,0,0,0],rest:[0,0,0,0,0,0],
 // Basic food, expanded food, grain, storekeeper food, boards, timber.
 low:[10,15,1,3,4,5],normal:[12,18,2,5,5,6],extra:[17,25,3,7,7,8]
}
function fieldYield(v,day=v.days%7+1){
 const shift=duty(v,6,day)
 const [base,expanded,grain]=outputRates[shift]
 return {shift,food:v.fields===1?expanded:base,grain:v.fields===1?grain:0}
}
function production(v,day=v.days%7+1){
 const harvest=fieldYield(v,day)
 const store=outputRates[duty(v,11,day)][3]
 const [,,,,boards,timber]=outputRates[duty(v,3,day)]
 const logs=!boards?0:v.logs<2?timber:-2
 const fruit=households(v)>5&&!patient(v,18)?3:0
 const wood=households(v)>6&&!patient(v,20)?1:0
 return {food:harvest.food+store+fruit,grain:harvest.grain,logs:logs+wood,boards:logs<0?boards+facilityLevel(v,'mill'):0}
}
function foodRate(v){return production(v).food}
function weekOutput(v,wage){
 const copy=JSON.parse(JSON.stringify(v))
 initWork(copy)
 copy.work.pending=null
 // Compare full weeks with the same starting stocks.
 if(copy.days%7)for(let k=7-copy.days%7;k>0;k--)nextDay(copy)
 copy.wage=wage
 const totals={food:0,boards:0,grain:0,bill:payroll(copy).bill}
 for(let day=1;day<=7;day++){
  const p=nextDay(copy)
  for(const key of ['food','boards','grain'])totals[key]+=p[key]
 }
 return totals
}
// A day closes automatically. Purchases made between settlements stay in the event log.
const balanceKeys=['cash','food','grain','logs','boards','ore']
function validBalances(v){
 return v.balances===undefined||Array.isArray(v.balances)&&v.balances.length<=7&&v.balances.every((entry,i)=>
  entry&&entry.day===v.days+1-i&&entry.day>=2&&balanceKeys.every(k=>naturalNumber(entry.before?.[k])&&naturalNumber(entry.after?.[k])))
}
function balanceOf(v){return Object.fromEntries(balanceKeys.map(k=>[k,v[k]]))}
function nextDay(v,reserve=false,crown,personal){
 const before=balanceOf(v)
 const f=initFinance(v)
 initHomes(v);initWork(v);initHealth(v)
 v.days++
 housingDay(v)
 districtDay(v)
 finishFounder(v)
 finishFacilities(v)
 businessDay(v)
 const output=production(v,(v.days-1)%7+1)
 const total=v.food+output.food
 v.unfed=Math.max(0,population(v)-total)
 serveMeals(v)
 v.food=Math.max(0,total-population(v))
 if(v.unfed){
  v.trust=Math.max(0,v.trust-3)
  record(v,'Не хватило порций · '+v.unfed)
 }
 v.grain+=output.grain
 v.logs+=output.logs
 v.boards+=output.boards
 for(const id of workers(v))v.work.earned[crew.indexOf(id)]+=v.wage
 mineDay(v)
 if(v.order>0&&--v.order===0)deliverBarter(v)
 if(v.days%7===0){
  if(v.bridge===1&&!patient(v,13)&&[1,2].includes(v.driver)){
   const share=v.driver===1?Math.min(v.debt,4):2
   if(v.driver===1)v.debt-=share
   v.cash+=share;give(v,13,8-share)
   if(v.driver===1&&!v.debt&&share)v.people[13].rank=Math.min(100,v.people[13].rank+5)
   record(v,'Vladi · фрахт 8, в казну '+share)
  }
  freeMarket(v)
  if(personal)collectPersonal(v,personal)
  foodAccounts(v,reserve)
  const taxes=v.funds.map((n,i)=>Math.min(f.tax,Math.max(0,n-(reserve&&i===0?5:0))))
  const tax=taxes.reduce((a,b)=>a+b,0)
  v.trust=Math.min(100,Math.max(0,v.trust+(f.tax===1?1:f.tax===3?-2:0)))
  v.funds=v.funds.map((n,i)=>n-taxes[i]);v.cash+=tax
  const {pay,bill}=payroll(v,0)
  v.work.earned.fill(0)
  v.work.unpaid=v.cash<bill
  if(v.cash>=bill){
   crew.forEach((id,i)=>give(v,id,pay[i]))
   v.cash-=bill;v.paid+=bill
   record(v,'Земельный сбор +'+tax+' · зарплаты −'+bill)
  }else{
   v.missed++;v.trust=Math.max(0,v.trust-5)
   record(v,'Сбор +'+tax+' · пропущена оплата работ на '+bill)
  }
  closeAccounts(v,reserve,taxes)
  settleShops(v)
  if(v.work.pending){
   v.wage=v.work.pending;v.work.pending=null
   record(v,'Смена графика · ставка '+v.wage)
  }
 }
 payDebt(v,crown)
 serviceDay(v)
 if(v.days%7===0)schoolWeek(v)
 healthDay(v)
 arrivalDay(v)
 landDay(v)
 if(trailStage(v)===2&&v.trail.watch.day+3===v.days)record(v,"Сборщик дани ждёт в прошениях")
 autoTrade(v)
 v.balances??=[]
 v.balances.unshift({day:v.days+1,before,after:balanceOf(v)})
 if(v.balances.length>7)v.balances.pop()
 return output
}
const projects={
 fields:{id:6,title:'Расширить посевы',cost:50,desc:'Амбар пустеет. Купим семена у соседей и освоим второй урожай. При ставке 20 получим ещё 6 рационов и 2 мешка зерна за смену.'},
 mill:{id:3,title:'Запустить лесопилку',cost:65,desc:'Закажем новую ось и наймём меня. При ставке 20 я превращу 2 бревна в 5 досок за смену. Когда лес кончится, потрачу день на заготовку 6 брёвен. Согласен на ставку от 20.'},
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
 }else if(k==='food'&&v.cash>=mealCost(v)){
  v.cash-=mealCost(v);v.food+=population(v)*3;record(v,'Еда на 3 дня · −'+mealCost(v)+' мон.')
 }else if(k==='send'&&v.bridge===1&&!v.order&&!v.finance.caravan&&v.grain>=12){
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
const trades=['Пошив одежды','Столярные изделия','Глиняная посуда','Кузнечные работы','Рыбный промысел','Продажа мёда','Резьба по дереву']
function workshop(v,j){
 const id=owners[j],skill=v.people[id].skill
 const gross=9+(v.freedom?.law===0?2:0)+2*(v.accounts?.[j].level??0)+skill*2+(v.bridge===1?4:0)-(patient(v,id)?4:0)
 const costs=[4,5,5,6,5,4,5][j]
 const dividend=patient(v,id)?0:(v.accounts?.[j].shares??0)
 return {gross,costs,dividend,net:gross-costs-dividend}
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
 if(v.moveIn!==undefined&&(!naturalNumber(v.moveIn)||v.moveIn&&(v.moveIn<=v.days||v.moveIn>v.days+2||v.buildUntil?.[0]||tenancy(v,0))))return false
 if(v.homes===undefined)return v.buildUntil===undefined&&v.retry===undefined
 const sameSize=a=>Array.isArray(a)&&a.length===households(v)&&a.every(naturalNumber)
 return sameSize(v.homes)&&sameSize(v.buildUntil)&&sameSize(v.retry)&&
  v.homes.every((n,j)=>n<=2&&(!v.buildUntil[j]||n<2&&v.buildUntil[j]>v.days&&v.buildUntil[j]<=v.days+4))
}
function planFor(v,j){
 if(tenancy(v,j)||!j&&v.moveIn)return null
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
function acceptsPlot(v,price){
 return [3,5,7].includes(price)&&v.funds[0]>=price+(price>5?2*familySize[0]:0)
}
function buyFirstPlot(v,price=5){
 if(v.moveIn!==undefined||!acceptsPlot(v,price)||tenancy(v,0)||v.buildUntil[0])return false
 v.funds[0]-=price;v.cash+=price
 v.moveIn=v.days+2
 housingExpense(v,0,'landPaid',price)
 record(v,'Эйлин · земля +'+price+' · стройка на 2 дня')
 return true
}
function housingDay(v){
 if(v.moveIn&&v.days>=v.moveIn){
  v.moveIn=0
  record(v,'Фэрроу · семья Эйлин переехала в новый дом')
 }
 if(v.days%7===0){
  const shops=v.funds.map((_,j)=>workshop(v,j))
  const profits=shops.map(s=>s.net)
  if(v.freedom?.law===0)record(v,'Ярмарка · в доход семей включено '+2*households(v)+' мон.')
  const income=shops.reduce((sum,s)=>sum+s.dividend,0)
  v.cash+=income
  if(income)record(v,'Доли в промыслах · в казну +'+income)
  v.funds=v.funds.map((sum,j)=>sum+profits[j])
  record(v,'Семейные промыслы · чистый доход семей +'+profits.reduce((a,b)=>a+b,0))
 }
 finishHomes(v)
}
function finishHomes(v,instant=false){
 v.buildUntil.forEach((until,j)=>{
  if(!until||(!instant&&until>v.days))return
  v.buildUntil[j]=0
  v.homes[j]++
  v.trust=Math.min(100,v.trust+2)
  record(v,families[j]+' · '+homeNames[v.homes[j]]+' готов, доверие +2')
 })
}
if(typeof module!=='undefined')Object.assign(module.exports,{acceptsPlot,buyFirstPlot,initHomes,workshop,planFor,permit})

// Trade contracts quote whole lots. Cash and cargo in transit are never spendable.
const lenders=[
 {name:'Корона',amount:120,fee:10,count:6,payment:22},
 {name:'Купец Элдор',amount:80,fee:20,count:4,payment:24}
]
const goods={
 food:['Пища','meal'],grain:['Зерно','sack'],logs:['Брёвна',3],boards:['Доски','boards'],ore:['Медная руда',8],tools:['Инструменты','tools']
}
const routes=[
 {key:'food',qty:54,base:24,buy:true},
 {key:'grain',qty:12,base:24,buy:true},
 {key:'boards',qty:12,base:28},
 {key:'logs',qty:12,base:18,buy:true},
 {key:'ore',qty:6,base:48,buy:true,east:true},
 {key:'tools',qty:3,base:60,east:true},
 {key:'grain',qty:12,base:22,east:true}
]
const commissions=[
 {key:'boards',qty:18,pay:54,name:'Застава на тракте'},
 {key:'grain',qty:18,pay:48,name:'Зимний запас'},
 {key:'tools',qty:4,pay:92,name:'Отряд разведчиков'}
]
const shops=[
 {key:'oven',name:'Пекарня',cost:36,id:15,reward:1,recipe:'2 зерна → 8 порций'},
 {key:'forge',name:'Кузница',cost:54,id:10,reward:2,recipe:'2 руды и 1 бревно → 1 инструмент'}
]
function initFinance(v){
 v.finance??={tax:2,loan:null,misses:0,caravan:null,auto:false,stock:12,tools:0,oven:0,forge:0,
  contract:-1,relief:0,again:0}
 return v.finance
}
function validFinance(v){
 const f=v.finance
 if(f===undefined)return true
 if(!f||!validTradeRules(f)||!validProductionRules(f)||![1,2,3].includes(f.tax)||typeof f.auto!=='boolean'||
  ![0,1,2].includes(f.oven)||![0,1,2].includes(f.forge)||![f.misses,f.relief,f.again,f.tools].every(naturalNumber)||
  !(f.contract===-1||naturalNumber(f.contract)&&f.contract<=Math.floor(v.days/14))||f.relief>3)return false
 if(f.orders!==undefined&&(!naturalNumber(f.orders)||f.orders>f.contract+1||!!f.orders!==(f.contract>=0)))return false
 if(f.charter!==undefined&&(!naturalNumber(f.charter)||f.charter>v.days||f.charter<14||orderCount(v)<2||trailStage(v)!==3||v.trail.tribute.day>f.charter))return false
 const l=f.loan,c=f.caravan,d=f.delivery
 if(d?.mine!==undefined&&(d.id!==-1||![10,13,16].includes(d.mine)))return false
 if(f.departure!==undefined&&(!Number.isFinite(f.departure)||f.departure<0||f.departure>=1||!c&&!v.order))return false
 if(d!==undefined&&(!d||!naturalNumber(d.day)||d.day>v.days||!naturalNumber(d.price)||
  !(d.id===-1?d.price===0:naturalNumber(d.id)&&routes[d.id]&&Math.abs(routes[d.id].base-d.price)<=3)))return false
 if(l!==null&&(!l||![0,1].includes(l.id)||!naturalNumber(l.left)||l.left<1||l.left>lenders[l.id].count||
  !naturalNumber(l.due)||l.due<=v.days||l.due>v.days+7))return false
 return c===null||!!(c&&!v.order&&naturalNumber(c.id)&&routes[c.id]&&(!routes[c.id].east||v.bridge===1)&&
  [1,2].includes(c.days)&&naturalNumber(c.price)&&Math.abs(c.price-routes[c.id].base)<=3)
}
function borrow(v,id,crown){
 const f=v.finance,b=lenders[id]
 if(f.loan||![0,1].includes(id)||id===0&&(!crown||crown.balance<b.amount))return false
 if(id===0)crown.balance-=b.amount
 v.cash+=b.amount
 f.loan={id,due:v.days+7,left:b.count}
 record(v,b.name+' · заём +'+b.amount+', к возврату '+b.count*b.payment)
 return true
}
function payDebt(v,crown,early=false){
 const f=v.finance,l=f.loan
 if(!l||!early&&l.due>v.days)return false
 const b=lenders[l.id],n=early?l.left:1,sum=n*b.payment
 if(v.cash<sum){
  if(early)return false
  l.due+=7;f.misses++;v.trust=Math.max(0,v.trust-3)
  record(v,'Просрочка · повтор через неделю, доверие −3')
  return false
 }
 if(l.id===0&&crown)crown.balance+=sum
 v.cash-=sum;l.left-=n;l.due+=7
 if(!l.left)f.loan=null
 record(v,b.name+' · '+(l.left?'платёж':'долг закрыт')+' −'+sum)
 return true
}
function priceAt(day,id){
 const base=routes[id].base
 return base+[-2,1,0,3,-1,2,-3][(Math.floor(day/7)*3+id*2)%7]
}
function available(v,key){return key==='tools'?v.finance.tools:v[key]}
function changeGoods(v,key,delta){
 if(key==='tools')v.finance.tools+=delta
 else v[key]+=delta
}
function dispatch(v,id,price){
 const f=v.finance,r=routes[id]
 if(!naturalNumber(id)||!r||v.order||f.caravan||r.east&&v.bridge!==1||price!==priceAt(v.days,id))return false
 if(r.buy){
  if(v.cash<price)return false
  v.cash-=price
 }else{
  if(available(v,r.key)<r.qty)return false
  changeGoods(v,r.key,-r.qty)
 }
 f.caravan={id,price,days:2}
 record(v,'Караван · '+goods[r.key][0]+' × '+r.qty+(r.buy?' −'+price:' · ждём '+price))
 return true
}
function weeklyCosts(v){
 const f=v.finance,l=f.loan
 return payroll(v).bill+serviceBill(v)+(l?lenders[l.id].payment:0)+
  7*shops.reduce((s,p)=>s+(f[p.key]===1?p.reward:0),0)
}
function validTradeRules(f){
 return [0,12,24,48].includes(f.stock)&&
  (f.foodDays===undefined||[2,4,6,8].includes(f.foodDays))&&
  (f.floorPrice===undefined||[25,28,30,31].includes(f.floorPrice))&&
  (f.keepOrder===undefined||typeof f.keepOrder==='boolean')
}
function tradeRules(v){
 const f=v.finance
 return {stock:f.stock,foodDays:f.foodDays??4,floorPrice:f.floorPrice??25,keepOrder:f.keepOrder??false}
}
function autoPlan(v,rules=tradeRules(v)){
 const f=v.finance,period=Math.floor(v.days/14),c=commissions[period%commissions.length]
 const held=rules.keepOrder&&f.contract!==period&&c.key==='boards'?c.qty:0
 const reserve=weeklyCosts(v),threshold=rules.stock+held+12
 const low=v.food<rules.foodDays*population(v)&&foodRate(v)<population(v)
 const foodPrice=priceAt(v.days,0),sale=priceAt(v.days,2)
 let route=-1
 if(!v.order&&!f.caravan){
  if(low&&v.cash>=reserve+foodPrice)route=0
  else if(v.boards>=threshold&&sale>=rules.floorPrice)route=2
 }
 return {route,held,threshold,reserve,low,foodPrice,sale}
}
function autoTrade(v){
 const f=v.finance
 if(!f.auto||v.order||f.caravan)return
 const {route}=autoPlan(v)
 if(route>=0)dispatch(v,route,priceAt(v.days,route))
}
if(typeof module!=='undefined')Object.assign(module.exports,{autoPlan,tradeRules,validTradeRules})
function businessDay(v){
 const f=v.finance,c=f.caravan
 if(c&&--c.days===0){
  const r=routes[c.id]
  if(r.buy)changeGoods(v,r.key,r.qty)
  else v.cash+=c.price
  record(v,'Прибытие · '+goods[r.key][0]+(r.buy?' +'+r.qty:' · казна +'+c.price))
  f.delivery={day:v.days,id:c.id,price:c.price};delete f.departure
  f.caravan=null
 }
 if(f.relief&&--f.relief===0){
  v.cash+=60;record(v,'Дорожные работы · +60')
 }
 for(const p of shops){
  if(reasonIdle(v,p))continue
  if(p.key==='oven'){v.grain-=2;v.food+=8}
  else {v.ore-=2;v.logs--;f.tools++}
  v.cash-=p.reward;give(v,p.id,p.reward)
 }
}
const productionOptions=[
 {target:[3,6,9,12],reserve:[0,12,18,30],initial:6},
 {target:[0,2,4,8],reserve:[0,2,6,12],initial:0}
]
function validPlan(id,plan){
 const options=productionOptions[id]
 return !!(options&&plan&&options.target.includes(plan.target)&&options.reserve.includes(plan.reserve))
}
function validProductionRules(f){
 return shops.every((shop,id)=>f[shop.key+'Plan']===undefined||validPlan(id,f[shop.key+'Plan']))
}
function productionPlan(v,id){
 return v.finance[shops[id].key+'Plan']??{target:productionOptions[id].initial,reserve:0}
}
function setProductionPlan(v,id,plan){
 if(![0,1].includes(id)||!validPlan(id,plan)||!v.finance[shops[id].key])return false
 const {target,reserve}=plan,p=shops[id]
 v.finance[p.key+'Plan']={target,reserve}
 record(v,p.name+' · '+(id?target?'до '+target+' инструментов':'без лимита':'еда на '+target+' дн.')+' · резерв '+reserve)
 return true
}
function shopLimit(v,id){
 const {target,reserve}=productionPlan(v,id)
 if(id===0&&v.food>=target*population(v))return 'Еды достаточно'
 if(id===1&&target&&v.finance.tools>=target)return 'Цель достигнута'
 if(reserve&&(id?v.ore:v.grain)<reserve+2)return id?'Резерв руды':'Резерв зерна'
 return ''
}
function reasonIdle(v,p){
 if(v.finance[p.key]!==1)return 'Остановлена'
 if(patient(v,p.id))return 'Больничный'
 if(v.cash<p.reward)return 'Нет денег на смену'
 const limit=shopLimit(v,p.key==='oven'?0:1)
 if(limit)return limit
 if(p.key==='oven')return v.grain<2?'Нужно зерно':''
 return v.ore<2?'Нужна руда':!v.logs?'Нужны брёвна':''
}
if(typeof module!=='undefined')Object.assign(module.exports,{productionPlan,setProductionPlan,shopLimit,reasonIdle})
function toggleShop(v,id){
 const p=shops[id],f=v.finance
 if(!p)return false
 if(!f[p.key]){
  if(v.cash<p.cost)return false
  v.cash-=p.cost;give(v,4,p.cost)
  record(v,p.name+' · оборудование −'+p.cost)
 }
 f[p.key]=f[p.key]===1?2:1
 return true
}
function orderCount(v){
 const f=v.finance
 return f.orders??Number(f.contract>=0)
}
function charterReady(v){
 return v.finance.charter===undefined&&orderCount(v)>=2&&trailStage(v)===3&&v.trust>=70
}
function claimCharter(v){
 if(!charterReady(v))return false
 v.finance.charter=v.days
 record(v,'Получена грамота поставщика короны · +10% за заказы')
 return true
}
function commissionPay(v,c){
 return c.pay+(v.finance.charter===undefined?0:Math.round(c.pay/10))
}
function fulfill(v,period){
 const f=v.finance,c=commissions[period%3]
 if(period!==Math.floor(v.days/14)||f.contract===period||available(v,c.key)<c.qty)return false
 changeGoods(v,c.key,-c.qty)
 const pay=commissionPay(v,c),gain=Math.min(2,100-v.trust)
 f.orders=orderCount(v)+1
 f.contract=period;v.cash+=pay;v.trust+=gain
 record(v,c.name+' · заказ +'+pay+', доверие +'+gain)
 return true
}
function aid(v){
 const f=v.finance
 if(v.cash>30||f.again>v.days||f.relief)return false
 f.relief=3;f.again=v.days+14;record(v,'Приняты дорожные работы · 3 дня')
 return true
}
function projection(v,reserve){
 const copy=JSON.parse(JSON.stringify(v)),before=copy.finance.misses
 for(let i=0;i<7;i++)nextDay(copy,reserve)
 return {cash:copy.cash,miss:copy.missed>v.missed||copy.finance.misses>before,food:copy.food}
}
if(typeof module!=='undefined')Object.assign(module.exports,{orderCount,charterReady,claimCharter,commissionPay,commissions,initFinance,borrow,payDebt,priceAt,dispatch,autoTrade,toggleShop,fulfill,aid,projection,weeklyCosts})

if(typeof module!=='undefined')Object.assign(module.exports,{initWork,payroll,weekOutput,duty,fieldYield,production,setRate,workers,crew})

// Village health is advanced after shifts. The next day is the first absence.
function initHealth(v){
 return v.health??={level:0,herbs:4,medicine:1,auto:false,patients:[],next:v.days+3,incidents:0,
  recovered:0,treated:0,declined:false,lastGather:v.days}
}
function validHealth(v){
 const h=v.health
 if(h===undefined)return true
 return !!h&&[0,1,2].includes(h.level)&&[h.herbs,h.medicine,h.next,h.incidents,h.recovered,h.treated,h.lastGather].every(naturalNumber)&&
 h.herbs<=12&&h.medicine<=12&&h.lastGather<=v.days&&h.next>v.days&&typeof h.auto==='boolean'&&typeof h.declined==='boolean'&&
 Array.isArray(h.patients)&&h.patients.length<=population(v)&&h.patients.every(p=>p&&naturalNumber(p.id)&&p.id<population(v)&&p.id!==9&&
 [0,1,2].includes(p.type)&&naturalNumber(p.left)&&p.left>0&&p.left<=9&&typeof p.care==='boolean')&&
 new Set(h.patients.map(p=>p.id)).size===h.patients.length&&occupied(h)<=h.level
}
function patient(v,id){return v.health?.patients.find(p=>p.id===id)}
function occupied(h){return h.patients.filter(p=>p.care).length}
const ailments=['Простуда','Травма','Лихорадка']
function clinicAction(v,action,id){
 const h=v.health
 if(action==='build'||action==='expand'){
  const upgrade=action==='expand',cash=upgrade?60:48,boards=upgrade?8:6
  if(h.level!==Number(upgrade)||v.cash<cash||v.boards<boards||upgrade&&v.finance.tools<2)return false
  v.cash-=cash;give(v,4,cash);v.boards-=boards
  if(upgrade)v.finance.tools-=2
  h.level++;h.declined=false
  record(v,(upgrade?'Второе место':'Открыта лечебница')+' · −'+cash+' мон.')
  return true
 }
 if(action==='decline'&&!h.level&&!h.declined){h.declined=true;record(v,'Лечебница · отказ');return true}
 if(!h.level)return false
 if(action==='auto'){h.auto=!h.auto;return true}
 if(action==='brew'&&h.herbs>=2&&v.cash>=3&&h.medicine<12){
  h.herbs-=2;h.medicine++;v.cash-=3;give(v,9,3)
  record(v,'Сильвэн · приготовлено лекарство −3 мон.');return true
 }
 if(action==='treat'){
  const p=patient(v,id)
  if(!p||p.care||p.left<=2||!h.medicine||occupied(h)>=h.level)return false
  h.medicine--;h.treated++;p.care=true;p.left=2
  record(v,villagers[id][0]+' · лечение, осталось 2 дня')
  return true
 }
 return false
}
function healthDay(v){
 const h=v.health
 h.patients=h.patients.filter(p=>{
  if(--p.left)return true
  h.recovered++
  if(p.care)v.trust=Math.min(100,v.trust+1)
  record(v,villagers[p.id][0]+' · снова в строю'+(p.care?' · доверие +1':''))
  return false
 })
 if(v.days-h.lastGather>=3){
  h.lastGather=v.days
  if(h.level)h.herbs=Math.min(12,h.herbs+1)
 }
 if(v.days>=h.next){
  const n=h.incidents++,winter=v.days%360>=270
  const gap=v.unfed?6:winter?10:14
  h.next=v.days+gap
  const count=n%4===0||v.unfed?2:1
  for(let i=0;i<count;i++){
   // Deterministic rotation keeps forecasts identical after a reload.
   const pool=[5,14,3,7,11,15,13,6,16,1,8,10,12,17,4,0,2,18,19,20,21,22].slice(0,population(v)-1)
   const id=pool[(n*5+i)%pool.length]
   if(patient(v,id))continue
   const type=v.unfed?2:[3,4,10,13,16].includes(id)?1:winter?2:0
   const left=[6,8,9][type]-(type===1?0:facilityLevel(v,"well"))
   h.patients.push({id,type,left,care:false})
   record(v,villagers[id][0]+' · '+ailments[type]+', отдых '+left+' дн.')
  }
 }
 if(h.auto&&h.level){
  const queue=h.patients.filter(p=>!p.care&&p.left>2).sort((a,b)=>b.left-a.left)
  for(const p of queue)clinicAction(v,'treat',p.id)
 }
}
if(typeof module!=='undefined')Object.assign(module.exports,{initHealth,healthDay,clinicAction,patient,occupied})

// Family accounts. A ration is taken from the granary once, at the daily meal.
const familySize=families.map((_,j)=>villagers.filter(p=>p[1]===j).length)
const owners=[0,4,7,10,14,19,21]
const improvements=[36,60]
function initAccounts(v){
 return v.accounts??=families.slice(0,households(v)).map((_,j)=>({
  start:v.funds[j],rations:0,shares:0,level:0,debt:0,again:0,result:0,last:null
 }))
}
const housingKeys=['landPaid','downPayment','rentPaid','mortgagePaid']
function validAccounts(v){
 if(v.accounts===undefined)return true
 return Array.isArray(v.accounts)&&v.accounts.length===households(v)&&v.accounts.every((a,j)=>a&&
  naturalNumber(a.orders??0)&&naturalNumber(a.last?.orders??0)&&housingKeys.every(k=>naturalNumber(a[k]??0)&&naturalNumber(a.last?.[k]??0))&&
  ['start','rations','shares','level','debt','again','result'].every(k=>naturalNumber(a[k]))&&
  a.rations<=familySize[j]*7&&a.shares<=a.level&&a.level<=2&&a.debt<=27&&a.result<=3&&
  (a.last===null||a.last&&naturalNumber(a.last.local??0)&&naturalNumber(a.last.shop??0)&&naturalNumber(a.last.upkeep??0)&&naturalNumber(a.last.extras??0)&&['start','end','meals','food','bill','tax','paid','goods','sales','invest','profit'].every(k=>naturalNumber(a.last[k]))))
}
function serveMeals(v){
 const a=initAccounts(v)
 // Change who is served first in a shortage.
 for(let i=0;i<population(v)-v.unfed;i++)a[villagers[(v.days*7+i)%population(v)][1]].rations++
}
function spendable(v,j,reserve){
 return Math.max(0,v.funds[j]-(reserve&&j===0?5:0))
}
function foodAccounts(v,reserve){
 v.accounts.forEach((a,j)=>{
  const bill=Math.floor(a.rations*2/7),food=Math.min(bill,spendable(v,j,reserve))
  a.last={local:0,shop:0,start:a.start,end:0,meals:a.rations,food,bill,tax:0,paid:0,goods:0,sales:0,invest:0,profit:workshop(v,j).net}
  a.last.orders=a.orders??0;a.orders=0
  for(const key of housingKeys){a.last[key]=a[key]??0;a[key]=0}
  v.funds[j]-=food
  // Prepared meals are paid to the miller, baker and grocer personally.
  for(let k=0;k<food;k++)v.people[[1,15,17][(j+k+v.days)%3]].money++
  a.rations=0
 })
}
function closeAccounts(v,reserve,taxes){
 const accounts=v.accounts
 accounts.forEach((a,j)=>{
  const l=a.last
  l.tax=taxes[j]
  l.paid=Math.min(3,a.debt,spendable(v,j,reserve))
  v.funds[j]-=l.paid;a.debt-=l.paid;v.cash+=l.paid
  if(l.paid)record(v,families[j]+' · возврат займа +'+l.paid+', долг '+a.debt)
  if(l.food<l.bill){
   v.trust=Math.max(0,v.trust-1)
   record(v,families[j]+' · не хватает на еду, доверие −1')
  }
  // Clothing and household wares rotate between local suppliers.
  if(v.days%28===0&&spendable(v,j,reserve)>=20&&!a.debt){
   const seller=(j+1+(v.days/28-1)%(accounts.length-1))%accounts.length
   l.goods=6;v.funds[j]-=6;accounts[seller].last.sales+=6
  }
 })
 accounts.forEach((a,j)=>{
  const l=a.last
  v.funds[j]+=l.sales
  const cost=improvements[a.level]
  const keep=planFor(v,j)?.goal??20
  if(cost&&!a.debt&&spendable(v,j,reserve)>=cost+keep){
   l.invest=cost;v.funds[j]-=cost
   v.people[j===1?10:4].money+=cost
   a.level++
   record(v,families[j]+' · улучшили промысел до уровня '+(a.level+1))
  }
  // Keep two weeks of provisions and the land deposit out of discretionary spending.
  const spare=Math.max(0,spendable(v,j,reserve)-familySize[j]*4)
  l.upkeep=Math.min(spare,[1,3,6][v.homes[j]])
  const excess=Math.max(0,spare-l.upkeep-60)
  l.extras=a.debt?0:Math.floor(excess/8)
  v.funds[j]-=l.upkeep+l.extras
  a.start=l.end=v.funds[j]
 })
 for(const person of v.people){
  person.spent=Math.floor(Math.max(0,person.money-12)/6)
  person.money-=person.spent
 }
}
function needsHelp(v,j,reserve){
 const a=v.accounts[j]
 return !!a.last&&!a.debt&&v.days>=a.again&&(spendable(v,j,reserve)<12||a.last.food<a.last.bill)
}
function supportFamily(v,j,choice,reserve){
 const a=v.accounts[j],cost=[0,12,24,0][choice]
 if(![1,2,3].includes(choice)||!needsHelp(v,j,reserve)||v.cash<cost)return false
 v.cash-=cost;v.funds[j]+=cost
 a.result=choice;a.again=v.days+28
 if(choice===2)a.debt=27
 record(v,families[j]+' · '+['','пособие −12','заём −24','отказ в помощи'][choice])
 return true
}
if(typeof module!=='undefined')Object.assign(module.exports,{initAccounts,needsHelp,supportFamily,familySize})

function investFamily(v,j,level){
 const a=v.accounts[j],cost=improvements[level]
 if(!a||a.level!==level||!cost||v.cash<cost)return false
 v.cash-=cost;v.people[j===1?10:4].money+=cost
 a.level++;a.shares++
 record(v,families[j]+' · вложение в промысел −'+cost+', долей '+a.shares)
 return true
}
if(typeof module!=='undefined')module.exports.investFamily=investFamily

// Two households arrive in order, keeping the IDs of all earlier residents stable.
const arrivals=[
 {name:'Линвейн',size:2,boards:8,cash:30,days:3,rep:6},
 {name:'Росвальд',size:3,boards:12,cash:45,days:4,rep:3}
]
function households(v){return 5+(v.growth?.lots.length??0)}
function population(v){return [18,20,23][households(v)-5]}
function mealCost(v){return Math.ceil(population(v)*5/3)}
function initGrowth(v){return v.growth??={lots:[],site:-1,until:0,next:3,refused:false}}
function validGrowth(v){
 const g=v.growth
 if(g===undefined)return true
 return !!g&&Array.isArray(g.lots)&&g.lots.length<=2&&g.lots.every(n=>n===0||n===1)&&
  new Set(g.lots).size===g.lots.length&&naturalNumber(g.next)&&naturalNumber(g.until)&&typeof g.refused==='boolean'&&
  (!g.lots.length||!!(v.accounts&&v.homes&&v.health))&&
  (g.site===-1?g.until===0:([0,1].includes(g.site)&&!g.lots.includes(g.site)&&g.until>v.days&&g.until<=v.days+4))
}
function admissionOpen(v){
 const g=initGrowth(v)
 return g.site<0&&g.lots.length<2&&v.days>=g.next&&(g.lots.length===0||v.bridge===1)
}
function admit(v,index,site){
 const g=initGrowth(v),p=arrivals[index]
 if(!admissionOpen(v)||g.lots.length!==index)return false
 if(site===-1){
  g.next=v.days+14;g.refused=true
  record(v,p.name+' · переселение отложено на 14 дней')
  return true
 }
 if(![0,1].includes(site)||g.lots.includes(site)||v.cash<p.cash||v.boards<p.boards)return false
 v.cash-=p.cash;v.boards-=p.boards;give(v,4,p.cash)
 g.site=site;g.until=v.days+p.days;g.refused=false
 record(v,p.name+' · стройка −'+p.cash+' мон., −'+p.boards+' досок')
 return true
}
function arrivalDay(v){
 const g=initGrowth(v)
 if(g.site<0||g.until>v.days)return
 const p=arrivals[g.lots.length]
 g.lots.push(g.site);g.site=-1;g.until=0;g.next=v.days+7
 for(let k=0;k<p.size;k++)v.people.push({skill:2+(v.people.length%4),rank:64+k*3,money:6})
 v.funds.push(20);v.homes.push(0);v.buildUntil.push(0);v.retry.push(0)
 v.accounts.push({start:20,rations:0,shares:0,level:0,debt:0,again:0,result:0,last:null})
 record(v,p.name+' · заселение, жителей '+population(v))
}
if(typeof module!=='undefined')Object.assign(module.exports,{initGrowth,admit,admissionOpen,population,mealCost,households})

// Commercial plots on the eastern road. Families finance the building and float.
const ventures=[
 {name:'Мебельная лавка',lot:'У камня',family:1,owner:4,price:24,rent:2,boards:6,days:3},
 {name:'Травная лавка',lot:'У сосен',family:2,owner:9,price:36,rent:3,boards:8,days:4}
]
function initLand(v){
 return v.land??={open:false,parcels:ventures.map(()=>({mode:0,until:0,again:0,float:0,closed:false,last:null}))}
}
function validLand(v){
 const land=v.land
 if(land===undefined)return true
 return !!land&&(land.swap===undefined||typeof land.swap==='boolean')&&typeof land.open==='boolean'&&Array.isArray(land.parcels)&&land.parcels.length===2&&
 land.parcels.every((p,i)=>p&&validCounter(v,p,i)&&[0,1,2].includes(p.mode)&&typeof p.closed==='boolean'&&
 naturalNumber(p.float)&&p.float<=16&&(!p.mode||p.closed===(p.float===0))&&naturalNumber(p.again)&&naturalNumber(p.until)&&
 (!p.mode?!p.until&&!p.closed&&!p.float&&!p.last:land.open&&(!p.until||(!p.closed&&p.until>v.days&&p.until<=v.days+ventures[i].days)))&&
 (p.last===null||p.last&&['local','foreign','rent','cost','profit'].every(k=>naturalNumber(p.last[k]))))
}
function landBill(i,mode){
 const q=ventures[i]
 return 16+3*q.boards+(mode===2?q.price:0)
}
function canApply(v,i){
 const q=ventures[i],p=v.land.parcels[i]
 return v.land.open&&!p.mode&&p.again<=v.days&&!v.accounts[q.family].debt&&
 v.funds[q.family]>=landBill(i,1)+familySize[q.family]*4
}
function landDeal(v,i,action){
 const land=initLand(v)
 if(action==='survey'){
  if(land.open||v.days<7||v.cash<20||v.boards<4)return false
  v.cash-=20;v.boards-=4;land.open=true
  record(v,'Восточный тракт · межевание −20 мон., −4 доски')
  return true
 }
 const q=ventures[i],p=land.parcels[i]
 if(!q)return false
 const j=q.family
 if(p.mine)return false
 if(action==='decline'&&p.closed&&p.again<=v.days){
  p.again=v.days+14;record(v,q.name+' · отказ в помощи на 14 дней');return true
 }
 if(action==='rescue'||action==='restart'){
  if(!p.closed||p.again>v.days)return false
  const cost=16-p.float
  if(action==='rescue'){
   if(v.cash<cost)return false
   v.cash-=cost
  }else{
   if(v.funds[j]<cost+familySize[j]*4||v.accounts[j].debt)return false
   v.funds[j]-=cost
  }
  p.closed=false;p.float=16
  record(v,q.name+' · открыта, −'+cost+(action==='rescue'?' из казны':' у семьи'))
  return true
 }
 if(action==='buyout'){
  if(p.mode!==1||p.until||p.closed||v.accounts[j].debt||v.funds[j]<q.price+familySize[j]*4)return false
  p.mode=2;v.funds[j]-=q.price;v.cash+=q.price
  record(v,q.name+' · выкуп земли +'+q.price)
  return true
 }
 if(!canApply(v,i))return false
 if(action==='reject'){p.again=v.days+14;record(v,q.name+' · отказ на 14 дней');return true}
 const mode=action==='lease'?1:action==='sell'?2:0
 const bill=landBill(i,mode)
 if(!mode||v.boards<q.boards||v.funds[j]<bill+familySize[j]*4)return false
 v.boards-=q.boards;v.funds[j]-=bill;v.cash+=bill-16
 p.mode=mode;p.until=v.days+q.days;p.float=16;p.again=0
 record(v,q.name+(mode===1?' · аренда':' · продажа')+' · в казну +'+(bill-16))
 return true
}
function landDay(v){
 const land=initLand(v)
 if(!land.open)return
 land.parcels.forEach((p,i)=>{
  if(p.until&&p.until<=v.days){p.until=0;record(v,ventures[i].name+' · стройка завершена')}
 })
}
function settleShops(v){
 if(!v.land?.open)return
 // Allocate existing purchases once. Alternate priority each week.
 const budgets=v.accounts.map(a=>a.last.extras)
 for(const i of [0,1].map(k=>(v.days/7+k)%2)){
  const q=ventures[i],p=v.land.parcels[i],j=q.family
  if(!p.mode||p.until||p.closed)continue
  const ill=!p.mine&&patient(v,q.owner)
  let local=0
  if(!ill)budgets.forEach((n,buyer)=>{
   if(!p.mine&&j===buyer)return
   const amount=Math.min(n,2)
   budgets[buyer]-=amount;local+=amount
   v.accounts[buyer].last.local+=amount
  })
  const foreign=!ill&&v.bridge===1?3:0
  const gross=p.float+local+foreign
  const cost=Math.min(2,gross)
  const rent=p.mode===1?Math.min(q.rent,gross-cost):0
  const balance=gross-cost-rent
  const profit=Math.max(0,balance-16)
  p.float=balance-profit;p.closed=p.float===0
  p.last={local,foreign,cost,rent,profit}
  v.cash+=rent
  if(p.mine){p.proceeds+=profit;continue}
  v.funds[j]+=profit
  v.accounts[j].last.shop=profit
  v.accounts[j].last.end+=profit;v.accounts[j].start+=profit
  if(p.closed)record(v,q.name+' · закончились оборотные средства')
 }
}
if(typeof module!=='undefined')Object.assign(module.exports,{initLand,landDeal,canApply,landBill,ventures})

// Municipal contracts run in seven-day periods from the hiring date.
const services=[
 {name:'Государственная школа',role:'Учитель',cost:65,boards:6,x:-347,y:-60,art:6,info:'Бесплатно для семей. За 4 недели занятий каждый ученик получает +1 к навыку до 5.'},
 {name:'Сторожевой пост',role:'Начальник стражи',cost:45,boards:4,x:-474,y:-122,art:4,info:'Патруль возвращает 1 доверие за неделю, пока доверие ниже 80.'},
 {name:'Таможня',role:'Таможенник',cost:90,boards:8,x:365,y:-70,art:7,info:'С открытым мостом проезжие купцы платят пошлины раз в неделю.'}
]
const applicants=[1,12,16,17,22]
const guardOrders=[
 {name:'Без снаряжения',gain:1,limit:80},
 {name:'Сигнальные рожки',gain:1,limit:90},
 {name:'Рожки и щиты',gain:2,limit:90}
]
function guardReady(v){
 const post=v.service?.[1]
 return !!(post&&post.ready<=v.days&&v.finance?.forge)
}
function guardBlock(v,choice){
 if(!guardReady(v)||v.guardOrder||!Number.isInteger(choice)||!guardOrders[choice])return 'Прошение недоступно'
 if(!choice)return ''
 if(patient(v,10))return 'Гаррик на больничном'
 if(v.finance.forge!==1)return 'Кузница на паузе'
 if(v.finance.tools<choice)return 'Не хватает инструментов · '+(choice-v.finance.tools)
 if(v.cash<choice*4)return 'Не хватает монет · '+(choice*4-v.cash)
 return ''
}
function supplyGuard(v,choice){
 if(guardBlock(v,choice))return false
 v.guardOrder={choice,day:v.days}
 if(choice){
  v.finance.tools-=choice
  v.cash-=choice*4
  give(v,10,choice*4)
 }
 record(v,choice?guardOrders[choice].name+' · Гаррику −'+choice*4+' мон. · инструменты −'+choice:'Снабжение стражи · отказано')
 return true
}
function patrolEffect(v){
 const {gain,limit}=guardOrders[v.guardOrder?.choice??0]
 return Math.max(0,Math.min(gain,limit-v.trust))
}
if(typeof module!=='undefined')Object.assign(module.exports,{guardReady,guardBlock,supplyGuard,patrolEffect})
// Three completed collections. A sick or unpaid collector cannot accept a delivery.
const tollDeals=[
 {label:'Сохранить пошлину',discount:0,grain:0},
 {label:'Малая скидка',discount:3,grain:2},
 {label:'Большая скидка',discount:6,grain:4}
]
function tollReady(v){
 const post=v.service?.[2]
 return !!(v.bridge===1&&post&&post.ready<=v.days)
}
function tollRate(v,id,choice=v.toll?.left?v.toll.choice:0){
 const plan=tollDeals[choice]
 return {coins:12+3*v.people[id].skill-plan.discount,grain:plan.grain}
}
function signToll(v,choice){
 if(!tollReady(v)||v.toll||![0,1,2].includes(choice))return false
 v.toll={choice,day:v.days,left:choice?3:0}
 record(v,'Пошлины · '+tollDeals[choice].label+(choice?' на три сбора':''))
 return true
}
function collectToll(v,id){
 const {coins,grain}=tollRate(v,id)
 v.cash+=coins;v.grain+=grain
 record(v,'Пошлины на тракте +'+coins+(grain?' · зерно +'+grain:''))
 if(grain&&--v.toll.left===0)record(v,'Договор с купцами завершён · со следующего сбора полная пошлина')
}
if(typeof module!=='undefined')Object.assign(module.exports,{signToll,tollReady,tollRate})
function validService(v){
 if(v.toll!==undefined){
  const t=v.toll
  if(!t||!tollReady(v)||![0,1,2].includes(t.choice)||!naturalNumber(t.day)||t.day<v.service[2].ready||t.day>v.days||
     !naturalNumber(t.left)||t.left>(t.choice?3:0))return false
 }
 if(v.guardOrder!==undefined){
  const g=v.guardOrder
  if(!g||!guardReady(v)||![0,1,2].includes(g.choice)||!naturalNumber(g.day)||g.day<v.service[1].ready||g.day>v.days)return false
 }
 if(v.service===undefined)return true
 const a=v.service
 return Array.isArray(a)&&a.length===services.length&&a.every((p,i)=>p===null||
  p&&[p.ready,p.due,p.weeks].every(naturalNumber)&&typeof p.leave==='boolean'&&
  (p.id===-1?!p.due&&!p.leave:applicants.includes(p.id)&&p.id<population(v)&&p.ready<=v.days&&p.due>0&&p.due<=v.days+7&&a.findIndex(q=>q?.id===p.id)===i))
}
function investCash(v,t,n){
 if(!naturalNumber(n)||!n||t.wallet<n||!naturalNumber(v.cash+n))return false
 t.wallet-=n;v.cash+=n;record(v,'Личный взнос старосты +'+n)
 return true
}
function buildService(v,i){
 const s=services[i]
 if(!s||v.service?.[i]||v.cash<s.cost||v.boards<s.boards)return false
 v.service??=services.map(()=>null)
 v.cash-=s.cost;v.boards-=s.boards
 v.service[i]={ready:v.days+3,id:-1,due:0,leave:false,weeks:0}
 record(v,s.name+' · стройка −'+s.cost+' мон. и '+s.boards+' досок')
 return true
}
function salary(v,id){return 10+2*v.people[id].skill}
function serviceBill(v){
 return (v.district?.master>=0?salary(v,v.district.master):0)+(v.service||[]).reduce((n,p)=>p&&p.id>=0?n+salary(v,p.id):n,0)
}
function canRecruit(v,id){
 return v.district?.master!==id&&applicants.includes(id)&&id<population(v)&&!patient(v,id)&&!v.service?.some(p=>p?.id===id)
}
function recruit(v,i,id){
 const p=v.service?.[i]
 if(!p||p.id!==-1||p.ready>v.days||!canRecruit(v,id))return false
 p.id=id;p.due=v.days+7
 record(v,services[i].role+' · '+villagers[id][0]+' · '+salary(v,id)+' мон./нед.')
 return true
}
function schoolAge(id,days){
 const age=({5:12*360-25,8:18*360-55,2:2*360-9})[id]+days
 return age>=6*360&&age<18*360
}
function serviceDay(v){
 v.service?.forEach((p,i)=>{
  if(!p)return
  const s=services[i]
  if(v.days===p.ready)record(v,s.name+' · открыта вакансия')
  if(p.id<0||p.due>v.days)return
  const pay=salary(v,p.id)
  if(v.cash<pay){
   if(v.days===p.due){v.missed++;record(v,s.name+' · долг по зарплате '+pay)}
   return
  }
  v.cash-=pay;give(v,p.id,pay)
  record(v,s.role+' · '+villagers[p.id][0]+' −'+pay)
  if(!patient(v,p.id)){
   p.weeks++
   if(i===1){
    const gain=patrolEffect(v)
    if(gain){v.trust+=gain;record(v,'Патруль · доверие +'+gain)}
   }
   if(i===2&&v.bridge===1)collectToll(v,p.id)
  }else record(v,s.name+' · оплаченный больничный')
  if(p.leave){p.id=-1;p.due=0;p.leave=false}
  else p.due=v.days+7
 })
}
if(typeof module!=='undefined')Object.assign(module.exports,{investCash,buildService,recruit,serviceBill,services})

// Ownership transfer includes working capital. Never draw from the public treasury.
function validBusinesses(v){
 const a=v.academy
 return naturalNumber(v.personalDue??0)&&naturalNumber(v.lastPersonal??0)&&(a===undefined||a&&Number.isInteger(a.owner)&&a.owner>=-2&&a.owner<households(v)&&
 [a.cash,a.ready,a.last].every(naturalNumber)&&a.ready<=v.days+3)&&
 (v.lessons===undefined||Array.isArray(v.lessons)&&v.lessons.length===3&&v.lessons.every(n=>naturalNumber(n)&&n<4))&&
 (v.land?.parcels??[]).every(p=>p.mine===undefined||p.mine===true&&p.mode&&!p.until&&naturalNumber(p.proceeds))
}
function foundSchool(v,j){
 if(v.academy||!Number.isInteger(j)||j< -1||j>=households(v))return false
 if(j>=0){
  if(v.funds[j]<120||v.accounts[j].debt)return false
  v.funds[j]-=90
 }
 v.academy={owner:j,cash:40,ready:v.days+3,last:0}
 record(v,'Частная школа · '+(j<0?'Дом Астервейн':families[j])+' вложил 90 мон.')
 return true
}
function enterprise(v,i){return i===2?v.academy:v.land?.parcels[i]}
function buyPrice(v,i){
 const p=enterprise(v,i)
 if(!p)return 0
 if(i===2)return p.ready<=v.days&&p.owner!==-2?60+p.cash:0
 return p.mode&&!p.until&&!p.mine?30+p.float+(p.mode===2?ventures[i].price:0):0
}
function acquire(v,t,i,quote){
 const price=buyPrice(v,i),p=enterprise(v,i)
 if(!price||quote!==price||t.wallet<price)return false
 const seller=i===2?p.owner:ventures[i].family
 if(seller>=0)v.funds[seller]+=price
 t.wallet-=price
 if(i===2)p.owner=-2
 else{p.mine=true;p.proceeds=0;p.last=null}
 record(v,'Личная покупка · '+(i===2?'Частная школа':ventures[i].name)+' −'+price)
 return true
}
function businessTransfer(v,t,i,collect){
 const p=enterprise(v,i)
 if(!p||!(i===2?p.owner===-2:p.mine))return false
 const n=collect?(i===2?Math.max(0,p.cash-8):p.proceeds):(i===2?Math.max(0,40-p.cash):16-p.float)
 if(!n||(!collect&&t.wallet<n))return false
 t.wallet+=collect?n:-n
 if(i===2)p.cash+=collect?-n:n
 else if(collect)p.proceeds=0
 else{p.float=16;p.closed=false}
 record(v,(collect?'В кошелёк +':'Из кошелька −')+n+' · '+(i===2?'Частная школа':ventures[i].name))
 return true
}
function schoolChoice(v,id){
 if(!schoolAge(id,v.days))return ''
 const j=villagers[id][1],a=v.academy,p=v.service?.[0]
 if(a&&a.ready<=v.days&&a.cash>=8&&!v.accounts[j].debt&&v.funds[j]>=40)return 'Частная школа'
 if(p&&p.id>=0&&p.due>v.days&&!patient(v,p.id))return 'Государственная школа'
 return 'Нет места'
}
function schoolWeek(v){
 const a=v.academy
 if(!a&&!v.service?.[0])return
 const places=[2,5,8].map(id=>schoolChoice(v,id))
 if(a&&a.ready<=v.days){
  a.last=0
  if(a.cash>=8)a.cash-=8
 }
 v.lessons??=[0,0,0]
 ;[2,5,8].forEach((id,k)=>{
  const school=places[k]
  if(!school||school==='Нет места')return
  const paid=school==='Частная школа'
  if(paid){v.funds[villagers[id][1]]-=10;a.cash+=10;a.last+=10}
  v.lessons[k]+=paid?2:1
  if(v.lessons[k]>=4){
   v.lessons[k]-=4
   if(v.people[id].skill<5){v.people[id].skill++;record(v,school+' · '+villagers[id][0]+' · навык +1')}
  }
 })
}
if(typeof module!=='undefined')Object.assign(module.exports,{acquire,buyPrice,foundSchool,businessTransfer,schoolChoice})
function businessCount(v){
 return (v.academy?.owner===-2?1:0)+(v.land?.parcels.filter(p=>p.mine).length??0)
}
function ownedLandTax(v){return v.land?.parcels.filter(p=>p.mine&&p.mode===2).length??0}
function collectPersonal(v,t){
 const tax=v.finance.tax+businessCount(v)+ownedLandTax(v)+(v.personalDue||0)
 const n=Math.min(t.wallet,tax)
 t.wallet-=n;v.cash+=n;v.personalDue=tax-n;v.lastPersonal=n
 record(v,'Староста · налоги +'+n+(v.personalDue?' · остаток '+v.personalDue:''))
}

// North of the old village. Addresses are stable across save versions.
const blocks=Array.from({length:20},(_,i)=>({
 x:((i%10)-4.5)*144,y:i<10?-622:-452,street:i<10?'Сосновая':'Липовая',
 wood:[0,2,6,9,10,12,17,19].includes(i),outer:[0,1,8,9].includes(i%10)
}))
const plans14=[
 ['Хижина',35,4,2,2,0,68],['Семейный дом',75,8,5,3,3,90],
 ['Просторный дом',120,12,7,4,5,102],['Общежитие',200,18,12,5,7,108],
 ['Доходный дом',450,30,24,7,8,114],['Артель',85,8,0,3,2,95],
 ['Личная усадьба',115,0,0,5,6,109],
 ...services.map(s=>[s.name,s.cost,s.boards,0,3,s.art,91]),
 ['Лечебница',48,6,0,0,0,82],['Частная школа',0,0,0,0,8,91],
 ...ventures.map((q,i)=>[q.name,0,0,0,0,i?5:3,98])
].map(([name,cost,boards,cap,days,art,w])=>({name,cost,boards,cap,days,art,w}))
const leaseTypes=['Бесплатно','Аренда','Ипотека','Дарение','Временно']
function district(v){
 return v.district??={sites:[],cleared:[],queue:[],history:[],expanded:false,paving:0,master:-1}
}
function validDistrict(v){
 const d=v.district
 if(d===undefined)return true
 if(!d||d.refused!==undefined&&(!d.refused||typeof d.refused!=='object'||!Object.values(d.refused).every(naturalNumber))||typeof d.expanded!=='boolean'||![0,1,2].includes(d.paving)||!Array.isArray(d.sites)||d.sites.length>20||
 ![d.cleared,d.queue,d.history].every(Array.isArray)||!d.cleared.every(i=>Number.isInteger(i)&&blocks[i])||
 !d.queue.every(j=>naturalNumber(j)&&j<7)||!d.history.every(e=>typeof e==='string'&&e.length<180)||
 !(d.master===-1||applicants.includes(d.master)&&d.master<population(v)&&!v.service?.some(p=>p?.id===d.master)))return false
 const ids=new Set(),types=new Set(),familiesSeen=new Set()
 for(const a of d.sites){
  if(!a||!naturalNumber(a.id)||!blocks[a.id]||ids.has(a.id)||(!d.expanded&&blocks[a.id].outer)||!naturalNumber(a.kind)||!plans14[a.kind]||a.kind>=5&&types.has(a.kind)||!naturalNumber(a.ready)||!Array.isArray(a.leases))return false
  if(a.kind>=7&&a.kind<=9&&!v.service?.[a.kind-7]||a.kind===10&&!v.health?.level||a.kind===11&&v.academy?.owner!==-2||a.kind>=12&&!v.land?.parcels[a.kind-12]?.mine)return false
  ids.add(a.id);types.add(a.kind)
  let used=0
  for(const l of a.leases){
   if(!l||!naturalNumber(l.term)||!naturalNumber(l.j)||l.j>=households(v)||familiesSeen.has(l.j)||![l.mode,l.due,l.end,l.left,l.rate,l.paid,l.late].every(naturalNumber)||l.mode>4)return false
   familiesSeen.add(l.j);used+=familySize[l.j]
  }
  if(used>plans14[a.kind].cap)return false
  if(familyOwned(a)&&(a.leases.length!==1||a.kind>2))return false
  if(a.upgrade!==undefined&&(!Number.isInteger(a.upgrade)||a.upgrade<=a.kind||a.upgrade>4||a.ready<=v.days||familyOwned(a)))return false
 }
 return d.master===-1||types.has(5)&&naturalNumber(d.renew)
}
function siteOf(v,kind){return v.district?.sites.find(a=>a.kind===kind)}
function tenancy(v,j){return v.district?.sites.find(a=>a.leases.some(l=>l.j===j))}
function capacity(a){return plans14[a.kind].cap-a.leases.reduce((n,l)=>n+familySize[l.j],0)}
function familyOwned(a){return a.leases.some(l=>l.mode===2||l.mode===3)}
function vacancies(v,a){return a.ready>v.days||familyOwned(a)?0:capacity(a)}
function expansionQuote(v,a,target){
 if(!v.district?.sites.includes(a)||a.ready>v.days||familyOwned(a)||
    !Number.isInteger(target)||target<=a.kind||target>4)return null
 const before=plans14[a.kind],after=plans14[target],crew=builder(v)
 const cost=Math.ceil((after.cost-before.cost)*(crew ? .9 : 1))
 const boards=after.boards-before.boards,days=Math.max(1,after.days-before.days+1-(crew?1:0))
 const busy=crewWait(v)
 const problems=[]
 if(busy)problems.push('Бригада занята ещё '+busy+' дн.')
 if(cost>v.cash)problems.push('Не хватает монет · '+(cost-v.cash))
 if(boards>v.boards)problems.push('Не хватает досок · '+(boards-v.boards))
 return {cost,boards,days,extra:after.cap-before.cap,problems}
}
function expandHome(v,a,target){
 const q=expansionQuote(v,a,target)
 if(!q||q.problems.length)return false
 v.cash-=q.cost;v.boards-=q.boards
 a.upgrade=target;a.ready=v.days+q.days
 housingRecord(v,address(a)+' · расширение · −'+q.cost+' мон. · −'+q.boards+' дос.')
 return true
}
function address(a){if(a.id===-1)return 'Старая деревня';const b=blocks[a.id];return b.street+', '+(a.id%10+1)}
function builder(v){return v.district?.master>=0&&!patient(v,v.district.master)}
function estimateSite(v,kind,id,move){
 const d=district(v),s=plans14[kind],b=blocks[id],privatePay=kind===6||kind>=11
 const clear=b.wood&&!d.cleared.includes(id)
 const crew=builder(v),days=move?0:Math.max(s.days?1:0,s.days-(crew?1:0))
 const bill=(move||kind>=11)?12:Math.ceil(s.cost*(crew&&!privatePay&&kind<6 ? .9 : 1))
 const cost=bill+(clear?5:0),boards=privatePay?0:move?2:s.boards
 const wait=crewWait(v)
 let reason=''
 if(b.outer&&!d.expanded)reason='Земля короны'
 else if(d.sites.some(a=>a.id===id))reason='Участок занят'
 else if(days&&wait)reason='Бригада занята ещё '+wait+' дн.'
 else if(v.boards<boards)reason='Нужны доски'
 else if(!privatePay&&v.cash<cost)reason='Не хватает в казне'
 return {clear,privatePay,cost,boards,days,reason}
}
function legacySite(v,kind){
 if(kind<7||kind>10||siteOf(v,kind))return null
 const p=v.service?.[kind-7]
 if(kind===10?!v.health.level:!p)return null
 return {id:-1,kind,ready:p?.ready??0,leases:[]}
}
function movable(v,a){
 if(!a||a.ready>v.days||a.leases.length)return false
 const k=a.kind
 if(k===5)return v.district.master<0
 if(k===6)return false
 if(k>=7&&k<=9)return v.service[k-7].id===-1
 if(k===10)return !v.health.patients.some(p=>p.care)
 if(k===11)return v.academy?.owner===-2
 if(k>=12)return v.land.parcels[k-12].mine
 return true
}
function placeSite(v,t,kind,id,move){
 const d=district(v),q=estimateSite(v,kind,id,move),s=plans14[kind]
 if(q.reason||q.privatePay&&t.wallet<q.cost)return false
 if(move){
  if(move.kind!==kind||!movable(v,move))return false
  if(!d.sites.includes(move)&&(!legacySite(v,kind)||move.id!==-1))return false
 }else{
  if(kind>=5&&siteOf(v,kind))return false
  if(kind>=7&&kind<=9){
   if(!buildService(v,kind-7))return false
   v.service[kind-7].ready=v.days+q.days
  }else if(kind===10){
   if(!clinicAction(v,'build'))return false
  }else if(kind===11){
   if(v.academy?.owner!==-2||v.academy.ready>v.days)return false
  }else if(kind>=12&&!v.land.parcels[kind-12].mine)return false
 }
 const charged=!move&&kind>=7&&kind<=10
 if(q.privatePay)t.wallet-=q.cost
 else v.cash-=q.cost-(charged?s.cost:0)
 if(!charged)v.boards-=q.boards
 if(q.clear){d.cleared.push(id);v.logs+=4}
 const a=move||{kind,leases:[]}
 a.id=id;a.ready=v.days+q.days
 if(!d.sites.includes(a))d.sites.push(a)
 record(v,s.name+' · '+address(a)+' · '+(q.privatePay?'кошелёк':'казна')+' −'+q.cost)
 return true
}
function demolish(v,a){
 if(!a||(!v.district?.sites.includes(a)&&!(a.id===-1&&legacySite(v,a.kind)))||a.kind>=11||a.kind===6||!movable(v,a))return false
 const k=a.kind
 if(k>=7&&k<=9)v.service[k-7]=null
 if(k===10)v.health.level=0
 const n=Math.floor(plans14[k].boards/2)
 v.boards+=n;if(a.id!==-1)v.district.sites.splice(v.district.sites.indexOf(a),1)
 record(v,'Снос · '+address(a)+' · доски +'+n);return true
}
function needsHouse(v,j){
 if(!j&&v.moveIn)return false
 if(j===households(v))return admissionOpen(v)
 return !(v.district?.refused?.[j]>v.days)&&j>=0&&j<households(v)&&!tenancy(v,j)&&!v.buildUntil[j]&&v.homes[j]===0&&v.funds[j]<25
}
function canHouse(v,a,j){
 return v.district?.sites.includes(a)&&needsHouse(v,j)&&vacancies(v,a)>=familySize[j]
}
function leaseDue(l){
 if(l.mode===2)return Math.min(l.left,l.rate+l.late)
 return l.mode===1?l.rate+l.late:0
}
function housingExpense(v,j,key,n){
 if(!n)return
 const a=initAccounts(v)[j]
 a[key]=(a[key]??0)+n
}
function mortgageTerms(cost,deposit,weeks,interest){
 const left=Math.ceil((cost-deposit)*(100+interest)/100)
 return {left,rate:Math.ceil(left/weeks),total:deposit+left}
}
function houseContract(v,a,j,mode,deposit=0,weeks=14,interest=0){
 if(!canHouse(v,a,j)||!Number.isInteger(mode)||!leaseTypes[mode])return false
 const s=plans14[a.kind],newcomer=j===households(v)
 if((mode===2||mode===3)&&(a.leases.length||a.kind>2)||mode===4&&newcomer)return false
 if(![0,5,10].includes(deposit)||![7,14,28].includes(weeks)||![0,5,10].includes(interest)||deposit>(newcomer?20:v.funds[j]))return false
 if(newcomer){
  const g=v.growth
  g.site=g.lots.includes(0)?1:0;g.until=v.days;g.refused=false;arrivalDay(v)
 }
 const left=mode===2?mortgageTerms(s.cost,deposit,weeks,interest).left:0
 const paid=mode===2?deposit:0
 v.funds[j]-=paid;v.cash+=paid
 housingExpense(v,j,'downPayment',paid)
 a.leases.push({j,mode,due:v.days+7,end:mode===4?v.days+28:0,term:mode===2?weeks:0,left,rate:mode===1?2:Math.ceil(left/weeks),paid,late:0})
 v.district.queue=v.district.queue.filter(n=>n!==j)
 housingRecord(v,families[j]+' · '+address(a)+' · '+leaseTypes[mode]+(paid?' +'+paid:''))
 return true
}
function housingRecord(v,text){
 record(v,text)
 const log=v.district.history
 log.unshift('День '+(v.days+1)+' · '+text);log.length=Math.min(40,log.length)
}
function finishSite(v,a){
  if(a.upgrade!==undefined&&a.ready<=v.days){
   a.kind=a.upgrade;delete a.upgrade
   housingRecord(v,address(a)+' · расширение завершено · '+plans14[a.kind].cap+' мест')
  }else if(a.ready===v.days)record(v,plans14[a.kind].name+' · готово · '+address(a))
}
function districtDay(v){
 const d=district(v)
 const level=v.cash>=1200&&v.trust>=65?2:v.cash>=650?1:0
 if(level>d.paving){d.paving=level;record(v,level===1?'Улицы покрыты гравием':'На улицах уложена брусчатка')}
 if(d.master>=0&&v.days>=d.renew){
  const pay=salary(v,d.master)
  if(v.cash>=pay){v.cash-=pay;give(v,d.master,pay);d.renew=v.days+7;record(v,'Артель · зарплата −'+pay)}
  else{d.master=-1;record(v,'Артель · нет средств на следующий договор')}
 }
 for(const a of d.sites){
  finishSite(v,a)
  for(const l of [...a.leases]){
   if(l.end&&v.days>=l.end){
    a.leases.splice(a.leases.indexOf(l),1);housingRecord(v,families[l.j]+' · срок истёк, возврат домой');continue
   }
   if(l.mode===3||v.days<l.due)continue
   l.due+=7
   const j=l.j,owed=leaseDue(l)
   if(l.term)l.term--
   const pay=Math.min(owed,Math.max(0,v.funds[j]-familySize[j]*2))
   housingExpense(v,j,l.mode===2?'mortgagePaid':'rentPaid',pay)
   v.funds[j]-=pay;v.cash+=pay;l.paid+=pay;l.late=owed-pay
   if(l.mode===2){
    l.left-=pay
    l.rate=l.term?Math.ceil((l.left-l.late)/l.term):0
    if(!l.left){l.mode=3;housingRecord(v,families[j]+' · ипотека погашена, дом в собственности')}
   }
   const upkeep=l.mode===3?0:Math.min(1,v.cash)
   v.cash-=upkeep
   housingRecord(v,families[j]+' · платёж +'+pay+' · содержание −'+upkeep+(l.late?' · просрочено '+l.late:''))
  }
 }
}
if(typeof module!=='undefined')Object.assign(module.exports,{district,blocks,placeSite,houseContract,demolish,estimateSite,capacity,siteOf,expansionQuote,expandHome,vacancies,leaseDue,mortgageTerms})

// The original plot stays in the old village even after the manor opens.
const founderStages=['Хижина','Добротный дом','Особняк']
function validFounder(v){
 const f=v.founder
 if(f===undefined)return true
 if(!f||!Array.isArray(f.completed)||f.completed.length>2||!naturalNumber(f.ready)||typeof f.primary!=='boolean')return false
 if(f.look!==undefined&&(!naturalNumber(f.look)||f.look>f.completed.length))return false
 if(!f.completed.every((day,i)=>naturalNumber(day)&&day<=v.days&&(!i||day>=f.completed[i-1])))return false
 return !f.ready||f.completed.length<2&&f.ready>v.days&&f.ready<=v.days+plans[f.completed.length].days
}
function founderQuote(v){
 const level=v.founder?.completed.length??0,p=plans[level]
 if(!p||v.founder?.ready)return null
 return {level,cost:p.boards*3+p.labor,days:Math.max(1,p.days-(builder(v)?1:0)),busy:crewWait(v)}
}
function crewWait(v){
 const waits=(v.district?.sites??[]).map(a=>a.ready-v.days).filter(n=>n>0)
 for(const a of Object.values(v.improvements??{}))if(a.ready>v.days)waits.push(a.ready-v.days)
 if(v.founder?.ready>v.days)waits.push(v.founder.ready-v.days)
 return waits.sort((a,b)=>a-b)[waits.length-(builder(v)?2:1)]??0
}
function startFounder(v,t,level){
 const q=founderQuote(v)
 if(!q||q.level!==level||q.busy||t.wallet<q.cost)return false
 t.wallet-=q.cost
 v.founder??={completed:[],ready:0,primary:false}
 v.founder.ready=v.days+q.days
 record(v,'Дом основателя · '+founderStages[level+1]+' · кошелёк −'+q.cost)
 return true
}
function finishFounder(v,instant=false){
 const f=v.founder
 if(!f?.ready||!instant&&f.ready>v.days)return
 f.completed.push(v.days);f.ready=0
 record(v,'Дом основателя · '+founderStages[f.completed.length]+' · работы завершены')
}
function manorPrimary(v){
 const a=siteOf(v,6)
 return !!a&&a.ready<=v.days&&!v.founder?.primary
}
if(typeof module!=='undefined')Object.assign(module.exports,{startFounder,founderQuote,manorPrimary})

// A service may have both a staffing record and a district address.
// List that building once, using the address as its primary record.
function activeWorks(v){
 const jobs=[]
 function add(type,id,name,due,crew=false){
  if(due>v.days)jobs.push({type,id,name,due,crew})
 }
 for(const a of v.district?.sites??[]){
  const name=plans14[a.upgrade??a.kind].name
  add('site',a.id,a.upgrade===undefined?name:'Расширение · '+name,a.ready,true)
 }
 for(const [key,state] of Object.entries(v.improvements??{}))add("facility",key,facilities[key].name,state.ready,true)
 add('founder',0,'Дом основателя',v.founder?.ready,true)
 add('move',0,'Переезд семьи Эйлин',v.moveIn)
 v.buildUntil?.forEach((due,i)=>add('home',i,'Дом семьи '+families[i],due))
 v.land?.parcels.forEach((p,i)=>add('store',i,ventures[i].name,p.until))
 v.service?.forEach((p,i)=>{
  if(!siteOf(v,i+7))add('civil',i,services[i].name,p?.ready)
 })
 add('civil',3,'Частная школа',v.academy?.ready)
 if(v.growth?.site>=0)add('arrival',v.growth.site,'Переселение · '+families[households(v)],v.growth.until)
 return jobs.sort((a,b)=>a.due-b.due)
}
if(typeof module!=='undefined')Object.assign(module.exports,{activeWorks})

// Orders paid by the village are separate from weekly household purchases.
const localGoods=[
 {key:'boards',name:'Доски',icon:'boards',price:5,limit:12},
 {key:'medicine',name:'Лекарства',icon:'medicine',price:8,limit:3}
]
function validCounter(v,p,i){
 const c=p.counter
 return c===undefined||!!(p.mode&&!p.until&&c&&naturalNumber(c.week)&&c.week<=Math.floor(v.days/7)&&
  naturalNumber(c.sold)&&c.sold<=localGoods[i].limit)
}
function localOffer(v,i){
 const item=localGoods[i],p=v.land?.parcels[i],q=ventures[i],week=Math.floor(v.days/7)
 const sold=p?.counter?.week===week?p.counter.sold:0
 const left=item.limit-sold
 let reason=''
 if(!p?.mode)reason='Лавка ещё не открыта'
 else if(p.until)reason='До открытия · '+(p.until-v.days)+' дн.'
 else if(p.mine)reason='Нельзя покупать за счёт казны у себя'
 else if(p.closed)reason='Лавка закрыта'
 else if(patient(v,q.owner))reason=villagers[q.owner][0]+' на больничном'
 else if(!left)reason='Пополнение через '+(7-v.days%7)+' дн.'
 const stock=i?v.health.medicine:v.boards
 const max=reason?0:i?Math.min(left,12-stock):left
 if(!reason&&i&&!v.health.level)reason='Сначала открой лечебницу'
 if(!reason&&i&&stock>=12)reason='Аптека заполнена'
 return {week,left,stock,reason,max:reason?0:max}
}
function localQuote(v,key,n){
 if(!Number.isInteger(n)||n<1)return null
 if(key==='food'&&n<=3){
  const qty=n*population(v)
  return {cost:Math.ceil(qty*5/9),qty,stock:v.food,seller:'Привозная еда'}
 }
 if(key==='timber'&&n<=12)return {cost:6*n,qty:n,stock:v.boards,seller:'Местные плотники'}
 const i=localGoods.findIndex(item=>item.key===key)
 if(i<0)return null
 const offer=localOffer(v,i)
 if(n>offer.max)return null
 return {cost:n*localGoods[i].price,qty:n,stock:offer.stock,seller:ventures[i].name}
}
function buyLocal(v,key,n,price,day){
 const quote=localQuote(v,key,n)
 if(!quote||day!==v.days||quote.cost!==price||v.cash<price||!naturalNumber(quote.stock+quote.qty))return false
 let label
 if(key==='food'){
  v.food+=quote.qty;label='еда'
 }else if(key==='timber'){
  give(v,4,price);v.boards+=n;label='доски'
 }else{
  const i=localGoods.findIndex(item=>item.key===key),q=ventures[i],p=v.land.parcels[i]
  const {week,left}=localOffer(v,i)
  const reserve=Math.min(16-p.float,price),profit=price-reserve
  if(!naturalNumber(v.funds[q.family]+profit))return false
  p.counter={week,sold:localGoods[i].limit-left+n}
  p.float+=reserve;v.funds[q.family]+=profit
  const a=v.accounts[q.family]
  a.orders=(a.orders??0)+profit
  if(i)v.health.medicine+=n
  else v.boards+=n
  label=localGoods[i].name.toLowerCase()
 }
 v.cash-=price
 record(v,quote.seller+' · '+label+' +'+quote.qty+' · −'+price+' мон.')
 return true
}
if(typeof module!=='undefined')Object.assign(module.exports,{localOffer,localQuote,buyLocal})

// A combined construction order is only charged after the site accepts the work.
function siteOrder(v,kind,id,move){
 const q=estimateSite(v,kind,id,move)
 if(q.reason!=='Нужны доски')return null
 const qty=q.boards-v.boards
 const price=qty*6
 return {qty,price,total:q.cost+price,days:q.days}
}
function supplySite(v,t,kind,id,move,offer){
 const fresh=siteOrder(v,kind,id,move)
 if(!fresh||!offer||fresh.total>v.cash||fresh.total!==offer.total||fresh.qty!==offer.qty||fresh.days!==offer.days)return false
 const stock=v.boards
 v.boards+=fresh.qty
 if(!placeSite(v,t,kind,id,move)){
  v.boards=stock
  return false
 }
 v.cash-=fresh.price
 give(v,4,fresh.price)
 record(v,'Плотники · доски для стройки +'+fresh.qty+' · −'+fresh.price+' мон.')
 return true
}
if(typeof module!=='undefined')Object.assign(module.exports,{siteOrder,supplySite})

// Prologue decisions are never made by offline progression.
const trailChoices=[
 [
  {title:'Выслать патруль',trust:6,icon:'people',result:'Стража заметила разведчиков и вывела караван на безопасную дорогу.'},
  {title:'Укрепить мост',key:'boards',cost:4,trust:4,icon:'boards',result:'Плотники поставили ворота у моста. Гоблины ушли за реку.'},
  {title:'Созвать ночной дозор',trust:1,icon:'bridge',result:'Жители выставили дозор. Увидев факелы, гоблины отступили.'}
 ],
 [
  {title:'Заплатить монетой',key:'cash',cost:30,trust:3,icon:'chest',result:'Сборщик принял монеты и выдал расписку с печатью барона.'},
  {title:'Отдать зерно',key:'grain',cost:18,trust:2,icon:'sack',result:'Сборщик отправил зерно в замок. Весь сбор зачтён.'},
  {title:'Зачесть защиту тракта',trust:-4,icon:'bridge',result:'Барон зачёл охрану дороги вместо дани. Часть жителей недовольна бесплатной службой.'}
 ]
]
function validTrail(v){
 const a=v.trail
 if(a===undefined)return true
 const decision=(p,i)=>p&&naturalNumber(p.day)&&p.day<=v.days&&naturalNumber(p.choice)&&p.choice<trailChoices[i].length
 return !!(a&&v.bridge===1&&v.finance?.delivery&&decision(a.watch,0)&&
  (a.tribute===undefined||decision(a.tribute,1)&&a.tribute.day>=a.watch.day+3))
}
function trailStage(v){
 if(v.bridge!==1||!v.finance?.delivery)return -1
 if(!v.trail)return 0
 if(v.trail.tribute)return 3
 return v.days<v.trail.watch.day+3?1:2
}
function trailBlock(v,chapter,index){
 if((chapter!==0&&chapter!==1)||trailStage(v)!==chapter*2||!naturalNumber(index))return 'Дело недоступно'
 const a=trailChoices[chapter][index]
 if(!a)return 'Нет такого решения'
 if(!chapter&&!index){
  const guard=v.service?.[1]
  if(!guard||guard.ready>v.days)return 'Нужен готовый сторожевой пост'
  if(guard.id<0)return 'Найми начальника стражи'
  if(guard.due<=v.days)return 'Сначала выплати жалованье'
  if(patient(v,guard.id))return 'Начальник стражи на больничном'
 }
 if(a.key&&v[a.key]<a.cost)return 'Не хватает · '+(a.cost-v[a.key])
 return ''
}
function settleTrail(v,chapter,index){
 if(trailBlock(v,chapter,index))return false
 const a=trailChoices[chapter][index],decision={day:v.days,choice:index}
 if(a.key)v[a.key]-=a.cost
 const previous=v.trust
 v.trust=Math.max(0,Math.min(100,v.trust+a.trust))
 if(chapter===0)v.trail={watch:decision}
 else v.trail.tribute=decision
 record(v,(chapter?'Дань':'Дозор')+' · '+a.title+(a.key?' −'+a.cost+' '+({boards:'дос.',grain:'зерна',cash:'мон.'})[a.key]:'')+' · доверие '+previous+' → '+v.trust)
 return true
}
if(typeof module!=='undefined')Object.assign(module.exports,{trailStage,trailBlock,settleTrail})

// The mine has its own granary and ore yard. A contracted load leaves the yard
// immediately. The first day closes the outward leg and the second the return.
function mineStocks(v){return v.mine??{grain:30,ore:24,load:0,trips:0}}
function validMine(v){
 const m=v.mine
 return m===undefined||!!(m&&v.bridge===1&&naturalNumber(m.grain)&&m.grain<=60&&naturalNumber(m.ore)&&m.ore<=40&&
  naturalNumber(m.trips)&&validOreDeal(v,m)&&[0,10,13,16].includes(m.load)&&
  (!m.load||v.order>0&&!v.finance?.caravan&&(v.order!==2||m.grain<=30)))
}
const oreTerms=[
 {name:'Без договора',tools:0,min:0},
 {name:'Поставка кирок',tools:2,min:13},
 {name:'Оснащение шахты',tools:4,min:16}
]
function validOreDeal(v,m){
 const d=m.deal
 if(d===undefined)return true
 if(!d||!m.trips||![0,1,2].includes(d.choice)||!naturalNumber(d.day)||d.day>v.days)return false
 return naturalNumber(d.left)&&d.left<=(d.choice?3:0)&&naturalNumber(d.bonus)&&
  (d.choice?d.bonus%3===0&&d.bonus>=3*(3-d.left)&&d.bonus<=3*d.choice*(3-d.left):d.bonus===0)
}
function signOreDeal(v,choice){
 const m=v.mine
 if(!m?.trips||m.deal||![0,1,2].includes(choice))return false
 const term=oreTerms[choice]
 if(v.finance.tools<term.tools)return false
 v.finance.tools-=term.tools
 m.deal={choice,day:v.days,left:choice?3:0,bonus:0}
 record(v,'Каменный Лог · '+term.name+(choice?' · инструментов −'+term.tools:''))
 return true
}
function mineQuote(v){
 const m=mineStocks(v),base=m.grain<12?16:m.grain<24?13:10
 const ore=m.deal?.left?Math.max(base,oreTerms[m.deal.choice].min):base
 let reason=''
 if(v.bridge!==1)reason='Нужен мост'
 else if(v.order||v.finance.caravan)reason='Караван в пути'
 else if(m.grain>30)reason='У соседей достаточно зерна'
 else if(m.ore<ore)reason='На руднике не хватает руды · '+(ore-m.ore)
 else if(v.grain<30)reason='Нужно ещё зерна · '+(30-v.grain)
 return {ore,reason,base}
}
function mineDispatch(v,qty){
 const offer=mineQuote(v)
 if(offer.reason||qty!==offer.ore)return false
 const m=v.mine=mineStocks(v)
 v.grain-=30;m.ore-=qty;m.load=qty;v.order=2
 if(qty>offer.base){
  m.deal.left--;m.deal.bonus+=qty-offer.base
  record(v,'Договор рудника · добавлено к грузу '+(qty-offer.base)+' руды, осталось льгот '+m.deal.left)
 }
 record(v,'Рудник · отправлено 30 зерна, ждём руду +'+qty)
 return true
}
function mineDay(v){
 if(v.bridge!==1)return
 const m=v.mine=mineStocks(v)
 if(v.order===2&&m.load){
  m.grain+=30
  record(v,'Каменный Лог получил зерно · повозка возвращается')
 }
 const fed=m.grain>=2
 m.grain=Math.max(0,m.grain-2)
 m.ore=Math.min(40,m.ore+(fed?2:1))
}
function deliverBarter(v){
 const m=v.mine,load=m?.load||6
 v.ore+=load
 v.finance.delivery={id:-1,day:v.days,price:0}
 if(m?.load){
  v.finance.delivery.mine=load
  m.load=0;m.trips++
 }
 delete v.finance.departure
 record(v,'Доставка из Каменного Лога · +'+load+' медной руды')
}
if(typeof module!=='undefined')Object.assign(module.exports,{mineQuote,mineDispatch,mineStocks,signOreDeal})

// Upgrades keep the original building, location and production during works.
const facilities={
 mill:{name:'Лесопилка',art:3,x:-210,y:267,place:'Берег реки',stages:['Деревянный навес','Крытый склад','Цех с двумя пилами'],prices:[[55,6,3],[95,12,4]]},
 well:{place:'Центр деревни',name:'Колодец',art:4,x:0,y:113,stages:['Деревянный ворот','Мощёная площадка','Каменный павильон'],prices:[[32,4,2],[68,6,3]]}
}
function validFacilities(v){
 if(v.improvements===undefined)return true
 return !!v.improvements&&typeof v.improvements==='object'&&!Array.isArray(v.improvements)&&
  Object.entries(v.improvements).every(([key,state])=>Object.hasOwn(facilities,key)&&(key!=='mill'||v.mill===1)&&state&&
   [0,1,2].includes(state.level)&&naturalNumber(state.ready)&&(!state.ready||
    state.level<2&&state.ready>v.days&&state.ready<=v.days+facilities[key].prices[state.level][2]))
}
function facilityLevel(v,key){return v.improvements?.[key]?.level??0}
function facilityQuote(v,key){
 if(!Object.hasOwn(facilities,key)||key==='mill'&&v.mill!==1)return null
 const level=facilityLevel(v,key),info=facilities[key]
 if(level===2||v.improvements?.[key]?.ready)return null
 const [price,boards,time]=info.prices[level],master=builder(v)
 return {level,cost:master?Math.ceil(price*.9):price,boards,days:master?time-1:time,busy:crewWait(v)}
}
function startFacility(v,key,quote){
 const q=facilityQuote(v,key)
 if(!q||!quote||q.busy||v.cash<q.cost||v.boards<q.boards||
   ['level','days','cost','boards'].some(k=>q[k]!==quote[k]))return false
 v.cash-=q.cost;v.boards-=q.boards
 v.improvements??={}
 v.improvements[key]={level:q.level,ready:v.days+q.days}
 record(v,facilities[key].name+' · улучшение −'+q.cost+' мон. и '+q.boards+' дос.')
 return true
}
function finishFacilities(v,instant=false){
 for(const [key,state] of Object.entries(v.improvements??{})){
  if(!state.ready||!instant&&state.ready>v.days)continue
  state.level++;state.ready=0
  record(v,facilities[key].name+' · готово · '+facilities[key].stages[state.level])
 }
}
if(typeof module!=='undefined')Object.assign(module.exports,{facilityLevel,facilityQuote,startFacility,finishFacilities})

// A knighthood is personal. Neither the village treasury nor payroll funds the gift.
const knightGift=24
function knightBlock(v,t){
 if(t.titled)return 'Титул уже получен'
 if(t.independent)return 'Требуется служба короне'
 if(v.finance.charter===undefined)return 'Получи грамоту поставщика'
 if(orderCount(v)<3)return 'Выполни три заказа короны'
 if(v.trust<80)return 'Подними доверие до 80'
 if(t.crown.balance-t.crown.arrears<knightGift)return 'Короне не хватает средств после выплаты долгов'
 return ''
}
function acceptKnighthood(v,t){
 if(knightBlock(v,t))return false
 t.titled=true
 t.crown.balance-=knightGift
 t.wallet+=knightGift
 record(v,'Посвящение в рыцари · в личный кошелёк +'+knightGift+' мон.')
 return true
}
if(typeof module!=='undefined')Object.assign(module.exports,{knightBlock,acceptKnighthood})

// The baron is an external landholder. Royal arrears remain payable after secession.
const landRedemption=100
const freeLaws=[
 ['Ярмарка','Гости покупают изделия на 2 мон. больше у каждой семьи.','sack'],
 ['Торговый сбор','Приезжие купцы платят 6 мон. в казну.','purse'],
 ['Вече','На собрании жители получают право голоса. Доверие растёт на 2, максимум до 100.','people']
]
function validFreedom(v){
 const f=v.freedom
 if(f===undefined)return true
 return !!(f&&[0,1].includes(f.route)&&naturalNumber(f.day)&&f.day<=v.days&&v.finance?.charter<=f.day&&
  orderCount(v)>=(f.route?5:3)&&(f.chosen===true||f.chosen===undefined&&f.law===0&&f.since===f.day)&&[0,1,2].includes(f.law)&&naturalNumber(f.since)&&f.since>=f.day&&f.since<=v.days)
}
function freedomBlock(v,t,route){
 if(!t.titled||t.independent||v.freedom||v.finance.charter===undefined||orderCount(v)<3||![0,1].includes(route))return 'Недоступно'
 if(route===0)return t.wallet<landRedemption?'Не хватает '+(landRedemption-t.wallet)+' мон.':''
 if(orderCount(v)<5)return 'Выполни пять заказов короны'
 if(v.trust<90)return 'Нужно доверие от 90'
 return ''
}
function declareFreedom(v,t,route){
 if(freedomBlock(v,t,route))return false
 if(!route)t.wallet-=landRedemption
 t.independent=true
 v.freedom={route,day:v.days,law:0,since:v.days}
 record(v,'Вольная земля · '+(route?'прошение жителей':'выкуп из кошелька −'+landRedemption)+' · открыта ярмарка')
 return true
}
function lawWait(v){
 const f=v.freedom
 return f&&f.chosen?Math.max(0,f.since+7-v.days):0
}
function adoptLaw(v,law){
 const f=v.freedom
 if(!f||![0,1,2].includes(law)||f.law===law||lawWait(v))return false
 f.law=law;f.since=v.days;f.chosen=true
 record(v,'Новый указ · '+freeLaws[law][0])
 return true
}
function freeMarket(v){
 if(!v.freedom)return
 const law=v.freedom.law
 if(law===0)return
 if(law===1){v.cash+=6;record(v,'Торговый сбор · в казну +6')}
 if(law===2){
  const gain=Math.min(2,100-v.trust)
  v.trust+=gain;record(v,'Вече · доверие +'+gain)
 }
}
if(typeof module!=='undefined')Object.assign(module.exports,{landRedemption,freedomBlock,declareFreedom,adoptLaw,lawWait})
