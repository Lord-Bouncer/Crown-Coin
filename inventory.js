const stockNotes={
 food:'Каждому жителю нужен один рацион в день. Еду приносят поля и амбар. Пекарня превращает 2 зерна в 8 порций.',
 grain:'Расширенные поля дают зерно. Оно нужно пекарне, для обмена на медную руду и для продажи.',
 logs:'Когда на лесопилке остаётся меньше двух брёвен, Браннор тратит смену на заготовку. Кузнице нужно одно бревно на инструмент.',
 boards:'Доски идут на строительство и ремонт моста. За смену Браннор распиливает два бревна.',
 ore:'В деревне нет медной шахты. Руда поступает из Каменного Лога после доставки. Её принимает кузница и покупает корона.',
 tools:'Кузница превращает 2 руды и 1 бревно в инструмент. Инструменты нужны для расширения лечебницы и заказов короны.'
}
function inventoryGrid(v){
 lineText('Сырьё и товары','band')
 const grid=lineText('','inventoryGrid')
 for(const [key,[name,art]] of Object.entries(goods)){
  const b=button('',()=>stockView(key),'stockButton',grid)
  b.append(stamp(art))
  const copy=lineText('','',b)
  lineText(name,'stockLabel',copy)
  lineText(shortCount(available(v,key)),'number',copy)
  lineText('›','',b).setAttribute('aria-hidden','true')
 }
}
function stockView(key,back=warehouse){
 const v=town(),[name,art]=goods[key],n=available(v,key),f=nextWeek(true)
 const again=()=>stockView(key,back)
 boxMenu(name,'Амбар · '+n,art,back)
 $('article').refresh=again
 lineText(stockNotes[key],'hint')
 lineText('Запас на семь дней','band')
 const graph=lineText('','stockWeek')
 const peak=Math.max(1,n,...f.days.map(d=>d[key]))
 let last=n
 for(const d of f.days){
  const cell=lineText('','stockDay',graph)
  const value=d[key]
  lineText(shortCount(value),'',cell)
  const track=lineText('','stockTrack',cell)
  const bar=lineText('',value<last?'fall':'',track)
  bar.style.height=100*value/peak+'%'
  lineText(d.date.day+'.'+String(d.date.month).padStart(2,'0'),'',cell)
  cell.setAttribute('aria-label','День '+d.day+' · запас '+value)
  last=value
 }
 lineText('За неделю · '+n+' → '+last+' ('+signedAmount(last-n)+')',last<n?'warn':'good')
 if(key==='food'&&f.hunger)lineText('Нехватка еды через '+f.hunger+' дн.','warn')
 button('Прогноз по дням',()=>weekView(again),'plain forecastLink')
 lineText('Получение и расход','band')
 if(['grain','food'].includes(key))actionRow('fields','Пшеничные поля',v.fields===1?'Второй посев · узнать урожай':'Сравнить урожай до и после расширения',()=>fieldView(again))
 if(['logs','boards'].includes(key))actionRow(3,'Лесопилка',v.mill===1?'Смена и улучшения':'Запустить производство',()=>v.mill===1?facilityView('mill',again):project('mill'))
 if(['food','grain','tools','ore'].includes(key)){
  const shop=shops[Number(key==='tools'||key==='ore')]
  actionRow(shop.key==='oven'?'meal':'tools',shop.name,shop.recipe,shopsView)
 }
 if(key==='boards'||key==='food')actionRow('sack','Местный рынок','Купить сразу',()=>orderLocal(key==='boards'?'timber':key,again))
 if(key==='ore'&&v.bridge===1)mineLink(again)
 routes.forEach((route,id)=>{
  if(route.key!==key)return
  const price=priceAt(v.days,id),closed=route.east&&v.bridge!==1
  actionRow(art,(route.buy?'Купить ':'Продать ')+route.qty+' за '+price+' мон.',(route.east?'Каменный Лог':'Листвейл')+(closed?' · мост закрыт':' · 2 дня'),()=>tradeView(id,again))
 })
 button('В амбар',warehouse,'plain')
}
function fieldView(back=territories){
 const v=town(),active=v.fields===1,harvest=fieldYield(v),again=()=>fieldView(back)
 boxMenu('Пшеничные поля',active?'Второй посев':'Первый посев','fields',back)
 $('article').refresh=again
 const rest=harvest.shift==='rest',sick=patient(v,6)
 const status=sick?'Больничный':rest?'Выходной':'На смене'
 const worker=actionRow('fields','Элара',status+' · ставка '+v.wage+' мон.',()=>resident(6,again))
 worker.firstChild.replaceWith(face(6))
 lineText('Урожай с обоих полей за сегодня','band')
 tiles(['Рационы',harvest.food,'meal'],['Зерно',harvest.grain,'sack'])
 if(sick||rest)lineText(sick?'Пока Элара болеет, урожая нет.':'Сегодня поля отдыхают. Урожай появится в рабочий день.','hint')
 if(!active){
  const shift=v.wage===15?'low':v.wage===25&&!v.work.unpaid?'extra':'normal'
  const [base,expanded,grain]=outputRates[shift]
  lineText('Второй посев · за рабочую смену','band')
  lineText('Рационы · '+base+' → '+expanded+'  •  Зерно · 0 → '+grain,'good')
  if(v.cash>=projects.fields.cost)compareDecision('Второй посев',copy=>transact(copy,'fields'),again)
  else lineText('Не хватает монет · '+(projects.fields.cost-v.cash),'warn')
  button('К прошению · '+projects.fields.cost+' мон.',()=>project('fields'),'primary')
 }
 lineText('В амбаре','band')
 actionRow('meal',rationCount(v.food),foodDays(v.food)+' без пополнения',()=>stockView('food',again))
 actionRow('sack','Зерно · '+v.grain,'Пекарня и торговля',()=>stockView('grain',again))
 button('Ставки и производство',manage)
 button('В амбар',warehouse,'plain')
}
function harvestStacks(ctx,o){
 ctx.save()
 ctx.translate(o.x+Math.sign(o.x)*32,o.y-5)
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const ink='#522b18'
 rect(-14,2,28,3,'#472e1c66')
 for(const [x,y] of [[-3,-3],[4,2],[-9,3]]){
  rect(x-5,y-12,11,12,ink);rect(x-6,y-8,13,7,ink)
  rect(x-3,y-16,7,4,ink);rect(x-2,y-15,5,2,'#ffd484')
  rect(x-4,y-11,9,10,'#b67638');rect(x-5,y-8,9,6,'#e5a450')
  rect(x-3,y-11,5,8,'#ffde87');rect(x-4,y-8,2,4,'#fff0b0')
  rect(x-3,y-12,7,2,'#783218');rect(x-5,y-6,10,2,'#9b4726')
 }
 ctx.restore()
}
