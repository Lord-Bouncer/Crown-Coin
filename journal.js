function ledger(back=stats,query='',totals=false){
 const v=town(),again=()=>ledger(back,query,totals)
 boxMenu('Журнал','Жизнь деревни','chest',back)
 const row=lineText('','row')
 for(const [label,mode] of [['События',false],['Итоги суток',true]]){
  const b=button(label,()=>ledger(back,query,mode),totals===mode?'primary':'',row)
  b.setAttribute('aria-pressed',mode===totals)
 }
 if(current.absence)button('Отчёт за время отъезда',()=>absenceView(again),'plain')
 if(totals){
  lineText('Последние семь утренних расчётов. Покупки и другие ручные действия ищи в событиях.','hint')
  const list=lineText('','journalDays')
  const drawDays=()=>{
   const expanded=Array.from(list.querySelectorAll('details[open]'),el=>+el.dataset.day)
   const first=!list.querySelector('details')
   list.replaceChildren()
   if(!v.balances?.length)lineText('Первый итог появится с наступлением нового дня.','hint',list)
   for(const {day,before,after} of v.balances??[]){
    const card=document.createElement('details'),head=document.createElement('summary')
    card.dataset.day=day
    card.open=first?day===v.days+1:expanded.includes(day)
    head.textContent='День '+day+' · '+(after.cash===before.cash?'Казна без изменений':signedAmount(after.cash-before.cash)+' мон.')
    card.append(head);list.append(card)
    for(const [i,k] of balanceKeys.entries()){
     const delta=after[k]-before[k]
     const row=lineText('','balanceLine',card)
     lineText(['Казна','Еда','Зерно','Брёвна','Доски','Руда'][i],'',row)
     lineText(before[k]+' → '+after[k],'',row)
     lineText(signedAmount(delta),delta<0?'minus':delta?'plus':'',row)
    }
   }
  }
  $('article').refresh=drawDays
  drawDays()
 }else{
  const input=document.createElement('input')
  input.type='search';input.placeholder='Поиск по событиям';input.value=query
  input.setAttribute('aria-label',input.placeholder)
  $('article').append(input)
  const count=lineText('','hint'),list=lineText('','journalDays')
  count.setAttribute('aria-live','polite')
  const normalize=s=>s.toLowerCase().replaceAll('ё','е')
  const filter=()=>{
   query=input.value
   const words=normalize(query).trim().split(/\s+/)
   let previous='',matches=0
   list.replaceChildren()
   for(const event of v.events){
    if(!words.every(w=>normalize(event).includes(w)))continue
    matches++
    const [,day,body]=/^(День \d+) · (.*)$/.exec(event)??[null,'Начало игры',event]
    if(day!==previous)lineText(day,'band',list)
    previous=day
    lineText(body,'line',list)
   }
   count.textContent=query.trim()?'Найдено · '+matches+' из '+v.events.length:'Последние события · '+matches+' из 24'
   if(!matches)lineText(query.trim()?'Совпадений нет. Попробуй часть слова.':'Событий пока нет.','hint',list)
   if(query)button('Очистить поиск',()=>{input.value='';filter();input.focus()},'plain',list)
  }
  input.oninput=filter
  $('article').refresh=filter
  filter()
 }
 button('К состоянию',stats)
 button('К деревне',leaveTown,'plain')
}
