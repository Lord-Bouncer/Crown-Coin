function patrolInfo(v){
 const {gain,limit}=guardOrders[v.guardOrder?.choice??0]
 return 'За неделю патруль даёт +'+gain+' к доверию до '+limit+'%. Нужен здоровый начальник стражи с выплаченным жалованьем.'
}
function guardCase(list){
 const v=town(),order=v.guardOrder
 if(guardReady(v))list.push({id:10,title:'Гаррик · Снабжение стражи',guard:true,pending:!order,
  result:order?guardOrders[order.choice].name:'',open:()=>guardView(inbox)})
}
function guardLink(back){
 const v=town()
 if(guardReady(v))actionRow('tools','Снабжение стражи',v.guardOrder?guardOrders[v.guardOrder.choice].name:'Гаррик ждёт решения',()=>guardView(back))
}
function guardView(back,choice=null){
 const v=town(),order=v.guardOrder,again=()=>guardView(back,choice)
 if(!guardReady(v))return back()
 const post=v.service[1],all=()=>guardView(back)
 boxMenu('Снабжение стражи',order?'День решения · '+(order.day+1):'Прошение кузнеца','forge',order||choice===null?back:all)
 $('article').refresh=again
 if(order){
  if(order.choice)$('.mast .stamp').replaceWith(guardBadge(order.choice))
  lineText(guardOrders[order.choice].name,'band')
  lineText(order.choice?'Гаррик получил '+order.choice*4+' мон. Списано инструментов · '+order.choice+'. Повторных расходов нет.':'Заказ отклонён. Деньги и инструменты остались в деревне.','hint')
  lineText(patrolInfo(v),'hint')
  const detail=post.id<0?'Назначь начальника стражи':post.due<=v.days?'Задолженность по жалованью':patient(v,post.id)?'Начальник на больничном':'До расчёта · '+(post.due-v.days)+' дн.'
  actionRow(1,'Сторожевой пост',detail,()=>civilView(1)).firstChild.replaceWith(civilIcon(1))
  button('К прошениям',inbox,'primary')
  return
 }
 const smith=actionRow('tools','Гаррик','Кузнец · семья Дрейвен',()=>resident(10,again))
 smith.firstChild.replaceWith(face(10))
 if(choice===null){
  lineText('«У реки дозорные друг друга не слышат. Сделаю сигнальные рожки, а если дадите второй инструмент, обкую и щиты».','hint')
  lineText('Сейчас · +1 к доверию в неделю до 80%.','hint')
  tiles(['Казна',v.cash,'chest'],['Инструменты',v.finance.tools,'tools'])
  for(const n of [1,2]){
   const plan=guardOrders[n]
   const option=actionRow('tools',plan.name,4*n+' мон. · '+n+(n===1?' инструмент':' инструмента')+' · +'+plan.gain+' в неделю до '+plan.limit+'%',()=>guardView(back,n))
   option.firstChild.replaceWith(guardBadge(n))
  }
  button('Отложить',back)
  button('Отказать',()=>guardView(back,0),'plain')
  return
 }
 const plan=guardOrders[choice],blocked=guardBlock(v,choice)
 if(choice)$('.mast .stamp').replaceWith(guardBadge(choice))
 lineText(plan.name,'band')
 if(choice){
  lineText('Разовая оплата Гаррику · '+4*choice+' мон. Снаряжение останется на посту при смене начальника.','hint')
  lineText('Патруль · +'+plan.gain+' к доверию в неделю до '+plan.limit+'%.','good')
  if(post.id<0)lineText('Для патруля ещё нужно назначить начальника.','warn')
  if(blocked){
   lineText(blocked,'warn')
   if(patient(v,10))button('Здоровье жителей',healthView)
   else if(v.finance.forge!==1||v.finance.tools<choice)button('К кузнице',shopsView)
   else button('К казне',economy)
  }else{
   tiles(['Казна',v.cash+' → '+(v.cash-4*choice),'chest'],['Инструменты',v.finance.tools+' → '+(v.finance.tools-choice),'tools'])
   compareDecision(plan.name,copy=>supplyGuard(copy,choice),again)
  }
 }else lineText('Гаррик заберёт прошение. Доверие и запасы не изменятся. Повторить заказ в этой партии будет нельзя.','hint')
 if(!blocked)button(choice?'Поставить печать · '+4*choice+' мон.':'Подтвердить отказ',()=>commitDeal(()=>supplyGuard(v,choice),all),choice?'primary':'seal')
 button('Другие варианты',all)
}
function guardBadge(choice){
 const icon=document.createElement('canvas'),pen=icon.getContext('2d')
 icon.width=icon.height=16;icon.className='stamp';icon.style.imageRendering='pixelated'
 const palette={x:'#45211a',a:'#b86227',g:'#f6ae33',w:'#fff4b1',n:'#122e50',b:'#22758c',s:'#a8d7dc'}
 const pixels=choice===1?[
 '           xxx','          xwgx','         xwggx','        xwggax',
 '        xgagax','       xggxagx','      xwgaxxxx',' xx  xwgaxx',
 'xwgxxwgaxx',' xagwgaxx',' xaggax','  xax','  xgx','  xax','  xxx'
 ]:[
 '       xx','    xxxwwxxx',' xxxwwggggwwxxx',' xwggxxxxxxggwx',
 ' xggxbsbbbnxggx',' xgxbsbggbbnxgx',' xgxsbgwwgbnxgx',' xgxbbgwwgbnxgx',
 ' xaxbbbggbbnxax','  xgxbbggbnxgx','  xaxbbggbnxax','   xgxbggnxgx',
 '    xgxxxxgx','     xgwwgx','      xgax','       xx'
 ]
 pixels.forEach((row,y)=>[...row].forEach((key,x)=>{
  if(palette[key]){pen.fillStyle=palette[key];pen.fillRect(x,y,1,1)}
 }))
 return icon
}
