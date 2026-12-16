const cacheName='the-game-unified-v2.1'
const home=new URL('./index.html',self.location.href).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.add(new Request(home,{cache:'reload'}))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.mode!=='navigate'||![home,new URL('./',home).href].includes(u.origin+u.pathname))return
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 try{const r=await fetch(e.request);if(r.ok){await c.put(home,r.clone());return r}return await c.match(home)||r}
 catch{return c.match(home)}
 })())
})
