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
function ground(){
 dot(-800,-800,1600,1600,'#95bb4a')
 for(let i=0;i<1900;i++)dot(rnd()*1600-800,rnd()*1600-800,20+rnd()*72,10+rnd()*28,rnd()<.5?'#5e932221':'#ffe14227')
 for(let i=0;i<51000;i++){
  const x=rnd()*1600-800,y=rnd()*1600-800
  dot(x,y,2+rnd()*6,2,rnd()<.5?'#426e2044':'#e5e94966')
  if(rnd()<.05){dot(x,y,2,4,'#527c25');dot(x,y-1,3,2,rnd()<.5?'#fff5bf':'#ffb121')}
 }
 g.lineJoin='round'
 const roads=[[[-800,-405],[-166,-88],[0,-5],[166,-88],[800,-405]],
 [[-800,395],[-151,70],[0,-5],[151,70],[800,395]],[[0,-5],[0,-110]],
 [[76,33],[36,65],[36,113],[0,136],[0,800]],[[-76,33],[-36,65],[-36,113],[0,136]]]
 for(const [w,c] of [[37,'#9b823f77'],[32,'#d9aa67'],[26,'#ecc181']])for(const path of roads)stroke(path,w,c)
 for(let i=0;i<200; i++){
  let x=rnd()*1100-550
  dot(x,x*.5-5+rnd()*24-12,5,2,'#b3895366');dot(-x,x*.5-5+rnd()*24-12,6,2,'#fff4be88')
 }
 let line=Array.from({length:401},(_,i)=>[4*i-800,river(4*i-800)])
 for(const [w,c] of [[127,'#6b8d31'],[115,'#977449'],[100,'#d2b279'],[94,'#d7fada'],[88,'#41c7c0'],[76,'#1597af'],[54,'#126e96']])stroke(line,w,c)
 for(let i=0;i<2000;i++){
  const x=rnd()*1600-800
  dot(x,river(x)+rnd()*86-43,3+rnd()*14,1+rnd()*2,'#a1faff66')
 }
 for(let y=222;y<364;y+=7)if(y<276||y>305){
  dot(-26,y,52,8,'#643921');dot(-25+rnd()*3,y,48,5,'#c08044');dot(-24,y,46,1,'#ffdb93')
  if(y%21===12)for(const x of [-25,21]){dot(x,y-13,6,21,'#66391f');dot(x,y-14,6,4,'#f1bc72')}
 }
 for(const [cx,cy] of [[-126,169],[130,165]]){
  for(let y=-39;y<=39;y++)for(let x=-78;x<78;x+=3)if(Math.abs(x)+2*Math.abs(y)<78){
   dot(cx+x,cy+y-10,3,12,'#bb6a12')
   dot(cx+x,cy+y-10-rnd()*8,2,10,['#ffd349','#ffe27e','#ef9d22'][Math.floor(rnd()*3)])
  }
  for(const s of [-1,1]){
   stroke([[cx,cy+35],[cx+s*78,cy-4]],4,'#855124')
   for(let i=0;i<5;i++)dot(cx+s*19*i-2,cy+25-i*9,5,17,'#60391b')
  }
 }
}
const objects=[]
function add(t,x,y,w,name,desc){objects.push({t,x,y,w,name,desc})}
add(0,0,-94,149,'Общинный дом','Здесь жители выбрали тебя старостой.')
add(4,0,113,54,'Старый колодец','Отсюда пять семей берут воду.')
add(3,-205,198,111,'Лесопилка','Колесо остановилось. Деревне нужен лес для ремонта моста.')
add(5,207,-20,96,'Амбар','Продовольствия хватит на 14 дней.')
add(8,201,-231,80,'Рунный камень','В бороздках камня мерцает голубой свет.')
;[[-160,-124],[143,-108],[-208,-6],[-139,94],[139,94]].forEach(([x,y],i)=>add(1+i%2,x,y,93,'Дом семьи '+['Мельников','Лесников','Гончаров','Кузнецов','Рыбаковых'][i],'Частное владение · участок занят'))
for(const [x,y,t] of [[-98,-181,6],[82,-193,7],[155,-201,6],[-180,138,6],[206,135,6],[-58,231,7],[198,230,7]])add(t,x,y,84)
for(let y=-690;y<730;y+=46)for(let x=-700;x<740;x+=57){
 let a=x+rnd()*52,b=y+rnd()*39
 if((Math.abs(a)<253&&b>-218&&b<370)||Math.abs(b-river(a))<70||Math.abs(Math.abs(a/2)-Math.abs(b))<33||Math.abs(a)<35||rnd()<.27)continue
 add(rnd()<.55?6:7,a,b,55+rnd()*60)
}
const plots=[[-82,9],[82,9],[0,53]]
let owned=-1,selected=-1,focus=null,ready=false
try{let v=localStorage.getItem(key);if(['0','1','2'].includes(v))owned=+v}catch{}
function install(){add(1,...plots[owned],84,'Твой дом','Первая хижина старосты · год основания деревни')}
if(owned>=0)install()
let W,H,dpr,z=1,X=0,Y=-24
const clamp=(a,b,c)=>Math.max(b,Math.min(a,c))
function resize(){
 W=innerWidth;H=canvas.clientHeight;dpr=devicePixelRatio
 canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr)
 draw()
}
function folk(x,y,coat,hat){
 const colors={k:'#46261b',h:hat,s:'#ffcb88',w:'#fff4ce',c:coat,b:'#814a27'}
 const pixels=['   kkkkk  ','  khhhhhk ',' khhhhhhhk',' khbbbbbbk',' kbssksksk','  ksssssk ','  kcwcck  ',' kwccccwk ',' ksccccsk ','  kbbbbk  ','  kcccck  ','  kk  kk  ']
 ctx.fillStyle='#32230e66';ctx.beginPath();ctx.ellipse(x,y,11,4,0,0,7);ctx.fill()
 pixels.forEach((row,j)=>[...row].forEach((a,i)=>{if(colors[a]){ctx.fillStyle=colors[a];ctx.fillRect(x+(i-5)*2,y+(j-12)*2,2,2)}}))
}
function sprite({t,x,y,w}){
 let [sx,sy,sw,sh]=rects[t],h=w*sh/sw
 ctx.fillStyle='#28371361';ctx.beginPath();ctx.ellipse(x,y-6,w*.5,w*.14,0,0,7);ctx.fill()
 ctx.drawImage(atlas,sx,sy,sw,sh,x-w/2,y-h,w,h)
}
function draw(){
 if(!ready)return
 z=clamp(z,Math.max(.5,W/1600,H/1600),Math.max(3,W/1600,H/1600))
 X=clamp(X,W/(2*z)-800,800-W/(2*z));Y=clamp(Y,H/(2*z)-800,800-H/(2*z))
 const s=z*dpr
 ctx.setTransform(s,0,0,s,Math.round((W/2-X*z)*dpr),Math.round((H/2-Y*z)*dpr))
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(floor,-800,-800)
 if(owned<0)plots.forEach(([x,y],i)=>{
  ctx.beginPath();for(const [a,b] of [[-59,0],[0,-30],[59,0],[0,30]])ctx.lineTo(x+a,y+b-14)
  ctx.closePath();ctx.fillStyle=i===selected?'#fff6a988':'#e1fb6359';ctx.fill()
  ctx.strokeStyle='#956016';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#ffed84';ctx.lineWidth=3;ctx.stroke()
  ctx.fillStyle='#fff9ce';ctx.font='bold 25px Georgia';ctx.textAlign='center';ctx.fillText('+',x,y-6)
 })
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high'
 for(const o of objects){
  if(Math.abs(o.x-X)>W/2/z+o.w||Math.abs(o.y-Y)>H/2/z+o.w*1.5)continue
  sprite(o)
 }
 folk(-20,-49,'#197778','#743715')
 folk(-33,100,'#ae3024','#da3d2c')
 folk(29,129,'#389089','#edb13c')
 folk(1,202,'#5174a8','#89502d')
 folk(122,-64,'#428d56','#f3be52')
 if(selected>=0&&owned<0){ctx.globalAlpha=.77;sprite({t:1,x:plots[selected][0],y:plots[selected][1],w:84});ctx.globalAlpha=1}
}
function panel(){
 const btn=$('#action')
 const [title,desc,action]=focus?[focus.name,focus.desc,'К деревне']:owned>=0?
 ['Дом построен','Касайся зданий, чтобы узнать о них больше.','']:
 selected<0?['Где построить дом?','Коснись одного из трёх золотых участков.','']:
 [['На западной улице','На восточной улице','У колодца'][selected],'Можно выбрать другой участок до постройки.','Построить бесплатно']
 $('h1').textContent=title;$('p').textContent=desc;btn.hidden=!action;btn.textContent=action
 draw()
}
$('#action').onclick=()=>{
 if(focus){focus=null;panel();return}
 if(selected<0||owned>=0)return
 owned=selected;install();objects.sort((a,b)=>a.y-b.y)
 try{localStorage.setItem(key,String(owned));$('#save').textContent='Сохранено на этом устройстве'}catch{$('#save').textContent='Браузер заблокировал сохранение'}
 panel()
}
function tap(a,b){
 const x=X+(a-W/2)/z,y=Y+(b-H/2)/z
 focus=null
 if(owned<0){
  const i=plots.findIndex(([u,v])=>Math.abs(u-x)+2*Math.abs(v-y-14)<65)
  if(i>=0){selected=i;panel();return}
 }
 focus=objects.slice().reverse().find(o=>o.name&&Math.abs(x-o.x)<o.w*.46&&y<o.y&&y>o.y-o.w*.88)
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
 X+=a/z-u/next;Y+=b/z-v/next;z=next;draw()
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e);start=points.size===1?e:null
}
canvas.onpointermove=e=>{
 if(!points.has(e.pointerId))return
 if(start&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)>7)start=null
 const before=gesture();points.set(e.pointerId,e);move(before,gesture())
}
canvas.onpointerup=e=>{
 if(start&&points.size===1)tap(e.clientX,e.clientY)
 start=null;points.delete(e.pointerId)
}
canvas.onlostpointercapture=canvas.onpointercancel=e=>{points.delete(e.pointerId);start=null}
canvas.onwheel=e=>{e.preventDefault();const p=[e.clientX-W/2,e.clientY-H/2];move([...p,1],[...p,Math.exp(-e.deltaY*.002)])}
$('#plus').onclick=()=>{z*=1.28;draw()}
$('#minus').onclick=()=>{z/=1.28;draw()}
function center(){
 z=Math.min(W/370,H/670,1.6)
 X=0;Y=-27
 if(owned>=0){X=plots[owned][0];Y=plots[owned][1]-22}
 focus=null;panel()
}
$('#home').onclick=center
onresize=resize
atlas.onload=()=>{
 ground();objects.sort((a,b)=>a.y-b.y);resize();ready=true;center()
}
atlas.onerror=()=>{$('h1').textContent='Не удалось загрузить карту. Обнови страницу.'}
atlas.src='village.png'
// Handle touch directly so the first control tap after a pinch is not discarded.
$('nav').addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'&&e.target.matches('button')){
  e.preventDefault()
  e.target.onclick()
 }
})
$('nav').addEventListener('click',e=>{
 if(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)e.stopPropagation()
},true)
