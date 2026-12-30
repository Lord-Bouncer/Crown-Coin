let placing=null
const parcelBox=document.createElement('div')
parcelBox.id='parcelBox';document.body.append(parcelBox)
function sitePoint(a){const b=blocks[a.id];return [b.x,b.y]}
function servicePoint(i){
 const s=services[i]??privateSite,a=siteOf(town(),7+(i===3?4:i))
 return a?sitePoint(a):[s.x,s.y]
}
function showAddress(a){
 leaveTown();[X,Y]=sitePoint(a);Y-=40;z=Math.max(1.6,H/(2*(800+Y)));draw()
}
function housingStyle(a){
 const s=plans14[a.kind]
 return {t:a.kind===10?10:1,w:s.w,facade:s.art,building:a.ready>town().days}
}
function attachDistrict(){
 const v=town(),d=district(v)
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i]
  if([6,7].includes(o.t)&&(o.y-o.w*1.23< -405||Math.abs(o.x)<58&&o.y< -245||o.x<0&&o.x> -300&&o.y< -183&&o.y> -340))objects.splice(i,1)
  else if(o.family>=5&&tenancy(v,o.family))objects.splice(i,1)
 }
 blocks.forEach((b,id)=>{
  if(b.wood&&!d.cleared.includes(id)){
   add(6,b.x-17,b.y,70);objects.at(-1).woodLot=id
   add(7,b.x+23,b.y-7,84);objects.at(-1).woodLot=id
  }
 })
 for(const a of d.sites){
  const [x,y]=sitePoint(a),s=plans14[a.kind]
  if(a.kind>=7){
   const o=objects.find(o=>a.kind===10?o.t===10:a.kind>=12?o.store===a.kind-12:o.civil===(a.kind===11?3:a.kind-7))
   if(o)Object.assign(o,{x,y,parcel:a})
  }else{
   add(1,x,y,s.w,s.name,address(a))
   Object.assign(objects.at(-1),housingStyle(a),{parcel:a})
  }
 }
}
const streetTextures=[]
function streetTexture(level){
 if(streetTextures[level])return streetTextures[level]
 const tile=document.createElement('canvas')
 tile.width=tile.height=48
 const c=tile.getContext('2d')
 c.fillStyle=level===1?'#caa87a':'#81766a';c.fillRect(0,0,48,48)
 if(level===1){
  for(let n=0;n<170;n++){
   c.fillStyle=['#a58861','#e5c597','#dbb788','#b79369'][n%4]
   c.fillRect((n*17)%48,Math.floor(n*7.33)%48,1+n%3,1+n%2)
  }
 }else for(let j=0;j<8;j++)for(let i=-1;i<6;i++){
  const x=i*8+(j%2)*4,y=j*6
  c.fillStyle=['#bab6a8','#c7bca9','#b0aa9e','#bcb7a7'][(i*3+j+4)%4]
  c.fillRect(x,y,7,5);c.fillStyle='#ded9ca';c.fillRect(x+1,y,5,1)
  c.fillStyle='#978f82';c.fillRect(x+1,y+4,5,1)
 }
 return streetTextures[level]=ctx.createPattern(tile,'repeat')
}
function drawStreets(){
 const v=town(),d=v.district
 if(!d)return
 const paths=[...roads.slice(0,4),[[0,139],[0,212]],...roads.slice(5),[[0,371],[0,800]]]

 ctx.save()
 ctx.lineCap='round';ctx.lineJoin='round'
 function path(line,color,w){
  ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath()
  for(const [x,y] of line)ctx.lineTo(x,y)
  ctx.stroke()
 }
 for(const a of d.sites){
  const [x,y]=sitePoint(a)
  path([[x,y-6],[x,y+32]],d.paving?'#c3af92':'#eec584',15)
 }
 if(d.paving){
  for(const [width,c] of [[30,'#75614b'],[27,'#ab9777'],[23,streetTexture(d.paving)]])
   for(const line of paths)path(line,c,width)
 }
 ctx.restore()
}
function drawPlan(){
 if(!placing)return
 const {kind,id}=placing,v=town(),d=district(v)
 ctx.save()
 for(const [i,b] of blocks.entries()){
  const a=d.sites.find(o=>o.id===i)
  const c=a?(a.kind===6||a.kind>=11||familyOwned(a)?'#2767b6':'#b43724'):b.outer&&!d.expanded?'#744b9d':b.wood&&!d.cleared.includes(i)?'#d39c13':'#086a40'
  ctx.fillStyle=c+'66';ctx.fillRect(b.x-56,b.y-108,112,112)
  ctx.strokeStyle='#fff7bd70';ctx.lineWidth=1
  for(let k=0;k<5;k++){
   ctx.strokeRect(b.x-56+k*28,b.y-108,0,112);ctx.strokeRect(b.x-56,b.y-108+k*28,112,0)
  }
  ctx.lineWidth=i===id?4:2;ctx.strokeStyle=i===id?'#fff5b4':c;ctx.strokeRect(b.x-56,b.y-108,112,112)
  if(i===id&&!a&&(!b.outer||d.expanded)){
   ctx.globalAlpha=.87
   const s=plans14[kind]
   if(kind>=7&&kind<=9||kind===11)drawService(ctx,kind===11?3:kind-7,b.x,b.y,s.w,false)
   else sprite({t:kind===10?10:1,x:b.x,y:b.y,w:s.w,facade:s.art})
   ctx.globalAlpha=1
  }else if(!a){
   ctx.fillStyle='#ffedb9';ctx.font='bold 22px Georgia';ctx.textAlign='center'
   ctx.fillText(b.outer&&!d.expanded?'◆':'+',b.x,b.y-43)
  }
 }
 ctx.restore()
}
function freeParcel(v,i){
 const d=district(v)
 return (d.expanded||!blocks[i].outer)&&!d.sites.some(a=>a.id===i)
}
function startPlan(kind,move=null){
 const v=town()
 const free=[14,15,13,16,12,17,4,5,3,6,2,7,11,18,10,19,1,8,0,9].filter(i=>freeParcel(v,i))
 if(!free.length){note(district(v).expanded?'Все участки заняты.':'Все участки заняты. В разделе «Строительство» можно купить землю у короны.');return}
 const id=free.find(i=>!estimateSite(v,kind,i,move).clear)??free[0]
 placing={kind,move,id,camera:[X,Y,z],scroll:screenBox.scrollTop}
 screenBox.hidden=true;focus=null;visiting=false;$('section').hidden=true
 document.body.classList.add('placing')
 selectParcel(id,true)
}
function nextParcel(step){
 for(let n=1;n<blocks.length;n++){
  const i=(placing.id+step*n+blocks.length)%blocks.length
  if(freeParcel(town(),i))return i
 }
 return -1
}
function frameParcel(){
 const b=blocks[placing.id],available=parcelBox.getBoundingClientRect().top
 z=Math.min(1.18,W/320,available/142)
 X=b.x+(placing.id%10<5?54:-54)
 Y=b.y-52+(H-available)/(2*z)
}
function selectParcel(id,recenter=false){
 const v=town(),{kind,move}=placing
 placing.id=id
 const q=estimateSite(v,kind,id,move),s=plans14[kind],money=q.privatePay?current.clock.wallet:v.cash
 parcelBox.replaceChildren()
 lineText((move?'Перенос · ':'')+s.name,'parcelName',parcelBox)
 lineText('Выбери участок на карте или стрелками','mapHelp',parcelBox)
 const nav=lineText('','parcelNav',parcelBox)
 for(const step of [-1,1]){
  const i=nextParcel(step)
  const arrow=button(step<0?'‹':'›',()=>selectParcel(i,true),'',nav)
  arrow.disabled=i<0
  arrow.setAttribute('aria-label',(step<0?'Предыдущий':'Следующий')+' свободный участок')
  if(step<0)lineText(address({id}),'',nav).setAttribute('aria-live','polite')
 }
 lineText(q.cost+' мон. · '+q.boards+' дос. · '+(q.days?q.days+' дн.':'сразу'),'price',parcelBox)
 let reason=q.reason
 if(reason==='Нужны доски')reason='Не хватает досок · '+(q.boards-v.boards)
 if(reason==='Не хватает в казне'||(!reason&&money<q.cost))reason=(q.privatePay?'В кошельке':'В казне')+' не хватает '+(q.cost-money)+' мон.'
 if(reason==='Участок занят')reason='Занято · '+plans14[district(v).sites.find(a=>a.id===id).kind].name
 if(!reason)lineText((q.privatePay?'Кошелёк':'Казна')+' после · '+(money-q.cost)+' мон.'+(q.boards?' · '+(v.boards-q.boards)+' дос.':''),'remaining',parcelBox)
 if(reason||q.clear)lineText(reason||'Расчистка включена · 5 мон. · +4 бревна','caution',parcelBox)
 const row=lineText('','row',parcelBox)
 button('Отмена',()=>endPlan(false),'',row)
 if(q.reason==='Нужны доски'){
  const offer=siteOrder(v,kind,id,move)
  button('Доски за '+offer.price+' мон. ›',()=>confirmSupply(id,offer),'primary',row)
 }else button(move?'Перенести':'Подтвердить',()=>{
  const updated=estimateSite(v,kind,id,move)
  if(q.cost!==updated.cost||q.days!==updated.days||!placeSite(v,current.clock,kind,id,move)){selectParcel(id);return}
  persist();updateTown();endPlan(true)
 },'primary',row).disabled=!!reason
 if(recenter)frameParcel()
 draw()
}
function confirmSupply(id,offer){
 const v=town(),{kind,move}=placing
 const q=estimateSite(v,kind,id,move)
 parcelBox.replaceChildren()
 lineText(plans14[kind].name+' · '+address({id}),'parcelName',parcelBox)
 lineText((move?'Перенос':'Стройка')+(q.clear?' с расчисткой':'')+' · '+q.cost+' мон.','price',parcelBox)
 lineText('Плотники · '+offer.qty+' дос. × 6 = '+offer.price+' мон.','caution',parcelBox)
 lineText('Со склада · '+v.boards+' дос. · всего нужно '+q.boards,'',parcelBox)
 const enough=v.cash>=offer.total
 lineText('Итого '+offer.total+' мон. · '+(enough?'останется '+(v.cash-offer.total):'не хватает '+(offer.total-v.cash)),enough?'remaining':'caution',parcelBox)
 const row=lineText('','row',parcelBox)
 button('Назад',()=>selectParcel(id,true),'',row)
 const commit=button(move?'Купить и перенести':'Купить и строить',()=>{
  if(!commit.isConnected||commit.disabled)return
  commit.disabled=true
  if(!supplySite(v,current.clock,kind,id,move,offer)){selectParcel(id,true);return}
  persist();updateTown();endPlan(true)
 },'primary',row)
 commit.disabled=!enough
 frameParcel();draw()
}
function endPlan(done){
 const {camera,id,scroll}=placing;placing=null
 document.body.classList.remove('placing');parcelBox.replaceChildren()
 if(done){showAddress({id})}
 else{
  [X,Y,z]=camera;draw()
  screenBox.hidden=false
  $('article').refresh?.()
  screenBox.scrollTop=scroll
 }
}
function planTap(x,y){
 const i=blocks.findIndex(b=>Math.abs(b.x-x)<65&&y>=b.y-118&&y<=b.y+12)
 if(i>=0)selectParcel(i)
}
function construction(){
 const v=town(),d=district(v)
 boxMenu('Строительство',v.cash+' мон. · '+v.boards+' досок',1)
 $('article').refresh=construction
 const row=lineText('','row financeTabs')
 button('Жильё',housingList,'primary',row)
 button('Здания',siteRegistry,'',row)
 button('Личное',personalBuild,'',row)
 lineText('Северный квартал · '+((d.expanded?20:12)-d.sites.length)+' свободно','band')
 lineText('Улицы · '+['грунт','гравий','брусчатка'][d.paving]+' · '+(builder(v)?'две бригады':'одна бригада'),'hint')
 const jobs=activeWorks(v)
 if(jobs.length)actionRow('tools','Сроки работ · '+jobs.length,'Ближайшее завершение через '+(jobs[0].due-v.days)+' дн.',worksView)
 facilityRow('well',construction)
 if(v.mill===1)facilityRow('mill',construction)
 for(const k of [7,8,9,10,5]){
  const s=plans14[k],a=siteOf(v,k),exists=a||(k===10?v.health.level:v.service?.[k-7])
  const open=()=>k===10?healthView():k===5?a?siteDetails(a):startPlan(k):civilView(k-7)
  const b=actionRow(k===10?'clinic':1,s.name,exists?a?address(a):'В деревне':s.cost+' мон. · '+s.boards+' дос.',open)
  if(k>=7&&k<=9)b.firstChild.replaceWith(civilIcon(k-7))
 }
 button('Жилищный фонд · строить',housingList,'primary')
 const info=document.createElement('details')
 info.innerHTML='<summary>Улицы, земля и расчистка</summary>Участки вдоль дорог. Зелёный — свободно, жёлтый — вырубка за 5 монет, красный — занято, синий — частное, фиолетовый — земли короны. Подъезды появляются сами. При 650 монетах улицы получат гравий, при 1200 и доверии от 65 — брусчатку и фонари. Проверка ежедневно.'
 $('article').append(info)
 if(!d.expanded)button('Купить 8 участков у короны · 180',()=>commitDeal(()=>{
  if(v.cash<180||d.expanded)return false
  v.cash-=180;current.clock.crown.balance+=180;d.expanded=true;record(v,'Земля короны −180');return true
 },construction)).disabled=v.cash<180
}
function personalBuild(){
 const v=town()
 boxMenu('Личная стройка','Кошелёк · '+current.clock.wallet+' мон.','purse',construction)
 const home=siteOf(v,6)
 founderLink(personalBuild)
 actionRow(1,'Усадьба',home?address(home):'115 мон. · 5 дней',()=>home?siteDetails(home):startPlan(6))
 lineText('Усадьба станет основной резиденцией. Материалы входят в личные расходы.','hint')
 for(const k of [11,12,13]){
  const p=enterprise(v,k===11?2:k-12)
  if(!(k===11?p?.owner===-2:p?.mine))continue
  const a=siteOf(v,k)
  actionRow(1,plans14[k].name,a?address(a):'Перенести за 12 мон.',()=>a?siteDetails(a):startPlan(k))
 }
 button('Мои владения',portfolio)
}
function siteStatus(v,a){
 if(a.upgrade!==undefined)return 'Расширение до '+plans14[a.upgrade].cap+' мест · '+(a.ready-v.days)+' дн.'
 if(a.ready>v.days)return 'До открытия · '+(a.ready-v.days)+' дн.'
 if(familyOwned(a))return families[a.leases[0].j]+' · '+(a.leases[0].mode===2?'ипотека':'в собственности')
 return plans14[a.kind].cap?'Свободно мест · '+capacity(a):'Готово'
}
function siteRow(a,back=siteRegistry){
 const s=plans14[a.kind]
 const b=actionRow(1,s.name+' · '+address(a),siteStatus(town(),a),()=>siteDetails(a,back))
 b.firstChild.replaceWith(siteIcon(a.kind))
}
function siteIcon(k){
 const c=document.createElement('canvas'),s=plans14[k]
 c.width=c.height=128;c.className='stamp'
 sprite({t:k===10?10:1,x:64,y:124,w:100,facade:s.art},false,c.getContext('2d'));return c
}
function siteRegistry(){
 boxMenu('Реестр зданий','Все кварталы',1,construction)
 const old=[7,8,9,10].map(k=>legacySite(town(),k)).filter(Boolean)
 if(!district(town()).sites.length&&!old.length)lineText('Пока нет построек.','hint')
 for(const a of old)siteRow(a)
 for(const a of district(town()).sites)siteRow(a)
 button('К стройке',construction)
}
function leaseLabel(l){
 return l.mode===3?'Собственность':leaseTypes[l.mode]
}
function leaseSummary(v,l){
 if(l.mode===3)return l.paid?'Ипотека погашена':'Дом передан семье'
 if(l.end)return 'Возврат домой через '+(l.end-v.days)+' дн.'
 if(!leaseDue(l))return 'Без платы за проживание'
 return 'Через '+(l.due-v.days)+' дн. · '+leaseDue(l)+' мон.'+(l.late?' с учётом долга':'')
}
function leaseCard(v,a,l,back){
 const card=lineText('','leaseCard')
 lineText(families[l.j]+' · '+leaseLabel(l),'band',card)
 lineText(leaseSummary(v,l),'hint',card)
 if(l.mode===2){
  lineText('Внесено '+l.paid+' из '+(l.paid+l.left)+' мон.','hint',card)
  const bar=lineText('','gauge',card)
  bar.style.setProperty('--level',100*l.paid/Math.max(1,l.left+l.paid)+'%')
  lineText('Осталось выплатить '+l.left+' мон.','hint',card)
 }
 if(l.late)lineText('Просрочено · '+l.late+' мон.','warn',card)
 button('Бюджет семьи',()=>familyBook(l.j,()=>siteDetails(a,back)),'plain',card)
}
function siteDetails(a,back=siteRegistry){
 const v=town(),d=district(v),s=plans14[a.kind],k=a.kind
 boxMenu(s.name,address(a),1,back)
 $('.mast .stamp').replaceWith(siteIcon(k))
 $('article').refresh=()=>siteDetails(a,back)
 button('На карте',()=>{
  if(a.id!==-1)return showAddress(a)
  leaveTown();[X,Y]=k===10?[226,94]:servicePoint(k-7);Y-=40;z=1.5;draw()
 })
 if(a.ready>v.days){lineText(siteStatus(v,a),'band');if(a.upgrade===undefined)return}
 if(k===6){
  residenceChoice(false,()=>siteDetails(a,back))
  founderLink(()=>siteDetails(a,back))
  return
 }
 if(k===5){
  lineText('Аванс за 7 дней. Мастер открывает вторую бригаду. Стройки на день быстрее, новое муниципальное жильё дешевле на 10%.','hint')
  if(d.master<0){
   for(const id of applicants.filter(id=>canRecruit(v,id))){
    const b=button('Нанять · '+villagers[id][0]+' · '+salary(v,id)+' мон./нед.',()=>{
     if(canRecruit(v,id)&&d.master<0&&v.cash>=salary(v,id)){d.master=id;d.renew=v.days+7;v.cash-=salary(v,id);give(v,id,salary(v,id));record(v,'Артель · аванс −'+salary(v,id));persist();siteDetails(a)}
    },'entry')
    b.disabled=v.cash<salary(v,id);b.prepend(face(id))
   }
  }else{
   lineText(villagers[d.master][0]+' · '+salary(v,d.master)+' мон./нед.','band')
   button('Завершить договор',()=>{d.master=-1;persist();siteDetails(a)})
  }
 }
 if(s.cap){
  gauge('Занято мест',s.cap-capacity(a),s.cap)
  for(const l of a.leases)leaseCard(v,a,l,back)
  if(a.upgrade!==undefined)return
  if(familyOwned(a)){lineText('Дом закреплён за семьёй. Подселение и перестройка недоступны.','hint');return}
  if(vacancies(v,a)>0)button('К прошениям о жилье',housingList,'primary')
  if(k<4)button('Расширить дом',()=>expansionMenu(a))
 }
 if(k>=7&&k<=9)button('Сотрудники',()=>civilView(k-7),'primary')
 if(k===10)button('К лекарю',healthView)
 if(k>=11)button('Управлять',()=>enterpriseView(k===11?2:k-12))
 if(movable(v,a)){
  button('Перенести · 12 мон.'+(k>=11?'':' и 2 доски'),()=>startPlan(k,a))
  if(k<11)button('Снести…',()=>{
   boxMenu('Снести здание?',s.name+' · '+address(a),1,()=>siteDetails(a))
   lineText('Вернётся досок · '+Math.floor(s.boards/2)+'. Отменить снос нельзя.','warn')
   button('Отмена',()=>siteDetails(a),'primary')
   button('Подтвердить снос',()=>commitDeal(()=>demolish(v,a),siteRegistry))
  })
 }else lineText('Здание используется. Перенос и снос закрыты.','hint')
}
function applicantsForHousing(v){
 return Array.from({length:households(v)+1},(_,j)=>j).filter(j=>(j!==0||current.marta!==-1)&&needsHouse(v,j))
}
function housingList(){
 const v=town(),d=district(v),homes=d.sites.filter(a=>a.kind<5)
 boxMenu('Жилищный фонд',v.cash+' мон. · '+v.boards+' досок',1,construction)
 $('article').refresh=housingList

 tiles(['Свободно мест',homes.reduce((n,a)=>n+vacancies(v,a),0),1],['В очереди',d.queue.filter(j=>(j!==0||current.marta!==-1)&&needsHouse(v,j)).length,'people'])
 const row=lineText('','row financeTabs')
 button('Строить',housingCatalog,'primary',row)
 button('Отчёт',housingReport,'',row)
 for(const j of applicantsForHousing(v))actionRow('people',families[j],(d.queue.includes(j)?'В очереди · ':'Прошение · ')+familySize[j]+' чел.',()=>housingHearing(j))
 for(const a of homes)siteRow(a,housingList)
 if(!homes.length)lineText('Построй дом, затем выбери семью и условия заселения.','hint')
}
function housingReport(){
 const d=district(town()),homes=d.sites.filter(a=>a.kind<5),ls=homes.flatMap(a=>a.leases)
 boxMenu('Договоры','Домов · '+homes.length,1,housingList)
 const sum=f=>ls.reduce((n,l)=>n+f(l),0)
 tiles(['Свободных домов',homes.filter(a=>a.ready<=town().days&&!a.leases.length).length,1],['Ипотек',sum(l=>+(l.mode===2)),'purse'],['Аренда / нед.',sum(l=>l.mode===1?l.rate:0),'chest'],['Содержание / нед.',sum(l=>+(l.mode!==3)),'boards'])
 lineText('Арендаторов · '+sum(l=>+(l.mode===1))+' · просрочено '+sum(l=>l.late),'band')
 for(const e of d.history)lineText(e,'hint')
}
function housingCatalog(){
 boxMenu('Социальное жильё','За счёт поселения',1,housingList)
 plans14.slice(0,5).forEach((s,k)=>{
  const b=actionRow(1,s.name+' · '+s.cap+' мест',Math.ceil(s.cost*(builder(town()) ? .9 : 1))+' мон. · '+s.boards+' досок',()=>startPlan(k))
  b.firstChild.replaceWith(siteIcon(k))
 })
 lineText('Содержание · 1 монета в неделю с заселённой семьи до перехода в собственность.','hint')
}
function housingHearing(j){
 const v=town(),d=district(v),incoming=j===households(v)
 if(!needsHouse(v,j))return housingList()
 const id=incoming?arrivals[j-5].rep:sponsors[j]
 const paper=receive(id,families[j]+' · '+familySize[j]+' чел.',incoming?'Мы готовы переехать сразу, если найдётся готовое жильё.':'Сбережений на перестройку нет. Помогите нам с жильём.',()=>housingHearing(j))
 lineText('Сбережения · '+(incoming?20:v.funds[j])+' мон. · '+(incoming?'переселенцы':'доход промысла '+workshop(v,j).net+' в неделю'),'terms',paper)
 for(const a of d.sites.filter(a=>canHouse(v,a,j)))button(address(a)+' · условия',()=>leaseView(j,a),'primary',paper)
 if(!d.sites.some(a=>canHouse(v,a,j)))button('Построить жильё',housingCatalog,'primary',paper)
 if(incoming)button('Отказать на 14 дней',()=>{
  if(admit(v,j-5,-1)){d.queue=d.queue.filter(n=>n!==j);persist();refreshInbox()}
  inbox()
 },'',paper)
 if(!incoming)button('Отказать на 14 дней',()=>{
  d.refused??={};d.refused[j]=v.days+14;d.queue=d.queue.filter(n=>n!==j)
  housingRecord(v,families[j]+' · отказ на 14 дней');refreshInbox();persist();inbox()
 },'',paper)
 if(incoming)button('Предложить участок',()=>growthCase(),'',paper)
 if(!d.queue.includes(j))button('В очередь',()=>{d.queue.push(j);refreshInbox();persist();housingList()},'',paper)
 button('Отложить',inbox,'',paper)
}
function leaseView(j,a,mode=0,deposit=0,weeks=14,interest=0){
 const v=town(),s=plans14[a.kind],incoming=j===households(v)
 boxMenu(families[j],address(a),1,()=>housingHearing(j))
 $('article').refresh=()=>canHouse(v,a,j)?leaseView(j,a,mode,deposit,weeks,interest):housingList()
 const again=(m=mode,n=deposit,w=weeks,p=interest)=>{
  const scroll=screenBox.scrollTop
  leaseView(j,a,m,n,w,p)
  if(m===mode)screenBox.scrollTop=scroll
 }
 const choices=leaseTypes.map((name,i)=>({name,i})).filter(({i})=>!((i===2||i===3)&&(a.kind>2||a.leases.length)||i===4&&incoming))
 const grid=lineText('','contractGrid')
 for(const {name,i} of choices)button(name,()=>again(i,0),mode===i?'primary':'',grid)
 if(mode===2){
  for(const [name,values,selected,change] of [['Взнос, мон.',[0,5,10],deposit,n=>again(mode,n)],['Недель',[7,14,28],weeks,n=>again(mode,deposit,n)],['Ставка за весь срок, %',[0,5,10],interest,n=>again(mode,deposit,weeks,n)]]){
   lineText(name,'hint')
   const row=lineText('','row')
   row.setAttribute('role','group');row.setAttribute('aria-label',name)
   for(const n of values)button(n,()=>change(n),n===selected?'primary':'',row).setAttribute('aria-pressed',String(n===selected))
  }
  const q=mortgageTerms(s.cost,deposit,weeks,interest)
  lineText('Всего '+q.total+' мон. · переплата '+(q.total-s.cost),'band')
  lineText('Сейчас '+deposit+' мон. Затем до '+q.rate+' мон. в неделю в течение '+weeks+' нед. После расчёта дом перейдёт семье.','hint')
  const spare=(incoming?20:v.funds[j])-deposit
  if(spare<0)lineText('Для взноса не хватает '+(-spare)+' мон.','warn')
  else lineText('После взноса у семьи '+spare+' мон. На еду нужно '+familySize[j]*2+' мон. в неделю.',spare<familySize[j]*2?'warn':'good')
 }else lineText(['Бесплатное проживание без передачи собственности.','Семья вносит 2 монеты в неделю.','','Дом сразу переходит семье.','Бесплатно на 28 дней, затем семья вернётся домой.'][mode],'band')
 if(mode!==3)lineText('Казна платит за содержание 1 мон./нед.','hint')
 button('Подписать договор',()=>commitDeal(()=>houseContract(v,a,j,mode,deposit,weeks,interest),housingList),'primary').disabled=deposit>(incoming?20:v.funds[j])
}

function expansionMenu(a){
 const v=town(),before=plans14[a.kind]
 if(!expansionQuote(v,a,a.kind+1))return siteDetails(a)
 boxMenu('Расширение',address(a),1,()=>siteDetails(a))
 $('article').refresh=()=>expansionMenu(a)
 $('.mast .stamp').replaceWith(siteIcon(a.kind))
 lineText(before.name+' · '+before.cap+' мест','band')
 lineText('Жильцы остаются. Договоры и платежи сохраняются. Новые семьи смогут въехать после окончания работ.','hint')
 for(let k=a.kind+1;k<=4;k++){
  const q=expansionQuote(v,a,k)
  const b=actionRow(1,plans14[k].name+' · мест +'+q.extra,q.cost+' мон. · '+q.boards+' дос. · '+q.days+' дн.',()=>expansionConfirm(a,k))
  b.firstChild.replaceWith(siteIcon(k))
 }
 lineText('Казна · '+v.cash+' мон.   Склад · '+v.boards+' дос.','band')
 lineText('Цена равна разнице в стоимости зданий.'+(builder(v)?' Учтена скидка артели 10%.':''),'hint')
}
function expansionConfirm(a,k){
 const v=town(),q=expansionQuote(v,a,k)
 if(!q)return siteDetails(a)
 boxMenu(plans14[k].name,address(a),1,()=>expansionMenu(a))
 $('.mast .stamp').replaceWith(siteIcon(k))
 $('article').refresh=()=>expansionConfirm(a,k)
 $('article').classList.add('expansionQuote')
 tiles(['Мест сейчас',plans14[a.kind].cap,1],['После работ',plans14[k].cap,1])
 document.querySelectorAll('.tiles .stamp').forEach((el,i)=>el.replaceWith(siteIcon(i?k:a.kind)))
 lineText('Смета · '+q.days+' дн.','band')
 for(const [name,n,cost] of [['Казна',v.cash,q.cost],['Доски',v.boards,q.boards]]){
  lineText(name+' · '+n+' − '+cost+' = '+(n-cost),n<cost?'warn':'line')
 }
 lineText('Ресурсы спишутся сразу. Отменить работы нельзя.','hint')
 for(const p of q.problems)lineText(p,'warn')
 button('Начать расширение',()=>commitDeal(()=>{
  const now=expansionQuote(v,a,k)
  return now&&now.cost===q.cost&&now.days===q.days&&expandHome(v,a,k)
 },()=>siteDetails(a)),'primary').disabled=!!q.problems.length

}

function founderIcon(level){
 if(level)return model(2,level)
 const c=document.createElement('canvas')
 c.width=c.height=144;c.className='stamp'
 c.getContext('2d').drawImage(atlas,...rects[1],3,0,138,144)
 return c
}
function founderLink(back){
 const v=town(),f=v.founder,level=f?.completed.length??0
 const status=f?.ready?'Работы · ещё '+(f.ready-v.days)+' дн.':founderStages[level]
 const b=actionRow(1,'Дом основателя',streets[owned]+' · '+status,()=>founderView(back))
 b.firstChild.replaceWith(founderIcon(f?.look??level))
}
function residenceChoice(first,refresh){
 const v=town()
 if(first!==manorPrimary(v)){
  lineText('Основная резиденция','good')
  return
 }
 button('Сделать резиденцией',()=>{
  if(siteOf(v,6)?.ready<=v.days){
   v.founder??={completed:[],ready:0,primary:false}
   v.founder.primary=first
   record(v,'Резиденция · '+(first?streets[owned]:address(siteOf(v,6))))
   persist();refresh()
  }
 })
}
function founderView(back=portfolio,confirm=false){
 const v=town(),f=v.founder,level=f?.completed.length??0,t=current.clock
 const q=founderQuote(v),manor=siteOf(v,6)
 const refresh=()=>founderView(back)
 if(!q)confirm=false
 boxMenu(confirm?'Перестройка':'Дом основателя',streets[owned],1,confirm?refresh:back)
 $('.mast .stamp').replaceWith(founderIcon(f?.look??level))
 $('article').refresh=()=>founderView(back,confirm)
 if(confirm){
  const next=level+1
  const pair=lineText('','housePair')
  for(const n of [level,next]){
   const card=lineText('','houseStage',pair)
   card.append(founderIcon(n))
   lineText(founderStages[n],'',card)
  }
  lineText('Срок · '+q.days+' дн.','band')
  lineText('Материалы и работа · '+q.cost+' мон. Деньги и доски поселения останутся в запасе.','hint')
  if(q.busy)lineText('Бригада занята ещё '+q.busy+' дн.','warn')
  if(t.wallet<q.cost)lineText('Не хватает '+(q.cost-t.wallet)+' мон. в кошельке.','warn')
  else lineText('Кошелёк · '+t.wallet+' → '+(t.wallet-q.cost)+' мон.','good')
  button('Оплатить из кошелька',()=>commitDeal(()=>startFounder(v,t,level),refresh),'primary').disabled=!!q.busy||t.wallet<q.cost
  button('Отмена',refresh)
  return
 }
 lineText(founderStages[level]+' · кошелёк '+t.wallet+' мон.','band')
 residenceChoice(true,refresh)
 armsLink(refresh)
 if(f?.ready){
  lineText('Строится · '+founderStages[level+1],'band')
  lineText('До завершения · '+(f.ready-v.days)+' дн.','hint')
 }else if(q)button('Улучшить дом · '+q.cost+' мон.',()=>founderView(back,true),'primary')
 button('На карте',()=>{leaveTown();[X,Y]=plots[owned];Y-=32;z=1.8;draw()})
 if(level)button('Облик дома',()=>founderLooks(refresh))
 if(manor)actionRow(1,'Усадьба',address(manor),()=>siteDetails(manor,refresh)).firstChild.replaceWith(siteIcon(6))
 lineText('История дома','band')
 lineText('День 1 · Хижина · основание деревни','line')
 f?.completed.forEach((day,i)=>lineText('День '+(day+1)+' · '+founderStages[i+1],'line'))
 lineText('Дом остаётся в твоей собственности после переезда. Налог за жильё взимается один раз в неделю.','hint')
}
function founderLooks(back){
 const v=town(),f=v.founder
 boxMenu('Облик дома',streets[owned],1,back)
 $('article').refresh=()=>founderLooks(back)
 const level=f.completed.length
 $('.mast .stamp').replaceWith(founderIcon(f.look??level))
 lineText('Можно вернуть прежний фасад. Это бесплатно. Уровень дома и его история сохранятся.','hint')
 for(let i=level;i>=0;i--){
  const selected=(f.look??level)===i
  const b=actionRow(1,founderStages[i],(selected?'Выбрано · ':'')+(i===level?'Текущий уровень':'Старинный фасад'),()=>{
   if(i===level)delete f.look
   else f.look=i
   persist();updateTown();founderLooks(back)
  })
  b.setAttribute('aria-pressed',String(selected))
  b.firstChild.replaceWith(founderIcon(i))
 }
 button('На карте',()=>{leaveTown();[X,Y]=plots[owned];Y-=32;z=1.8;draw()},'primary')
}

function workPoint(job){
 const v=town(),i=job.id
 switch(job.type){
  case 'facility':return [facilities[i].x,facilities[i].y]
  case 'site':return sitePoint({id:i})
  case 'move':return plots[current.marta]
  case 'founder':return plots[owned]
  case 'home':return residentHome(villagers.findIndex(p=>p[1]===i))
  case 'arrival':return northLots[i]
  case 'civil':return servicePoint(i)
  case 'store':return commercialLots()[i]
 }
}
function worksView(){
 const v=town(),jobs=activeWorks(v),teams=builder(v)?2:1,used=jobs.filter(j=>j.crew).length
 boxMenu('Сроки работ','День поселения · '+(v.days+1),'tools',construction)
 $('article').refresh=worksView
 tiles(['Строек',jobs.length,1],['Бригад свободно',Math.max(0,teams-used)+' / '+teams,'tools'])
 if(crewWait(v))lineText('Бригада освободится через '+crewWait(v)+' дн.','hint')
 lineText('Нажми на стройку, чтобы найти её на карте.','hint')
 let day=0
 for(const job of jobs){
  if(job.due!==day){
   day=job.due
   lineText('День '+(day+1)+' · через '+(day-v.days)+' дн.','band')
  }
  const a=job.type==='site'?v.district.sites.find(o=>o.id===job.id):null
  const label=a?address(a):job.type==='facility'?facilities[job.id].place:job.type==='founder'?streets[owned]:job.type==='move'?streets[current.marta]:job.type==='arrival'?lotNames[job.id]:job.type==='store'?storeAddress(job.id):'Свои рабочие'
  const b=actionRow(job.type==='facility'?facilities[job.id].art:1,job.name,label+(job.crew?' · бригада':''),()=>{
   const [x,y]=workPoint(job)
   leaveTown();X=x;Y=y-38;z=1.65;draw()
  })
  if(a)b.firstChild.replaceWith(siteIcon(a.upgrade??a.kind))
 }
 if(!jobs.length)lineText('Все стройки завершены.','good')
 button('К строительству',construction)
}
