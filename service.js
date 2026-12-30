function contribute(back=economy){
 const t=current.clock,v=town()
 boxMenu('Личный взнос','Из кошелька в казну','purse',back)
 const balances=lineText('','tiles')
 const personal=lineText('','tile',balances),publicCash=lineText('','tile',balances)
 const input=document.createElement('input')
 input.type='text';input.inputMode='numeric';input.maxLength=10
 input.placeholder='Сумма в монетах';input.setAttribute('aria-label','Сумма взноса')
 $('article').append(input)
 const row=lineText('','row')
 for(const n of [5,10,25,'Все'])button(n,()=>{input.value=n==='Все'?t.wallet:n;preview()},'',row)
 const hint=lineText('','hint')
 const send=button('Внести',()=>{
  if(!investCash(v,t,amount())){preview();return}
  persist();updateTown();clockLabel(t);back();note('Взнос зачислен в казну')
 },'primary')
 function amount(){return /^[0-9]+$/.test(input.value)?Number(input.value):0}
 function preview(){
  const n=amount(),ok=n>0&&n<=t.wallet&&naturalNumber(v.cash+n)
  personal.textContent='Кошелёк · '+t.wallet+(ok?' → '+(t.wallet-n):'')
  publicCash.textContent='Казна · '+v.cash+(ok?' → '+(v.cash+n):'')
  hint.textContent=!t.wallet?'Кошелёк пуст.':input.value&&!ok?'Укажи целую сумму в пределах остатка и лимита казны.':'Безвозвратный взнос. Обратно снять деньги нельзя.'
  send.disabled=!ok;send.textContent=ok?'Внести '+n+' мон.':'Внести'
 }
 input.oninput=preview;preview()
 $('article').refresh=preview
}
function serviceStatus(v,i){
 const p=v.service?.[i],s=services[i]
 if(!p)return s.cost+' мон. · '+s.boards+' досок'
 if(p.ready>v.days)return 'Стройка · ещё '+(p.ready-v.days)+' дн.'
 if(p.id===-1)return 'Вакансия · '+s.role
 return villagers[p.id][0]+' · '+(p.due<=v.days?'Долг':patient(v,p.id)?'Больничный':salary(v,p.id)+' мон./нед.')
}
function civilList({returnTo=office}={}){
 const v=town()
 boxMenu('Госслужба','Казна · '+v.cash+' мон.',0,returnTo)
 $('article').refresh=()=>civilList({returnTo})
 tiles(['Доски',v.boards,'boards'],['Оклады в неделю',serviceBill(v),'purse'])
 services.forEach((s,i)=>{
  const b=actionRow(1,s.name,serviceStatus(v,i),()=>civilView(i))
  b.firstChild.replaceWith(civilIcon(i))
 })
 button('Образование и частная школа',schools)
 button('Внести личные деньги',()=>contribute(civilList),'primary')
 button('В амбар за досками',warehouse)
}
function civilIcon(i){
 const c=document.createElement('canvas')
 c.width=c.height=128;c.className='stamp'
 drawService(c.getContext('2d'),i,64,126,104,false)
 return c
}
function civilView(i){
 const v=town(),p=v.service?.[i],s=services[i],again=()=>civilView(i)
 boxMenu(s.name,serviceStatus(v,i),0,civilList)
 $('.mast .stamp').replaceWith(civilIcon(i))
 $('article').refresh=again
 lineText(i===1?patrolInfo(v):s.info,'hint')
 if(i===1)guardLink(again)
 if(i===2)tollLink(again)
 if(!p){
  tiles(['Казна',v.cash+' / '+s.cost,'chest'],['Доски',v.boards+' / '+s.boards,'boards'])
  lineText('Строительство · 3 дня','band')
  lineText('После открытия потребуется '+s.role.toLowerCase()+'. Оклад от 12 до 20 монет в неделю.','hint')
  const b=button('Построить за '+s.cost+' мон. и '+s.boards+' досок',()=>startPlan(i+7),'primary')
  b.disabled=v.cash<s.cost||v.boards<s.boards
  if(v.boards<s.boards)button('Нужны доски · в амбар',warehouse)
  if(v.cash<s.cost)button('Внести личные деньги',()=>contribute(again))
  return
 }
 button('Показать на карте',()=>{leaveTown();[X,Y]=servicePoint(i);Y-=40;z=1.5;draw()})
 if(p.ready>v.days)return
 if(p.id===-1){
  lineText('Кандидаты · '+s.role,'band')
  for(const id of applicants.filter(id=>id<population(v)).sort((a,b)=>v.people[b].skill-v.people[a].skill)){
   const ok=canRecruit(v,id)
   const b=button('',()=>offer(i,id),'entry')
   b.disabled=!ok;b.append(face(id))
   const text=lineText(villagers[id][0]+' · '+(ok?salary(v,id)+' мон./нед.':patient(v,id)?'Болеет':'На службе'),'',b)
   lineText('Навык '+v.people[id].skill+'/5 · Репутация '+v.people[id].rank,'detail',text)
  }
  return
 }
 const id=p.id
 lineText(s.role+' · '+villagers[id][0],'band')
 tiles(['Оклад',salary(v,id),'purse'],['Выплата',p.due<=v.days?'Долг':(p.due-v.days)+' дн.','chest'])
 if(i===2)lineText(v.bridge===1?tollText(v,id):'До ремонта моста пошлин нет.',v.bridge===1?'good':'warn')
 if(i===0)schoolList()
 if(p.due<=v.days){
  lineText('Работа остановлена. Повтор выплаты завтра.','warn')
  button('Внести личные деньги',()=>contribute(again),'primary')
 }
 button('Личное дело',()=>resident(id,again))
 button(p.leave?'Отменить увольнение':'Уволить после выплаты',()=>{p.leave=!p.leave;persist();again()})
}
function offer(i,id){
 const v=town(),s=services[i],pay=salary(v,id),back=()=>civilView(i)
 boxMenu(villagers[id][0],s.role,0,back)
 $('.mast .stamp').replaceWith(face(id))
 gauge('Навык',v.people[id].skill,5);gauge('Репутация',v.people[id].rank)
 tiles(['Казна',v.cash,'chest'],['Оклад за 7 дней',pay,'purse'])
 if(i===2)lineText(tollText(v,id),'good')
 lineText('Первый расчёт через 7 дней. Если в день выплаты сотрудник болен, неделя оплачивается без результата.','hint')
 button('Нанять за '+pay+' мон./нед.',()=>commitDeal(()=>recruit(v,i,id),back),'primary')
}
function attachServices(){
 const sites=(town().service||services.map(()=>null)).concat(town().academy)
 sites.forEach((p,i)=>{
  if(!p)return
  const s=services[i]??privateSite
  for(let k=objects.length-1;k>=0;k--){
   const o=objects[k]
   if([6,7].includes(o.t)&&Math.abs(o.x-s.x)<o.w*.6+55&&o.y>s.y-118&&o.y<s.y+o.w*1.25)objects.splice(k,1)
  }
  add(11,s.x,s.y,91,s.name,'')
  Object.assign(objects.at(-1),{civil:i,building:p.ready>town().days})
 })
}
function drawService(c,i,x,y,w,building){
 sprite({t:1,x,y,w,facade:(services[i]??privateSite).art,building},false,c)
 if(building)return
 if(i===3)i=0
 c.save();c.translate(x-w*.39,y-w*.63);c.scale(w/56,w/56)
 const paint=(x,y,a,b,color)=>{c.fillStyle=color;c.fillRect(x,y,a,b)}
 paint(-2,0,16,2,'#432015')
 paint(0,2,12,15,'#512413');paint(1,2,10,14,'#ffcb64')
 paint(2,2,8,13,['#206050','#284276','#982e20'][i])
 const mark=[['0000000','1110111','1011101','1011101','1011101','1110111'],['0111110','1111111','1111111','0111110','0011100','0001000'],['0011100','0001000','0011100','0111110','1111111','0111110']][i]
 mark.forEach((row,r)=>[...row].forEach((a,k)=>{if(a==='1')paint(k+3,r+5,1,1,'#ffedac')}))
 c.restore()
}
const privateSite={name:'Частная школа',x:493,y:-134,art:8}
function schoolList(){
 const v=town()
 lineText('Ученики · выбор на эту неделю','band')
 for(const [k,id] of [2,5,8].entries()){
  if(!schoolAge(id,v.days))continue
  const b=button('',()=>resident(id,schools),'entry')
  b.append(face(id))
  const text=lineText(villagers[id][0]+' · '+schoolChoice(v,id),'',b)
  lineText('Навык '+v.people[id].skill+'/5 · учёба '+(v.lessons?.[k]||0)+'/4','detail',text)
 }
}
function schools(){
 const v=town(),a=v.academy
 boxMenu('Образование','Дети от 6 до 18 лет',0,civilList)
 $('article').refresh=schools
 actionRow(1,'Государственная школа',serviceStatus(v,0),()=>civilView(0))
 if(a)actionRow(1,'Частная школа',ownerLabel(2),()=>enterpriseView(2))
 else{
  lineText('Частная школа · выбрать инвестора','band')
  lineText('Инвестор даёт 50 на стройку и 40 на работу школы. Одобрение бесплатно. Срок — 3 дня.','hint')
  const allow=j=>commitDeal(()=>foundSchool(v,j),schools)
  button('Одобрить · дом Астервейн из столицы',()=>allow(-1),'primary')
  const candidates=v.funds.map((n,j)=>j).filter(j=>v.funds[j]>=120&&!v.accounts[j].debt)
  for(const j of candidates)button('Одобрить · семья '+families[j]+' · капитал '+v.funds[j],()=>allow(j))
  if(!candidates.length)lineText('Местной семье нужно 120 монет и отсутствие долгов.','hint')
 }
 schoolList()
 lineText('При запасе от 40 монет и без долга семья выбирает частную школу за 10 монет в неделю. Остальные идут в бесплатную. За неделю дети получают 2 или 1 очко учёбы соответственно. Проверка при недельном расчёте.','hint')
}
function ownerLabel(i){
 const p=enterprise(town(),i)
 if(!p||i!==2&&!p.mode)return 'Ещё не построено'
 if(i===2&&p.ready>town().days||p.until)return 'Строится'
 if(i===2?p.owner===-2:p.mine)return 'Твоя собственность'
 return i===2&&p.owner===-1?'Дом Астервейн':'Семья '+families[i===2?p.owner:ventures[i].family]
}
function personalTabs(active){
 const tabs=lineText('','row financeTabs')
 ;[['Профиль',heroView],['Мои владения',portfolio]].forEach(([label,open],i)=>{
  const b=button(label,open,i===active?'primary':'',tabs)
  if(i===active)b.setAttribute('aria-current','page')
 })
}
function portfolio({returnTo=heroView}={}){
 const v=town(),tax=v.finance.tax,count=businessCount(v)
 boxMenu('Мои владения','Кошелёк · '+current.clock.wallet+' мон.','purse',returnTo)
 $('article').refresh=()=>portfolio({returnTo})
 personalTabs(1)
 tiles(['Дом · в неделю',owned<0?0:tax,1],['Бизнес · в неделю',count,'chest'])
 if(owned<0){lineText('После выбора дома здесь появятся налоги и предприятия.','hint');return}
 const land=ownedLandTax(v)
 if(land)lineText('Собственная земля · '+land+' мон./нед.','hint')
 lineText('В казну через '+(7-v.days%7)+' дн. · '+(tax+count+land+(v.personalDue||0))+' мон.','band')
 if(v.personalDue)lineText('Включён остаток · '+v.personalDue+' мон.','warn')
 const rules=document.createElement('details')
 rules.innerHTML='<summary>Как начисляются налоги</summary>За дом — ставка семьи. За каждое предприятие и собственный участок лавки — по 1 монете в неделю. Остаток переносится на следующий расчёт. Аренду оплачивает лавка.'
 $('article').append(rules)
 if(v.lastPersonal!==undefined)lineText('Последний платёж · '+v.lastPersonal+' мон.','good')
 founderLink(portfolio)
 armsLink(portfolio)
 lineText('Личный бизнес · '+count+' из 3','band')
 for(const i of [2,0,1]){
  const p=enterprise(v,i)
  actionRow(i===2?1:i?'herbs':'tools',i===2?privateSite.name:ventures[i].name,ownerLabel(i),()=>i===2&&!p?schools():i!==2&&!p.mode?landView():enterpriseView(i))
 }
 button('Личная стройка',personalBuild)
 button('Внести в казну',()=>contribute(portfolio),'primary')
}
function enterpriseView(i){
 const v=town(),p=enterprise(v,i),t=current.clock,school=i===2,again=()=>enterpriseView(i)
 const name=school?privateSite.name:ventures[i].name,price=buyPrice(v,i),mine=school?p.owner===-2:p.mine
 boxMenu(name,ownerLabel(i),school?1:i?'herbs':'tools',portfolio)
 $('article').refresh=again
 tiles(['Кошелёк',t.wallet,'purse'],['В предприятии',school?p.cash:p.float,'chest'])
 if(school){
  lineText('Приглашённый учитель · 8 мон./нед.','band')
  lineText('Обучение · 10 монет за ученика в неделю. Последняя выручка · '+p.last+' мон.','hint')
  if(p.ready>v.days)lineText('Стройка · осталось '+(p.ready-v.days)+' дн.','band')
  else if(p.cash<8)lineText('Для начала занятий нужно 8 монет.','warn')
  button('Образование и ученики',schools)
 }else{
  const q=ventures[i]
  lineText('Содержание · 2 мон./нед. · '+(p.mode===1?'аренда '+q.rent:'земля в собственности'),'hint')
  if(p.last)lineText('Выручка '+(p.last.local+p.last.foreign)+' · расходы '+(p.last.cost+p.last.rent),'band')
  if(p.closed)lineText('Закрыта · требуется пополнение','warn')
 }
 if(mine){
  const n=school?Math.max(0,p.cash-8):p.proceeds,add=school?Math.max(0,40-p.cash):16-p.float
  const move=collect=>commitDeal(()=>businessTransfer(v,t,i,collect),again)
  button('В кошелёк · '+n,()=>move(true),'primary').disabled=!n
  if(add)button('Пополнить из кошелька · '+add,()=>move(false)).disabled=t.wallet<add
  lineText(school?'В школе остаются 8 монет на оклад.':'После покрытия расходов и резерва в 16 монет прибыль доступна для вывода.','hint')
 }else if(price){
  lineText('Выкуп вместе с оборотными средствами. Налог · '+(!school&&p.mode===2?2:1)+' мон./нед.','hint')
  button('Купить за личные · '+price,()=>commitDeal(()=>acquire(v,t,i,price),again),'primary').disabled=t.wallet<price
  if(t.wallet<price)lineText('В кошельке не хватает '+(price-t.wallet)+' мон.','warn')
 }
 button('На карте',()=>{if(!school)return locateStore(i);leaveTown();[X,Y]=servicePoint(3);Y-=40;z=1.5;draw()})
}
