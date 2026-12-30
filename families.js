function signedAmount(n){return n>0?'+'+n:String(n)}
function familyStatus(j){
 const v=town(),a=v.accounts[j]
 if(a.debt)return 'Долг · '+a.debt
 if(needsHelp(v,j,current.marta===-1))return 'Нужна помощь'
 const n=v.funds[j]/familySize[j]
 return n<4?'В нужде':n<12?'Скромный достаток':n<25?'В достатке':'Зажиточные'
}
function familyLink(){
 const v=town(),poor=v.accounts.filter((_,j)=>needsHelp(v,j,current.marta===-1)).length
 actionRow(1,'Семейные бюджеты',poor?'Просят помощи · '+poor:'До расчёта · '+(7-v.days%7)+' дн.',budgets)
}
function budgets({returnTo=office}={}){
 const v=town()
 boxMenu('Семьи','До расчёта · '+(7-v.days%7)+' дн.',1,returnTo)
 $('article').refresh=()=>budgets({returnTo})
 lineText('Общий кошелёк · итог прошлой недели','hint')
 families.slice(0,households(v)).forEach((name,j)=>{
  const l=v.accounts[j].last
  const b=actionRow(1,name+' · '+v.funds[j]+' мон.',familyStatus(j)+(l?'  ·  '+signedAmount(l.end-l.start)+' за неделю':''),()=>familyBook(j))
  const home=tenancy(v,j)
  b.firstChild.replaceWith(home?siteIcon(home.kind):model(j,v.homes[j]))
 })
 button('Дома и доходы',estateList)
 footer()
}
function familyBook(j,back=budgets){
 const v=town(),a=v.accounts[j],l=a.last
 boxMenu(families[j],familyStatus(j)+' · '+familySize[j]+' чел.',1,back)
 const home=tenancy(v,j)
 $('.mast .stamp').replaceWith(home?siteIcon(home.kind):model(j,v.homes[j]))
 $('article').refresh=()=>familyBook(j,back)
 tiles(['В семье',v.funds[j],'purse'],['На еду',2*familySize[j],'meal'])
 lineText('За полную неделю · 2 мон. на человека. До расчёта '+(7-v.days%7)+' дн.','hint')
 if(needsHelp(v,j,current.marta===-1))button('На приём · помощь',()=>familyCase(j),'primary')
 if(a.debt)lineText('Осталось вернуть '+a.debt+' мон. Платёж до 3 в неделю.','warn')
 if(home){
  const lease=home.leases.find(l=>l.j===j)
  const paid=housingKeys.reduce((n,k)=>n+(a[k]??0),0)
  const b=actionRow(1,address(home)+' · '+leaseLabel(lease),leaseSummary(v,lease),()=>siteDetails(home,()=>familyBook(j,back)))
  b.firstChild.replaceWith(siteIcon(home.kind))
  if(paid)lineText('С начала недели за жильё внесено '+paid+' мон.','hint')
 }
 if(a.orders)lineText("От заказов общины на этой неделе +"+a.orders+" мон.","good")
 const ledger=lineText('','houseLedger')
 function entry(label,n){
  const row=lineText(label,'band',ledger)
  const amount=document.createElement('b')
  amount.textContent=signedAmount(n)
  row.append(amount)
 }
 if(l){
  entry('Прошлая неделя',l.end-l.start)
  entry('Промысел',l.profit)
  const other=housingKeys.reduce((n,k)=>n+(l[k]??0),0)-(l.orders??0)-(l.shop??0)+(l.upkeep??0)+(l.extras??0)+l.end-l.start-l.profit-l.sales+l.food+l.tax+l.paid+l.goods+l.invest
  if(other)entry('Зарплаты и прочее',other)
  if(l.sales)entry('Продажи соседям',l.sales)
  entry('Еда · '+l.meals+' рац.',-l.food)
  entry('Сбор',-l.tax)
  if(l.landPaid)entry('Земля под дом',-l.landPaid)
  if(l.downPayment)entry('Первый взнос',-l.downPayment)
  if(l.mortgagePaid)entry('Ипотека',-l.mortgagePaid)
  if(l.rentPaid)entry('Аренда',-l.rentPaid)
  if(l.upkeep)entry('Содержание дома',-l.upkeep)
  if(l.orders)entry("Заказы общины",l.orders)
  if(l.shop)entry('Доход лавки',l.shop)
  if(l.local)entry('В местных лавках',-l.local)
  if(l.extras>(l.local??0))entry('У купцов',-(l.extras-(l.local??0)))
  if(l.goods)entry('Бытовые покупки',-l.goods)
  if(l.invest)entry('Оборудование',-l.invest)
  if(l.paid)entry('Возврат займа',-l.paid)
  if(l.bill>l.food)lineText('Не хватило на еду · доверие −1','warn',ledger)
 }else lineText('Первый отчёт появится после расчёта.','hint',ledger)
 const info=document.createElement('details')
 info.innerHTML='<summary>Как семья тратит деньги</summary>На дом уходит до '+[1,3,6][v.homes[j]]+' мон. в неделю. Сначала семья откладывает на две недели питания. Из остатка сверх 60 монет тратит восьмую часть на товары, если нет долга. Часть покупок идёт в местные лавки. Остаток и ремонт оплачиваются внешним купцам.'
 $('article').append(info)
 const w=workshop(v,j)
 const parcel=ventures.findIndex(q=>q.family===j)
 if(parcel>=0&&v.land.open)storeLink(parcel)
 actionRow('tools',trades[j]+' · ур. '+(a.level+1),villagers[owners[j]][0]+' · прибыль '+w.net+' в неделю',()=>resident(owners[j],()=>familyBook(j)))
 const cost=improvements[a.level]
 if(a.shares)lineText('Долей общины · '+a.shares+'  ·  в казну '+w.dividend+' мон. за неделю','good')
 if(cost&&owned>=0)button('Вложить в промысел',()=>investment(j),'primary')
 if(cost)lineText('На улучшение нужно '+cost+' мон. и запас '+(planFor(v,j)?.goal??20)+' мон. Без долгов семья сама купит оборудование. Прибыль вырастет на 2 мон. в неделю.','hint')
 button('Дом и жители',()=>roster(j))
 button('Все бюджеты',budgets)
 footer()
}
function addFamilyCases(list){
 town().accounts.forEach((a,j)=>{
  const item={id:sponsors[j],title:families[j]+' · Помощь семье'}
  if(needsHelp(town(),j,current.marta===-1))list.push({...item,pending:true,open:()=>familyCase(j)})
  else if(a.result)list.push({...item,pending:false,result:['','Пособие · 12 мон.',a.debt?'Осталось вернуть · '+a.debt:'Заём погашен','Отказано'][a.result]})
 })
}
function familyCase(j){
 const v=town(),reserved=current.marta===-1
 if(!needsHelp(v,j,reserved))return inbox()
 const id=sponsors[j],l=v.accounts[j].last
 const speech=j>=5?'Семье '+families[j]+' нужна помощь. Хватит ли денег в казне на пособие или заём?':l.bill>l.food?'Мы не смогли расплатиться за еду. Поможешь нам пережить эту неделю?':'После расчёта осталось совсем мало денег. Можем попросить пособие или взять в долг?'
 const paper=receive(id,families[j]+' · в семье '+v.funds[j]+' мон.',speech,()=>familyCase(j))
 $('article').refresh=()=>familyCase(j)
 lineText('За неделю '+signedAmount(l.end-l.start)+' мон. · еда '+2*familySize[j],'balance',paper)
 function decide(choice){
  commitDeal(()=>supportFamily(v,j,choice,reserved),inbox)
 }
 button('Пособие · 12 мон.',()=>decide(1),'primary',paper).disabled=v.cash<12
 button('Дать 24 · вернуть 27',()=>decide(2),'',paper).disabled=v.cash<24
 lineText('До 3 мон. в неделю. Если нет денег, выплату пропустят.','hint',paper)
 button('Бюджет семьи',()=>familyBook(j),'',paper)
 const row=lineText('','row',paper)
 button('Отказать',()=>decide(3),'',row)
 button('Отложить',inbox,'',row)
}
function investment(j){
 const v=town(),a=v.accounts[j],level=a.level,cost=improvements[level]
 if(!cost)return familyBook(j)
 boxMenu('Вложение',families[j]+' · '+trades[j],'tools',()=>familyBook(j))
 $('article').refresh=()=>a.level===level?investment(j):familyBook(j)
 tiles(['Казна',v.cash,'purse'],['Цена',cost,'tools'])
 lineText('Уровень '+(level+1)+' → '+(level+2),'band')
 lineText('Казна оплачивает оборудование. Прибыль вырастет на 2 монеты в неделю. Одна останется семье, вторую получит казна.','hint')
 lineText('Окупаемость · '+cost+' нед.','band')
 lineText('Пока мастер болеет, доля остаётся семье. Вывести вложение нельзя.','hint')
 button('Вложить '+cost+' мон.',()=>commitDeal(()=>investFamily(v,j,level),()=>familyBook(j)),'primary').disabled=v.cash<cost
 button('Назад',()=>familyBook(j))
}
