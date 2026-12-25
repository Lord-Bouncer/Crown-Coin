// Each symbol describes one pixel. Render at an integer pixel grid in the source.
const palette={
 k:'#260f12',b:'#683019',c:'#9e4b20',d:'#d37a2c',e:'#ffae37',
 f:'#ffda56',g:'#fff6ac',w:'#fffde6',s:'#ffca90',t:'#d98757',
 r:'#9a3330',a:'#ed5141',h:'#462034',l:'#3e99ad',m:'#79e2cd',n:'#18536b'
}
const purse=[
'     kkk  kkkk',
'    kdfekkeffdk',
'    kcdefdefdck',
'     kcdecedck',
'      kbbbcbk',
'     kgffefgek',
'     kbccbbbdkk',
'    kdeedcdcbkek',
'   kdefddcddcbkek',
'  kdefeddddddcbkk',
'  kefeddddkkkcbk',
' kdeedddkkgffekbk',
' kefdcckggfffedkbk',
' keddcckgfewfedkbk',
' kddccbkffggfedkbk',
' kdccbbkefeffedkbk',
'  kccbbbkkeddkkbk',
'   kkbbbbbkkkbbk',
'     kkkkkkkkkk']
const chest=[
'   kkkkkkkkkkkk',
'  kfggeddddfgffkk',
' kfggecccccgeefdek',
' kgfebdddddfedccdk',
' kfdebccbccfdcbcbdk',
' kfdebccbccfdbbccdk',
' kgfffggggggfeeeedk',
' kdbbbbkkkbbbbbbbck',
' kgecdkgfgkdgecbbdk',
' kfecckfkkkdfecbbdk',
' kfedckfdfkcfecbbdk',
' kfebbbkkkbbfdbbbdk',
' kgffeeeeefffeeedck',
'  kddccccccddcccbk',
'   kkkkkkkkkkkkkk']
const villager=[
'   kkkkk',
'  kddccbk',
' kdedccbbk',
' kccbtctbk',
' kbbssssbk',
' ktssksksk',
'  ktsssstk',
'  kbtstbk',
' klmwwwmlk',
' klmlwlllk',
' knlnllnlk',
'  kkkkkkk']
function person(colors){
 return villager.map(row=>row.replace(/[a-z]/g,p=>colors[p]||p))
}
function icon(id,width,height,layers){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height
 const ctx=canvas.getContext('2d')
 for(const [sprite,x,y] of layers){
  sprite.forEach((row,j)=>[...row].forEach((p,i)=>{
   if(palette[p]){ctx.fillStyle=palette[p];ctx.fillRect(x+i,y+j,1,1)}
  }))
 }
 document.getElementById(id).append(canvas)
}
icon('purse',20,20,[[purse,0,0]])
icon('chest',21,19,[[chest,0,2]])
icon('people',24,19,[
 [person({d:'f',c:'e',b:'c',l:'a',n:'r',m:'s'}),0,1],
 [person({c:'r',d:'a',b:'h',l:'d',m:'f',n:'c'}),14,1],
 [person({d:'c',c:'b',b:'h'}),7,6]
])
