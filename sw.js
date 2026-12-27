// Copyright © 2026 setorresterrazas-oss. Todos los derechos reservados. Ver LICENSE.
const cacheName='identity-lambda-1.8.16-icons-v1'
const home=new URL('./index.html',self.location.href).href
const moduleURL=new URL('./lambda-reminders.js',self.location.href).href
const updateURL=new URL('./update.js',self.location.href).href
const startupURL=new URL('./startup.js',self.location.href).href
const brandIconURL=new URL('./lambda-192-f897b009.png',self.location.href).href
const brandLargeURL=new URL('./lambda-512-f4099683.png',self.location.href).href
const manifestURL=new URL('./manifest.webmanifest',self.location.href).href
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll([new Request(home,{cache:'reload'}),new Request(moduleURL,{cache:'reload'}),new Request(updateURL,{cache:'reload'}),new Request(startupURL,{cache:'reload'}),new Request(brandIconURL,{cache:'reload'}),new Request(brandLargeURL,{cache:'reload'}),new Request(manifestURL,{cache:'reload'})])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),key=u.origin+u.pathname
 const isHome=e.request.mode==='navigate'&&[home,new URL('./',home).href].includes(key)
 if(!isHome&&![moduleURL,updateURL,startupURL,brandIconURL,brandLargeURL,manifestURL].includes(key))return
 const cacheKey=isHome?home:key
 e.respondWith((async()=>{
 const c=await caches.open(cacheName)
 try{const r=await fetch(new Request(e.request,{cache:'no-store'}));if(r.ok){await c.put(cacheKey,r.clone());return r}return await c.match(cacheKey)||r}
 catch{return await c.match(cacheKey)||Response.error()}
 })())
})
self.addEventListener('push',e=>{
 let data={};try{data=e.data?.json()||{}}catch{}
 e.waitUntil(self.registration.showNotification(typeof data.title==='string'?data.title.slice(0,100):'Identity · Lambda',{
 body:typeof data.body==='string'?data.body.slice(0,300):'Revisá tu progreso.',
 icon:brandIconURL,
 tag:typeof data.tag==='string'?data.tag.slice(0,80):'lambda-reminder',data:{lambda:true}}))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close();if(!e.notification.data?.lambda)return
 e.waitUntil((async()=>{
 const scope=new URL('./',home),clients=await self.clients.matchAll({type:'window',includeUncontrolled:true})
 for(const client of clients){const u=new URL(client.url);if(u.origin===scope.origin&&[scope.pathname,new URL(home).pathname].includes(u.pathname)){await client.focus();client.postMessage({type:'lambda-checkin'});return}}
 const url=new URL('./',home);url.searchParams.set('lambda','checkin');await self.clients.openWindow(url.href)
 })())
})
