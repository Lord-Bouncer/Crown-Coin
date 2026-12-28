// Moving sprites live on a transparent layer. The terrain is redrawn only on map changes.
const layer=$('#walkers'),brush=layer.getContext('2d')
const houses=original.filter(o=>o.t===1)
function residentHome(i){
 const a=tenancy(town(),villagers[i][1]);if(a)return sitePoint(a)
 if(i<3&&current.marta>=0&&!town().moveIn)return plots[current.marta]
 if(i>=18)return northLots[town().growth.lots[villagers[i][1]-5]]
 const house=houses[villagers[i][1]]
 return [house.x,house.y]
}
// Hair, clothes and headwear follow the resident, including on the return trip.
const looks=[
 ['#b73729','#227763','scarf'],['#7c4225','#835126','cap'],['#c58536','#ba5764','braid'],
 ['#493036','#376638','beard'],['#653723','#4468a4','bun'],['#894620','#bf6928','cap'],
 ['#e2983f','#b83c28','straw'],['#542e22','#275568','beard'],['#563225','#7b4a9b','braid'],
 ['#83482b','#517732','scarf'],['#442d33','#86402b','beard'],['#a95524','#307872','bun'],
 ['#677387','#863237','helm'],['#ed5814','#3e60a1','tuft'],['#874328','#235958','cap'],
 ['#c37933','#b25444','braid'],['#637487','#295484','helm'],['#4d2e25','#85427d','bun'],
 ['#cb7836','#476d47','braid'],['#532d22','#c8872a','straw'],['#433026','#295348','beard'],
 ['#9a5529','#9b3755','bun'],['#f5bb64','#4d5598','cap']
]
function tint(hex,n){
 return 'rgb('+hex.slice(1).match(/../g).map(k=>Math.round(parseInt(k,16)*n)).join(',')+')'
}
function figure([hair,coat,kind],dir,step){
 const pic=document.createElement('canvas')
 pic.width=22;pic.height=30
 const b=pic.getContext('2d'),side=dir===1,back=dir===2
 const ink='#321c26',skin='#ffca8d',tan='#da8050',gold='#ffd276',white='#ffedc8'
 const dark=tint(coat,.6),shade=tint(hair,.63),shine=tint(hair,1.42)
 function box(x,y,w,h,c){b.fillStyle=c;b.fillRect(x,y,w,h)}
 function block(x,y,w,h,c){
  box(x-1,y,w+2,h,ink);box(x,y-1,w,h+2,ink);box(x,y,w,h,c)
 }
 const swing=[-1,0,1,0][step]
 for(const sign of [-1,1]){
  const x=9+sign*(side?3*swing:2),y=26-(swing===sign?2:0)
  block(x,y-4,3,5,'#533337');box(x,y-1,side?4:3,1,'#b76832')
 }
 b.translate(0,swing?0:1)
 block(6,15,10,8,dark);box(7,16,8,7,coat)
 box(6,20,10,2,'#63362a');box(11,20,2,2,gold)
 if(!back){box(10,15,4,2,white);box(11,17,2,2,gold)}
 if(['scarf','braid','straw','bun'].includes(kind)){
  block(5,22,12,2,coat);box(7,23,9,1,white)
 }
 for(const sign of [-1,1]){
  if(side&&sign===1)continue
  const x=side?9+swing*3:sign===1?16:3,y=16+(side?0:sign*swing)
  block(x,y,3,5,coat);box(x,y,2,2,tint(coat,1.35));box(x,y+3,3,1,white);box(x,y+4,3,1,skin)
 }
 block(5,5,12,9,shade);block(7,4,8,11,shade)
 if(!back){
  const x=side?10:6
  box(x,8,17-x,5,tan);box(x+1,9,16-x,5,skin);box(x+2,14,14-x,1,tan)
  if(side)box(17,11,1,2,skin)
  for(const eye of side?[14]:[8,14]){
   box(eye,10,2,3,ink);box(eye,10,1,1,white);box(eye-1,13,2,1,'#f39868')
  }
  if(kind==='beard'){box(x,13,16-x,2,hair);box(x+2,15,13-x,2,shade);box(12,13,2,1,tan)}
 }
 box(5,6,12,3,hair);box(7,4,8,3,hair);box(6,7,side?4:1,4,hair)
 box(7,5,5,1,shine);box(6,6,2,1,shine);box(10,8,2,2,hair)
 if(back)box(6,9,10,4,hair)
 if(kind==='tuft'){block(8,3,3,2,hair);box(7,2,2,2,shine);box(13,4,3,2,shine)}
 if(kind==='bun')block(6,1,6,3,hair)
 if(kind==='braid'||kind==='scarf'||kind==='straw'){
  for(let n=0;n<3;n++)block(4+n%2,12+n*2,2,2,hair)
  box(4,17,2,2,gold)
 }
 if(['helm','straw','cap','scarf'].includes(kind)){
  const hue=kind==='straw'?'#edaa3e':kind==='cap'?coat:hair
  block(6,4,10,3,hue);box(8,3,6,2,hue);box(7,5,5,1,tint(hue,1.55))
  if(kind==='straw'){box(5,6,12,2,'#a63720');block(2,8,18,1,gold)}
  else {box(5,7,12,1,kind==='helm'?'#dce4ec':tint(hue,.68));box(11,6,2,2,gold)}
 }
 return pic
}
const walkFrames=looks.map(style=>[0,1,2].map(dir=>[0,1,2,3].map(step=>figure(style,dir,step))))
let visiblePeople=[]
function drawWalkers(reset=false){
 // Both canvases move together. Animate in the cached camera coordinates.
 const X=baseX,Y=baseY,z=baseZoom,W=innerWidth+2*pad,H=innerHeight+2*pad
 if(!ready||!current||!current.clock)return

 brush.resetTransform()
 if(reset)brush.clearRect(0,0,layer.width,layer.height)
 else for(const p of visiblePeople){
  // The horse extends forward, and the vertical wagon straddles its anchor.
  const unit=z*dpr,half=p.cart?34:12,top=p.cart?40:31,bottom=p.cart?18:3
  brush.clearRect((W/2+(p.x-X)*z)*dpr-half*unit-2,(H/2+(p.y-Y)*z)*dpr-top*unit-2,2*half*unit+4,(top+bottom)*unit+4)
 }
 brush.imageSmoothingEnabled=false
 const t=current.clock.elapsed+(document.hidden?0:Math.min(500,Math.max(0,Date.now()-current.clock.at))*current.clock.speed)
 const night=t%DAY<DAY/4||t%DAY>DAY*.86
 visiblePeople=[]
 const cart=cartAt(town(),Math.min(t,(daysDone(current.clock)+1)*DAY-.01))
 if(cart&&Math.abs(cart.x-X)<W/2/z+40&&Math.abs(cart.y-Y)<H/2/z+50)visiblePeople.push(cart)
 for(let n=0;n<population(town());n++){
  const i=(n+13)%population(town())
  if(patient(town(),i))continue
  if(i===2&&job(i)==='младенец')continue
  if(night&&![12,16,15,0,14,13].includes(i))continue
  const p=position(i,t,town().bridge===1)
  if((owned<0||visiting)&&plots.some(([x,y])=>Math.abs(p.x-x)+2*Math.abs(p.y-y-14)<76))continue
  if(Math.abs(p.x-X)>W/2/z+20||Math.abs(p.y-Y)>H/2/z+35)continue
  visiblePeople.push(p)
 }
 for(const p of visiblePeople.sort((a,b)=>a.y-b.y)){
  const scale=z*dpr, size=!p.cart&&villagers[p.i][4]!==undefined&&job(p.i)!=='взрослый'?.78:.97
  const x=Math.round((W/2+(p.x-X)*z)*dpr),y=Math.round((H/2+(p.y-Y)*z)*dpr)
  brush.setTransform(scale*size*(p.dx<0?-1:1),0,0,scale*size,x,y)
  if(p.cart)drawCart(p)
  else{
   brush.fillStyle='#42220d60';brush.fillRect(-6,-2,13,3)
   const dir=p.dy<-.6?2:Math.abs(p.dx)>.85?1:0
   brush.drawImage(walkFrames[p.i][dir][Math.floor(t/145+p.i)%4],-11,-30)
  }
  // Remove only pixels covered by foreground scenery. Later walkers are nearer.
  brush.setTransform(scale,0,0,scale,Math.round((W/2-X*z)*dpr),Math.round((H/2-Y*z)*dpr))
  brush.globalCompositeOperation='destination-out'
  for(const o of objects){
   if(o.y<=p.y||o.y>p.y+o.w*1.24||Math.abs(o.x-p.x)>o.w*.5+(p.cart?34:12))continue
   sprite(o,true,brush)
  }
  brush.globalCompositeOperation='source-over'
 }
}
function personAt(x,y){
 let id=-1,best=Infinity
 for(const p of visiblePeople){
  if(p.cart)continue
  const dist=Math.hypot(x-p.x,y-p.y+13)
  if(dist<Math.max(13,15/z)&&dist<best){
   if(objects.some(o=>o.y>p.y&&Math.abs(o.x-x)<o.w*.38&&y<o.y-4&&y>o.y-o.w*.73))continue
   best=dist;id=p.i
  }
 }
 return id
}
setInterval(()=>{if(running&&current.clock.speed&&screenBox.hidden&&!document.hidden)drawWalkers()},55)
