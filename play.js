const screenBox=$('#screen'),storeKey='ford.chronicles.v2'
const streets=['Западная улица','Восточная улица','У колодца']
const defaults={name:'Кайрен',surname:'Вейл',village:'Тихий Брод',sex:0,style:0,hair:0,coat:0,skin:0}
const choices={sex:['Мужской','Женский'],style:['Короткая','Косы','Длинная'],hair:['Каштан','Лён','Медь','Ворон'],coat:['Бирюза','Бордо','Индиго','Охра'],skin:['Светлый','Загорелый','Смуглый']}
const hairColors=['#964c29','#edb955','#d45522','#413044'],cloth=['#14867c','#ad3045','#5069a7','#c17a22']
let portraitOnMap, games=[],current=null,visiting=false,proposal=2,noticeTimer,storageBroken=false
function note(text,calendarNotice=false){
 const n=$('output');n.classList.toggle('calendarNotice',calendarNotice);n.hidden=false;n.textContent=text
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,4200)
}
function clean(s){return typeof s==='string'&&s.trim()&&s.length<=24&&!/[<>\x00-\x1f]/.test(s)}
function validAbsence(r){
 if(r===undefined)return true
 const validPoint=p=>p&&['day','cash','wallet','food','boards','people','trust'].every(k=>Number.isSafeInteger(p[k])&&p[k]>=0)
 return !!r&&validPoint(r.from)&&validPoint(r.to)&&(r.stop===undefined?r.to.day>r.from.day:['food','pay','both'].includes(r.stop)&&r.to.day>=r.from.day)&&r.to.day-r.from.day<=37&&
  typeof r.capped==='boolean'&&naturalNumber(r.income)&&naturalNumber(r.hungry)&&naturalNumber(r.missed)&&
  Array.isArray(r.events)&&r.events.length<=12&&r.events.every(e=>typeof e==='string'&&e.length<180)
}
function valid(g){
 return g?.version===2&&(g.arms===undefined||naturalNumber(g.arms)&&g.arms<16)&&validAbsence(g.absence)&&validClock(g.clock)&&(!g.clock||g.clock.at<=8640000000000000)&&validVillage(g.town)&&(!g.town?.freedom||g.clock?.independent&&g.clock.titled)&&['name','surname','village'].every(k=>clean(g[k]))&&
 Object.keys(choices).every(k=>Number.isInteger(g[k])&&choices[k][g[k]])&&
 [-1,0,1,2].includes(g.home)&&[-2,-1,0,1,2].includes(g.marta)&&
 (g.plotPrice===undefined||[3,5,7].includes(g.plotPrice))&&
 (g.town?.moveIn===undefined||g.marta>=0)&&
 (g.marta===-1||g.home>=0&&g.marta!==g.home)
}
let sourceArchive=null,unreadable=0,writeFailed=false
function persist(){
 try{
  if(storageBroken)throw Error()
  localStorage.setItem(storeKey,JSON.stringify(games))
  writeFailed=false
  $('#save').textContent=''
 }catch{
  if(!writeFailed&&!storageBroken)note('Автосохранение недоступно. Меню → Сохранения → В файл.',true)
  writeFailed=true
  $('#save').textContent='Только в памяти · сохрани в файл'
 }
}
try{
 sourceArchive=localStorage.getItem(storeKey)
 if(sourceArchive!==null){
  const list=JSON.parse(sourceArchive)
  if(!Array.isArray(list))throw Error()
  for(const entry of list){
   let ok=false
   try{ok=valid(entry)}catch{}
   if(ok)games.push(entry)
   else unreadable++
  }
  storageBroken=unreadable>0
  if(!storageBroken)sourceArchive=null
 }else{
  const old=localStorage.getItem(key)
  if(['0','1','2'].includes(old)){
   games=[{...defaults,version:2,home:+old,marta:-1,legacy:true}]
   persist()
  }
 }
}catch{storageBroken=true}
function downloadSave(data,name){
 const url=URL.createObjectURL(new Blob([data],{type:'application/json'}))
 const a=document.createElement('a');a.href=url;a.download='Crown-Coin-'+name+'-'+Date.now()+'.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
function storageWarning(){
 if(!storageBroken&&!writeFailed)return
 const warning=document.createElement('p')
 warning.className='storageWarning'
 warning.setAttribute('role','alert')
 warning.textContent=(unreadable?'Пропущено партий · '+unreadable+'. ':sourceArchive!==null?'Список партий не читается. ':'')+
  'Автосохранение недоступно. Перед выходом выбери «Сохранения» → «В файл».'
 $('article').append(warning)
}
function view(title,html,style=''){
 screenBox.className=style
 screenBox.innerHTML='<article'+(style==='court'?' class="petition"':'')+'>'+(title?'<h2>'+title+'</h2>':'')+html+'</article>'
 screenBox.hidden=false;screenBox.scrollTop=0
}
function button(label,fn,style='',parent=$('article')){
 const b=document.createElement('button');b.textContent=label;b.className=style
 b.onclick=fn;parent.append(b);return b
}
let returnToQueue=null
function mainMenu(){
 returnToQueue=null
 if(current)stopTime()
 view('', '<small>Летопись старосты · 0.0.61</small><h2>Crown &amp; Coin</h2>','cover')
 storageWarning()
 const g=games[0]
 if(g)button('Продолжить · '+saveName(g),()=>resume(g),'primary')
 if(g?.home>=0&&!g.legacy)button('Читы для тестов',()=>openTests(g))
 button('Новая игра',()=>creator(),g?'':'primary')
 button('Сохранения',library)
 button('Настройки',settings)
 button('Справочник и версия',about,'plain')
}
$('#menu').onclick=mainMenu
function settings(){
 view('Настройки','<p>Размер текста в окнах и на кнопках</p>')
 for(const [label,size] of [['Обычный','17px'],['Крупный','20px']])button(label,()=>{
  document.documentElement.style.setProperty('--font',size)
  try{localStorage.setItem('ford.font',size)}catch{}
  settings()
 },getComputedStyle(document.documentElement).getPropertyValue('--font').trim()===size?'primary':'')
 lightingOption()
 button('Игра без сети',offlineView)
 button('Назад',mainMenu,'plain')
}
try{if(localStorage.getItem('ford.font')==='20px')document.documentElement.style.setProperty('--font','20px')}catch{}
function about(){
 view('Crown &amp; Coin','<small>Версия 0.0.61</small><p>Справочник старосты</p>','guide')
 const returnMenu=button('‹',mainMenu,'guideBack')
 returnMenu.setAttribute('aria-label','Назад в меню')
 guideList()
 button('Посмотреть сцену с Эйлин',()=>{
  view('', '<img src="marta.png?v=002b" width="1536" height="1024" alt="Эйлин в хижине старосты"><div class="paper"><h2>Первый приём</h2><p>Эйлин просит землю у старого колодца.</p></div>','court')
  button('Назад',about,'primary',$('.paper'))
 })
 button('Назад',mainMenu)
}
function library(){
 view('Сохранения','<p>Загруженная партия появится первой. Исходная сохранится отдельно.</p>','saves')
 storageWarning()
 if(sourceArchive!==null){
  button('Скачать исходный список',()=>downloadSave(sourceArchive,'archive'))
  const info=document.createElement('p')
  info.textContent='Список в браузере не изменён. Архив нужен для восстановления. Для переноса одной партии нажми «В файл» в её карточке.'
  $('article').append(info)
 }
 for(const g of games){
  const div=document.createElement('div');div.className='slot'
  const title=lineText(saveName(g),'saveTitle',div)
  if(g.clock&&!g.legacy)title.prepend(portrait(g))
  lineText((g.legacy?'Из версии 0.0.1':g.name+' '+g.surname)+' · '+stage(g),'saveSub',div)
  if(g.town&&g.clock){
   const v=g.town
   lineText('День '+(v.days+1)+' · '+population(v)+' чел. · '+v.cash+' мон.','saveFacts',div)
   lineText((g.clock.speed?'×'+g.clock.speed:'Пауза')+(g.clock.awayMode==='pause'?' · Стоп вне игры':g.clock.awayMode==='safe'?' · Спокойный':'')+' · '+new Date(g.clock.at).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}),'saveSub',div)
  }
  $('article').append(div)
  const row=document.createElement('div');row.className='row';div.append(row)
  button('Открыть',()=>resume(g),'primary',row)
  button('В файл',()=>downloadSave(JSON.stringify(g),(g.testCopy?'test-':'')+'day-'+((g.town?.days??0)+1)),'',row)
 }
 const file=document.createElement('input');file.type='file';file.accept='.json,application/json';file.hidden=true
 $('article').append(file)
 file.onchange=async()=>{
  try{
   const f=file.files[0];if(!f)return
   if(f.size>65536)throw Error()
   const g=JSON.parse(await f.text())
   if(!valid(g))throw Error()
   if(g.clock)g.clock.at=Date.now()
   games.unshift(g);library();persist()
  }catch{note('Этот файл не подходит для версии 0.0.61.');file.value=''}
 }
 $('article').insertBefore(button('Загрузить из файла',()=>file.click()),($('.storageWarning')||$('article p')).nextSibling)
 button('Назад',mainMenu,'plain')
}
function stage(g){return g.home<0?'Прибытие':g.marta===-1?'Приём':g.marta===-2?'Отказ':g.town?.moveIn?'Стройка Эйлин':'Дом Эйлин'}
function portrait(g){
 const a=document.createElement('canvas');a.width=a.height=24
 const c=a.getContext('2d')
 function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 const dark='#321d24',hair=hairColors[g.hair],skin=['#ffd3a0','#d99260','#965437'][g.skin]
 box(6,3,12,14,dark);box(5,5,14,9,dark);box(8,2,8,2,dark)
 box(6,5,12,8,hair);box(7,4,10,5,hair);box(9,3,6,2,hair)
 box(7,9,10,6,skin);box(8,14,8,2,skin)
 box(8,8,3,2,hair);box(10,8,3,1,hair);box(7,5,5,1,'#ffffff50')
 for(const x of [9,14]){
  box(x,10,1,3,dark);box(x,10,1,1,'white')
  if(g.sex)box(x-1,10,3,1,dark)
 }
 box(11,14,2,1,g.sex?'#a02e37':'#763b2c')
 box(5,18,14,6,dark);box(3,20,18,4,dark);box(4,21,16,3,cloth[g.coat]);box(6,19,12,5,cloth[g.coat])
 box(9,17,6,2,'#fff0c1');box(11,19,2,2,'#ffb631')
 if(g.style)for(const x of [5,17]){
  box(x-1,12,4,10,dark);box(x,12,2,9,hair)
  if(g.style===1)for(let y=14;y<22;y+=3)box(x,y,2,1,y===20?'#ffda51':dark)
 }
 a.className='avatar';return a
}
function creator(old){
 const g={...(old||defaults)}
 view(old?'Твой староста':'Новая история','<div id="preview"></div><form><div class="row"><label>Имя<input name="name"></label><label>Фамилия<input name="surname"></label></div><label>Деревня<input name="village"></label></form>')
 const form=$('form')
 for(const input of form.querySelectorAll('input')){
  input.required=true;input.maxLength=24;input.value=g[input.name]
 }
 const fields=Object.keys(choices)
 for(let i=0;i<fields.length;i+=2){
  const row=document.createElement('div');row.className='row';form.append(row)
  for(const k of fields.slice(i,i+2)){
   const label=document.createElement('label')
   label.textContent=['Пол','Причёска','Цвет волос','Одежда','Тон кожи'][fields.indexOf(k)]
   const sel=document.createElement('select')
   choices[k].forEach(v=>sel.add(new Option(v,v)));sel.selectedIndex=g[k]
   sel.onchange=()=>{g[k]=sel.selectedIndex;$('#preview').replaceChildren(portrait(g))}
   label.append(sel);row.append(label)
  }
 }
 $('#preview').append(portrait(g))
 form.onsubmit=e=>{
  e.preventDefault()
  for(const [k,v] of new FormData(form)){if(!clean(v))return note('Заполни все имена без угловых скобок.');g[k]=v.trim()}
  if(old)games.splice(games.indexOf(old),1)
  activate({...g,legacy:false,version:2,home:old?.home??-1,marta:old?.marta??-1})
 }
 button(old?'Вернуться в деревню':'Стать старостой',()=>form.requestSubmit(),'primary')
 button('Назад',mainMenu,'plain')
}
const original=objects.slice()
function resume(g){if(g.legacy)creator(g);else activate(g)}
function activate(g){
 games=games.filter(item=>item!==g);games.unshift(g);current=g;portraitOnMap=portrait(g)
 owned=g.home;selected=-1;visiting=false;proposal=[0,1,2].includes(g.draft)&&g.draft!==owned?g.draft:owned===2?0:2
 screenBox.hidden=true
 $('aside b').textContent=saveName(g)
 const firstVillage=!g.town
 current.town??=createVillage(g.marta>=0)
 initHomes(current.town)
 initFinance(current.town)
 initWork(current.town);initHealth(current.town);initAccounts(current.town);initGrowth(current.town);initLand(current.town)
 current.town.events=current.town.events.map(e=>e.replace("· Марта ·","· Эйлин ·").replace("Семья Лесниковых","Семья Торнвуд"))
 beginTime(firstVillage)
 updateTown();center();persist()
}
function updateTown(){
 objects.length=0;objects.push(...original)
 if(owned>=0)install()
 refreshInbox()
 const sold=current.marta>=0&&!town().moveIn
 if(current.marta>=0){
  add(1,...plots[current.marta],84,'Дом Эйлин',streets[current.marta]+' · Куплен участок за '+coinLabel(landPrice())+'.')
  Object.assign(objects.at(-1),{family:0,facade:facadeFor(0,0),building:!!town().moveIn,firstPlot:true})
 }
 houses.forEach((o,j)=>{
  // The original cottage stays in the village when the weaver moves out.
  const active=j===0&&sold?objects.at(-1):o
  if(active!==o){o.facade=0;o.building=false;o.name='Старый дом Фэрроу'}
  else if(j===0)o.name='Дом семьи '+families[0]
  active.facade=facadeFor(j,town().homes[j])
  active.building=town().buildUntil[j]>0
 })
 attachLots()
 attachStores()
 attachServices()
 const h=town().health
 if(h.level)add(10,226,94,h.level===1?77:91,'Лечебница','Лекарь Сильвэн',h.level)
 attachDistrict()
 updateMapBar()
 objects.sort((a,b)=>a.y-b.y)
 const treasury=$('#chest').parentElement
 treasury.lastChild.nodeValue=shortCount(town().cash)
 treasury.setAttribute('aria-label',current.town.cash+' монет в казне')
}
function inspectPlots(){
 visiting=true;screenBox.hidden=true;center()
 X=0;Y=0;draw()
}
function landPrice(){return current.plotPrice??5}
function coinLabel(n){return n+(n===3?' монеты':' монет')}
function bargain(price=landPrice()){
 const v=town(),balance=v.funds[0],reserve=familySize[0]*2
 const accept=acceptsPlot(v,price)
 boxMenu('Цена земли',streets[proposal],1,court)
 $('.mast .stamp').replaceWith(face(0))
 $('article').refresh=()=>bargain(price)
 tiles(['У семьи',balance,'purse'],['На еду',reserve,'meal'])
 lineText('Цена участка, мон.','band')
 const row=lineText('','row')
 for(const n of [3,5,7]){
  const b=button(n,()=>bargain(n),price===n?'primary':'',row)
  b.setAttribute('aria-pressed',String(n===price))
 }
 const answer=accept?'«За '+coinLabel(price)+' мы согласны. Можно готовить грамоту».':
  price>balance?'«У нас пока нет такой суммы».':'«После покупки нам не хватит на еду. Оставим прежнюю цену?»'
 lineText('Эйлин · '+answer,accept?'good':'warn')
 if(price<=balance){
  lineText('Семья · '+balance+' → '+(balance-price),'line')
  lineText('Казна · '+v.cash+' → '+(v.cash+price),'line')
 }
 lineText('Изначальная цена — 5 монет. На повышение семья согласится, если останутся деньги на неделю питания. Оплата только после печати.','hint')
 button('Внести цену в прошение',()=>{
  if(!acceptsPlot(v,price))return bargain(price)
  current.plotPrice=price;persist();court()
 },'primary').disabled=!accept
 button('Вернуться без изменений',court)
}
function court(){
 visiting=false
 const other=proposal!==2
 const request=owned===2?'У колодца уже стоит твой дом. Мы с мужем согласны на любой свободный участок.':other?'Мы с мужем согласны на предложенное место. Можно выкупить его под дом?':'Можно выкупить участок у колодца? Мы с мужем хотим построить дом рядом с моей матерью.'
 view('','<img src="marta.png?v=002b" width="1536" height="1024" alt="Эйлин передаёт прошение через стол"><div class="paper"><small>Приём старосты · № 1</small><h2>Эйлин</h2><p></p><div class="line"></div></div>','court')
 const paper=$('.paper')
 $('.paper p').textContent=current.name+", "+request[0].toLowerCase()+request.slice(1)
 const name=$('.paper h2')
 name.textContent=''
 const bio=button('Эйлин ›',()=>resident(0,court),'applicant',name)
 bio.setAttribute('aria-label','Эйлин · открыть карточку жительницы')
 $('article').refresh=court
 const price=landPrice()
 $('.line').textContent=streets[proposal]+' · '+coinLabel(price)
 $('.line').append(document.createElement('br'),'Семья '+town().funds[0]+' → '+(town().funds[0]-price)+' · Казна '+town().cash+' → '+(town().cash+price))
 const edit=lineText('','row petitionTerms',paper)
 button('Участок на карте',inspectPlots,'',edit)
 button('Изменить цену',()=>bargain(),'',edit)
 const existing=tenancy(town(),0)
 if(existing)lineText('Семья уже живёт по адресу '+address(existing)+'. Покупка второго дома недоступна.','warn',paper)
 else lineText('Стройка займёт 2 дня. До переезда семья живёт в старом доме.','hint',paper)
 if(!acceptsPlot(town(),price))lineText('Семья больше не может заплатить эту сумму. Предложи другую цену.','warn',paper)
 button('Подписать прошение',()=>decision(true),'primary',paper).disabled=!!existing||!acceptsPlot(town(),price)
 const row=document.createElement('div');row.className='row';paper.append(row)
 button('Отложить',inbox,'',row)
 button('Отказать',()=>decision(false),'',row)
}
function decision(yes){
 const price=landPrice()
 view(yes?'Грамота на землю':'Отказ в продаже','<small>Решение старосты</small><p></p>')
 $('article').prepend(portrait(current))
 $('article p').textContent=current.name+' '+current.surname+' · '+current.village
 const line=document.createElement('p');line.textContent=yes?streets[proposal]+'. Семья Эйлин покупает землю у общины за '+coinLabel(price)+'. Дом будет готов через 2 дня.':'Эйлин останется в прежнем доме. Деньги и участок останутся у владельцев.'
 $('article').append(line)
 button(yes?'Поставить печать':'Подтвердить отказ',()=>{
  if(current.marta!==-1||owned<0||proposal===owned)return
  if(yes){
   if(!buyFirstPlot(town(),price)){note('Условия изменились. Проверь бюджет и жильё семьи.');court();return}
  }
  if(!yes)record(town(),'Эйлин · отказ в продаже земли без оплаты')
  current.marta=yes?proposal:-2
  updateTown();persist();screenBox.hidden=true;center()
  if(yes){showFirstPlot();note('Земля продана · казна +'+price+' · переезд через 2 дня',true)}
 },'seal')
 button('Вернуться к прошению',court,'plain')
}
function showFirstPlot(){
 leaveTown();[X,Y]=plots[current.marta];Y-=32;z=1.65;draw()
}
function firstPlotView(){
 const v=town(),left=v.moveIn-v.days
 boxMenu('Дом Эйлин',streets[current.marta],1,()=>roster(0))
 $('article').refresh=firstPlotView
 $('.mast .stamp').replaceWith(model(0,v.homes[0]))
 if(left>0){
  gauge('Дни стройки',2-left,2)
  lineText('Переезд через '+left+' дн. Пока семья Фэрроу живёт в прежнем доме.','hint')
 }else lineText('Строительство завершено. Семья переехала.','good')
 lineText('Продажа земли · '+coinLabel(landPrice()),'band')
 tiles(['Семья','−'+landPrice(),'purse'],['Казна','+'+landPrice(),'chest'])
 button('Бюджет семьи',()=>familyBook(0,firstPlotView),'primary')
 button('На карте',showFirstPlot)
}
function audiencePanel(){
 if(visiting)return [streets[proposal],'Выбери свободный участок для Эйлин. Твой дом уже занят.','К прошению']
 if(current.marta===-1)return ["Дом построен","Открой «Прошения», чтобы принять жителей.",""]
 if(town().moveIn)return ['Дом Эйлин строится',streets[current.marta]+' · до переезда '+(town().moveIn-town().days)+' дн.','']
 return current.marta===-2?['В продаже отказано','Земля осталась у общины. Казна без изменений.','']:
 ['Дом Эйлин построен',streets[current.marta]+' · Казна получила '+coinLabel(landPrice())+'.','']
}
mainMenu()

// Derive the queue from the saved events so older parties need no conversion.
function petitions(){
 const list=[]
 if(current.home>=0)list.push({
  id:0,title:'Эйлин · Земля под дом',
  pending:current.marta===-1,
  result:current.marta===-2?'Отказано · без оплаты':streets[current.marta]+' · +'+coinLabel(landPrice())+' · '+(town().moveIn?'стройка ещё '+(town().moveIn-town().days)+' дн.':'семья переехала'),
  open:court
 })
 if(current.home>=0)for(const [k,p] of Object.entries(projects)){
  const state=current.town[k]
  list.push({id:p.id,title:villagers[p.id][0]+' · '+p.title,pending:state===0,result:state===1?({fields:'Посевы расширены',mill:'Лесопилка запущена',bridge:'Мост восстановлен'})[k]:'Отказано',open:()=>project(k)})
 }
 if(current.home>=0)list.push({id:13,title:'Vladi Spididi · Новая упряжь',pending:!town().driver,
  result:['',town().debt?'Осталось вернуть · '+town().debt+' мон.':'Заём погашен','Общинная упряжь','Отказано'][town().driver],open:driverRequest})
 if(current.home>=0)families.slice(0,households(town())).forEach((name,j)=>{
  const v=town(),p=planFor(v,j),id=sponsors[j]
  if(j===0&&current.marta===-1)return
  if(p?.pending)list.push({id,title:name+' · '+homeNames[p.level+1],pending:true,open:()=>buildingRequest(j)})
  if(v.buildUntil[j]||v.retry[j]>v.days||v.homes[j]>initialLevels[j]){
   const result=v.buildUntil[j]?'Стройка · осталось '+(v.buildUntil[j]-v.days)+' дн.':
    v.retry[j]>v.days?'Отказ · повтор через '+(v.retry[j]-v.days)+' дн.':homeNames[v.homes[j]]+' готов'
   list.push({id,title:name+' · Перестройка',pending:false,result})
  }
 })
 if(current.home>=0){
  trailCases(list)
  guardCase(list)
  tollCase(list)
  envoyCase(list)
  growthCases(list)
  for(const j of applicantsForHousing(town())){
   if(town().district?.queue.includes(j)||j===households(town())||!town().district?.sites.some(a=>canHouse(town(),a,j)))continue
   list.push({id:sponsors[j],title:families[j]+' · Социальное жильё',pending:true,open:()=>housingHearing(j)})
  }
  for(const a of town().district?.sites??[])for(const l of a.leases)list.push({id:sponsors[l.j],title:families[l.j]+' · Жильё',pending:false,result:address(a)+' · '+leaseTypes[l.mode]})
  landCases(list)
  addFamilyCases(list)
  const h=town().health
  list.push({id:9,title:'Сильвэн · Лечебница',pending:!h.level&&!h.declined,result:h.level?'Лечебница открыта':'Отказано',open:healerRequest})
 }
 return list
}
function refreshInbox(){
 const count=petitions().filter(p=>p.pending).length
 const badge=$('#requests strong')
 badge.textContent=count;badge.classList.toggle('empty',!count)
}
let archiveOpen=false
try{archiveOpen=localStorage.getItem('ford.archiveOpen')==='1'}catch{}
function caseOwner(p){
 // The baron's collector uses the merchant slot but isn't a resident.
 return p.envoy?-2:p.story&&p.chapter?-1:p.id
}
function caseDetails(p,back){
 if(p.envoy)return envoyView(back)
 if(p.toll)return tollView(back)
 if(p.guard)return guardView(back)
 if(p.story)return trailOutcome(p.chapter,back)
 boxMenu('Архив решений','Прошение рассмотрено',0,back)
 $('.mast .stamp').replaceWith(face(p.id))
 lineText(p.title,'band')
 lineText(p.result,'hint')
 if(p.id<population(town()))button('Личное дело · '+villagers[p.id][0],()=>resident(p.id,()=>caseDetails(p,back)))
 button('К прошениям',back,'primary')
}
function inbox(){
 const resume=returnToQueue
 returnToQueue=null
 if(resume)return resume()
 caseList(-1,office)
}
function caseList(person,back,query='',saved=null){
 returnToQueue=null
 const personal=person>=0
 boxMenu(personal?'Обращения':'Прошения',personal?villagers[person][0]:'Приём жителей',0,back)
 if(personal)$('.mast .stamp').replaceWith(face(person))
 const hall=document.createElement('canvas')
 if(!personal){hall.className='receptionHall';hall.setAttribute('role','img');$('article').append(hall)}
 if(!personal)$('article').updateHall=()=>{if(!hall.hidden)receptionHall(hall)}
 const input=document.createElement('input')
 input.type='search';input.placeholder='Имя, семья или дело';input.value=query
 input.setAttribute('aria-label','Поиск по прошениям')
 $('article').append(input)
 const result=lineText('','caseResults')
 const normalize=s=>s.toLowerCase().replaceAll('ё','е')
 function remember(b){
  const pos={top:screenBox.scrollTop,offset:b.getBoundingClientRect().top,key:b.dataset.case,expanded}
  const query=input.value
  return ()=>caseList(person,back,query,pos)
 }
 let expanded=saved?.expanded??(personal||archiveOpen||!!query.trim())
 function render(){
  const terms=normalize(input.value).trim().split(/\s+/)
  const search=!!terms[0]
  if(!personal){hall.hidden=search;if(!search)receptionHall(hall)}
  const cases=petitions().filter(p=>{
   const id=caseOwner(p)
   if(personal&&id!==person)return false
   const owner=id===-2?'Дорин Каменный Лог рудник посол':id<0?'Сборщик барона':villagers[id][0]+' '+families[villagers[id][1]]
   const text=normalize([owner,p.title,p.pending?'':p.result].join(' '))
   return terms.every(t=>text.includes(t))
  })
  const pending=cases.filter(p=>p.pending),archive=cases.filter(p=>!p.pending)
  result.replaceChildren()
  $('.mast small').textContent=(personal?villagers[person][0]+' · ':'')+(search?'Найдено · '+cases.length:(personal?'На приёме':hall.dataset.room+' · в очереди')+' · '+pending.length)
  if(search&&!cases.length){
   lineText('Совпадений нет. Попробуй часть имени или слова.','hint',result)
   button('Очистить поиск',()=>{input.value='';filter();input.focus()},'plain',result)
   return
  }
  if(!personal&&pending.some(p=>town().people[caseOwner(p)]))lineText('Портрет открывает личное дело.','profileTip',result)
  for(const p of pending){
   const id=caseOwner(p),citizen=town().people[id]
   const row=citizen&&!personal?lineText('','requestRow',result):result
   const b=button('',()=>{
    returnToQueue=remember(b)
    p.open()
   },'caseFile',row)
   b.dataset.case=p.id+'-'+p.title
   const text=lineText(p.title,'caseTitle',b)
   if(citizen)lineText('Репутация · '+citizen.rank+' / 100','caseRank',text)
   if(citizen&&!personal){
    const profile=button('',()=>resident(id,remember(b)),'caseProfile',row)
    profile.setAttribute('aria-label','Личное дело · '+villagers[id][0]+' '+families[villagers[id][1]])
    profile.append(face(id))
    row.prepend(profile)
   }else if(!personal)b.prepend(p.envoy?envoyFace():id<0?stamp('chest'):face(id))
  }
  if(!pending.length&&!search)lineText(owned<0?'Построй дом, чтобы начать приём.':'Все прошения рассмотрены.','hint',result)
  if(!archive.length)return
  const toggle=button('Архив решений · '+archive.length,()=>{
   expanded=!expanded
   sync()
   if(!search&&!personal){
    archiveOpen=expanded
    try{localStorage.setItem('ford.archiveOpen',expanded?'1':'0')}catch{}
   }
   if(!expanded)toggle.scrollIntoView({block:'nearest'})
  },'archiveToggle',result)
  const entries=lineText('','decisions',result)
  entries.id='decisions'
  toggle.setAttribute('aria-controls',entries.id)
  function sync(){
   entries.hidden=!expanded
   toggle.setAttribute('aria-expanded',String(expanded))
  }
  sync()
  for(const p of archive){
   const el=button(p.title,()=>caseDetails(p,remember(el)),'caseFile closed',entries)
   el.dataset.case=p.id+'-'+p.title
   el.prepend(p.envoy?envoyFace():caseOwner(p)<0?stamp('chest'):face(p.id))
   lineText(p.result,'outcome',el)
  }
 }
 function filter(){
  expanded=personal||archiveOpen||!!input.value.trim()
  render()
 }
 input.oninput=filter
 $('article').refresh=render
 render()
 button('К деревне',leaveTown,'plain')
 if(saved){
  screenBox.scrollTop=saved.top
  const anchor=Array.from(result.querySelectorAll('.caseFile')).find(b=>b.dataset.case===saved.key)
  if(anchor?.getClientRects().length)screenBox.scrollTop+=anchor.getBoundingClientRect().top-saved.offset
 }
}
$('#requests').onclick=()=>caseList(-1,office)
$('#dock').addEventListener('click',()=>{returnToQueue=null},true)
