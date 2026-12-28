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
function stockView(key){
 const v=town(),[name,art]=goods[key],n=available(v,key),f=nextWeek(true)
 const again=()=>stockView(key)
 boxMenu(name,'Амбар · '+n,art,warehouse)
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
 if(['grain','food'].includes(key)&&v.fields!==1)actionRow('fields','Расширить посевы','Больше еды и зерно',()=>project('fields'))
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
