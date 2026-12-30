function envoyFace(){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d')
 canvas.className='avatar envoyFace';canvas.width=canvas.height=28
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Дорин')
 const ink='#301d25',gold='#ffd164',rust='#aa4925',light='#ef8937'
 function r(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 r('#364253',0,0,28,28);r(ink,2,21,24,7);r('#1c8581',3,22,22,6)
 r(ink,4,6,20,16);r(ink,7,9,14,17);r('#713124',5,11,18,11)
 r(rust,8,14,12,11);r('#ffb575',7,9,14,8)
 for(const x of [7,16]){
  r(ink,x,11,5,1);r('#4d2423',x+2,12,2,2);r('#fff',x+2,12,1,1)
  r(light,x,16,5,2);r(rust,x,18,5,3);r(light,x+1,19,1,3)
 }
 r(ink,12,17,4,2);r('#df6850',12,14,4,2);r(light,13,20,2,6);r(gold,12,23,4,1)
 r(ink,6,3,16,7);r(ink,9,1,10,4);r('#98b5bf',7,4,14,5);r('#648297',9,2,10,6)
 r(ink,3,7,22,4);r('#be6a2a',4,8,20,2);r(gold,4,8,20,1)
 r(gold,13,2,2,8);r('#fff3be',12,6,4,3);r('#59d7c6',13,6,2,2)
 return canvas
}
function envoyStatus(d){
 return !d?'Предложение посла':!d.choice?'Без договора':d.left?'Осталось льгот · '+d.left:'Договор исполнен'
}
function envoyCase(list){
 const m=town().mine
 if(m?.trips)list.push({envoy:true,id:-2,title:'Дорин · Договор рудника',pending:!m.deal,
  result:envoyStatus(m.deal),open:()=>envoyView(inbox)})
}
function envoyLink(back){
 actionRow(8,'Договор рудника',envoyStatus(town().mine.deal),()=>envoyView(back,null,true)).firstChild.replaceWith(envoyFace())
}
function envoyView(back,choice=null,fromMine=false){
 const v=town(),m=v.mine
 if(!m?.trips)return back()
 const d=m.deal,main=()=>envoyView(back,null,fromMine),again=()=>envoyView(back,choice,fromMine)
 boxMenu('Договор рудника','Дорин · Каменный Лог',8,d||choice===null?back:main)
 $('.mast .stamp').replaceWith(envoyFace())
 $('article').refresh=again
 if(d){
  lineText(oreTerms[d.choice].name+' · день '+(d.day+1),'band')
  if(d.choice){
   tiles(['Льготы',d.left+' из 3','sack'],['Сверх курса','+'+d.bonus,8])
   lineText(d.left?'За 30 зерна получишь минимум '+oreTerms[d.choice].min+' руды. Если обычный курс не хуже, льгота сохранится.':'Три льготы использованы. Рудник вернулся к обычному курсу.','hint')
  }else lineText('Инструменты остались в деревне. Обмен идёт по обычному курсу.')
  button('К руднику',fromMine?back:()=>mineView(back),'primary')
  if(!fromMine)button('Вернуться',back)
 }else if(choice===null){
  lineText('«Горнякам нужны инструменты. Передай их мне, и мы улучшим курс для трёх поставок зерна».')
  lineText('В амбаре инструментов · '+v.finance.tools,'band')
  for(const i of [1,2]){
   const term=oreTerms[i]
   actionRow('tools',term.name,term.tools+' инстр. · от '+term.min+' руды за 30 зерна',()=>envoyView(back,i,fromMine))
  }
  lineText('Если обычный курс не хуже, льгота сохранится. Малый обмен в амбаре идёт отдельно.','hint')
  button('Отложить',back)
  button('Отказаться от договора',()=>envoyView(back,0,fromMine),'plain')
 }else{
  const term=oreTerms[choice],have=v.finance.tools
  lineText(term.name,'band')
  if(choice){
   lineText('Посол заберёт '+term.tools+' инстр. сразу. За 30 зерна рудник даст минимум '+term.min+' руды.')
   lineText('Обычный курс → по договору','band')
   for(const base of [10,13,16])lineText(base+' → '+Math.max(base,term.min)+' · '+(base<term.min?'одна льгота':'без расхода льгот'))
   lineText('Льгота расходуется при отправке. Груз в пути не изменится.','hint')
   lineText(have>=term.tools?'Инструменты · '+have+' → '+(have-term.tools):'Не хватает инструментов · '+(term.tools-have),have>=term.tools?'good':'warn')
   if(have<term.tools)button('Открыть цеха',()=>shopsView({returnTo:again}))
  }else lineText('Условия обмена не изменятся. Повторно заключить договор в этой партии нельзя.')
  button(choice?'Поставить печать':'Подтвердить отказ',()=>commitDeal(()=>signOreDeal(v,choice),main),'seal').disabled=have<term.tools
  button('Другие условия',main)
 }
 footer()
}
