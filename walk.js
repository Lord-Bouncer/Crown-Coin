// Moving sprites live on a transparent layer. The terrain is redrawn only on map changes.
const layer=$('#walkers'),brush=layer.getContext('2d')
const houses=original.filter(o=>o.t===1)
function residentHome(i){
 if(i<3&&current.marta>=0)return plots[current.marta]
 const house=houses[villagers[i][1]]
 return [house.x,house.y]
}
const square=[0,-5],well=[36,95],gate=[0,136]
const paths=[
 [[-151,-81],square,[-36,50],[-36,94],gate,well,[36,53],square,[130,-70]],
 [[-146,68],square,[118,54]],
 [[0,-82],square,[35,31],[36,110],gate,[0,218]],
 [[-120,-65],square,[130,-70]],
 [[-36,91],gate,[36,100],[36,61],square,[-86,38]]
]
const walkFrames=villagers.map((v,i)=>[0,1,2].map(step=>{
 const pic=document.createElement('canvas')
 pic.width=18;pic.height=23
 const b=pic.getContext('2d')
 const colors={x:'#311d22',w:'#ffebbf',s:'#ffbe80',n:'#ce734a',b:'#804027',g:'#fdb342',
  h:i===13?'#ff771b':i===0?'#d43432':['#98522a','#6e3c2b','#dd913a','#473040'][i%4],
  c:cloth[i===13?2:i===0?1:i*3%4],d:['#0b514f','#721f32','#303863','#924623'][i===0?1:i*3%4]}
 const rows=[
 '      xxxxxx','    xxhhhhhhxx','   xhhhggghhhhx','  xhhghhhhhhhhhx','  xhhhhhhhhbbbhx',
 '  xhhhhbbbnsssbx','  xhhbbssnsssssx','  xhhbsssxsssxnsx','  xhbnsssxsssxnsx',
 '  xhbnssnnssssnnx','   xhbnnssssssnx','   xbbxxnnnnnxx','    xxccwwwwcx',
 '    xcwcwwwgcx','   xwwcccgccdcx','   xwwccccccdcx','   xsnxbbgbbdxx','    xxccccccdx',
 '     xdddddddx','     xxxxxxxx']
 rows.forEach((r,y)=>[...r].forEach((ch,x)=>{
  if(colors[ch]){b.fillStyle=colors[ch];b.fillRect(x,y+(step===1?0:1),1,1)}
 }))
 for(let side=0;side<2;side++){
  const x=6+side*5,dy=step===side*2?1:0
  b.fillStyle=colors.x;b.fillRect(x,20,3,3-dy);b.fillRect(x+1,21-dy,3,2)
  b.fillStyle=colors.b;b.fillRect(x+1,21-dy,2,1)
 }
 return pic
}))
function position(i,t){
 const path=paths[i%paths.length]
 const segments=path.length-1
 const progress=(t/(6800+(i%4)*950)+i*.73)%(2*segments)
 const dir=progress<segments?1:-1
 const f=dir===1?progress:2*segments-progress
 const k=Math.min(segments-1,Math.floor(f))
 const [x,y]=path[k],[u,v]=path[k+1]
 return {i,x:x+(u-x)*(f-k)+(i%3-1)*7,y:y+(v-y)*(f-k),flip:dir*(u-x)<0}
}
let visiblePeople=[]
function drawWalkers(){
 if(!ready||!current||!current.clock)return
 if(layer.width!==canvas.width||layer.height!==canvas.height){layer.width=canvas.width;layer.height=canvas.height}
 brush.resetTransform();brush.clearRect(0,0,layer.width,layer.height)
 brush.imageSmoothingEnabled=false
 const t=current.clock.elapsed+(document.hidden?0:Math.min(500,Math.max(0,Date.now()-current.clock.at))*current.clock.speed)
 const night=t%DAY<DAY/4||t%DAY>DAY*.86
 visiblePeople=[]
 for(let n=0;n<18;n++){
  const i=(n+13)%18
  if(i===2&&job(i)==='младенец')continue
  if(night&&![12,16,15,0,14,13].includes(i))continue
  const p=position(i,t)
  if((owned<0||visiting)&&plots.some(([x,y])=>Math.abs(p.x-x)+2*Math.abs(p.y-y-14)<76))continue
  if(objects.some(o=>o.name&&p.x>o.x-o.w*.33&&p.x<o.x+o.w*.33&&p.y<o.y-8&&p.y>o.y-o.w*.85))continue
  if(visiblePeople.some(q=>Math.abs(p.x-q.x)<16&&Math.abs(p.y-q.y)<18))continue
  visiblePeople.push(p)
 }
 for(const p of visiblePeople.sort((a,b)=>a.y-b.y)){
  const scale=z*dpr, size=villagers[p.i][4]!==undefined&&job(p.i)!=='взрослый'?.83:1.04
  const x=Math.round((W/2+(p.x-X)*z)*dpr),y=Math.round((H/2+(p.y-Y)*z)*dpr)
  brush.setTransform(scale*size*(p.flip?-1:1),0,0,scale*size,x,y)
  brush.fillStyle='#42220d60';brush.fillRect(-6,-2,13,3)
  brush.drawImage(walkFrames[p.i][[0,1,2,1][Math.floor(t/190+p.i)%4]],-9,-23)
 }
}
function personAt(x,y){
 let id=-1,best=Infinity
 for(const p of visiblePeople){
  const dist=Math.hypot(x-p.x,y-p.y+11)
  if(dist<Math.max(13,15/z)&&dist<best){best=dist;id=p.i}
 }
 return id
}
setInterval(()=>{if(running&&current.clock.speed&&screenBox.hidden&&!document.hidden)drawWalkers()},100)
