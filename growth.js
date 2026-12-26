const northLots=[[-317,-198],[-451,-265]]
const lotNames=['У опушки','У перевала']
function attachLots(){
 const v=town(),g=v.growth
 const pop=$('#people').parentElement
 pop.lastChild.nodeValue=population(v)
 pop.setAttribute('aria-label','Жителей · '+population(v))
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i]
  if([6,7].includes(o.t)&&northLots.some(([x,y])=>Math.abs(o.x-x)<o.w*.6+55&&o.y>y-115&&o.y<y+o.w*1.25))objects.splice(i,1)
 }
 northLots.forEach(([x,y],site)=>{
  const j=g.lots.indexOf(site)+5
  if(j>=5&&tenancy(v,j))return
  if(j<5&&g.site!==site)return
  add(1,x,y,93,j<5?'Стройка':'Дом семьи '+families[j],lotNames[site])
  const o=objects.at(-1)
  o.family=j
  o.facade=facadeFor(j<5?households(v):j,j<5?0:v.homes[j])
  o.building=j<5||v.buildUntil[j]>0
 })
}
function paintLots(lots=northLots){
 lots.forEach(([x,y],i)=>{
  const g=town().growth
  if(lots===northLots?(g.lots.includes(i)||g.site===i):town().land.parcels[i].mode)return
  ctx.save();ctx.translate(x,y-21)
  ctx.beginPath();ctx.moveTo(-44,0);ctx.lineTo(0,-22);ctx.lineTo(44,0);ctx.lineTo(0,22);ctx.closePath()
  ctx.fillStyle='#49663288';ctx.fill()
  ctx.lineWidth=2;ctx.strokeStyle='#ffdea0';ctx.setLineDash([6,3]);ctx.stroke()
  ctx.fillStyle='#5e331c';ctx.fillRect(-13,-14,26,22)
  ctx.fillStyle='#efb354';ctx.fillRect(-12,-13,24,18)
  ctx.fillStyle='#623922';ctx.fillRect(-6,-5,12,3);ctx.fillRect(-2,-10,3,13)
  ctx.restore()
 })
}
function tapLot(x,y){
 const g=town().growth
 const i=northLots.findIndex(([a,b],k)=>!g.lots.includes(k)&&Math.abs(x-a)<47&&y<b+5&&y>b-(g.site===k?85:46))
 if(i<0)return false
 if(admissionOpen(town()))growthCase(i)
 else growthView()
 return true
}
function showLot(i){
 const a=tenancy(town(),town().growth.lots.indexOf(i)+5);if(a&&town().growth.lots.includes(i))return showAddress(a)
 leaveTown();[X,Y]=northLots[i];Y-=32;z=1.6;draw()
}
function growthCases(list){
 const v=town(),g=v.growth,n=g.lots.length
 arrivals.forEach((p,i)=>{
  const item={id:p.rep,title:p.name+' · Переселение'}
  if(i<n)list.push({...item,pending:false,result:tenancy(v,i+5)?address(tenancy(v,i+5)):'Семья живёт на участке «'+lotNames[g.lots[i]]+'»'})
  else if(i===n){
   if(admissionOpen(v)&&!v.district?.queue.includes(5+n))list.push({...item,pending:true,open:()=>growthCase()})
   else if(g.site>=0||g.refused)list.push({...item,pending:false,result:g.site>=0?'Стройка · ещё '+(g.until-v.days)+' дн.':'Отказ · повтор через '+(g.next-v.days)+' дн.'})
  }
 })
}
function growthStatus(){
 const v=town(),g=v.growth,n=g.lots.length
 if(owned<0)return 'Сначала построй свой дом'
 if(n===2)return 'Обе семьи переселились'
 if(g.site>=0)return 'Стройка · ещё '+(g.until-v.days)+' дн.'
 if(g.next>v.days)return 'До прошения · '+(g.next-v.days)+' дн.'+(n&&v.bridge!==1?' · нужен мост':'')
 if(n&&v.bridge!==1)return 'Для переезда нужен мост'
 return arrivals[n].name+' · на приёме'
}
function growthLink(){actionRow(1,'Северный тракт',growthStatus(),growthView)}
function growthView(){
 const v=town(),g=v.growth,n=g.lots.length
 boxMenu('Северный тракт','Жителей · '+population(v)+'  ·  семей · '+households(v),1,territories)
 $('article').refresh=growthView
 lineText(growthStatus(),'band')
 if(owned>=0&&admissionOpen(v))button('На приём · '+arrivals[n].name,()=>growthCase(),'primary')
 if(n===1&&v.bridge!==1)actionRow('bridge','Открыть путь','Перейти к мосту',()=>project('bridge'))
 northLots.forEach((_,i)=>{
  const j=g.lots.indexOf(i)+5
  const b=actionRow(1,j>=5&&tenancy(v,j)?address(tenancy(v,j)):lotNames[i],(j>=5?families[j]:g.site===i?'Стройка':'Свободно')+' · на карте',()=>showLot(i))
  if(j>=5)b.firstChild.replaceWith(model(j,v.homes[j]))
 })
 lineText('Расход за день · '+rationCount(population(v)),'band')
 lineText('Сады дают 3 рациона в день, лесники — 1 бревно. Во время болезни садовницы или лесника их поставки прекращаются.','hint')
 button('Семейные бюджеты',budgets)
 footer()
}
function growthCase(site){
 const v=town(),g=v.growth,n=g.lots.length,p=arrivals[n]
 if(owned<0||!admissionOpen(v))return growthView()
 if(site===undefined||g.lots.includes(site))site=g.lots.includes(0)?1:0
 const paper=receive(p.rep,p.name+' · '+p.size+' чел. · '+p.days+' дн.',n?
 'Семья Росвальд переберётся к нам через мост. Элрон будет приносить по бревну в день. Найдём им место?':
 'Фэйра и Каэль хотят поселиться у тракта. Фэйра обещает по три рациона в день из сада. Поможем им построить дом?',()=>growthCase(site))
 $('article').refresh=()=>growthCase(site)
 const row=lineText('','row',paper)
 lotNames.forEach((name,i)=>{
  if(!g.lots.includes(i))button(name,()=>growthCase(i),i===site?'primary':'',row)
 })
 button('Социальное жильё',()=>housingHearing(5+n),'',paper)
 button('Посмотреть участок',()=>showLot(site),'',paper)
 lineText('Доски · '+v.boards+' из '+p.boards+'  ·  Жителей '+population(v)+' → '+(population(v)+p.size),'terms',paper)
 const preview=JSON.parse(JSON.stringify(v))
 if(admit(preview,n,site)&&projection(preview,current.marta===-1).miss)
  lineText('После стройки в ближайшие 7 дней не хватит денег на зарплату или долг.','warn',paper)
 if(v.boards<p.boards)button('Где взять доски?',()=>v.mill===1?warehouse():project('mill'),'',paper)
 button('Строить · '+p.cash+' мон.',()=>{
  if(!admit(v,n,site))return growthView()
  updateTown();persist();showLot(site)
 },'seal',paper).disabled=v.cash<p.cash||v.boards<p.boards
 const actions=lineText('','row',paper)
 button('Отложить',inbox,'',actions)
 button('Отказ на 14 дн.',()=>commitDeal(()=>admit(v,n,-1),inbox),'',actions)
}
