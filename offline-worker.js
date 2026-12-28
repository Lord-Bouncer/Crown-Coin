// Prefer the published build. Fall back only for the game inside this Pages path.
const scope=new URL(self.registration.scope)
const prefix='crown-coin:'+scope.pathname+':'
const index=new URL('index.html',scope)
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url)
 if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return
 const home=url.pathname===scope.pathname||url.pathname===index.pathname
 if(!home&&!/\.(js|css|png|webp|svg)$/.test(url.pathname))return
 event.respondWith((async()=>{
  let response
  try{
   response=await fetch(req)
   if(response.status<500)return response
  }catch{}
  for(const name of (await caches.keys()).reverse()){
   if(!name.startsWith(prefix))continue
   const cache=await caches.open(name)
   const saved=await cache.match(home?index:req)
   if(saved)return saved
  }
  return response||Response.error()
 })())
})
