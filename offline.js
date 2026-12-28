// Only the game files are cached. Personal saves stay in the existing save store.
const offlineScope=new URL('./',location.href)
const copyPrefix='crown-coin:'+offlineScope.pathname+':'
const copyVersion=document.title.split(' · ').at(-1)
const copyName=copyPrefix+copyVersion
const copyArt=['cover.png','village.png','houses.png','wheat.png','clinic.png','visitors.png','healer.png','workshops.png','marta.png?v=002b','office.webp','economy.webp','village.webp','crown.svg']
async function savedCopies(){
 return (await caches.keys()).filter(name=>name.startsWith(copyPrefix))
}
async function downloadGame(){
 const files=[...document.querySelectorAll('script[src],link[rel=stylesheet]')].map(e=>e.src||e.href)
 const url=new URL('index.html',offlineScope)
 const page=await fetch(url,{cache:'reload'})
 if(!page.ok||!(await page.clone().text()).includes('<title>'+document.title.replaceAll('&','&amp;')+'</title>'))throw Error('version')
 const cache=await caches.open(copyName)
 try{
  // addAll is atomic. The index is published last, after all resources are present.
  await cache.addAll([...files,...copyArt].map(file=>new Request(new URL(file,offlineScope),{cache:'reload'})))
  const registration=await navigator.serviceWorker.register('offline-worker.js',{scope:offlineScope.href})
  const worker=registration.installing||registration.waiting
  if(worker&&worker.state!=='activated')await new Promise((resolve,reject)=>{
   worker.onstatechange=()=>{
    if(worker.state==='activated')resolve()
    if(worker.state==='redundant')reject(Error('worker'))
   }
  })
  if(!registration.active)throw Error('worker')
  await cache.put(url,page)
 }catch(error){
  if(!await cache.match(url))await caches.delete(copyName)
  throw error
 }
 for(const name of await savedCopies())if(name!==copyName)await caches.delete(name)
}
async function removeGameCopy(){
 const registration=await navigator.serviceWorker.getRegistration(offlineScope.href)
 if(registration?.active?.scriptURL===new URL('offline-worker.js',offlineScope).href)await registration.unregister()
 for(const name of await savedCopies())await caches.delete(name)
}
function copyError(error){
 if(/certificate|\bssl\b|\btls\b/i.test(error.message))return 'Браузер не смог проверить сертификат сайта. Проверь дату на устройстве и подключение к сети.'
 if(error.name==='QuotaExceededError')return 'В браузере мало свободного места для файлов игры.'
 if(error.name==='SecurityError'||error.message==='worker')return 'Браузер запретил автономный запуск с этого сайта.'
 if(error.message==='version')return 'Обнови страницу перед загрузкой.'
 return 'Проверь соединение и свободное место.'
}
let copyTask=null
async function offlineView(){
 view('Игра без сети','<p>Для запуска без интернета сохрани файлы игры в этом браузере. Понадобится около 22 МБ. При наличии сети открывается свежая версия.</p>')
 const page=$('article'),status=document.createElement('p')
 status.setAttribute('role','status')
 page.append(status)
 button('Назад',settings,'plain',page)
 if(!('serviceWorker' in navigator&&'caches' in window&&window.isSecureContext)){
  status.textContent='Для этой функции нужен браузер с поддержкой автономной работы и защищённое соединение.'
  return
 }
 const actions=lineText('','copyActions',page)
 page.insertBefore(actions,status.nextElementSibling)
 status.setAttribute('aria-live','polite')
 const run=async fn=>{
  if(copyTask)return
  copyTask=fn()
  await render()
 }
 async function render(){
  actions.replaceChildren()
  let message=''
  if(copyTask){
   status.textContent='Подожди, идёт подготовка…'
   try{await copyTask}
   catch(e){message=copyError(e)+' '}
   finally{copyTask=null}
  }
  try{
   const names=await savedCopies()
   let latest=''
   for(const name of names)if(await (await caches.open(name)).match(new URL('index.html',offlineScope)))latest=name
   status.textContent=message+(latest?'Сохранена версия '+latest.slice(copyPrefix.length)+'. Открой эту же страницу без сети.':'Копии в браузере пока нет.')
   if(latest!==copyName)button(latest?'Обновить копию':'Скачать игру',()=>run(downloadGame),'primary',actions)
   if(latest){
    lineText('Удаление копии не затронет сохранённые партии.','copyHint',actions)
    button('Удалить копию',()=>run(removeGameCopy),'',actions)
   }
  }catch{status.textContent='Браузер ограничил доступ к хранилищу.'}
 }
 await render()
}
