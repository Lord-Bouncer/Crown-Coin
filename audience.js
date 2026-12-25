// The audience is drawn on a single 144 × 96 grid, including the scenery.
function drawAudience(canvas){
 const c=canvas.getContext('2d')
 const ink='#281a28',dark='#462231',wood='#783931',oak='#ab5737',light='#dd8848',
 gold='#ffc454',cream='#fff0bb',linen='#f9cb83',shade='#ce8559',
 teal='#176164',sea='#2e9190',red='#cb353c',wine='#84233c',rose='#ff6850',
 skin='#ffbd83',tan='#e78657',hair='#663030'
 const box=(color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 // Integer scanlines keep even the diagonals free of antialiasing.
 function poly(color,...p){
  const ys=p.filter((_,i)=>i%2)
  for(let y=Math.min(...ys);y<Math.max(...ys);y++){
   const cuts=[]
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a=p[i+1],b=p[j+1]
    if((a>y)!==(b>y))cuts.push(Math.round(p[i]+(y+.5-a)*(p[j]-p[i])/(b-a)))
   }
   cuts.sort((a,b)=>a-b)
   for(let i=0;i<cuts.length;i+=2)box(color,cuts[i],y,cuts[i+1]-cuts[i])
  }
 }
 function frame(x,y,w,h,fill,edge=ink){
  box(edge,x,y,w,h);box(fill,x+1,y+1,w-2,h-2)
 }
 box(dark,0,0,144,96)
 for(let i=0;i<15;i++){
  const x=i*10
  box(wood,x,0,9,80);box(oak,x,0,1,80);box(dark,x+6,i*13%31,1,19)
 }
 box(ink,0,4,144,6);box(dark,0,4,144,5);box(oak,0,5,144)
 // Village banner
 poly(ink,28,5,49,5,49,39,39,47,28,39)
 poly(teal,29,6,48,6,48,38,39,45,29,38)
 box(sea,30,7,1,31);box(sea,46,7,1,31)
 box(gold,38,16,1,19)
 for(let y=18;y<=28;y+=5){
  poly(gold,33,y,38,y+3,38,y+6,33,y+3)
  poly(gold,44,y,39,y+3,39,y+6,44,y+3)
 }
 poly(gold,38,11,40,15,38,19,36,15)
 box(light,26,4,25,2);box(gold,25,4,2,2);box(gold,50,4,2,2)
 // Hearth
 frame(-5,17,31,53,dark)
 for(let j=0;j<7;j++)for(let x=-j%2*8;x<24;x+=11){
  box('#81504b',x,18+6*j,10,5);box('#ad7054',x,18+6*j,10)
 }
 frame(-3,34,24,29,ink)
 frame(-3,27,31,6,wood);box(light,0,28,27)
 for(const x of [1,11,6]){
  const y=x===6?36:43
  poly(red,x-3,60,x-2,49,x+3,y,x+4,45,x+9,55,x+8,60)
  poly(gold,x,60,x+3,y+5,x+6,60)
  box(cream,x+2,55,2,4)
 }
 box(oak,0,61,24,2)
 // Open window, hills, village well
 frame(99,5,42,49,oak);frame(102,8,36,42,'#87dbe2')
 box(cream,108,16,9,2);box(cream,111,14,4,2);box(cream,127,12,10,2)
 poly('#438778',103,28,111,20,123,26,130,18,137,22,137,40,103,40)
 box('#adcf54',103,32,34,17)
 for(const x of [105,130]){
  box(cream,x,28,6,9);box(wood,x+2,33,2,4)
  poly(oak,x-2,30,x+3,24,x+9,30)
 }
 box(wood,114,31,2,11);box(wood,124,31,2,11)
 poly(dark,111,33,116,27,124,27,129,33)
 poly(light,113,31,117,27,123,27,126,31)
 frame(113,40,14,6,'#948278');box(linen,114,41,12)
 box(wood,119,33,1,5);box(oak,118,36,4,3)
 for(const x of [104,132]){
  box('#438778',x,37,4,3);box('#438778',x+2,35,3,4)
  box('#709938',x,37,3,2);box('#709938',x+1,36,2,1)
  box(cream,x+1,42);box(gold,x+3,45,2)
 }
 box('#709938',111,46,15,1);box(cream,115,41,4)
 box(wood,119,42,1,3);box(wood,124,42,1,3)
 box(light,102,9,1,40)
 frame(96,50,48,5,oak);box(light,97,51,46)
 // Pot of herbs on the sill.
 frame(129,45,9,6,oak);box(light,130,46,2,4);frame(128,43,11,3,light)
 for(const x of [126,130,134,137]){
  box('#235644',x,39,4,4);box('#579442',x+1,37,3,4)
  box('#adcf54',x+1,37,2)
 }
 box(rose,130,36,3,2);box(cream,136,35,2,3)
 // Red scarf, tied on one side
 poly(ink,84,38,99,31,103,34,101,43,96,44,102,55,94,53,85,44)
 poly(red,88,40,99,33,101,35,99,42,93,42,99,52,94,50)
 poly(ink,49,35,49,21,54,12,64,6,79,6,89,12,95,24,94,38,87,46,54,44)
 poly(wine,51,35,51,21,55,13,64,8,79,8,88,13,93,24,92,38,85,44,56,42)
 poly(red,53,25,55,15,65,8,79,8,88,14,93,27,91,36,83,22,66,17)
 poly(rose,56,17,65,9,79,9,86,14,77,12,66,12)
 for(const [x,y] of [[61,16],[70,14],[80,16],[87,21],[90,28]]){
  box(linen,x-1,y,3);box(linen,x,y-1,1,3)
 }
 // Blouse and waistcoat
 poly(ink,39,75,41,57,47,48,61,43,80,43,95,48,102,56,106,76)
 poly(shade,41,74,43,57,48,49,63,45,81,45,94,49,100,57,104,75)
 for(const x of [43,86]){
  box(linen,x,54,13,14);box(cream,x+3,51,9,12)
  box(red,x,60,13,1);box(red,x,65,13,1)
  for(let i=1;i<13;i+=4){box(red,x+i,62,2,2);box(red,x+i+1,61,1,4)}
 }
 poly(dark,53,49,63,45,80,45,91,49,88,73,55,73)
 poly(cream,62,46,81,46,75,65,68,65)
 box(teal,56,51,5,14);box(teal,82,50,5,15)
 box(gold,70,53,4,4);box(red,71,54,2,2)
 // Hair and face
 poly(ink,51,36,54,25,65,17,78,19,89,26,92,39,86,45,81,46,76,51,66,51,58,45,52,45)
 poly(hair,53,36,56,25,66,19,78,21,88,27,90,39,85,43,55,43)
 poly(tan,57,31,68,22,84,29,85,41,76,49,66,49,58,42)
 poly(skin,59,32,69,24,84,29,84,41,76,48,67,48,60,42)
 poly(hair,60,23,75,21,68,29,62,31,66,26,56,34)
 poly(oak,55,29,59,24,66,21,63,24)
 box(oak,86,29,1,6)
 box(hair,62,31,4);box(hair,76,30,4)
 for(const x of [64,77]){
  box(ink,x,34,2,5);box(hair,x,38,2,1);box(ink,x-1,34,1);box(cream,x,34)
  box('#f48565',x-2,40,5,2)
  box(wood,x-1,40);box(wood,x+2,39)
 }
 box(tan,70,39,2,1);box(wood,69,44,5);box(wood,74,43)
 box(gold,55,40,2,3)
 for(let j=0;j<4;j++){
  const x=53+j%2,y=43+j*5
  frame(x,y,7,6,hair);box(oak,x+1,y+1,3,2)
 }
 box(red,53,62,8,2)
 // Desk and petition
 box(ink,0,72,144,24);box(light,0,73,144)
 for(let y=74;y<96;y+=8){
  box(oak,0,y,144,7);box(wood,0,y+6,144)
  for(let i=0;i<6;i++)box(wood,(i*33+y*7)%144,y+i%4+1,9)
 }
 frame(46,66,52,27,dark);box(shade,47,67,50,24);box(cream,49,67,46,23)
 box(linen,50,69,44,1)
 for(const [x,y,w] of [[64,72,16],[55,76,14],[71,76,17],[55,79,25],[82,79,6],[55,82,19],[55,85,12]])box(shade,x,y,w)
 frame(79,82,9,7,wine);box(red,80,83,7,4);box(gold,83,84,1,3);box(gold,82,85,3)
 for(const x of [42,92]){
  frame(x,67,10,9,tan);box(skin,x+1,68,8,5);box(skin,x+2,73,6)
  box(tan,x+3,71,1,3);box(tan,x+6,71,1,3)
 }
 // Candle, feather and ink
 frame(12,83,16,4,dark);frame(16,69,8,15,linen);box(cream,17,69,4,12)
 poly(gold,17,67,17,63,21,56,23,65,21,68)
 box(cream,19,63,2,4)
 frame(115,79,13,9,ink);box(teal,117,80,6,2);box(sea,117,82,2,3)
 poly(linen,120,79,126,63,138,55,135,65,129,71,126,71,128,72,124,73,121,79)
 poly(cream,123,72,126,63,138,55)
}
