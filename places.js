// Look up families by their current home, including occupied rental buildings.
function villagePlaces(){
 const v=town(),places=[]
 const residents=new Map()
 for(let i=0;i<population(v);i++){
  const [x,y]=residentHome(i),key=x+','+y
  if(!residents.has(key))residents.set(key,new Set())
  const [name,family]=villagers[i]
  residents.get(key).add(families[family]).add(name)
 }
 for(const o of objects){
  if(!o.name)continue
  const {x,y,t,w}=o,home=residents.get(x+','+y)
  let name=o.name,detail=o.parcel?address(o.parcel):'Старая деревня'
  if(o.founder)detail=streets[owned]
  if(o.firstPlot){detail=streets[current.marta];if(!home)name='Новый дом'}
  if(o.store!==undefined&&!o.parcel)detail=storeAddress(o.store)
  if(o.family>=5&&!o.parcel)detail=o.desc
  if(t===3)detail=v.mill===1?facilities.mill.stages[facilityLevel(v,'mill')]:'Нужен ремонт'
  if(t===4){name='Колодец';detail=facilities.well.stages[facilityLevel(v,'well')]}
  if(t===9)detail=x<0?'Западное поле':'Восточное поле'
  if(o.building)detail+=' · стройка'
  if(home)detail+=' · '+[...home].filter(word=>!name.includes(word)).join(', ')
  if(o.founder&&!manorPrimary(v)||o.parcel?.kind===6&&manorPrimary(v))detail+=' · '+current.name+' '+current.surname
  const icon=t===9?'fields':t===10?'clinic':t===11?1:t
  places.push({x,y:y-w*(t===9?.25:.38),name,detail,icon,home:!!home})
 }
 places.push({x:0,y:292,name:'Мост',detail:v.bridge===1?'Переправа открыта':'Переправа закрыта',icon:'bridge'})
 return places.sort((a,b)=>Number(!!a.home)-Number(!!b.home)||a.name.localeCompare(b.name,'ru'))
}
function placesView(back=heroView){
 boxMenu('Найти в деревне','Поиск по карте',1,back)
 const input=document.createElement('input')
 input.type='search';input.placeholder='Имя, здание или улица'
 input.setAttribute('aria-label',input.placeholder)
 $('article').append(input)
 const hint=lineText('Выбери место, чтобы приблизить его на карте.','hint')
 const list=lineText('','placeList')
 const words=s=>s.toLowerCase().replaceAll('ё','е').replace(/[,.-]/g,' ')
 function show(p){
  input.blur();focus=null;leaveTown()
  X=p.x;Y=p.y;z=Math.min(2.2,Math.max(1.35,Math.min(W,H)/170))
  draw();note(p.name,true)
 }
 function render(){
  const query=words(input.value).trim().split(/\s+/)
  list.replaceChildren()
  const matches=villagePlaces().filter(p=>query.every(q=>words(p.name+' '+p.detail).includes(q)))
  hint.textContent=matches.length?'Выбери место, чтобы приблизить его на карте.':'Ничего не найдено. Попробуй часть имени или улицы.'
  for(const p of matches)actionRow(p.icon,p.name,p.detail,()=>show(p),list)
  if(!matches.length)button('Очистить поиск',()=>{input.value='';render();input.focus()},'plain',list)
 }
 input.oninput=render
 input.onkeydown=e=>{
  if(e.key==='Enter'&&list.querySelectorAll('.work').length===1)list.querySelector('.work').click()
 }
 $('article').refresh=render
 render()
}
