// One cart, shared by market orders, barter and automatic purchases.
const tradeRoads=[trail('RNLW'),trail('RrbdgGST')]
function cartAt(v,time){
 const f=v.finance,c=f.caravan,days=v.order||c?.days
 if(!days)return null
 const east=!!v.order||!!routes[c.id].east,route=tradeRoads[+east]
 const start=f.departure??0
 const part=(time%DAY)/DAY
 const progress=clamp(v.mine?.load?(days===2 ? .5*(part-start)/(1-start) : .5+.5*part):(2-days+part-start)/(2-start),0,1)
 const distance=(route.length-70)*progress*2
 const p=along(route,progress<.5?distance:route.length*2-(route.length-70)*(2-2*progress))
 return {...p,cart:true,east,progress,distance}
}
function cartHit(x,y){
 const p=cartAt(town(),current.clock.elapsed)
 if(!p)return false
 const vertical=Math.abs(p.dy)>.75
 return Math.abs(x-p.x)<(vertical?18:32)&&Math.abs(y-p.y+13)<(vertical?36:20)
}
function drawCart(p){
 const ink='#39201a',gold='#ffd46a',wood='#b56427',hide='#aa5025',cream='#ffe4a0'
 const rect=(x,y,w,h,c)=>{brush.fillStyle=c;brush.fillRect(x,y,w,h)}
 const step=Math.floor(p.distance/2)%4
 const bounce=step%2
 brush.save()
 if(Math.abs(p.dy)>.75){
  // Looking along the road, the cart is behind the horse.
  const forward=p.dy>0?1:-1
  const horse=()=>{
   brush.save();brush.translate(0,forward*13)
   rect(-6,-3,13,6,'#45261770')
   for(const side of [-1,1])rect(side*4-1,-11,3,11+(side===1?bounce:-bounce),ink)
   rect(-6,-20,13,13,ink);rect(-5,-19,11,11,hide)
   rect(-6,-14,13,2,gold)
   rect(-4,-11,2,3,'#da8448')
   for(const x of [-7,6])rect(x,forward>0?-26:-9,2,13,ink)
   if(forward>0){
    rect(-5,-24,3,5,ink);rect(3,-24,3,5,ink)
    rect(-5,-21,11,12,ink);rect(-4,-20,9,10,wood)
    rect(-3,-17,2,2,ink);rect(2,-17,2,2,ink);rect(-2,-13,5,3,cream)
   }else{
    rect(-4,-25,2,7,ink);rect(3,-25,2,7,ink)
    rect(-3,-23,7,9,ink);rect(-2,-22,5,7,wood)
    rect(-1,-21,3,15,ink);rect(-1,-18,1,7,hide)
   }
   brush.restore()
  }
  if(forward<0)horse()
  brush.translate(0,-forward*10)
  rect(-13,-3,26,6,'#45261770')
  for(const x of [-12,9])rect(x,-12,4,13,ink)
  rect(-10,-24,21,20,ink);rect(-9,-23,19,18,wood)
  rect(-9,-23,19,11,cream);rect(-9,-17,2,5,'#c98446');rect(8,-17,2,5,'#c98446');rect(-7,-26,15,4,ink);rect(-6,-25,13,4,cream)
  rect(-7,-21,15,9,'#89512c');rect(-5,-20,11,7,ink)
  rect(-8,-10,17,2,gold);rect(-3,-12,7,7,'#125948');rect(-1,-10,3,3,gold)
  brush.translate(0,forward*10)
  if(forward>0)horse()
 }else{
  rect(-26,-3,53,5,'#40241860')
  rect(-5,-9,24,3,ink);rect(-5,-9,24,1,gold)
  for(const x of [8,12,19,22]){
   const k=(x===8||x===22)?step:3-step
   rect(x,-10,3,9-k%2,ink);rect(x,-9,2,6-k%2,hide);rect(x+k-1,-3-k%2,3,3,ink)
  }
  rect(4,-16,20,10,ink);rect(5,-15,18,8,hide);rect(6,-15,13,2,'#de8642')
  rect(1,-15,5,3,ink);rect(0,-13,3,6,ink)
  rect(18,-22,8,13,ink);rect(20,-21,5,10,hide)
  rect(21,-26,2,5,ink);rect(24,-25,2,4,ink)
  rect(20,-23+bounce,9,8,ink);rect(22,-22+bounce,6,6,wood)
  rect(26,-19+bounce,6,5,ink);rect(27,-18+bounce,4,3,cream)
  rect(24,-20+bounce,2,2,ink);rect(24,-20+bounce,1,1,cream);rect(28,-17+bounce,1,1,ink);rect(14,-16,3,10,ink);rect(15,-15,1,8,gold)
  brush.translate(-15,-bounce)
  rect(-13,-23,26,17,ink);rect(-11,-27,22,6,ink);rect(-8,-29,16,5,ink)
  rect(-12,-22,24,10,cream);rect(-12,-17,24,3,'#dc9d58');rect(-10,-25,20,5,cream);rect(-8,-28,16,4,cream)
  for(const x of [-7,6])rect(x,-26,2,14,'#b67b40')
  rect(-12,-14,24,7,wood);rect(-12,-9,24,2,'#763720');rect(-12,-14,24,2,gold)
  rect(-4,-25,8,10,'#115947');rect(-2,-22,4,4,gold)
  for(const x of [-8,8]){
   rect(x-5,-9,11,8,ink);rect(x-3,-11,7,12,ink)
   rect(x-3,-8,7,6,'#88411c');rect(x-2,-9,5,8,wood)
   rect(x-1,-6,3,3,gold)
   for(const dir of [-1,1]){
    rect(x+dir*(step%2?2:3),-5+dir*(step%2?2:0),1,1,cream)
    rect(x+dir*(step%2?2:0),-5-dir*(step%2?2:3),1,1,cream)
   }
  }
 }
 brush.restore()
}
function locateCart(){
 const p=cartAt(town(),current.clock.elapsed)
 if(!p)return marketView()
 leaveTown();X=p.x;Y=p.y-12;z=2.2;draw()
}
function caravanView(back=marketView){
 const v=town(),p=cartAt(v,current.clock.elapsed),f=v.finance
 if(!p)return back()
 const c=f.caravan,r=c&&routes[c.id]
 boxMenu('Караван',p.east?'Каменный Лог':'Листвейл',r?goods[r.key][1]:'sack',back)
 $('article').refresh=()=>caravanView(back)
 lineText(r?goods[r.key][0]+' × '+r.qty :v.mine?.load?'Рудник · 30 зерна на '+v.mine.load+' руды':'Обмен · 12 зерна на 6 руды','band')
 if(c)lineText((r.buy?'Оплачено · ':'К получению · ')+c.price+' мон. Цена зафиксирована.','hint')
 const label=lineText('','band'),bar=lineText('','gauge')
 $('article').updateCart=()=>{
  const now=cartAt(v,current.clock.elapsed)
  if(!now)return
  const pct=Math.floor(now.progress*100)+'%'
  label.textContent=(now.progress<.5?'Путь из деревни':'Возвращение')+' · '+pct
  bar.style.setProperty('--level',pct)
 }
 $('article').updateCart()
 lineText('До доставки · '+(v.order||c.days)+' дн.','hint')
 button('Показать на карте',locateCart,'primary')
 button('Карта края',()=>regionView(()=>caravanView(back)))
 button('На рынок',()=>marketView(p.east))
}
function deliveryReceipt(){
 const d=town().finance.delivery
 if(!d)return
 const details=document.createElement('details')
 const title=document.createElement('summary')
 title.textContent='Последняя доставка · день '+(d.day+1)
 details.append(title);$('article').append(details)
 if(d.mine){
  lineText('Рудник Каменного Лога · отдали 30 зерна, получили '+d.mine+' руды.','hint',details)
 }else if(d.id===-1){
  lineText('Каменный Лог · отдали 12 зерна, получили 6 руды.','hint',details)
  lineText('Цена 12 зерна на восточном рынке · '+priceAt(Math.max(0,d.day-2),6)+' → '+priceAt(d.day,6)+' мон.','hint',details)
 }else{
  const r=routes[d.id],after=priceAt(d.day,d.id)
  lineText((r.east?'Каменный Лог':'Листвейл')+' · '+goods[r.key][0]+' × '+r.qty,'band',details)
  lineText('Рынок при отправке и доставке · '+d.price+' → '+after+' мон.','hint',details)
  lineText((r.buy?'Уплачено':'Получено')+' по договору · '+d.price+' мон.','hint',details)
 }
}
