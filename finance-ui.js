// Shortcuts in the two existing menus keep the map free of extra buttons.
function financeTabs(active){
 const row=lineText('','row financeTabs')
 const pages=[['Амбар',warehouse],['Указы',manage],['Казна',treasuryView],['Рынок',marketView],['Цеха',shopsView]]
 pages.forEach(([title,open],i)=>{
  const b=button(title,open,i===active?'primary':'',row)
  if(i===active)b.setAttribute('aria-current','page')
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
function financeHead(title,id,tab){
 boxMenu(title,'Казна · '+town().cash+' мон.',id)
 financeTabs(tab)
}
function treasuryView(){
 const v=town(),f=v.finance,l=f.loan,estimate=projection(v,current.marta===-1)
 financeHead('Казна','purse',2)
 tiles(['Через 7 дн.',estimate.cash,'chest'],['Зарплаты','−'+workers(v).length*v.wage,'people'])
 if(estimate.miss)lineText('В ближайшие 7 дней не хватит денег на выплату.','warn')
 if(v.mill===1&&!f.auto&&estimate.cash<v.cash)actionRow(3,'Продажа излишков','Настроить запас досок',autoView)
 const details=document.createElement('details')
 details.innerHTML='<summary>Что входит в прогноз</summary>При текущих решениях учтены земельный сбор, фрахт, торговля, мастерские, зарплаты, помощь и долг. При нехватке средств платёж пропускается.</details>'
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
   f.tax=rate;record(v,'Сбор с семьи · '+rate);persist();treasuryView()
  },f.tax===rate?'primary':'',row)
  lineText(['Льгота','Норма','Высокий'][rate-1],'tag',b)
 }
 lineText('До +'+f.tax*5+' мон. через '+(7-v.days%7)+' дн. · доверие '+['+1','±0','−2'][f.tax-1],f.tax===3?'warn':'good')
 lineText('Займы поселению','band')
 if(l){
  const b=lenders[l.id]
  actionRow('purse',b.name+' · долг '+b.payment*l.left,b.payment+' мон. через '+(l.due-v.days)+' дн.',()=>loanView(l.id))
 }else lenders.forEach((b,id)=>actionRow(id?1:0,b.name+' · '+b.amount+' мон.',b.count+' нед. · '+b.fee+'% за весь срок',()=>loanView(id)))
 if(f.misses)lineText('Просрочек за всё время · '+f.misses,'warn')
 button('Журнал',ledger)
 footer()
}
function loanView(id){
 const v=town(),crown=current.clock.crown,l=v.finance.loan,b=lenders[id],due=(l?.left??b.count)*b.payment
 boxMenu(b.name,l?'Текущий заём':'Договор займа',id?1:0)
 tiles(['Казна',v.cash,'chest'],[l?'Остаток':'Получим',l?due:'+'+b.amount,'purse'])
 lineText('Всего к возврату · '+b.count*b.payment+' мон.','band')
 lineText('Включая '+(b.count*b.payment-b.amount)+' мон. процентов за весь срок. При досрочном погашении сумма не меняется.','hint')
 for(let i=0;i<(l?.left??b.count);i++)lineText('Через '+((l?l.due-v.days:7)+7*i)+' дн.     −'+b.payment+' мон.','instalment')
 lineText('Сначала зарплаты. При просрочке доверие −3, повтор через 7 дней.','warn')
 if(!l){
  if(!id&&crown.balance<b.amount)lineText('Короне не хватает денег.','warn')
  button('Подписать · +'+b.amount,()=>commitDeal(()=>borrow(v,id,crown),treasuryView),'seal').disabled=!id&&crown.balance<b.amount
 }else button('Закрыть долг · −'+due,()=>commitDeal(()=>v.finance.loan===l&&due===l.left*b.payment&&payDebt(v,crown,true),treasuryView),'primary').disabled=v.cash<due
 button('В казну',treasuryView)
 footer()
}
function shipmentInfo(){
 const v=town(),c=v.finance.caravan
 if(c){
  const r=routes[c.id]
  lineText(goods[r.key][0]+' · через '+c.days+' дн. '+(r.buy?'+'+r.qty+' шт.':'+'+c.price+' мон.'),'good')
 }else if(v.order)lineText('Обмен · 6 руды через '+v.order+' дн.','good')
 else lineText('Караван свободен · путь 2 дня','good')
}
function marketView(east=false){
 east=east===true
 const v=town(),f=v.finance
 financeHead('Рынок',5,3)
 shipmentInfo()
 const row=lineText('','row')
 button('Авто · '+(f.auto?'вкл':'выкл'),autoView,f.auto?'primary':'',row)
 button('Заказ короны',commissionView,'',row)
 const tabs=lineText('','row roadsTabs')
 button('Листвейл',()=>marketView(false),east?'':'primary',tabs)
 button('Каменный Лог',()=>marketView(true),east?'primary':'',tabs)
 lineText(east?(v.bridge===1?'Мост открыт':'Мост закрыт · нужен ремонт'):'Западный тракт · открыт',east&&v.bridge!==1?'warn':'band')
 routes.forEach((r,id)=>{
  if(!!r.east!==east)return
  const [name,art]=goods[r.key],price=priceAt(v.days,id)
  const b=actionRow(art,name+' × '+r.qty,(r.buy?'Купить · −':'Продать · +')+price+' мон.',()=>tradeView(id))
  const n=lineText(available(v,r.key),'stock',b)
  n.setAttribute('aria-label','В амбаре '+n.textContent)
 })
 lineText('Справа остаток в амбаре. Цены сменятся через '+(7-v.days%7)+' дн.','hint')
 footer()
}
function tradeView(id){
 const v=town(),f=v.finance,r=routes[id],price=priceAt(v.days,id),[name,art]=goods[r.key],n=available(v,r.key)
 boxMenu(name+' × '+r.qty,r.east?'Каменный Лог':'Листвейл',art)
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
  button(r.buy?'Купить за '+price:'Продать за '+price,()=>commitDeal(()=>dispatch(v,id,price),marketView),'primary')
 }
 if(r.east&&v.bridge!==1)button('К проекту моста',()=>project('bridge'))
 button('На рынок',()=>marketView(r.east))
 footer()
}
function autoView(){
 const v=town(),f=v.finance
 boxMenu('Автоторговля','Один караван · два дня','bridge')
 lineText('1 · Сначала еда','band')
 lineText('При дефиците и запасе ниже 72 порций купим 54. На зарплаты, цеха и долг оставим '+weeklyCosts(v)+' мон.','hint')
 lineText('2 · Затем продажа 12 досок','band')
 lineText('Сколько досок оставить для строек?','hint')
 const row=lineText('','row')
 for(const count of [0,12,24,48])button(String(count),()=>{f.stock=count;persist();autoView()},count===f.stock?'primary':'',row)
 lineText('В амбаре '+v.boards+' · продажа от '+(12+f.stock),'band')
 button(f.auto?'Выключить':'Включить с завтра',()=>{f.auto=!f.auto;record(v,'Автоторговля · '+(f.auto?'вкл':'выкл'));persist();marketView()},'primary')
 lineText('Ручная отправка может использовать резерв. Отправленный груз нельзя отозвать.','hint')
 button('На рынок',marketView)
 footer()
}
function commissionView(){
 const v=town(),period=Math.floor(v.days/14),c=commissions[period%3]
 boxMenu(c.name,'Заказ короны · ещё '+(14-v.days%14)+' дн.',0)
 const n=available(v,c.key)
 if(v.finance.contract===period)lineText('Заказ выполнен. Дождись следующего указа.','good')
 else{
  gauge(goods[c.key][0],Math.min(n,c.qty),c.qty)
  tiles(['Награда','+'+c.pay,'purse'],['Доверие','+2','people'])
  lineText('Покупатель заберёт заказ сам. В амбаре '+n+' шт.','hint')
  button('Передать '+c.qty+' шт.',()=>commitDeal(()=>fulfill(v,period),marketView),'seal').disabled=n<c.qty
 }
 button('На рынок',marketView)
 footer()
}
function shopsView(){
 const v=town(),f=v.finance
 financeHead('Мастерские',3,4)
 for(const [id,p] of shops.entries()){
  const state=f[p.key],reason=reasonIdle(v,p)
  const card=lineText('','work factory')
  card.append(stamp(id?8:5))
  const col=lineText(p.name,'',card)
  lineText(p.recipe,'detail',col)
  lineText(villagers[p.id][0]+' · '+p.reward+' мон. за смену','detail',col)
  lineText(id?'Руда '+v.ore+' · брёвна '+v.logs+' · инструменты '+f.tools:'Зерно '+v.grain+' · еда '+v.food,'band')
  lineText(id?'Руду привозят из Каменного Лога.':'Печём при запасе меньше 108 порций.', 'hint')
  if(state)lineText(reason||'Работает · смена каждый день',reason?'warn':'good')
  button(state===1?'Остановить':state?'Запустить':'Открыть · '+p.cost+' мон.',()=>commitDeal(()=>toggleShop(v,id),shopsView),state===1?'':'primary').disabled=!state&&v.cash<p.cost
 }
 button('Заказ короны',commissionView)
 footer()
}
