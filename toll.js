function tollText(v,id,choice){
 const {coins,grain}=tollRate(v,id,choice)
 return 'За сбор · '+coins+' мон.'+(grain?' и '+grain+' меш. зерна':'')
}
function tollStatus(t){
 return !t?'Просьба купцов':!t.choice?'Полная пошлина':t.left?'Осталось сборов · '+t.left:'Договор завершён'
}
function tollCase(list){
 const v=town()
 if(tollReady(v))list.push({id:17,title:'Вэллис · Пошлины на тракте',pending:!v.toll,toll:true,
  result:tollStatus(v.toll),open:()=>tollView(inbox)})
}
function tollLink(back){
 if(tollReady(town()))actionRow('sack','Пошлины на тракте',tollStatus(town().toll),()=>tollView(back))
}
function tollView(back,choice=null){
 const v=town(),t=v.toll,post=v.service?.[2]
 if(!tollReady(v))return back()
 const again=()=>tollView(back,choice),all=()=>tollView(back)
 boxMenu('Пошлины на тракте',tollStatus(t),'sack',t||choice===null?back:all)
 $('article').refresh=again
 const hired=post.id>=0
 const info=!hired?'Нужен таможенник':post.due<=v.days?'Задолженность по жалованью':patient(v,post.id)?'Таможенник болеет':'До сбора · '+(post.due-v.days)+' дн.'
 const visit=()=>actionRow(1,'Таможня',info,()=>civilView(2)).firstChild.replaceWith(civilIcon(2))
 if(t){
  const deal=tollDeals[t.choice],paid=t.choice?3-t.left:0
  lineText(deal.label+' · день '+(t.day+1),'band')
  if(t.choice){
   tiles(['Сборы',paid+' из 3','purse'],['Получено зерна',deal.grain*paid,'sack'])
   lineText('Уступили в пошлинах · '+deal.discount*paid+' мон.','hint')
  }
  if(!t.left)lineText('Действует полная пошлина.','good')
  if(hired)lineText(tollText(v,post.id),'band')
  visit()
  actionRow('sack','Зерно · '+v.grain,'В амбаре и через неделю',()=>stockView('grain',again))
  button('К прошениям',inbox,'plain')
  return
 }
 const trader=actionRow('sack','Вэллис','От имени купцов',()=>resident(17,again))
 trader.firstChild.replaceWith(face(17))
 if(choice===null){
  lineText('«Уступите нам часть пошлины на три сбора. С каждым обозом привезём зерно для деревни».','hint')
  lineText(hired?tollText(v,post.id,0)+' без скидки':'Без таможенника сборы не начнутся.','band')
  for(const n of [1,2,0]){
   const d=tollDeals[n]
   actionRow(n?'sack':'chest',d.label,n?'−'+d.discount+' мон. и +'+d.grain+' меш. зерна за сбор':'Отказать купцам без потери доверия',()=>tollView(back,n))
  }
  button('Отложить',back,'plain')
  return
 }
 const d=tollDeals[choice]
 lineText(d.label,'band')
 if(choice){
  lineText('Всего за три сбора','hint')
  tiles(['Пошлины','−'+3*d.discount,'chest'],['Зерно','+'+3*d.grain,'sack'])
  lineText('Зерно поступит в амбар вместе с пошлинами. После третьего сбора вернётся обычная ставка.','hint')
  lineText('Пока таможенник болеет или ждёт жалованье, договор не расходуется.','hint')
  if(hired)lineText(tollText(v,post.id,choice),'good')
  visit()
  if(hired)compareDecision(d.label,copy=>signToll(copy,choice),again)
 }else lineText('Купцы продолжат платить монетой. Вернуться к предложению позже будет нельзя.','hint')
 button(choice?'Поставить печать':'Подтвердить отказ',()=>commitDeal(()=>signToll(v,choice),all),choice?'primary':'seal')
 button('Другие варианты',all)
}
