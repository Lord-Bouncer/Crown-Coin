const $=q=>document.querySelector(q), canvas=$('canvas'),ctx=canvas.getContext('2d')
const atlas=new Image(),key='ford.home.v1'
const rects=[[0,0,441,410],[444,0,403,417],[848,0,406,416],[0,414,462,418],[465,420,340,411],[848,419,406,415],[0,835,442,419],[457,835,343,419],[843,913,406,335]]
let seed=731
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
const floor=document.createElement('canvas')
floor.width=floor.height=1600
const g=floor.getContext('2d')
g.translate(800,800)
function dot(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function stroke(points,w,c){
 g.beginPath();for(const [x,y] of points)g.lineTo(x,y)
 g.strokeStyle=c;g.lineWidth=w;g.stroke()
}
function river(x){return 290-x*.25+25*Math.sin(x/90)}
const mill={x:-210,y:267,w:111}
function millRace(width,color){
 // Outlet coordinates relative to the bottom centre of the sawmill sprite.
 const x=mill.x+mill.w*.29,y=mill.y-mill.w*.13
 const stream=[[x,y-9],[x,y+3],[x+5,y+14],[x+18,y+28],[x+24,y+43]]
 g.save()
 g.lineCap='round'
 stroke(stream,width,color)
 g.restore()
}
let landSeed
function ground(){
 const palette=groundColors[paintedSeason]
 dot(-800,-800,1600,1600,palette[0])
 for(let i=0;i<1900;i++)dot(rnd()*1600-800,rnd()*1600-800,20+rnd()*72,10+rnd()*28,rnd()<.5?palette[1]:palette[2])
 for(let i=0;i<51000;i++){
  const x=rnd()*1600-800,y=rnd()*1600-800
  dot(x,y,2+rnd()*6,2,rnd()<.5?palette[3]:palette[4])
  if(rnd()<.05){dot(x,y,2,4,palette[5]);dot(x,y-1,3,2,rnd()<.5?palette[6]:paintedSeason===3?'#cfdeef':'#ffb121')}
 }
 g.lineJoin='round';g.lineCap='round'
 for(const [w,c] of [[37,'#9b823f77'],[32,'#d9aa67'],[26,'#ecc181']])for(const path of roads)stroke(path,w,c)
 for(const path of roads)for(let k=1;k<path.length;k++){
  const [x,y]=path[k-1],[u,v]=path[k]
  for(let n=0;n<Math.hypot(u-x,v-y)/4;n++){
   const t=rnd()
   dot(x+t*(u-x)+rnd()*18-10,y+t*(v-y)+rnd()*18-9,2+rnd()*5,1+rnd()*2,rnd()<.55?'#fff4be88':'#b3895366')
  }
 }
 let line=Array.from({length:401},(_,i)=>[4*i-800,river(4*i-800)])
 for(const [w,c] of [[127,paintedSeason===3?'#96b2c4':'#6b8d31'],[115,'#977449'],[100,'#d2b279'],[94,'#d7fada'],[88,'#41c7c0'],[76,'#1597af'],[54,'#126e96']]){
  stroke(line,w,c)
  if(w>54)millRace(({127:27,115:24,100:20,94:17,88:15,76:10})[w],c)
 }
 for(let i=0;i<2000;i++){
  const x=rnd()*1600-800
  dot(x,river(x)+rnd()*86-43,3+rnd()*14,1+rnd()*2,'#a1faff66')
 }
 // Whitewater beneath the wheel trails off into the river.
 for(const [dx,dy,w] of [[-5,0,9],[-3,2,7],[5,1,2],[-4,4,3],[1,5,5],[0,8,4],[5,10,2],[2,13,5],[9,17,4],[12,21,6],[9,24,3],[17,25,6],[19,30,4]]){
  dot(mill.x+32+dx,mill.y-14+dy,w,1,dy<7?'#d4fcff':'#8de4ef')
 }
 for(let y=222;y<364;y+=7)if(y<276||y>305){
  dot(-26,y,52,8,'#643921');dot(-25+rnd()*3,y,48,5,'#c08044');dot(-24,y,46,1,'#ffdb93')
  if(y%21===12)for(const x of [-25,21]){dot(x,y-13,6,21,'#66391f');dot(x,y-14,6,4,'#f1bc72')}
 }

}
const objects=[]
// Keep the building type and footprint stable when the artwork changes.
const appearances = {
  1: [1, 2], // Cottage: thatch, then fired clay tiles.
  0: [0], 3: [3], 4: [4], 5: [5], 9: [9]
}
function add(t,x,y,w,name,desc,level=1){
 objects.push({t,x,y,w,name,desc,level})
}
add(0,0,-94,149,'Общинный дом','Здесь жители выбрали тебя старостой.')
add(4,0,113,54,'Старый колодец','Отсюда семьи берут воду.')
add(9,-120,183,146,'Пшеничное поле','Здесь растёт хлеб для деревни.')
add(9,120,183,146,'Пшеничное поле','Здесь растёт хлеб для деревни.')
add(3,mill.x,mill.y,mill.w,'Лесопилка','Колесо остановилось. Деревне нужен лес для ремонта моста.')
add(5,207,-20,96,'Амбар','Продовольствия хватит на 14 дней.')
add(8,201,-231,80,'Рунный камень','В бороздках камня мерцает голубой свет.')
;[[-160,-124],[143,-108],[-208,-6],[-139,94],[139,94]].forEach(([x,y],i)=>add(1,x,y,93,'Дом семьи '+families[i],'Частное владение · участок занят',1+i%2))
for(const [x,y,t] of [[-98,-181,6],[82,-193,7],[155,-201,6],[-308,114,6],[300,83,6],[196,235,7]])add(t,x,y,84)
add(7,-89,239,67)
for(let y=-690;y<730;y+=46)for(let x=-700;x<740;x+=57){
 let a=x+rnd()*52,b=y+rnd()*39
 if((Math.abs(a)<304&&b>-218&&b<370)||Math.abs(b-river(a))<70||Math.abs(Math.abs(a/2)-Math.abs(b))<59||Math.abs(a)<35||rnd()<.27)continue
 add(rnd()<.55?6:7,a,b,55+rnd()*60)
}
const plots=[[-82,9],[82,9],[0,53]]
let owned=-1,selected=-1,focus=null,ready=false
function install(){
 const f=town().founder,level=f?.look??f?.completed.length??0
 add(1,...plots[owned],84+level*3,'Дом основателя',founderStages[level])
 Object.assign(objects.at(-1),{founder:true,facade:level?facadeFor(2,level):undefined,building:!!f?.ready})
}

let W,H,dpr,z=1,X=0,Y=-24
const cameraLayers=[canvas,$('#walkers')]
let pad,baseX,baseY,baseZoom,frame,settleTimer
function constrain(){
 z=clamp(z,Math.max(.5,W/1600,H/1600),Math.max(3,W/1600,H/1600))
 X=clamp(X,W/(2*z)-800,800-W/(2*z));Y=clamp(Y,H/(2*z)-800,800-H/(2*z))
}
// Reuse the expanded scene until a viewport edge reaches its border.
function shiftCamera(){
 frame=0
 if(!ready||!baseZoom)return
 const ratio=z/baseZoom,dx=Math.round((baseX-X)*z*dpr)/dpr,dy=Math.round((baseY-Y)*z*dpr)/dpr
 if(Math.abs(dx)+W/2>(W/2+pad)*ratio-1||Math.abs(dy)+H/2>(H/2+pad)*ratio-1||ratio>1.45){
  draw();return
 }
 const transform='translate3d('+dx+'px,'+dy+'px,0) scale('+ratio+')'
 for(const layer of cameraLayers)layer.style.transform=transform
}
function scheduleCamera(){
 constrain()
 if(!frame)frame=requestAnimationFrame(shiftCamera)
 clearTimeout(settleTimer)
 if(z!==baseZoom)settleTimer=setTimeout(()=>{if(z!==baseZoom)draw()},120)
}
const clamp=(a,b,c)=>Math.max(b,Math.min(a,c))
function resize(){
 W=innerWidth;H=innerHeight;dpr=devicePixelRatio
 pad=Math.round(Math.min(112,320/dpr))
 for(const layer of cameraLayers){
  layer.style.inset=-pad+'px auto auto '+(-pad)+'px'
  layer.style.width=W+2*pad+'px';layer.style.height=H+2*pad+'px'
  layer.width=Math.round((W+2*pad)*dpr);layer.height=Math.round((H+2*pad)*dpr)
 }
 if(ready&&placing)frameParcel()
 draw()
}
const clinicArt=new Image()
clinicArt.src='clinic.png'
const dwellings=new Image(),homeShade=document.createElement('canvas')
dwellings.src='houses.png'
const homeRects=[[10,12,405,375],[423,11,401,375],[830,12,413,375],
 [10,393,408,393],[420,393,414,384],[836,393,411,395],
 [12,794,397,456],[419,778,400,475],[840,794,413,456]]
// Bake repeated trees and both shadows once at three scales.
const forest=new Map()
function prepareForest(){
 for(const t of [6,7])for(const w of [128,256,448]){
  const tile=document.createElement('canvas')
  tile.width=Math.ceil(1.42*w);tile.height=Math.ceil(1.25*w)
  const pen=tile.getContext('2d')
  pen.imageSmoothingQuality='high'
  pen.scale(w/100,w/100)
  sprite({t,x:50,y:123,w:100},false,pen)
  foliage(pen,tile.width,tile.height,t)
  forest.set(t*1000+w,tile)
 }
}
const terrainContext=ctx
function sprite({t,x,y,w,level=1,facade,building},maskOnly=false,ctx=terrainContext){
 if(t===11)return sprite({t:1,x,y,w,facade:facade??4},true,ctx)
 if(t===10){
  const sx=level===1?48:645,sy=level===1?80:0
  ctx.drawImage(clinicArt,sx,sy,level===1?528:608,level===1?515:610,x-w/2,y-w,w,w)
  return
 }
 const custom=facade!==undefined
 const source=custom?dwellings:atlas,shadow=custom?homeShade:shade
 const variants=appearances[t]
 const art=variants ? variants[Math.min(level,variants.length)-1] : t
 if(t===9){ctx.drawImage(fieldTexture(),x-w/2,y-w*.5,w,w*.5);return}
 let [sx,sy,sw,sh]=custom?homeRects[facade]:rects[art],h=w*sh/sw
 if(maskOnly){ctx.drawImage(source,sx,sy,sw,sh,x-w/2,y-h,w,h);return}
 // Project the alpha silhouette along the ground, anchored to the footprint.
 ctx.save()
 ctx.translate(x,y)
 ctx.transform(1,0,-.32,.34,0,0)
 ctx.drawImage(shadow,sx,sy,sw,sh,-w/2,-h,w,h)
 ctx.restore()
 // Small contact shadow along the bottom edge.
 ctx.drawImage(shadow,sx,sy+sh*.63,sw,sh*.37,x-w/2+1,y-h*.37+1,w,h*.37)
 ctx.drawImage(source,sx,sy,sw,sh,x-w/2,y-h,w,h)
 if(paintedSeason===3&&ctx===terrainContext&&[0,1,3,4,5].includes(t))frostCap(ctx,source,sx,sy,sw,sh,x,y,w,h)
 if(building){
  ctx.save();ctx.translate(x+w*.08,y-3)
  for(const a of [0,13,26]){
   ctx.fillStyle='#54291b';ctx.fillRect(a,-42,5,42)
   ctx.fillStyle='#edb256';ctx.fillRect(a+1,-41,2,40)
  }
  for(const b of [-35,-17]){
   ctx.fillStyle='#57291b';ctx.fillRect(-3,b,37,5)
   ctx.fillStyle='#db853c';ctx.fillRect(-2,b+1,35,2)
  }
  ctx.fillStyle='#164738';ctx.fillRect(6,-32,19,15)
  ctx.fillStyle='#ffe28b';ctx.fillRect(10,-29,11,4);ctx.fillRect(14,-25,3,6)
  ctx.restore()
 }
}
// A small roadside standard marks the current residence without covering the roof.
function residenceBanner(o){
 ctx.save()
 ctx.translate(o.x+o.w*.37,o.y-3)
 ctx.fillStyle='#45241b';ctx.fillRect(-2,-30,4,30)
 ctx.fillStyle='#e3a23f';ctx.fillRect(-1,-30,1,29)
 ctx.fillStyle='#4e301d';ctx.fillRect(-3,-34,6,6)
 ctx.fillStyle='#ffdc73';ctx.fillRect(-2,-33,4,4)
 ctx.fillStyle='#583314';ctx.fillRect(1,-28,14,18)
 ctx.fillStyle='#ffc65a';ctx.fillRect(1,-27,13,16)
 ctx.fillStyle='#0f5949';ctx.fillRect(2,-26,11,14)
 ctx.fillStyle='#ffdc73';ctx.fillRect(4,-20,7,3)
 for(const x of [4,7,10])ctx.fillRect(x,-23,1,4)
 ctx.fillRect(4,-16,7,1)
 ctx.restore()
}
function draw(){
 if(!ready)return
 seasonLandscape()
 constrain()
 if(frame)cancelAnimationFrame(frame)
 frame=0
 baseX=X;baseY=Y;baseZoom=z
 for(const layer of cameraLayers)layer.style.transform='translate3d(0,0,0)'
 ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
 if(window.drawWalkers)drawWalkers(true)
 const s=z*dpr
 ctx.setTransform(s,0,0,s,Math.round((W/2+pad-X*z)*dpr),Math.round((H/2+pad-Y*z)*dpr))
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(floor,-800,-800)
 if(current?.town&&typeof drawStreets==='function')drawStreets()
 if(current?.town?.bridge===1){
  for(let y=222;y<364;y+=7){
   ctx.fillStyle='#653822';ctx.fillRect(-25,y,50,7)
   ctx.fillStyle='#bc753d';ctx.fillRect(-25,y,50,6)
   ctx.fillStyle='#ffcb74';ctx.fillRect(-25,y,50,1)
  }
  for(const x of [-25,21]){
   ctx.fillStyle='#602e1a';ctx.fillRect(x,214,5,148)
   ctx.fillStyle='#ffc176';ctx.fillRect(x,214,2,148)
   for(let y=213;y<362;y+=24){
    ctx.fillStyle='#562816';ctx.fillRect(x-1,y,7,9)
    ctx.fillStyle='#df9943';ctx.fillRect(x,y,5,4)
   }
  }
 }
 if(current?.town?.trail&&typeof paintWatch==='function')paintWatch(town().trail)
 if(current?.town?.improvements?.well)wellSquare(ctx,town())
 if(current?.town?.growth&&owned>=0&&!visiting){paintLots();paintStores()}
 if(owned<0||visiting)plots.forEach(([x,y],i)=>{
  if(i===owned)return
  ctx.beginPath();for(const [a,b] of [[-59,0],[0,-30],[59,0],[0,30]])ctx.lineTo(x+a,y+b-14)
  ctx.closePath();ctx.fillStyle=i===(visiting?proposal:selected)?'#fff6a9dc':'#e1fb6359';ctx.fill()
  ctx.strokeStyle='#956016';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#ffed84';ctx.lineWidth=3;ctx.stroke()
  ctx.fillStyle='#fff9ce';ctx.font='bold 25px Georgia';ctx.textAlign='center';ctx.fillText(visiting&&i===proposal?'✓':'+',x,y-6)
 })
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low'
 for(const o of objects){
  if(Math.abs(o.x-X)>(W/2+pad)/z+o.w||Math.abs(o.y-Y)>(H/2+pad)/z+o.w*1.5)continue
  if(o.t===6||o.t===7){
   if(o.woodLot!==undefined&&placing?.id===o.woodLot&&freeParcel(town(),o.woodLot))continue
   const size=o.w*s,px=size<=148?128:size<=292?256:448
   const tile=forest.get(o.t*1000+px)
   ctx.imageSmoothingQuality='low'
   ctx.drawImage(tile,o.x-o.w*.5,o.y-o.w*1.23,o.w*tile.width/px,o.w*tile.height/px)
  }else{
   ctx.imageSmoothingQuality='high'
   if(o.t===11)drawService(ctx,o.civil,o.x,o.y,o.w,o.building)
   else sprite(o)
   if(o.t===9&&current?.town?.fields===1)harvestStacks(ctx,o)
   if(o.t===3&&current?.town?.improvements?.mill)millDetail(ctx,town())
   if(o.t===4&&current?.town?.improvements?.well)wellDetail(ctx,town())
   if(o.store!==undefined&&!o.building)awning(o)
   if(!o.building&&(o.founder?!manorPrimary(town()):o.parcel?.kind===6&&manorPrimary(town())))residenceBanner(o)
  }
 }
 if(current){ctx.imageSmoothingEnabled=false;ctx.fillStyle="#44221a";ctx.fillRect(-24,-53,3,4);ctx.fillRect(-19,-53,3,4);ctx.drawImage(portraitOnMap,-29,-70,18,18);ctx.imageSmoothingEnabled=true}
 if(current?.town&&typeof drawLighting==='function')drawLighting()
 if(typeof drawPlan==='function')drawPlan()
 if(selected>=0&&owned<0){ctx.globalAlpha=.77;sprite({t:1,x:plots[selected][0],y:plots[selected][1],w:84});ctx.globalAlpha=1}
}
function panel(){
 $('section').hidden=owned>=0&&!focus&&!visiting
 const btn=$('#action')
 const [title,desc,action]=focus?[focus.name,focus.desc,'К деревне']:owned>=0?
 audiencePanel():
 selected<0?['Где построить дом?','Коснись одного из трёх золотых участков.','']:
 [['На западной улице','На восточной улице','У колодца'][selected],'Можно выбрать другой участок до постройки.','Построить бесплатно']
 $('h1').textContent=title;$('p').textContent=desc;btn.hidden=!action;btn.textContent=action
 draw()
}
$('#action').onclick=()=>{
 if(focus){focus=null;panel();return}
 if(owned>=0){court();return}
 if(selected<0)return
 owned=selected;current.home=owned;proposal=owned===2?0:2
 updateTown();persist()
 panel()
}
function tap(a,b){
 const x=X+(a-W/2)/z,y=Y+(b-H/2)/z
 if(placing){planTap(x,y);return}
 focus=null
 if(owned<0||visiting){
  const i=plots.findIndex(([u,v])=>Math.abs(u-x)+2*Math.abs(v-y-14)<65)
  if(visiting){if(i>=0&&i!==owned){proposal=i;current.draft=i;persist()};panel();return}
  if(i>=0){selected=i;panel();return}
 }
 if(owned>=0&&!visiting){
  if(cartHit(x,y)){caravanView();return}
  if(facilityLevel(town(),'mill')&&x>=mill.x-72&&x<mill.x-42&&y>=mill.y-58&&y<mill.y-7){facilityView('mill');return}
  if(tapStore(x,y)||tapLot(x,y))return
  const who=personAt(x,y)
  if(who>=0){resident(who);return}
  if(Math.abs(x)<27&&y>=220&&y<366){if(town().bridge===1)crossingView();else project('bridge');return}
 }
 focus=objects.slice().reverse().find(o=>o.name&&Math.abs(x-o.x)<o.w*.46&&y<o.y&&y>o.y-o.w*(o.t===9?.48:.88))
 if(focus&&owned>=0){
  if(focus.firstPlot&&town().moveIn){focus=null;firstPlotView();return}
  if(focus.parcel){const a=focus.parcel;focus=null;siteDetails(a);return}
  if(focus.t===4){focus=null;facilityView('well');return}
  if(focus.t===11){const i=focus.civil;focus=null;if(i===3)enterpriseView(2);else civilView(i);return}
  if(focus.t===10){focus=null;healthView();return}
  if(focus.t===9){focus=null;fieldView();return}
  if(focus.t===5){focus=null;warehouse();return}
  if(focus.t===3){focus=null;if(town().mill===1)facilityView('mill');else project('mill');return}
  if(focus.t===1&&focus.name==='Старый дом Фэрроу'){
   focus.desc='Семья переехала на новый участок. Старый дом пустует.';panel();return
  }
  if(focus.founder){focus=null;founderView();return}
  if(focus.t===1){
   const family=focus.family??original.filter(o=>o.t===1).indexOf(focus)
   focus=null;roster(family<0?0:family);return
  }
  if(focus.t===0){focus=null;office();return}
 }
 panel()
}
const points=new Map()
let start
function gesture(){
 const [a,b=a]=points.values()
 return [(a.clientX+b.clientX-W)/2,(a.clientY+b.clientY-H)/2,Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))]
}
function move([a,b,d],[u,v,l]){
 const next=clamp(z*l/d,Math.max(.5,W/1600,H/1600),Math.max(3,W/1600,H/1600))
 X+=a/z-u/next;Y+=b/z-v/next;z=next;scheduleCamera()
}
// A map touch can open an overlay on pointerup. Suppress the synthetic click underneath the finger.
canvas.addEventListener('touchstart',e=>e.preventDefault(),{passive:false})
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e);start=points.size===1?e:null
}
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 if(start){
  if(Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<=7)return
  start=null
 }
 const before=gesture();points.set(e.pointerId,e);move(before,gesture())
}
canvas.onpointerup=e=>{
 if(start&&points.size===1)tap(e.clientX,e.clientY)
 start=null;points.delete(e.pointerId)
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{points.delete(e.pointerId);start=null}
canvas.onwheel=e=>{e.preventDefault();const p=[e.clientX-W/2,e.clientY-H/2];move([...p,1],[...p,Math.exp(-e.deltaY*.002)])}


function center(){
 z=Math.min(W/370,H/670,1.6)
 X=0;Y=-27
 if(owned>=0&&!visiting){const a=siteOf(town(),6);[X,Y]=manorPrimary(town())?sitePoint(a):plots[owned];Y-=22}
 focus=null;panel()
}

onresize=resize
const wheat=new Image(),shade=document.createElement('canvas')
atlas.src='village.png'
wheat.src='wheat.png'
Promise.all([atlas.decode(),wheat.decode(),dwellings.decode(),clinicArt.decode()]).then(()=>{
 for(const [image,silhouette] of [[atlas,shade],[dwellings,homeShade]]){
 silhouette.width=image.width;silhouette.height=image.height
 const mask=silhouette.getContext('2d')
 mask.drawImage(image,0,0)
 mask.globalCompositeOperation='source-in'
 mask.fillStyle='#2835174a'
 mask.fillRect(0,0,silhouette.width,silhouette.height)
 }
 landSeed=seed;seasonLandscape();objects.sort((a,b)=>a.y-b.y);resize();ready=true;center()
}).catch(()=>{$('h1').textContent='Не удалось загрузить карту. Обнови страницу.'})
