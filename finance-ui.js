// Shortcuts in the two existing menus keep the map free of extra buttons.
function financeTabs(active){
 if(active===1||active===2){moneyTabs(active);return}
 const row=lineText('','row financeTabs')
 const pages=[['Амбар',warehouse],['Торговля',()=>marketView()],['Цеха',shopsView]]
 pages.forEach(([title,open],i)=>{
  const b=button(title,open,[0,3,4][i]===active?'primary':'',row)
  if([0,3,4][i]===active)b.setAttribute('aria-current','page')
 })
}
function footer(){
 button('К деревне',leaveTown,'plain')
}
function commitDeal(fn,back){
 if(!fn())note('Условия изменились. Проверь запасы и цены.')
 else {persist();updateTown()}
 back()
}
function financeHead(title,id,tab,back){
 boxMenu(title,'Казна · '+town().cash+' мон.',id,back??(tab===2?economy:office))
 financeTabs(tab)
}
function treasuryView({returnTo}={}){
 const v=town(),f=v.finance,l=f.loan,estimate=nextWeek()
 financeHead('Налоги и займы','purse',2,returnTo)
 $('article').refresh=()=>treasuryView({returnTo})
 tiles(['Через 7 дн.',estimate.cash,'chest'],['Зарплаты','−'+(payroll(v).bill+serviceBill(v)),'people'])
 if(estimate.miss)lineText('В ближайшие 7 дней не хватит денег на выплату.','warn')
 if(v.mill===1&&!f.auto&&estimate.cash<v.cash)actionRow(3,'Продажа излишков','Настроить запас досок',autoView)
 const details=document.createElement('details')
 details.innerHTML='<summary>Что входит в прогноз</summary>При текущих решениях учтены аренда лавок, возврат семейных займов, земельный сбор, фрахт, торговля, мастерские, зарплаты, помощь и долг. При нехватке средств платёж пропускается.</details>'
 $('article').append(details)
 if(v.cash<=30||f.relief){
  if(f.relief)lineText('Дорожные работы · +60 через '+f.relief+' дн.','good')
  else if(f.again>v.days)lineText('Работы доступны через '+(f.again-v.days)+' дн.','hint')
  else actionRow('bridge','Помощь короны','Ремонт тракта · +60 за 3 дня',()=>commitDeal(()=>aid(v),treasuryView))
 }
 lineText('Земельный сбор · с семьи в неделю','band')
 const row=lineText('','row rates')
 for(const rate of [1,2,3]){
  const b=button(String(rate),()=>{if(rate===f.tax)return
   f.tax=rate;record(v,'Сбор с семьи · '+rate);persist();treasuryView({returnTo})
  },f.tax===rate?'primary':'',row)
  lineText(['Льгота','Норма','Высокий'][rate-1],'tag',b)
 }
 lineText('До +'+f.tax*households(v)+' мон. через '+(7-v.days%7)+' дн. · доверие '+['+1','±0','−2'][f.tax-1],f.tax===3?'warn':'good')
 lineText('Займы поселению','band')
 if(l){
  const b=lenders[l.id]
  actionRow('purse',b.name+' · долг '+b.payment*l.left,b.payment+' мон. через '+(l.due-v.days)+' дн.',()=>loanView(l.id))
 }else lenders.forEach((b,id)=>actionRow(id?1:0,b.name+' · '+b.amount+' мон.',b.count+' нед. · '+b.fee+'% за весь срок',()=>loanView(id)))
 if(f.misses)lineText('Просрочек за всё время · '+f.misses,'warn')
 button('Журнал',()=>ledger(treasuryView))
 footer()
}
function loanView(id){
 const v=town(),crown=current.clock.crown,l=v.finance.loan,b=lenders[id],due=(l?.left??b.count)*b.payment
 boxMenu(b.name,l?'Текущий заём':'Договор займа',id?1:0,treasuryView)
 $('article').refresh=()=>l&&!v.finance.loan?treasuryView():loanView(id)
 tiles(['Казна',v.cash,'chest'],[l?'Остаток':'Получим',l?due:'+'+b.amount,'purse'])
 lineText('Всего к возврату · '+b.count*b.payment+' мон.','band')
 lineText('Включая '+(b.count*b.payment-b.amount)+' мон. процентов за весь срок. При досрочном погашении сумма не меняется.','hint')
 for(let i=0;i<(l?.left??b.count);i++)lineText('Через '+((l?l.due-v.days:7)+7*i)+' дн.     −'+b.payment+' мон.','instalment')
 lineText('Сначала зарплаты. При просрочке доверие −3, повтор через 7 дней.','warn')
 if(l?v.cash>=due:id||crown.balance>=b.amount){
  compareDecision(l?'Досрочное погашение':'Заём · '+b.name,
   (copy,t)=>l?copy.finance.loan?.id===id&&payDebt(copy,t.crown,true):borrow(copy,id,t.crown),
   ()=>l&&!v.finance.loan?treasuryView():loanView(id))
 }
 if(!l){
  if(!id&&crown.balance<b.amount)lineText('Короне не хватает денег.','warn')
  button('Подписать · +'+b.amount,()=>commitDeal(()=>borrow(v,id,crown),treasuryView),'seal').disabled=!id&&crown.balance<b.amount
 }else button('Закрыть долг · −'+due,()=>commitDeal(()=>v.finance.loan===l&&due===l.left*b.payment&&payDebt(v,crown,true),treasuryView),'primary').disabled=v.cash<due
 button('В казну',treasuryView)
 footer()
}
function shipmentInfo(back=marketView){
 const v=town(),c=v.finance.caravan
 if(c){
  const r=routes[c.id]
  lineText(goods[r.key][0]+' · через '+c.days+' дн. '+(r.buy?'+'+r.qty+' шт.':'+'+c.price+' мон.'),'good')
 }else if(v.order)lineText('Обмен · '+(v.mine?.load||6)+' руды через '+v.order+' дн.','good')
 else lineText('Караван свободен · путь 2 дня','good')
 if(c||v.order)button('Где караван?',()=>caravanView(back))
 deliveryReceipt()
}
function marketView(east=false,back=office){
 east=east===true
 const v=town(),f=v.finance
 financeHead('Рынок',5,3,back)
 $('article').refresh=()=>marketView(east,back)
 shipmentInfo(()=>marketView(east,back))
 button('Карта края',()=>regionView(()=>marketView(east,back)),'plain forecastLink')
 actionRow('sack','Местный рынок','Еда, доски и лекарства без ожидания',()=>localMarket(()=>marketView(east,back)))
 const row=lineText('','row')
 button('Авто · '+(f.auto?'вкл':'выкл'),()=>autoView(null,east),f.auto?'primary':'',row)
 button('Заказ короны',()=>commissionView(()=>marketView(east,back)),'',row)
 const tabs=lineText('','row roadsTabs')
 button('Листвейл',()=>marketView(false,back),east?'':'primary',tabs)
 button('Каменный Лог',()=>marketView(true,back),east?'primary':'',tabs)
 lineText(east?(v.bridge===1?'Мост открыт':'Мост закрыт · нужен ремонт'):'Западный тракт · открыт',east&&v.bridge!==1?'warn':'band')
 if(east&&v.bridge===1)mineLink(()=>marketView(true,back))
 if(east)tollLink(()=>marketView(true,back))
 routes.forEach((r,id)=>{
  if(!!r.east!==east)return
  const [name,art]=goods[r.key],price=priceAt(v.days,id)
  const b=actionRow(art,id===0?'Пища · 54 рациона':name+' × '+r.qty,(r.buy?'Купить · −':'Продать · +')+price+' мон.',()=>tradeView(id))
  const n=lineText(id===0?foodDays(v.food):available(v,r.key),'stock',b)
  n.setAttribute('aria-label','В амбаре '+n.textContent)
 })
 lineText('Справа запас в амбаре. Цены сменятся через '+(7-v.days%7)+' дн.','hint')
 footer()
}
function tradeView(id,back=()=>marketView(routes[id].east)){
 const v=town(),f=v.finance,r=routes[id],price=priceAt(v.days,id),[name,art]=goods[r.key],n=available(v,r.key)
 boxMenu(id===0?'Пища · 54 рациона':name+' × '+r.qty,r.east?'Каменный Лог':'Листвейл',art,back)
 $('article').refresh=()=>tradeView(id,back)
 if(id===0)lineText('Жителей · '+population(v)+' · полных дней питания · '+Math.floor(54/population(v)),'hint')
 lineText(['Первая необходимость','Поддержание хозяйства','Развитие'][id===0?0:[4,5].includes(id)?2:1],'band')
 tiles(['Цена короны',r.base,'purse'],['Цена партии',price,'chest'])
 lineText('Указ столицы · от '+(r.base-3)+' до '+(r.base+3)+' мон. за партию. Цена фиксируется при отправке.','hint')
 lineText(!r.buy&&n<r.qty?'В амбаре · '+n+' из '+r.qty:'В амбаре · '+n+' → '+(n+(r.buy?r.qty:-r.qty)),'band')
 lineText(r.buy?'Оплата сразу. Товар прибудет через 2 дня.':'Отгрузка сразу. Деньги поступят через 2 дня.','hint')
 const blocked=r.east&&v.bridge!==1?'Сначала восстанови мост.':f.caravan||v.order?'Караван в пути.':r.buy&&v.cash<price?'Недостаточно денег.':!r.buy&&n<r.qty?'Недостаточно товара.':''
 if(blocked)lineText(blocked,'warn')
 else{
  if(r.buy&&v.cash-price<weeklyCosts(v))lineText('Останется меньше резерва на выплаты.','warn')
  if(id===2&&n-r.qty<f.stock)lineText('Продажа затронет запас досок.','warn')
  compareDecision((r.buy?'Купить · ':'Продать · ')+name+' × '+r.qty,copy=>dispatch(copy,id,price),()=>tradeView(id,back))
  button(r.buy?'Купить за '+price:'Продать за '+price,()=>commitDeal(()=>{
   if(!dispatch(v,id,price))return false
   f.departure=(current.clock.elapsed%DAY)/DAY
   return true
  },()=>marketView(r.east)),'primary')
 }
 if(r.east&&v.bridge!==1)button('К проекту моста',()=>project('bridge'))
 button('На рынок',()=>marketView(r.east))
 footer()
}
function rulePicker(rules,change){
 return function pick(label,key,values){
  lineText(label,'band')
  const row=lineText('','row financeTabs ruleOptions')
  row.setAttribute('role','group');row.setAttribute('aria-label',label)
  for(const [text,value] of values){
   const b=button(text,()=>{
    const pos=screenBox.scrollTop
    change({...rules,[key]:value})
    screenBox.scrollTop=pos
   },rules[key]===value?'primary':'',row)
   b.setAttribute('aria-pressed',String(rules[key]===value))
  }
 }
}
function autoView(draft=null,east=false){
 const v=town(),f=v.finance,back=()=>marketView(east)
 const rules=draft&&validTradeRules(draft)?draft:tradeRules(v)
 const p=autoPlan(v,rules)
 boxMenu('Автоторговля',f.auto?'Работает':'Выключена','bridge',back)
 $('article').refresh=()=>autoView(rules,east)
 const pick=rulePicker(rules,changed=>autoView(changed,east))
 pick('Закупить еду при запасе меньше','foodDays',[2,4,6,8].map(n=>[n+' дн.',n]))
 lineText('Если жители съедают больше, чем производят, купим 54 рациона за '+p.foodPrice+' мон. На выплаты оставим '+p.reserve+' мон.','hint')
 pick('Оставить досок для строек','stock',[0,12,24,48].map(n=>[n,n]))
 pick('Беречь доски для заказа короны','keepOrder',[['Нет',false],['Да',true]])
 lineText('Продажа от '+p.threshold+' дос. · в амбаре '+v.boards+(p.held?' · короне '+p.held:''),'hint')
 pick('Мин. цена за 12 досок, мон.','floorPrice',[['Любая',25],['28',28],['30',30],['31',31]])
 const status=f.caravan||v.order?'Караван в пути. Следующая проверка после доставки.':
  p.route===0?'Приоритет у еды · покупка за '+p.foodPrice+' мон.':
  p.route===2?'Продажа досок · +'+p.sale+' мон.':
  p.low?'Для покупки еды с резервом не хватает '+(p.reserve+p.foodPrice-v.cash)+' мон.':
  v.boards<p.threshold?'До продажи нужно ещё досок · '+(p.threshold-v.boards):
  'Предложение ниже минимума · '+p.sale+' мон.'
 lineText('Предложение · '+p.sale+' мон.','band')
 lineText(status,'hint')
 function save(enabled){
  if(!validTradeRules(rules))return
  Object.assign(f,rules,{auto:enabled})
  record(v,'Автоторговля · '+(enabled?'вкл · запас '+rules.stock+' дос.':'выкл'))
  persist();back()
 }
 button(f.auto?'Сохранить настройки':'Включить с завтрашнего дня',()=>save(true),'primary')
 if(f.auto)button('Выключить',()=>save(false))
 button('Отмена',back,'plain')
 lineText('Проверка раз в день. Правила действуют после сохранения. Ручная торговля может использовать резерв.','hint')
}
function commissionView(back=marketView){
 const v=town(),period=Math.floor(v.days/14),c=commissions[period%3]
 boxMenu(c.name,'Заказ короны · ещё '+(14-v.days%14)+' дн.',0,back)
 $('article').refresh=()=>commissionView(back)
 const n=available(v,c.key)
 if(v.finance.contract===period)lineText('Заказ выполнен. Дождись следующего указа.','good')
 else{
  gauge(goods[c.key][0],Math.min(n,c.qty),c.qty)
  tiles(['Награда','+'+commissionPay(v,c),'purse'],['Доверие',v.trust===100?'Макс.':'+'+Math.min(2,100-v.trust),'people'])
  if(v.finance.charter!==undefined)lineText('Надбавка по грамоте включена · +'+(commissionPay(v,c)-c.pay)+' мон.','good')
  lineText('Покупатель заберёт заказ сам. В амбаре '+n+' шт.','hint')
  if(n>=c.qty)compareDecision(c.name,copy=>fulfill(copy,period),()=>commissionView(back))
  if(n<c.qty)actionRow(goods[c.key][1],'Не хватает · '+(c.qty-n)+' шт.','Где взять и сколько будет через неделю',()=>stockView(c.key,()=>commissionView(back)))
  button('Передать '+c.qty+' шт.',()=>commitDeal(()=>fulfill(v,period),marketView),'seal').disabled=n<c.qty
 }
 const next=commissions[(period+1)%commissions.length]
 actionRow(goods[next.key][1],'Расписание заказов','Через '+(14-v.days%14)+' дн. · '+goods[next.key][0]+' × '+next.qty,()=>orderSchedule(back))
 charterLink(()=>commissionView(back))
 button('На рынок',marketView)
 footer()
}
function orderSchedule(back){
 const v=town(),period=Math.floor(v.days/14),again=()=>orderSchedule(back)
 boxMenu('Заказы короны','Каждые 14 дней',0,()=>commissionView(back))
 $('article').refresh=again
 function date(day){
  const d=dateParts({elapsed:(daysDone(current.clock)+day-v.days)*DAY})
  return d.day+'.'+String(d.month).padStart(2,'0')+' · год '+d.year
 }
 for(let i=0;i<commissions.length;i++){
  const p=period+i,c=commissions[p%commissions.length],done=v.finance.contract===p
  const [label,art]=goods[c.key],need=c.qty-available(v,c.key)
  lineText(i?'С '+date(p*14):'Сейчас · по '+date(p*14+13),'band')
  lineText(c.name+' · '+commissionPay(v,c)+' мон.','hint')
  const state=done?'Выполнено':need>0?'Не хватает сейчас · '+need:'Запаса хватает'
  actionRow(art,label+' × '+c.qty,state,()=>i?stockView(c.key,again):commissionView(back))
 }
 lineText('Нажми на будущий заказ, чтобы проверить запасы в амбаре. Товары не резервируются.','hint')
 button('К текущему заказу',()=>commissionView(back),'primary')
 footer()
}
function charterLink(back){
 const v=town(),status=v.finance.charter!==undefined?'Получена · +10% за заказы':charterReady(v)?'Можно получить у короля':'Выполнено заказов · '+orderCount(v)
 actionRow(0,'Грамота поставщика',status,()=>charterView(back))
}
function charterView(back){
 const v=town(),day=v.finance.charter,stage=trailStage(v)
 boxMenu('Грамота поставщика','Король Эдрик',0,back)
 $('article').refresh=()=>charterView(back)
 if(day!==undefined){
  lineText('Поставщик короны · день '+(day+1),'good')
  lineText('Заказов выполнено · '+orderCount(v))
  knightLink(()=>charterView(back))
 }else{
  gauge('Заказы короны',Math.min(2,orderCount(v)),2)
  gauge('Доверие',v.trust)
  lineText('Для грамоты нужно доверие от 70.','hint')
  lineText(stage===3?'Дело о дани закрыто':stage<0?'Восстанови мост и заверши первую доставку.':stage===0?'Реши дело о дозоре в прошениях.':stage===1?'Дождись сборщика дани.':'Реши дело о дани в прошениях.',stage===3?'good':'hint')
 }
 lineText('Грамота навсегда повышает оплату заказов короны на 10% с округлением до монеты.')
 for(const c of commissions)lineText(c.name+' · '+c.pay+' → '+(c.pay+Math.round(c.pay/10))+' мон.','line')
 if(day===undefined)button('Получить грамоту',()=>commitDeal(()=>claimCharter(v),()=>charterView(back)),'seal').disabled=!charterReady(v)
 button('К заказу короны',()=>commissionView(back))
 footer()
}
function workshopState(v,id){
 const p=shops[id],f=v.finance,oven=id===0
 if(patient(v,p.id))return ['Больничный','Мастер восстанавливается.','К лекарю',healthView]
 const limit=shopLimit(v,id),plan=productionPlan(v,id)
 if(limit){
  const detail=limit==='Еды достаточно'?'Выпечка при запасе меньше чем на '+plan.target+' дн.':
   limit==='Цель достигнута'?'Ковка возобновится, когда останется меньше '+plan.target+' шт.':
   'Для смены сверх резерва не хватает '+(plan.reserve+2-(oven?v.grain:v.ore))+' ед.'
  return [limit,detail]
 }
 const need=oven&&v.grain<2?1:!oven&&v.ore<2?4:!oven&&!v.logs?3:null
 if(need!==null){
  const label={1:'зерно',3:'брёвна',4:'руду'}[need]
  if((v.order&&need===4)||f.caravan?.id===need){
   const days=v.order||f.caravan.days
   return ['В пути','Поставка через '+days+' дн.']
  }
  if(need===4&&v.bridge!==1)return ['Нет руды','Чтобы привезти руду, нужен мост.','К проекту моста',()=>project('bridge')]
  if(f.caravan||v.order)return ['Не хватает сырья','Караван занят. Вернётся через '+(v.order||f.caravan.days)+' дн.','Проверить поставку',warehouse]
  return ['Не хватает сырья','', 'Заказать '+label,()=>tradeView(need)]
 }
 if(v.cash<p.reward)return ['Нет оплаты','Нужно '+p.reward+' мон. на смену.','В казну',treasuryView]
 return ['Работает','Следующая смена в начале дня.']
}
function shopsView({returnTo}={}){
 financeHead('Цеха','forge',4,returnTo)
 $('article').refresh=()=>shopsView({returnTo})
 const v=town()
 shops.forEach((p,id)=>{
  const mode=v.finance[p.key],card=lineText('','workshop')
  const [status,reason,action,open]=workshopState(v,id)
  const head=lineText('','craftHead',card)
  head.append(stamp(p.key))
  const title=lineText(p.name,'craftTitle',head)
  lineText(mode===0?'Не открыта':mode===2?'На паузе':status,'state '+(mode===1?(status==='Работает'?'working':'waiting'):''),title)
  const recipe=lineText('','recipe',card)
  const source=lineText('','ingredients',recipe)
  for(const [key,qty,label] of id?[['ore',2,'руды'],['logs',1,'бревно']]:[['grain',2,'мешка зерна']]){
   const ingredient=lineText('','item',source)
   ingredient.append(stamp(goods[key][1]))
   const box=lineText(qty+' '+label,'',ingredient)
   lineText('Есть '+v[key],v[key]<qty?'missing':'caption',box)
  }
  lineText('→','arrow',recipe)
  const output=lineText('','result',recipe)
  output.append(stamp(id?'tools':'meal'))
  lineText(id?'1 инструмент':'8 рационов','',output)
  lineText(id?'На складе '+v.finance.tools:'На 8 человек','caption',output)
  lineText(villagers[p.id][0]+' · '+p.reward+' мон. за рабочий день','caption',card)
  if(mode!==2){
   const text=mode===0&&status==='Работает'?'Можно начать сразу.':reason
   if(text)lineText(text,'caption',card)
  }
  if(mode!==2&&action)button(action,open,'primary',card)
  if(mode===0&&v.cash<p.cost)lineText('Не хватает '+(p.cost-v.cash)+' мон.','warn',card)
  const label=mode===0?'Открыть · '+p.cost+' мон.':mode===2?'Возобновить':'На паузу'
  button(label,()=>{
   const at=screenBox.scrollTop
   commitDeal(()=>toggleShop(v,id),shopsView)
   screenBox.scrollTop=at
  },mode===1||!mode&&action?'pauseShop':'primary',card).disabled=!mode&&v.cash<p.cost
  if(mode)button('План выпуска · '+p.name,()=>planView(id),'plain forecastLink',card)
 })
 guardLink(shopsView)
 button('Заказ короны',()=>commissionView(shopsView))
 footer()
}

// Both timelines start from the same real save. The action only touches a clone.
function compareDecision(title,apply,back){
 button('Сравнить прогнозы на неделю',()=>decisionView(title,apply,back),'plain forecastLink')
}
function decisionView(title,apply,back){
 const normal=nextWeek(true),plan=nextWeek(true,apply)
 boxMenu('Два прогноза',title,'chest',back)
 $('article').refresh=()=>decisionView(title,apply,back)
 if(!plan){
  lineText('Условия изменились. Проверь цену и запасы.','warn')
  button('Вернуться к условиям',back)
  return
 }
 lineText('Итоги через семь дней при текущих настройках. Сделка ещё не заключена.','hint')
 const table=document.createElement('table')
 table.className='scenario'
 $('article').append(table)
 function row(label,a,b,head=false){
  const tr=table.insertRow()
  for(const [i,text] of [label,a,b].entries()){
   const cell=document.createElement(head||!i?'th':'td')
   if(head||!i)cell.scope=head?'col':'row'
   cell.textContent=text
   if(!head&&i===2&&a!==b)cell.className='changed'
   if(i&&label.startsWith('Дни ')&&Number(text)>0)cell.className='riskValue'
   tr.append(cell)
  }
 }
 row('Показатель','Без сделки','Со сделкой',true)
 row('Казна сразу',normal.initial.cash,plan.initial.cash)
 row('Казна на 7-й день',normal.cash,plan.cash)
 row('Запас еды',normal.food,plan.food)
 row('Запас досок',normal.boards,plan.boards)
 for(const key of ['grain','ore','tools','logs'])if(normal[key]!==plan[key])row(goods[key][0],normal[key],plan[key])
 row('Доверие',normal.trust+'%',plan.trust+'%')
 if(normal.loan||plan.loan)row('Осталось платежей',normal.loan,plan.loan)
 const risk=(f,key)=>f.days.filter(d=>d[key]).length
 row('Дни нехватки еды',risk(normal,'unfed'),risk(plan,'unfed'))
 row('Дни пропуска выплат',risk(normal,'miss'),risk(plan,'miss'))
 const first=plan.days.findIndex(d=>d.unfed||d.miss)
 if(plan.miss)lineText('Пропущенные выплаты остаются в казне и увеличивают остаток.','warn')
 if(first>=0){
  const d=plan.days[first]
  lineText('Со сделкой через '+(first+1)+' дн. · '+[d.unfed?'не хватит еды для '+d.unfed+' чел.':'',d.miss?'пропуск выплаты':''].filter(Boolean).join(' · '),'warn')
 }else lineText('В ближайшие семь дней со сделкой хватает еды и денег на выплаты.','good')
 const details=document.createElement('details')
 details.innerHTML='<summary>Казна по дням</summary>'
 $('article').append(details)
 const trend=document.createElement('table')
 trend.className='scenario';details.append(trend)
 const head=trend.insertRow()
 for(const name of ['День','Без сделки','Со сделкой']){
  const th=document.createElement('th');th.textContent=name;th.scope='col';head.append(th)
 }
 plan.days.forEach((d,i)=>{
  const tr=trend.insertRow()
  for(const value of [d.day,normal.days[i].cash,d.cash])tr.insertCell().textContent=value
 })
 button('Вернуться к условиям',back,'primary')
}
function mineLink(back){
 const v=town(),m=mineStocks(v),quote=mineQuote(v)
 actionRow(8,'Рудник Каменного Лога',m.load?'В пути · '+m.load+' руды':quote.reason||'30 зерна → '+quote.ore+' руды',()=>mineView(back))
}
function mineView(back){
 const v=town(),m=mineStocks(v),q=mineQuote(v),again=()=>mineView(back)
 boxMenu('Медный рудник','Каменный Лог · рейсов '+m.trips,8,back)
 $('article').refresh=again
 lineText('Запасы соседей','band')
 tiles(['Зерно',m.grain+' / 60','sack'],['Руда',m.ore+' / 40',8])
 lineText('Расход до 2 зерна в день. Добыча · '+(m.grain>=2?2:1)+' руды в день до заполнения склада.','hint')
 if(m.load){
  lineText(v.order===2?'Везём 30 мешков зерна':'Зерно доставлено. Везём руду домой.','band')
  lineText('Получим '+m.load+' руды через '+v.order+' дн.','good')
  button('Где караван?',()=>caravanView(again),'primary')
 }else{
  lineText(m.grain>30?'Приём зерна приостановлен':'30 зерна → '+q.ore+' руды за 2 дня','band')
  lineText('Наш амбар · зерно '+v.grain+' · руда '+v.ore,'hint')
  if(m.deal?.left&&m.grain<=30)lineText(q.ore>q.base?'По договору · '+q.ore+' вместо '+q.base+'. Будет использована одна льгота.':'Действует обычный курс. Льгота сохранится.','good')
  if(q.reason){
   lineText(q.reason,'warn')
   if(v.order||v.finance.caravan)button('Где караван?',()=>caravanView(again))
   else if(m.grain>30)lineText('Следующий приём через '+Math.ceil((m.grain-30)/2)+' дн.','hint')
   else if(v.grain<30)button('Купить зерно в Листвейле',()=>tradeView(1))
  }else{
   lineText('После отправки останется '+(v.grain-30)+' зерна. Условия фиксируются сразу.','hint')
   if(v.finance.oven===1&&v.grain<44)lineText('Пекарне останется меньше 14 зерна на неделю.','warn')
   compareDecision('Обмен · рудник',copy=>mineDispatch(copy,q.ore),again)
   button('Отправить 30 зерна',()=>commitDeal(()=>{
    if(!mineDispatch(v,q.ore))return false
    v.finance.departure=(current.clock.elapsed%DAY)/DAY
    return true
   },again),'primary')
  }
 }
 if(m.trips)envoyLink(again)
 const help=document.createElement('details')
 help.innerHTML='<summary>Как меняется курс</summary>Без договора за 30 мешков зерна рудник предлагает 10 руды при запасе от 24 до 30 мешков, 13 при запасе от 12 до 23 и 16 при меньшем запасе. При нехватке еды добыча снижается до одной единицы в день. В амбаре по-прежнему есть малый обмен с купцами.'
 $('article').append(help)
 deliveryReceipt()
 button('В амбар',warehouse)
}
function planView(id,draft=null){
 const v=town(),p=shops[id],options=productionOptions[id],saved=productionPlan(v,id)
 const plan=draft??saved,again=()=>planView(id,plan)
 boxMenu(p.name,'План выпуска',p.key,shopsView)
 $('article').refresh=again
 const pick=rulePicker(plan,next=>planView(id,next))
 pick(id?'Запас инструментов, шт.':'Запас еды, дней','target',options.target.map(n=>[n||'Любой',n]))
 lineText(id?'Когда запас достигнет цели, кузница остановится. После расхода инструментов работа возобновится.':'Если после раздачи еды запас ниже цели, пекарня приготовит 8 рационов за смену.','hint')
 pick(id?'Оставить руды в амбаре':'Оставить зерна в амбаре','reserve',options.reserve.map(n=>[n,n]))
 lineText('Цех берёт по 2 ед. за смену только сверх резерва. На сделки и другие расходы резерв не действует.','hint')
 const base=nextWeek(),forecast=nextWeek(false,copy=>setProductionPlan(copy,id,plan))
 if(!forecast)return shopsView()
 lineText('Через семь дней · сейчас → по плану','band')
 const keys=id?['tools','ore','logs']:['food','grain']
 for(const key of [...keys,'cash']){
  const name=key==='cash'?'Казна':goods[key][0]
  lineText(name+' · '+base[key]+' → '+forecast[key],base[key]===forecast[key]?'hint':'band')
 }
 if(v.finance[p.key]===2)lineText('Цех на паузе. После сохранения включи его в разделе «Цеха».','warn')
 if(forecast.hunger)lineText('Не хватит еды через '+forecast.hunger+' дн.','warn')
 if(forecast.miss)lineText('Возможен пропуск выплаты.','warn')
 button('Сохранить план',()=>commitDeal(()=>setProductionPlan(v,id,plan),shopsView),'primary').disabled=saved.target===plan.target&&saved.reserve===plan.reserve
 button('Отмена',shopsView,'plain')
}
