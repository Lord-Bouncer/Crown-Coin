// Rebuild the static landscape only on crossing a season boundary or loading another season.
let paintedSeason=-1
const groundColors=[
 ['#95bb4a','#5e932221','#ffe14227','#426e2044','#e5e94966','#527c25','#fff5bf'],
 ['#79aa42','#34722930','#d7ec6030','#25572044','#dfeb5855','#375923','#ffdb51'],
 ['#c5a14d','#88602630','#ffcf4330','#763b2244','#ffd45d77','#9c4920','#ec7621'],
 ['#dfedf1','#708fb42d','#ffffff61','#7593b436','#fffffff0','#9cb0c3','#ffffff']
]
function seasonLandscape(){
 const season=typeof current!=='undefined'&&current?.clock?Math.floor(daysDone(current.clock)/90)%4:0
 if(season===paintedSeason)return
 const old=seed
 seed=landSeed
 paintedSeason=season
 prepareForest()
 ground()
 seed=old
}
// Palette mapping is limited to foliage. Keep the bark, ground shadows and transparent edges.
function foliage(pen,w,h,type){
 if(paintedSeason<2||paintedSeason===2&&type===7)return
 const data=pen.getImageData(0,0,w,h),rgba=data.data
 for(let k=0;k<rgba.length;k+=4){
  const r=rgba[k],g=rgba[k+1],b=rgba[k+2]
  if(rgba[k+3]<120||g<r*.93||g<b*1.12||g<24)continue
  if(paintedSeason===2){
   rgba[k]=Math.min(255,g*1.4+16)
   rgba[k+1]=g*.78
   rgba[k+2]=g*.13
  }else{
   const snow=Math.min(1,Math.max(0,(g-60)/85))
   rgba[k]=g*.38+snow*167
   rgba[k+1]=g*.68+snow*125
   rgba[k+2]=g*.8+snow*129
  }
 }
 pen.putImageData(data,0,0)
}
const caps=new Map()
function frostCap(c,source,sx,sy,sw,sh,x,y,w,h){
 const id=[source===atlas?'atlas':'home',sx,sy,sw,sh].join('/')
 if(!caps.has(id)){
  const tile=document.createElement('canvas'),pw=tile.width=128,ph=tile.height=Math.round(128*sh/sw)
  const pen=tile.getContext('2d')
  pen.drawImage(source,sx,sy,sw,sh,0,0,pw,ph)
  const pixels=pen.getImageData(0,0,pw,ph).data
  pen.clearRect(0,0,pw,ph)
  for(let i=1;i<pw-1;i++){
   let row=0
   while(row<ph*.57&&pixels[(row*pw+i)*4+3]<195)row++
   if(row>=ph*.57)continue
   const depth=3+Math.floor(Math.sin(i*.27)*1.3+Math.sin(i*.73))
   pen.fillStyle='#7798bb';pen.fillRect(i,row+depth,1,2)
   pen.fillStyle='#c2dfef';pen.fillRect(i,row,1,depth+1)
   pen.fillStyle='#fffdfa';pen.fillRect(i,Math.max(0,row-1),1,depth)
  }
  caps.set(id,tile)
 }
 c.drawImage(caps.get(id),x-w/2,y-h,w,h)
}
let winterWheat
function fieldTexture(){
 if(paintedSeason!==3)return wheat
 if(winterWheat)return winterWheat
 const tile=document.createElement('canvas'),pen=tile.getContext('2d')
 tile.width=512;tile.height=256
 pen.drawImage(wheat,0,0,512,256)
 const frame=pen.getImageData(0,0,512,256),data=frame.data
 for(let k=0;k<data.length;k+=4){
  const r=data[k],g=data[k+1]
  if(!data[k+3])continue
  const frost=Math.min(1,Math.max(0,(g-76)/92))
  data[k]=r*(1-frost)*.67+frost*240
  data[k+1]=g*(1-frost)*.85+frost*247
  data[k+2]=data[k+2]+(255-data[k+2])*frost
 }
 pen.putImageData(frame,0,0)
 winterWheat=tile
 return tile
}
