function localMarket(back=marketView){
 const v=town(),again=()=>localMarket(back)
 boxMenu('Местный рынок','Казна · '+v.cash+' мон.','sack',back)
 $('article').refresh=again
 lineText('Покупки сразу поступают в амбар или лечебницу. Караван остаётся свободен.','hint')
 actionRow('meal','Еда на 1–3 дня','На день · '+rationCount(population(v))+' за '+localQuote(v,'food',1).cost+' мон.',()=>orderLocal('food',again))
 actionRow('boards','Доски у плотников','От 1 до 12 шт. · 6 мон. за доску',()=>orderLocal('timber',again))
 lineText('Семейные лавки','band')
 localGoods.forEach(({name,icon,price,key},i)=>{
  const o=localOffer(v,i)
  actionRow(icon,name+' · '+price+' мон./шт.',ventures[i].name+' · '+(o.reason||'доступно '+o.max),()=>{
   if(!o.reason)orderLocal(key,again)
   else if(i&&!v.health.level&&v.land.parcels[i].mode&&!v.land.parcels[i].until)healthView()
   else if(!v.land.open)landView()
   else openStore(i)
  })
 })
 lineText('Лавки пополняют запас раз в неделю. До поставки · '+(7-v.days%7)+' дн.','hint')
 button('Земли и владения',landView)
}
function orderLocal(key,back,count=1){
 const v=town(),day=v.days,i=localGoods.findIndex(item=>item.key===key)
 const food=key==='food',medicine=key==='medicine'
 const offer=i<0?null:localOffer(v,i)
 const max=offer?offer.max:food?3:12
 const n=Math.min(count,max),quote=localQuote(v,key,n)
 const refresh=()=>orderLocal(key,back,n||1)
 boxMenu(food?'Купить еду':medicine?'Купить лекарства':'Купить доски',quote?.seller??ventures[i].name,food?'meal':medicine?'medicine':'boards',back)
 $('article').refresh=refresh
 if(!quote){
  lineText(offer.reason,'warn')
  button('Назад',back)
  return
 }
 const {cost,qty,stock}=quote
 tiles(['Казна',v.cash,'chest'],[medicine?'В аптеке':'В амбаре',stock,food?'meal':medicine?'medicine':'boards'])
 lineText(food?'На сколько дней закупить еду?':'Количество · от 1 до '+max,'band')
 const row=lineText('','row quantity')
 function adjust(label,title,value){
  const b=button(label,()=>{
   const scroll=screenBox.scrollTop
   orderLocal(key,back,value)
   screenBox.scrollTop=scroll
  },'',row)
  b.setAttribute('aria-label',title)
  b.disabled=value<1||value>max
 }
 adjust('−','Уменьшить количество',n-1)
 const amount=lineText(food?n+' дн.':n+' шт.','',row)
 amount.setAttribute('aria-live','polite')
 adjust('+','Увеличить количество',n+1)
 if(!food&&!medicine){
  const need=12-v.boards
  const shortcuts=lineText('','row financeTabs orderShortcuts')
  if(v.bridge!==1&&need>0&&need<max)button('Для моста · '+need,()=>orderLocal(key,back,need),'',shortcuts)
  button('Вся партия · '+max,()=>orderLocal(key,back,max),'',shortcuts)
 }
 const controls=lineText('','orderControls')
 controls.append(...Array.from($('article').children).slice(1,-1))
 lineText((food?rationCount(qty):qty+' шт. × '+(cost/n)+' мон.')+' · всего '+cost+' мон.','band')
 lineText('Запас после покупки · '+(stock+qty),'hint')
 lineText(v.cash>=cost?'В казне останется '+(v.cash-cost)+' мон.':'Не хватает '+(cost-v.cash)+' мон.',v.cash>=cost?'good':'warn')
 if(offer){
  const reserve=Math.min(16-v.land.parcels[i].float,cost)
  lineText('Семья '+families[ventures[i].family]+' получит '+(cost-reserve)+' мон.'+(reserve?' На пополнение кассы лавки пойдёт '+reserve+' мон.':''),'hint')
 }
 const confirm=button('Купить за '+cost+' мон.',()=>{
  if(confirm.disabled||!confirm.isConnected)return
  confirm.disabled=true
  if(!buyLocal(v,key,n,cost,day)){refresh();note('Условия изменились. Проверь заказ.');return}
  persist();updateTown()
  boxMenu('Покупка получена',quote.seller,food?'meal':medicine?'medicine':'boards',back)
  lineText((food?'Еда':medicine?'Лекарства':'Доски')+' · '+stock+' → '+(stock+qty),'good')
  lineText('Казна · '+(v.cash+cost)+' → '+v.cash+' мон.','band')
  if(!food&&!medicine&&v.bridge!==1&&v.boards>=12)button('К ремонту моста',()=>project('bridge'),'primary')
  button(medicine?'В лечебницу':'В амбар',medicine?healthView:warehouse)
  button('Вернуться',back,'plain')
 },'primary')
 confirm.disabled=cost>v.cash
 button('Отмена',back,'plain')
 const bill=lineText('','orderBill')
 bill.append(...Array.from($('article').children).slice(2,-1))
 $('article').classList.add('orderForm')
}
