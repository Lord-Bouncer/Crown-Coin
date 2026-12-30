// The same pixel grid is used for the map standard, menu seals and previews.
const dyes=[
 ['Хвоя','#0f5949','#27816b','#09392f'],['Вино','#942c40','#c74452','#651f35'],
 ['Лазурь','#25548b','#387cb2','#173462'],['Слива','#633a85','#965ba8','#422153']
]
const charges=[
 ['Корона',['.......','#..#..#','#..#..#','#######','#######','#######','.......','#######','.......']],
 ['Колос',['...#...','..###..','#..#..#','##.#.##','.#####.','##.#.##','.#####.','...#...','...#...']],
 ['Башня',['#..#..#','#######','.#####.','.##.##.','.#####.','.##.##.','.##.##.','###.###','###.###']],
 ['Звезда',['...#...','...#...','..###..','.##.##.','##...##','.##.##.','..###..','...#...','...#...']]
]
function paintArms(c,id,x,y){
 const [,base,light,dark]=dyes[id>>2]
 const rect=(color,a,b,w,h)=>{c.fillStyle=color;c.fillRect(x+a,y+b,w,h)}
 rect('#45241b',0,0,15,19)
 rect('#ffa838',1,1,13,17)
 rect('#ffdf84',1,1,12,16)
 rect(base,2,2,11,15)
 rect(light,2,2,1,14);rect(dark,12,2,1,15);rect(dark,3,16,9,1)
 for(const i of [1,13])for(const j of [1,17])rect('#bc6926',i,j,1,1)
 const glyph=charges[id%4][1]
 for(const shadow of [1,0])glyph.forEach((row,j)=>{
  for(let i=0;i<row.length;i++)if(row[i]==='#')rect(shadow?dark:j<4?'#fff5b4':'#ffce60',4+i,5+j+shadow,1,1)
 })
}
function armsIcon(id){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=21;canvas.className='stamp armsIcon'
 canvas.setAttribute('aria-hidden','true')
 paintArms(canvas.getContext('2d'),id,3,1)
 return canvas
}
function armsLink(back){
 const id=current.arms??0
 actionRow(1,'Герб деревни',charges[id%4][0]+' · '+dyes[id>>2][0],()=>armsView(back)).firstChild.replaceWith(armsIcon(id))
}
function armsView(back){
 const old=current.arms??0
 let id=old
 boxMenu('Герб деревни',saveName(current),1,back)
 const seal=armsIcon(id)
 $('.mast .stamp').replaceWith(seal)
 const scene=lineText('','armsScene')
 const banner=armsIcon(id)
 scene.append(banner)
 const name=lineText('','',scene)
 const buttons=[]
 function row(title,items,color){
  lineText(title,'band')
  const grid=lineText('','armsGrid')
  items.forEach(([label],i)=>{
   const b=button('',()=>{id=color?4*i+id%4:id-id%4+i;refresh()},'',grid)
   b.append(armsIcon(id),document.createTextNode(label))
   buttons.push({b,i,color})
  })
 }
 row('Знак',charges,false);row('Цвет полотна',dyes,true)
 lineText('Знамя стоит у твоего дома. Смена герба бесплатна.','hint')
 const save=button('Сохранить герб',()=>{
  if(old===id)return
  current.arms=id;persist();updateOutlook();draw();back()
 },'primary')
 button('Отмена',back,'plain')
 function refresh(){
  for(const canvas of [seal,banner])paintArms(canvas.getContext('2d'),id,3,1)
  name.textContent=charges[id%4][0]+' · '+dyes[id>>2][0]
  for(const {b,i,color} of buttons){
   const option=color?4*i+id%4:id-id%4+i
   b.firstChild.replaceWith(armsIcon(option))
   b.setAttribute('aria-pressed',String(option===id))
  }
  save.disabled=id===old
 }
 refresh()
}
