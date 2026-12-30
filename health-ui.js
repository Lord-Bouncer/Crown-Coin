function healthLink(){
 const h=town().health,n=h.patients.length
 const summary=n?'Болеют · '+n+'  ·  лечатся '+occupied(h):h.level?'Все здоровы · лекарств '+h.medicine:'Все здоровы · открыть лечебницу'
 actionRow(h.level===2?'hospital':'clinic','Здоровье',summary,healthView)
}
function careAction(action,id){
 const v=town()
 if(!clinicAction(v,action,id))note('Условия изменились. Проверь доступные места и ресурсы.')
 else {persist();updateTown();draw()}
 healthView()
}
function healerRequest(){
 const v=town()
 if(v.health.level||owned<0)return healthView()
 const paper=receive(9,'48 мон. и 6 досок · одно место','Откроем лечебницу в новом квартале? Я буду собирать травы и лечить жителей. С лекарством они вернутся к делам через два дня.',healerRequest)
 lineText('Доски · '+v.boards+' из 6',v.boards>=6?'good':'warn',paper)
 if(v.boards<6)button('Где взять доски?',()=>v.mill===1?manage():project('mill'),'',paper)
 if(v.cash<48)button('Проверить казну',treasuryView,'',paper)
 button('Подписать · 48 мон.',()=>startPlan(10),'seal',paper).disabled=v.cash<48||v.boards<6
 const row=lineText('','row',paper)
 button('Отложить',inbox,'',row)
 if(!v.health.declined)button('Отказать',()=>careAction('decline'),'',row)
}
function healthView({returnTo=office}={}){
 const v=town(),h=v.health,free=h.level-occupied(h)
 boxMenu('Здоровье','Здоровы · '+(population(v)-h.patients.length)+' из '+population(v),h.level===2?'hospital':'clinic',returnTo)
 $('article').refresh=()=>healthView({returnTo})
 if(owned<0){lineText('Сначала построй свой дом.','hint');footer();return}
 if(!h.level)actionRow('clinic','Открыть лечебницу','48 мон. · 6 досок',healerRequest)
 else{
  tiles(['Травы',h.herbs,'herbs'],['Лекарства',h.medicine,'medicine'])
  lineText('Свободно мест · '+free+' из '+h.level,'band')
 }
 if(!h.patients.length)lineText('Все жители здоровы.','good')
 else{
  lineText('Больные · '+h.patients.length,'band')
  for(const p of h.patients){
   const el=lineText('','sickCard')
   const person=button('',()=>resident(p.id,healthView),'caseFile',el)
   person.append(face(p.id))
   const col=lineText(villagers[p.id][0]+' · '+ailments[p.type],'',person)
   lineText((p.care?'В лечебнице':'Дома')+' · ещё '+p.left+' дн.','detail',col)
   if(!p.care&&p.left>2&&h.level&&free&&h.medicine)
    button('Лечить · '+p.left+' → 2 дня',()=>careAction('treat',p.id),'primary',el)
  }
  if(h.patients.some(p=>!p.care&&p.left>2)){
   const tip=!h.level?'Дома выздоровеют сами, но позже.':!free?'Все места заняты.':!h.medicine?'Приготовь лекарство для лечения.':'Выбери пациента. Курс расходует 1 лекарство.'
   lineText(tip,'hint')
  }
 }
 if(h.level){
  lineText('Аптека Сильвэн','band')
  lineText('1 пучок трав каждые 3 дня · запас до 12','hint')
  button('Сварить · 2 травы и 3 мон.',()=>careAction('brew'),'primary').disabled=h.medicine>=12||v.cash<3||h.herbs<2
  if(localOffer(v,1).max)button('Купить лекарства · 8 мон./шт.',()=>orderLocal('medicine',healthView))
  if(h.herbs<2)lineText('Следующий сбор через '+(3-v.days+h.lastGather)+' дн.','hint')
  if(v.cash<3)lineText('Нужно 3 монеты на работу Сильвэн.','warn')
  button('Автолечение · '+(h.auto?'вкл':'выкл'),()=>careAction('auto'))
  lineText('Раз в день лечим тех, кому дольше ждать. Лекарства готовишь ты.','hint')
  if(h.level===1)actionRow('hospital','Второе место','60 мон. · 8 досок · 2 инструмента',expandClinic)
  button('Показать на карте',()=>{leaveTown();X=226;Y=55;z=1.6;draw()})
 }
 if(h.recovered)lineText('Выздоровели · '+h.recovered+'  ·  Курсов лечения · '+h.treated,'caption')
 button('Журнал',()=>ledger(healthView))
 footer()
}
function expandClinic(){
 const v=town()
 if(v.health.level!==1)return healthView()
 boxMenu('Расширение','Два места вместо одного','hospital',healthView)
 tiles(['Казна',v.cash+' / 60','purse'],['Доски',v.boards+' / 8','boards'])
 lineText('Инструменты · '+v.finance.tools+' из 2','band')
 if(v.finance.tools<2)button('Перейти в кузницу',shopsView)
 if(v.boards<8)button('К лесопилке',()=>v.mill===1?manage():project('mill'))
 button('Расширить · 60 мон.',()=>careAction('expand'),'seal').disabled=v.cash<60||v.boards<8||v.finance.tools<2
 button('Назад',healthView)
 footer()
}
