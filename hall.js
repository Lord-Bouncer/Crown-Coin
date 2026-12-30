// A miniature cutaway of the player's reception room, shared by all pending cases.
function hallStage(){
 return current.clock.independent?4:manorPrimary(town())?3:current.clock.titled?2:
  Math.min(2,town().founder?.completed.length??0)
}
function receptionHall(canvas){
 const stage=hallStage(),night=lightLevel()>=12
 const key=[stage,night,current.arms,current.clock.titled].join('/')
 if(canvas.dataset.key===key)return
 canvas.dataset.key=key
 const room=['Хижина','Общинный дом','Ратуша','Усадьба','Тронный зал'][stage]
 canvas.dataset.room=room
 canvas.setAttribute('aria-label',room+' · приём жителей')
 canvas.width=160;canvas.height=46
 const c=canvas.getContext('2d')
 c.imageSmoothingEnabled=false
 const ink='#241622',dark='#492431',wood='#87422b',oak='#b55f32',sun='#ef9a4f',gold='#ffd164',paper='#ffebae'
 const fill=(color,x,y,w=1,h=1)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const frame=(color,x,y,w,h)=>{fill(ink,x,y,w,h);fill(color,x+1,y+1,w-2,h-2)}
 const stone=stage>=2,trim=stage>=3?gold:oak
 fill(ink,0,0,160,46)
 for(let row=0;row<7;row++)for(let x=-(row%2)*9;x<160;x+=18){
  const y=row*6
  fill(stone?['#575265','#686174','#726a70'][(x+row+27)%3]:row%2?wood:'#75392c',x,y,17,5)
  fill(stone?'#958489':oak,x,y,17)
  fill('#26182457',x+2,y+3,4)
 }
 for(const x of [0,41,113,154]){
  frame(wood,x,-2,6,42);fill(trim,x+1,0,1,39)
  for(const y of [2,31]){frame(trim,x-1,y,8,4);fill(gold,x,y+1,4)}
 }
 // Arched window and a ridge of roofs beyond the village.
 frame(wood,9,4,29,30)
 const sky=night?'#26365b':'#73cfdf'
 fill(sky,11,7,25,24);fill(sky,14,5,19,3);fill(sky,18,3,11,2)
 fill(night?'#ffebc1':'#fff4bf',26,8,5,5)
 if(night)fill(sky,28,7,4,4)
 for(let i=0;i<12;i++)fill(paper,12+(i*7)%23,8+(i*3)%11,night?1:3)
 for(let x=11;x<=35;x++){
  const y=Math.round(18+3*Math.sin(x/4))
  fill(night?'#29354a':'#397c69',x,y,1,32-y)
 }
 for(const x of [16,26,31]){
  fill(night?dark:'#ffca80',x-3,24,7,7)
  fill(night?gold:wood,x-1,26,2,3)
  for(let i=0;i<5;i++)fill(night?ink:'#a33628',x-i,20+i,i*2+1)
 }
 fill(dark,11,16,25,2);fill(ink,22,4,2,28);fill(trim,22,5,1,26)
 frame(oak,7,31,33,4);fill(sun,8,32,31)
 // Bookcase and ledgers.
 frame(wood,122,4,29,30)
 for(let r=0;r<3;r++){
  const y=13+r*9
  fill(ink,124,y-7,25,7)
  for(let i=0;i<8;i++){
   const h=3+(i*3+r)%5,x=125+i*3
   if(i+r>4+stage)continue
   fill(['#247565','#bb4132','#cc8739','#576596'][(r+i)%4],x,y-h,2,h)
   fill(gold,x,y-h+1,2)
  }
  fill(trim,123,y,27)
 }
 // Drapes, standard and carved chair.
 if(stage>=1)for(const x of [48,101]){
  fill(ink,x,0,11,30);fill(stage===4?'#a22240':'#18514e',x+1,0,9,29)
  fill(stage===4?'#da4943':'#28786b',x+3,0,2,29)
  fill(trim,x+1,26,9,2)
 }
 paintArms(c,current.arms??0,stage?46:49,4)
 const seat=stage===4?'#90203c':stage>=2?'#126051':wood
 frame(trim,66,8-stage,28,29+stage)
 frame(seat,68,10-stage,24,26+stage)
 for(const x of [64,92]){
  frame(trim,x,10-stage,4,26+stage)
  frame(gold,x-1,7-stage,6,6)
  fill(paper,x,8-stage,2)
 }
 if(stage===4)for(let i=0;i<5;i++)fill(gold,78-i,1+i,4+i*2)
 c.drawImage(portrait(current),68,10)
 if(current.clock.independent){
  fill(ink,73,13,14,3);fill(gold,74,13,12,2)
  for(const x of [74,79,84]){fill(gold,x,10,2,4);fill(paper,x,10)}
  fill('#d23333',79,13,2,2)
 }
 if(current.clock.titled){fill(gold,73,30,3,2);fill(gold,84,30,3,2)}
 frame(oak,0,33,160,15);fill(sun,1,34,158,2);fill(wood,1,41,158,5);fill(dark,1,42,158)
 for(let x=4;x<160;x+=16)fill(trim,x,44,2)
 for(const x of stage>=2?[30,113,130]:[113]){
  fill(ink,x-3,37,9,2);fill(gold,x-2,37,7)
  frame(paper,x-1,27,5,10);fill('#ffab39',x,24,3,4);fill(paper,x+1,22,1,5)
  const glow=c.createRadialGradient(x+1,25,1,x+1,25,14)
  glow.addColorStop(0,'#ffb5318a');glow.addColorStop(1,'#ffb53100')
  fill(glow,x-14,10,30,30)
 }
 frame(paper,65,35,29,8);fill('#c4864c',68,37,14);fill('#c4864c',68,39,9)
 frame('#d92d24',85,37,6,6);fill('#ff904d',86,38,3)
 frame(ink,51,34,8,6);fill('#5b6780',52,35,4,2)
 for(let i=0;i<11;i++)fill(paper,54-i,34-i,i<3?1:3,2)
 for(let i=0;i<3;i++){frame(i===2?paper:'#dd994c',9+i,36-3*i,16,4);fill(wood,14+i,37-3*i,2,2)}
}
