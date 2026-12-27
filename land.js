const eastLots=[[340,-212],[477,-281]]
function commercialLots(){return town().land.swap?[eastLots[1],eastLots[0]]:eastLots}
function storeAddress(i){return ventures[town().land.swap?1-i:i].lot}
function attachStores(){
 const v=town()
 if(!v.land.open)return
 for(let k=objects.length-1;k>=0;k--){
  const o=objects[k]
  if([6,7].includes(o.t)&&eastLots.some(([x,y])=>Math.abs(o.x-x)<o.w*.6+60&&o.y>y-120&&o.y<y+o.w*1.25))objects.splice(k,1)
 }
 v.land.parcels.forEach((p,i)=>{
  if(!p.mode)return
  add(1,...commercialLots()[i],98,ventures[i].name,'Восточный тракт')
  Object.assign(objects.at(-1),{facade:i?5:3,store:i,building:!!p.until})
 })
}
function paintStores(){
 if(current.town.land?.open)paintLots(commercialLots())
}
function awning(o){
 const closed=town().land.parcels[o.store].closed
 const ink='#48251a',wood='#99562e',gold='#ffd58a'
 const paint=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 const colors=closed?['#655449','#a08971']:o.store?['#176255','#49ad83']:['#962e23','#e3522c']
 ctx.save();ctx.translate(o.x-31,o.y-34);ctx.imageSmoothingEnabled=false
 for(const x of [1,54]){paint(x,6,4,28,ink);paint(x+1,7,2,26,wood)}
 paint(0,20,59,15,ink);paint(2,22,55,11,wood)
 for(let y=22;y<33;y+=4)paint(2,y,55,1,'#da944c')
 for(let x=6;x<53;x+=12){
  paint(x,15,8,7,ink);paint(x+1,16,6,5,o.store?'#369171':'#bf6736')
  paint(x+2,14,4,3,gold);paint(x+1,17,2,2,'#fff5b4')
 }
 for(let r=0;r<4;r++){
  paint(3-r,2*r,54+2*r,3,ink)
  for(let k=0;k<7;k++)paint(4+k*7-r,2*r+1,7,2,k%2?'#ffde98':colors[1])
 }
 for(let k=0;k<7;k++){
  paint(1+k*7,9,7,5,ink);paint(2+k*7,8,6,5,k%2?'#eabb77':colors[0])
 }
 paint(49,4,17,17,ink);paint(50,5,15,15,gold);paint(51,6,13,13,colors[0])
 if(closed)paint(53,12,9,2,gold)
 else if(o.store){
  paint(57,9,2,8,gold);paint(54,10,3,3,gold);paint(59,8,3,3,gold)
 }else{
  paint(53,11,9,2,gold);paint(54,13,2,4,gold);paint(59,13,2,4,gold)
 }
 ctx.restore()
}
function tapStore(x,y){
 if(!town().land.open)return false
 const i=commercialLots().findIndex(([a,b],k)=>!siteOf(town(),12+k)&&Math.abs(a-x)<50&&y<=b+6&&y>b-(town().land.parcels[k].mode?88:45))
 if(i<0)return false
 openStore(i)
 return true
}
function locateStore(i){
 const a=siteOf(town(),12+i);if(a)return showAddress(a)
 leaveTown();[X,Y]=commercialLots()[i];Y-=34;z=1.6;draw()
}
function landCases(list){
 const v=town()
 v.land.parcels.forEach((p,i)=>{
  const q=ventures[i],item={id:q.owner,title:q.name+(p.closed?' · Помощь':' · Земля')}
  if(!p.mine&&(canApply(v,i)||(p.closed&&p.again<=v.days)))list.push({...item,pending:true,open:()=>storeHearing(i)})
  else if(p.mode||p.again>v.days)list.push({...item,pending:false,result:storeStatus(i)})
 })
}
function landLink(){
 const v=town(),land=v.land
 const count=land.parcels.filter(p=>p.mode&&!p.until&&!p.closed).length
 const state=land.open?'Открыто лавок · '+count+' из 2':v.days<7?'Межевание через '+(7-v.days)+' дн.':'Открыть восточный тракт'
 actionRow('boards','Земли и владения',state,landView)
}
function storeStatus(i){
 const v=town(),p=v.land.parcels[i],q=ventures[i]
 if(p.mine)return p.closed?'Твоя лавка · нужен капитал':'Твоя лавка · прибыль '+p.proceeds+' мон.'
 if(p.until)return 'Стройка · ещё '+(p.until-v.days)+' дн.'
 if(p.closed)return p.again>v.days?'Закрыта · отказ на '+(p.again-v.days)+' дн.':'Закрыта · нужна помощь'
 if(p.mode)return p.mode===2?'Земля семьи '+families[q.family]:'Аренда · '+q.rent+' мон. в неделю'
 if(p.again>v.days)return 'Отказ · повтор через '+(p.again-v.days)+' дн.'
 if(canApply(v,i))return families[q.family]+' · на приёме'
 if(v.accounts[q.family].debt)return 'Семья погашает заём'
 return 'Накоплено '+v.funds[q.family]+' из '+(landBill(i,1)+familySize[q.family]*4)
}
function storeLink(i){
 actionRow(i?'herbs':'tools',ventures[i].name,storeStatus(i),()=>openStore(i))
}
function landView(){
 const v=town()
 boxMenu('Владения','Восточный тракт','boards',territories)
 $('article').refresh=landView
 tiles(['Казна',v.cash,'purse'],['Доски',v.boards,'boards'])
 if(!v.land.open){
  lineText('Два участка под лавки','band')
  lineText('Община расчищает землю и отмечает границы. Семьи сами оплачивают постройку и открытие лавок.','hint')
  ventures.forEach(q=>lineText(q.lot+' · '+q.name,'band'))
  if(owned<0)lineText('Сначала построй свой дом.','warn')
  else if(v.days<7)lineText('Разрешение столицы через '+(7-v.days)+' дн.','hint')
  if(owned>=0&&v.boards<4)button('Где взять доски?',()=>v.mill===1?warehouse():project('mill'))
  button('Разметить · 20 мон. и 4 доски',()=>commitDeal(()=>landDeal(v,0,'survey'),landView),'primary').disabled=owned<0||v.days<7||v.cash<20||v.boards<4
 }else{
  lineText('Участки и лавки','band')
  ventures.forEach((q,i)=>storeLink(i))
  button('Показать на карте',()=>{leaveTown();X=435;Y=-279;z=Math.min(1.5,W/350);draw()})
 }
 lineText('Цены столицы · монеты','band')
 for(const q of ventures)lineText(q.lot+' · земля '+q.price+' · аренда '+q.rent+' в неделю','hint')
 button('Семейные бюджеты',budgets)
 footer()
}
function openStore(i){
 if(canApply(town(),i))storeHearing(i)
 else storeView(i)
}
function storeView(i){
 const v=town(),p=v.land.parcels[i],q=ventures[i],j=q.family,l=p.last
 if(p.mine)return enterpriseView(i)
 boxMenu(q.name,storeAddress(i)+' · '+families[j],i?'herbs':'tools',landView)
 $('article').refresh=()=>storeView(i)
 lineText(storeStatus(i),p.closed?'warn':'band')
 if(localOffer(v,i).max)button(i?'Купить лекарства':'Купить доски',()=>orderLocal(localGoods[i].key,()=>storeView(i)),'primary')
 if(buyPrice(v,i))button('Личный выкуп',()=>enterpriseView(i))
 if((p.closed&&p.again<=v.days)||canApply(v,i))button('На приём',()=>storeHearing(i),'primary')
 if(p.mode){
  tiles(['В лавке',p.float+' / 16','purse'],['Семья',v.funds[j],'chest'])
  if(l){
   lineText('Последний расчёт','band')
   const grid=lineText('','houseLedger')
   for(const [name,n] of [['Соседи',l.local],['Проезжие',l.foreign],['Содержание',-l.cost],['Аренда',-l.rent],['Семье',l.profit]]){
    const row=lineText(name,'band',grid)
    const b=document.createElement('b');b.textContent=signedAmount(n);row.append(b)
   }
  }
  if(v.bridge!==1)actionRow('bridge','Нет проезжих','Мост даст ещё 3 мон. за неделю',()=>project('bridge'))
  if(patient(v,q.owner))lineText('Хозяин на больничном · продаж не будет','warn')
  lineText('Сначала лавка восстанавливает запас в 16 монет. Прибыль сверх запаса получает семья. Если хозяин болен, продаж нет.','hint')
  if(p.mode===1&&!p.until&&!p.closed){
   lineText('Выкуп земли семьёй прекращает аренду.','hint')
   if(v.accounts[j].debt)lineText('Сначала семья должна вернуть заём.','hint')
   else if(v.funds[j]<q.price+familySize[j]*4)lineText('Для выкупа и запаса еды нужно '+(q.price+familySize[j]*4)+' мон.','hint')
   button('Разрешить выкуп · '+q.price+' мон.',()=>commitDeal(()=>landDeal(v,i,'buyout'),()=>storeView(i))).disabled=v.accounts[j].debt>0||v.funds[j]<q.price+familySize[j]*4
  }
 }
 button('На карте',()=>locateStore(i))
 button('Бюджет семьи',()=>familyBook(j))
 button('Все владения',landView)
 footer()
}
function storeHearing(i){
 const v=town(),p=v.land.parcels[i],q=ventures[i],j=q.family
 if(!p.closed&&!canApply(v,i))return storeView(i)
 const talk=p.closed?'Выручки не хватило на расходы. Поможешь открыть лавку заново?':i?'Я буду продавать сушёные травы и сборы для чая. Выделишь землю у дороги?':'Хочу продавать столы и сундуки у восточной дороги. Можно построить лавку?'
 const paper=receive(q.owner,storeAddress(i)+' · у семьи '+v.funds[j]+' мон.',talk,()=>storeHearing(i))
 $('article').refresh=()=>storeHearing(i)
 const decide=action=>commitDeal(()=>landDeal(v,i,action),()=>storeView(i))
 if(p.closed){
  lineText('Содержание и аренда приостановлены. Для возобновления торговли нужен запас в 16 монет.','hint',paper)
  button('Помощь из казны · 16',()=>decide('rescue'),'primary',paper).disabled=v.cash<16
  button('За счёт семьи · 16',()=>decide('restart'),'',paper).disabled=v.funds[j]<16+familySize[j]*4||v.accounts[j].debt>0
 }else{
  if(v.land.parcels.every(l=>!l.mode))button('Предложить другой участок · '+storeAddress(1-i),()=>{
   v.land.swap=!v.land.swap;persist();storeHearing(i)
  },'',paper)
  lineText('Стройка '+q.days+' дн. · доски '+v.boards+' из '+q.boards,'balance',paper)
  lineText('Семья покупает доски за '+(q.boards*3)+' мон. и оставляет 16 в лавке. На содержание нужно 2 мон. в неделю.','hint',paper)
  const demand=v.accounts.reduce((sum,a,k)=>sum+(k===j?0:Math.min(2,a.last?.extras??0)),0)
  if(demand+(v.bridge===1?3:0)<2+q.rent)lineText('Спрос низкий. При аренде лавка рискует работать в убыток.','warn',paper)
  lineText('За '+(q.price/q.rent)+' полных платежей аренда принесёт столько же, сколько продажа земли.','hint',paper)
  if(v.boards<q.boards)button('Где взять доски?',()=>v.mill===1?warehouse():project('mill'),'',paper)
  for(const [mode,label] of [[1,'Аренда · +'+q.rent+' в неделю'],[2,'Продажа · +'+q.price+' сразу']]){
   const left=v.funds[j]-landBill(i,mode),min=4*familySize[j]
   button(label,()=>decide(mode===1?'lease':'sell'),mode===1?'primary':'',paper).disabled=left<min||v.boards<q.boards
   lineText(left<min?'Не хватает '+(min-left)+' мон. с учётом запаса на еду':'У семьи останется '+left+' мон.','hint',paper)
  }
  button('Отказ на 14 дн.',()=>decide('reject'),'',paper)
 }
 if(p.closed)button('Отказать на 14 дней',()=>decide('decline'),'',paper)
 const row=lineText('','row',paper)
 button('На карте',()=>locateStore(i),'',row)
 button('Отложить',inbox,'',row)
}
