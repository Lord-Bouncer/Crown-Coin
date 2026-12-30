// Fixed points are shared by the painted roads, map controls and moving marker.
const regionPaths=[
 [[137,121],[113,121],[93,101],[93,77],[72,56],[50,56]],
 [[137,121],[171,121],[186,136],[186,176],[200,190],[254,190]],
 [[137,121],[137,86],[169,54],[198,54],[213,39],[230,39]]
]
function mapPoint(path,progress){
 const lengths=path.slice(1).map(([x,y],i)=>Math.hypot(x-path[i][0],y-path[i][1]))
 let distance=progress*lengths.reduce((a,b)=>a+b,0)
 for(let i=0;i<lengths.length;i++){
  if(distance<=lengths[i])return path[i].map((x,j)=>x+(path[i+1][j]-x)*distance/lengths[i])
  distance-=lengths[i]
 }
 return path.at(-1)
}
function paintRegion(canvas,open){
 const c=canvas.getContext('2d')
 let seed=127
 const random=n=>{seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 const ink='#382b28',sun='#ffce62',pine='#255243'
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
 const band=x=>156+7*Math.sin(x/32)+3*Math.cos(x/12)
 rect(0,0,320,236,'#93b158')
 for(let i=0;i<6500;i++)rect(random(320),random(236),random(5)+1,random(3)+1,['#96b65b','#85a950','#a4bc63','#a1b85d'][i%4])
 // Wheat and ploughed fields.
 for(const [x,y] of [[15,96],[37,96],[60,96],[115,68],[138,66],[204,104],[226,104],[67,178],[88,178],[134,197]]){
  rect(x,y,20,13,'#96713b')
  rect(x+1,y+1,18,11,sun)
  for(let k=0;k<8;k++)rect(x+2+k*2,y+2,1,random(3)+8,'#cd8434')
 }
 for(let x=0;x<320;x++){
  const y=band(x)
  for(const [r,color] of [[10,'#698244'],[8,'#d7c37a'],[6,'#468690'],[5,'#58b1ba'],[3,'#37899f']])rect(x,y-r,1,2*r+1,color)
  if(random(5)===0)rect(x-3,y+random(9)-4,4,1,'#a1e1d3')
 }
 function mountain(x,y,h){
  for(let i=0;i<h;i++){
   const w=Math.floor(i*.81)
   rect(x-w,y-h+i,w*2+1,1,'#53463a')
   if(w>1){
    const snow=i<h*.27+Math.sin(i)*1.8
    rect(x-w+1,y-h+i,w,1,snow?'#fff5ce':'#c3a074')
    rect(x+1,y-h+i,w-1,1,snow?'#d9d4b8':'#876955')
    if(!snow&&i%3)rect(x-w+3,y-h+i,Math.floor(w*.4),1,'#a68766')
   }
  }
 }
 for(const [x,y,h] of [[107,25,42],[125,26,32],[85,32,27],[292,48,57],[265,40,33],[317,54,47],[279,65,41],[287,187,36],[309,205,60],[267,190,27],[20,234,50],[48,235,34]])mountain(x,y,h)
 function tree(x,y){
  const h=7+random(6)
  rect(x-4,y-1,9,2,'#5c7935');rect(x-1,y-h,3,h,'#684632')
  for(let i=1;i<h;i++){
   const w=Math.floor(i*.48)
   rect(x-w,y-h+i-2,w*2+1,1,pine)
   rect(x-w,y-h+i-2,w,1,i%4?'#528340':'#38663b')
  }
 }
 for(const [x,y,w,h] of [[0,0,58,42],[0,38,25,54],[9,115,66,21],[149,14,42,21],[246,82,74,45],[8,177,49,21],[97,208,69,32],[211,207,80,40],[162,85,54,20],[0,208,83,40]]){
  for(let i=0;i<42;i++)tree(x+random(w),y+i*h/42)
 }
 for(const path of regionPaths){
  for(const [width,color] of [[7,'#897240'],[5,'#e5bd75'],[2,'#f9d689']]){
   for(let i=0;i<=200;i++){
    const [x,y]=mapPoint(path,i/200)
    if(Math.abs(y-band(x))>8)rect(x-width/2,y-width/2,width,width,color)
   }
  }
 }
 for(let y=141;y<166;y+=3){
  if(!open&&y>146&&y<160)continue
  rect(180,y,13,3,ink);rect(181,y,11,2,'#dc914b')
 }
 for(const x of [180,191])for(const y of [140,162])rect(x,y,2,4,ink)
 function cottage(x,y,color){
  rect(x-7,y,16,2,'#6e7638');rect(x-6,y-9,13,10,ink)
  rect(x-5,y-8,11,8,'#ffe0a2');rect(x-2,y-5,4,6,'#733c2a')
  rect(x+3,y-6,2,3,'#38636c');rect(x-4,y-5,1,5,'#ac6638')
  rect(x-4,y-15,2,6,ink)
  for(let i=0;i<8;i++){
   rect(x-i-1,y-15+i,i*2+3,1,ink)
   if(i>0)rect(x-i,y-15+i,i*2+1,1,color)
   rect(x-i,y-15+i,1,1,sun)
  }
 }
 for(const [x,y,color] of [[50,56,'#ac452d'],[137,121,'#e05b28'],[254,190,'#486679']]){
  cottage(x-8,y-7,color);cottage(x+6,y-8,color);cottage(x,y,color)
 }
 rect(214,24,33,13,ink);rect(215,25,31,11,'#cc9d77')
 for(const x of [215,226,237]){
  const y=x===226?12:19
  rect(x,y,10,39-y,ink);rect(x+1,y+1,8,37-y,'#f1cc98')
  for(let j=0;j<3;j++)rect(x+j*4,y-3,2,3,ink)
  rect(x+3,y+4,3,4,'#463042')
 }
 rect(227,31,7,8,ink);rect(230,2,1,10,ink);rect(231,2,9,5,'#c53726')
}
function regionView(back=heroView){
 const v=town(),again=()=>regionView(back),open=v.bridge===1
 boxMenu('Карта края',saveName(current),'bridge',back)
 if(current.arms!==undefined)$('.mast .stamp').replaceWith(armsIcon(current.arms))
 const article=$('article')
 article.classList.add('regionPage')
 article.refresh=again
 const map=lineText('','regionMap')
 const canvas=document.createElement('canvas')
 canvas.width=320;canvas.height=236
 map.append(canvas);paintRegion(canvas,open)
 function place(name,x,y,width,action){
  const b=button(name,action,'regionPlace',map)
  Object.assign(b.style,{left:(100*x/320)+'%',top:(100*(y-23)/236)+'%',width:(100*width/320)+'%'})
 }
 place('Листвейл',50,56,86,()=>marketView(false,again))
 place('Замок',230,39,76,()=>commissionView(again))
 place('Домой',137,121,76,()=>{leaveTown();center()})
 place('Каменный Лог',254,190,126,()=>open?marketView(true,again):project('bridge'))
 const badge=lineText('','mapCart',map)
 badge.setAttribute('aria-hidden','true')
 const p=cartAt(v,current.clock.elapsed)
 if(p){
  const label=lineText('','band')
  article.updateCart=()=>{
   const cart=cartAt(v,current.clock.elapsed)
   if(!cart)return
   const progress=cart.progress<.5?cart.progress*2:2-2*cart.progress
   const [x,y]=mapPoint(regionPaths[+cart.east],progress)
   badge.style.left=(x*100/320)+'%';badge.style.top=(y*100/236)+'%'
   label.textContent=(cart.progress<.5?'Караван в пути':'Возвращение')+' · '+Math.floor(cart.progress*100)+'%'
  }
  article.updateCart()
  actionRow('sack',p.east?'Каменный Лог':'Листвейл','Открыть груз и найти повозку',()=>caravanView(again))
 }else{
  badge.hidden=true
  lineText('Нажми на название, чтобы открыть рынок, проверить заказ короны или вернуться домой.','hint')
 }
 actionRow('bridge',open?'Переправа открыта':'Переправа закрыта',open?'Дозор, караван и торговля':'Для дороги на восток почини мост',()=>open?crossingView(again):project('bridge'))
 button('Найти в деревне',()=>placesView(again))
 button('Вернуться в деревню',leaveTown,'plain')
 const info=lineText('','regionInfo')
 while(map.nextElementSibling!==info)info.append(map.nextElementSibling)
}
