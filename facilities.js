function facilityRow(key,back){
 const v=town(),spec=facilities[key],ready=v.improvements?.[key]?.ready
 actionRow(spec.art,spec.name,ready?'Работы · ещё '+(ready-v.days)+' дн.':spec.stages[facilityLevel(v,key)],()=>facilityView(key,back))
}
function locateFacility(key){
 const {x,y}=facilities[key]
 leaveTown();X=x;Y=y-27;z=2.3;draw()
}
function facilityView(key,back=territories){
 const v=town(),spec=facilities[key],level=facilityLevel(v,key),ready=v.improvements?.[key]?.ready
 const q=facilityQuote(v,key),again=()=>facilityView(key,back)
 boxMenu(spec.name,'Ступень '+(level+1)+' из 3',spec.art,back)
 $('article').refresh=again
 lineText(spec.stages[level],'band')
 lineText(level?'Новые простуды и лихорадки проходят быстрее на '+level+' дн.':'Простуда длится 6 дней, лихорадка — 9 дней.','hint')
 if(ready){
  lineText(spec.stages[level+1]+' · ещё '+(ready-v.days)+' дн.','good')
  lineText('Во время работ жители продолжают брать воду.','hint')
  button('Сроки работ',worksView)
 }else if(q){
  lineText('Улучшение · '+spec.stages[level+1],'band')
  lineText('Простуда · '+(6-level)+' → '+(5-level)+' дн. Лихорадка · '+(9-level)+' → '+(8-level)+' дн. Травмы и уже начавшиеся болезни без изменений.','hint')
  tiles(['Казна',v.cash,'chest'],['Доски',v.boards,'boards'])
  lineText('Смета · '+q.cost+' мон. · '+q.boards+' дос. · '+q.days+' дн.','band')
  if(q.busy)actionRow('tools','Бригада занята','Свободна через '+q.busy+' дн.',worksView)
  if(v.boards<q.boards)actionRow('boards','Не хватает досок · '+(q.boards-v.boards),'Открыть местный рынок',()=>localMarket(again))
  if(v.cash<q.cost)lineText('Не хватает монет · '+(q.cost-v.cash),'warn')
  if(v.cash>=q.cost&&v.boards>=q.boards)lineText('Останется '+(v.cash-q.cost)+' мон. и '+(v.boards-q.boards)+' дос.','good')
  button('Начать работы за '+q.cost+' мон.',()=>commitDeal(()=>startFacility(v,key,q),again),'primary').disabled=!!q.busy||v.boards<q.boards||v.cash<q.cost
 }else lineText('Все улучшения завершены.','good')
 button('Показать на карте',()=>locateFacility(key))
 button('Здоровье жителей',healthView,'plain')
}
function wellSquare(c,v){
 const level=facilityLevel(v,'well')
 if(!level)return
 c.save();c.translate(0,104)
 for(let row=-3;row<=3;row++){
  const n=7-Math.abs(row)
  for(let i=0;i<n;i++){
   const x=i*10-n*5,y=row*5
   c.fillStyle='#755c43';c.fillRect(x,y,10,6)
   c.fillStyle=(i+row)%2?'#b49777':'#d5bb94';c.fillRect(x,y,9,5)
   c.fillStyle='#f0daac';c.fillRect(x,y,9,1)
  }
 }
 c.restore()
}
function wellDetail(c,v){
 const well=v.improvements.well
 c.save();c.translate(0,113)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const ink='#4c2b21',gold='#ffd276'
 if(well.level>=1){
  for(const x of [-27,20]){
   rect(x,-9,9,8,ink);rect(x+1,-8,7,6,'#a95930');rect(x,-9,9,2,'#ee9446')
   rect(x,-13,9,4,'#43632b');rect(x+2,-15,6,4,'#70982f')
   for(const [dx,dy] of [[1,-13],[5,-16],[7,-12]])rect(x+dx,dy,2,2,'#ffe071')
  }
 }
 if(well.level===2){
  rect(-23,-38,54,4,ink);rect(-22,-37,52,2,'#b66b35')
  for(const x of [-22,23]){
   rect(x,-35,7,25,ink)
   for(let j=0;j<4;j++){
    rect(x+1,-34+j*6,5,5,'#a28672')
    rect(x+1,-34+j*6,2,5,'#e1c798')
   }
   rect(x-1,-35,9,3,ink);rect(x,-35,7,2,gold)
  }
  rect(-7,-44,14,13,ink);rect(-5,-43,10,13,gold);rect(-4,-42,8,11,'#12605a')
  rect(-3,-38,6,4,gold)
  for(let x=-3;x<=2;x+=2)rect(x,-40,1,3,gold)
 }
 if(well.ready){
  for(const x of [-20,14]){
   rect(x,0,3,7,ink);rect(x+9,0,3,7,ink)
   rect(x-1,-3,14,5,ink);rect(x,-2,12,3,'#da9135')
   for(let i=0;i<3;i++)rect(x+1+i*4,-2,2,3,'#fff2c6')
  }
 }
 c.restore()
}
