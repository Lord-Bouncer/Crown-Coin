function freedomLink(back){
 const v=town(),f=v.freedom
 if(!current.clock.titled)return
 if(f)actionRow(0,'Вольная земля','Указ · '+freeLaws[f.law][0],()=>councilView(back))
 else if(!current.clock.independent)actionRow(0,'Независимость','Выкуп земли или прошение жителей',()=>freedomView(back))
}
function freedomView(back,route=null){
 const v=town(),t=current.clock,again=()=>freedomView(back),review=route!==null
 if(v.freedom)return councilView(back)
 const names=['Выкуп земли','Прошение жителей']
 boxMenu(review?names[route]:'Независимость',saveName(current),0,review?again:back)
 $('article').refresh=()=>freedomView(back,route)
 if(!review){
  lineText('Барон готов отпустить деревню. Выбери условия, чтобы узнать подробности.','hint')
  actionRow('purse',names[0],landRedemption+' мон. из кошелька · есть '+t.wallet,()=>freedomView(back,0))
  actionRow('people',names[1],'Бесплатно · пять заказов и доверие от 90',()=>freedomView(back,1))
 }else if(route===0){
  lineText('Барон получит '+landRedemption+' мон. из твоих личных денег. Казна деревни останется нетронутой.')
  tiles(['В кошельке',t.wallet,'purse'],['После выкупа',t.wallet>=landRedemption?t.wallet-landRedemption:'—','purse'])
 }else{
  gauge('Заказы короны',Math.min(5,orderCount(v)),5)
  gauge('Доверие',v.trust)
  lineText('От пяти заказов и при доверии от 90 жители могут попросить короля освободить деревню без выкупа.','hint')
 }
 lineText('После подписи','band')
 lineText('Деревня сама выбирает указы. Сначала откроется ярмарка · +2 мон. каждой семье за неделю.','good')
 lineText('Жалованье прекратится · −12 мон. в неделю. Титул, заказы и надбавка сохранятся.','warn')
 if(t.crown.arrears)lineText('Старый долг короны · '+t.crown.arrears+' мон. Корона продолжит его погашать.','hint')
 if(review){
  const block=freedomBlock(v,t,route)
  if(!block){
   const service=nextWeek(),free=nextWeek(false,(copy,clock)=>declareFreedom(copy,clock,route))
   lineText('Кошелёк через 7 дней','band')
   tiles(['На службе',service.wallet,'purse'],['На воле',free.wallet,'purse'])
   lineText('При текущих распоряжениях. Учтены личные расходы и выплаты короны.'+(route===0?' Выкуп уже вычтен.':''),'hint')
  }
  lineText(block||'Отменить независимость нельзя.',block?'warn':'hint')
  if(route===1&&orderCount(v)<5)button('К заказу короны',()=>commissionView(()=>freedomView(back,route)))
  button(route?'Подписать прошение жителей':'Выкупить за '+landRedemption+' мон.',()=>{
   if(!declareFreedom(v,t,route))return again()
   persist();clockLabel(t);updateTown();councilView(back)
  },'seal').disabled=!!block
  button('Другие условия',again)
 }
 footer()
}
function councilView(back,choice=null){
 const v=town(),f=v.freedom,again=()=>councilView(back),review=choice!==null
 if(!f)return
 boxMenu(review?'Новый указ':'Вольная земля',saveName(current),0,review?again:back)
 $('.mast .stamp').replaceWith(armsIcon(current.arms??0))
 $('article').refresh=()=>councilView(back,choice)
 if(!review){
  lineText('Независимость · день '+(f.day+1)+' · '+(f.route?'прошение жителей':'выкуп земли'),'good')
  lineText('Действует · '+freeLaws[f.law][0],'band')
  lineText(freeLaws[f.law][1])
  lineText('Следующий расчёт через '+(7-v.days%7)+' дн.','hint')
  lineText('Сменить указ','band')
  freeLaws.forEach(([name,detail,icon],i)=>{
   if(i!==f.law)actionRow(icon,name,detail,()=>councilView(back,i))
  })
 }else{
  const [name,detail]=freeLaws[choice]
  lineText(freeLaws[f.law][0]+' → '+name,'band')
  lineText(detail)
  const base=nextWeek(),plan=nextWeek(false,copy=>adoptLaw(copy,choice))
  if(plan){
   lineText('Через неделю · сейчас → по указу','band')
   lineText('Казна · '+base.cash+' → '+plan.cash)
   lineText('Доверие · '+base.trust+' → '+plan.trust)
   if(f.law===0||choice===0)lineText('Доход от ярмарки на семью · '+(f.law===0?2:0)+' → '+(choice===0?2:0)+' мон.')
  }
 }
 const wait=lawWait(v)
 lineText(wait?'Смена указа через '+wait+' дн.':'Одновременно действует один указ. После смены следующий выбор через 7 дней.','hint')
 if(review){
  button('Утвердить указ',()=>commitDeal(()=>adoptLaw(v,choice),again),'seal').disabled=!!wait||choice===f.law
  button('К действующему указу',again)
 }
 footer()
}
