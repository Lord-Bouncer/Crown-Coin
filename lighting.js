// Window centres in the same bottom-centred coordinates as sprite(), at width 160.
const litWindows=[
 [[-8,-44]],[[-10,-44]],[[-15,-44],[35,-50]],[[24,-98],[-8,-41],[38,-46]],
 [[27,-92],[-16,-35],[36,-40]],[[26,-96],[-14,-42],[37,-47]],
 [[-30,-128],[-27,-88],[28,-83],[58,-87],[28,-37]],
 [[-31,-89],[18,-88],[45,-123],[45,-90],[38,-42],[16,-39]],
 [[-26,-85],[37,-84],[31,-33]],
 [[-32,-87],[-16,-39],[30,-45]], // original cottage
 [[-51,-45],[2,-43],[32,-38],[58,-50]], // council
 [[-20,-79],[-24,-46],[35,-54]] // clinic
]
const lampPosts=[
 [-116,-63],[116,-63],[-69,99],[70,99],
 [-20,166],[-22,229],[22,363],[-195,121],[195,121],
 [-211,-129],[245,-149],[-18,-247]
]
for(const y of [-420,-590])for(let x=-576;x<=576;x+=144)lampPosts.push([x,y+18])
let dayOnly=false,lastLight=-1
try{dayOnly=localStorage.getItem('ford.dayOnly')==='1'}catch{}
function lightLevel(){
 if(dayOnly||!current?.clock||owned<0||visiting||placing)return 0
 const hour=current.clock.elapsed%DAY*24/DAY
 return Math.round(24*clamp(Math.max((7-hour)/2.5,(hour-17)/3.5),0,1))
}
function lightPool(x,y,r,alpha){
 const light=ctx.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,'rgba(255,215,113,'+alpha+')')
 light.addColorStop(.4,'rgba(255,156,52,'+alpha*.53+')')
 light.addColorStop(1,'rgba(255,120,23,0)')
 ctx.fillStyle=light;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function streetLamp(x,y,dark){
 ctx.save();ctx.translate(x,y)
 ctx.fillStyle='#27192666';ctx.fillRect(-6,-2,13,3)
 ctx.fillStyle='#302033';ctx.fillRect(-2,-24,4,24);ctx.fillRect(-4,-4,8,4)
 ctx.fillStyle='#ad6a36';ctx.fillRect(-1,-18,1,16);ctx.fillRect(-3,-4,6,1)
 ctx.fillStyle='#27192c';ctx.fillRect(-5,-28,10,11);ctx.fillRect(-6,-29,12,2)
 ctx.fillRect(-4,-31,8,2);ctx.fillRect(-2,-33,4,2)
 ctx.fillStyle='#e6933c';ctx.fillRect(-3,-30,6,1);ctx.fillRect(-3,-26,6,7)
 ctx.fillStyle=dark>.4?'#fff7b2':'#a88250';ctx.fillRect(-2,-25,4,5)
 ctx.restore()
}
function drawLighting(){
 lastLight=lightLevel()
 const dark=lastLight/24,lamps=town().district?.paving===2&&!placing
 if(!dark&&!lamps)return
 const near=(x,y)=>Math.abs(x-X)<(W/2+pad)/z+90&&Math.abs(y-Y)<(H/2+pad)/z+170
 ctx.save()
 if(lamps)for(const [x,y] of lampPosts)if(near(x,y))streetLamp(x,y,dark)
 if(dark){
  const dusk=Math.sin(Math.PI*dark)
  ctx.globalCompositeOperation='multiply'
  ctx.globalAlpha=dark
  ctx.fillStyle='#6383c4';ctx.fillRect(-800,-800,1600,1600)
  ctx.globalCompositeOperation='source-over'
  ctx.globalAlpha=.22*dark;ctx.fillStyle='#18215b';ctx.fillRect(-800,-800,1600,1600)
  ctx.globalAlpha=.17*dusk;ctx.fillStyle='#ff8835';ctx.fillRect(-800,-800,1600,1600)
  ctx.globalAlpha=dark;ctx.globalCompositeOperation='screen'
  for(const o of objects){
   if(o.building||!near(o.x,o.y)||![0,1,10,11].includes(o.t)||o.name==='Старый дом Фэрроу')continue
   const art=o.t===0?10:o.t===10?11:o.t===11?(services[o.civil]??privateSite).art:o.facade??9
   for(const [a,b] of litWindows[art])lightPool(o.x+a*o.w/160,o.y+b*o.w/160,o.w*.15,.83)
   lightPool(o.x-9,o.y-3,32,.26)
  }
  if(town().trail)for(const y of [216,360])for(const x of [-23,23]){
   lightPool(x,y-17,28,.76);lightPool(x,y-17,12,1)
   ctx.fillStyle="#fff6ad";ctx.fillRect(x-1,y-20,3,6)
  }
  if(lamps)for(const [x,y] of lampPosts)if(near(x,y)){
   lightPool(x,y,41,.49);lightPool(x,y-23,17,.88)
   ctx.fillStyle='#ffed9c';ctx.fillRect(x-2,y-25,4,5)
  }
 }
 ctx.restore()
}
function lightingOption(){
 const b=button(dayOnly?'Освещение · всегда день':'Освещение · по часам',()=>{
  dayOnly=!dayOnly
  try{localStorage.setItem('ford.dayOnly',dayOnly?'1':'0')}catch{}
  draw();settings()
 })
 b.setAttribute('aria-pressed',String(dayOnly))
}
