// Named junctions are shared by the road painter and all walking routes.
const junctions={
 u:[-245,-128],v:[-245,-264],w:[0,-264],x:[0,-420],y:[0,-590],z:[-740,-420],I:[740,-420],J:[-740,-590],K:[740,-590],
 W:[-800,-405],L:[-166,-88],N:[0,-81],R:[166,-88],E:[800,-405],
 l:[-144,18],r:[144,18],a:[-72,39],b:[72,39],
 c:[-45,66],d:[45,66],f:[-45,105],g:[45,105],G:[0,139],
 A:[-211,105],B:[211,105],H:[-800,395],F:[284,126],
 S:[0,215],T:[0,800],M:[-216,162],U:[-268,210],V:[-268,267],
 C:[0,-47],i:[-42,-22],j:[42,-22],k:[-45,30],m:[45,30]
}
const roadLines=['WLNRE','LlacfGgdbrR','HAf','gBF','GST','AMUV','NC','Cikc','Cjmd','ak','mb','Luvwxy','zxI','JyK']
const roads=roadLines.map(line=>Array.from(line,id=>junctions[id]))
function trail(line){
 const pts=Array.from(line,id=>junctions[id])
 let length=0
 const pieces=pts.slice(1).map(([u,v],k)=>{
  const [x,y]=pts[k],dx=u-x,dy=v-y,len=Math.hypot(dx,dy)
  length+=len
  return {x,y,dx:dx/len,dy:dy/len,start:length-len,end:length}
 })
 return {length,pieces}
}
function along(route,distance){
 const phase=distance%(route.length*2),dir=phase<route.length?1:-1
 const s=dir===1?phase:2*route.length-phase
 const p=route.pieces.find(p=>p.end>=s)||route.pieces.at(-1)
 return {x:p.x+p.dx*(s-p.start),y:p.y+p.dy*(s-p.start),dx:p.dx*dir,dy:p.dy*dir}
}

const itineraries=[
 'LlakiCjmdgG','LNRE','Cikac','VUMAfGgdbrR','RrbmdgGS','zxwvuLlakcfG',
 'AfcakiCNR','WLlacfG','akiCjmd','LNCjmbrR',
 'AfckiCN','RrbdgBF','WLNRrbdgG','LlacfGS',
 'JyxwvuLlacfGgd','FBgdmjC','HAfGS','ERrbdgGfcak','IxwvuLN','KyJ','WLNR','WLlakiC','zxwvuLlacfGS'
]
const walks=itineraries.map(trail)
const crossings=itineraries.map((path,i)=>[13,16].includes(i)?trail(path+'T'):walks[i])
function position(i,t,repaired){
 const route=(repaired?crossings:walks)[i],speed=16+i%5*1.4
 const p=along(route,t*speed/1000+walks[i].length*((i*.618+.16)%1))
 return {...p,i,x:p.x+(i%3-1)*4,y:p.y+(i%2?2:-2)}
}
if(typeof module!=='undefined')module.exports={junctions,roadLines,trail,along,itineraries,position}
