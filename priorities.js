// Sort by whether a problem already exists, then by time until impact.
// The input is the same seven simulated days used by the calendar.
function priorities(v,days,poor){
 const issues=[]
 const add=(code,when,title,detail)=>issues.push({code,when,title,detail})
 const empty=days.findIndex(d=>d.unfed>0)
 if(v.unfed||empty>=0){
  const n=v.unfed||days[empty].unfed
  add('food',v.unfed?0:empty+1,v.unfed?'Сегодня не хватило еды':'Нехватка еды '+(empty===0?'завтра':'через '+(empty+1)+' дн.'),
   'Нехватка порций · '+n+' · проверить запасы')
 }
 const arrears=v.service?.filter(p=>p?.id>=0&&p.due<=v.days).length??0
 if(arrears)add('staff',0,'Служба приостановлена','Долг по окладу · '+arrears+' чел. Проверить штат')
 const missed=days.findIndex(d=>d.miss)
 if(missed>=0){
  const d=days[missed]
  add('cash',missed+1,'Риск невыплаты '+(missed===0?'завтра':'через '+(missed+1)+' дн.'),
   (d.loanMiss?'Платёж по займу':'Оплата труда')+' · проверить бюджет')
 }else if(v.cash<=30&&!v.finance.relief)add('cash',1,'Малая казна','Осталось '+v.cash+' мон. Проверить помощь короны')
 const sick=v.health.patients.filter(p=>!p.care&&p.left>2)
 if(sick.length){
  const duration=Math.max(...sick.map(p=>p.left))
  add('health',0,'Без лечения · '+sick.length+' чел.','До выздоровления · '+duration+' дн. Проверить места')
 }
 if(poor.length)add('families',0,'Просят помощи · '+poor.length+' сем.',
  'До расчёта '+(7-v.days%7)+' дн. Проверить расходы')
 return issues.sort((a,b)=>a.when-b.when).slice(0,3)
}
function priorityRows(v,back){
 const poor=v.accounts.map((_,j)=>j).filter(j=>needsHelp(v,j,current.marta===-1))
 const forecast=nextWeek(true)
 const urgent=priorities(v,forecast.days,poor)
 if(urgent.length){
  const actions={
   food:['meal',()=>stockView('food',back)],
   staff:['people',()=>civilList({returnTo:back})],
   cash:['purse',()=>treasuryView({returnTo:back})],
   health:['medicine',()=>healthView({returnTo:back})],
   families:[1,()=>poor.length===1?familyBook(poor[0],back):budgets({returnTo:back})]
  }
  const alert=lineText('','priorities')
  lineText('Требует внимания','band',alert)
  for(const item of urgent){
   const [icon,open]=actions[item.code]
   actionRow(icon,item.title,item.detail,open,alert)
  }
 }
 return forecast
}
if(typeof module!=='undefined')module.exports={priorities}
