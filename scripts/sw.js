const url=file=>new URL(file,self.registration.scope).href
const known=new Set(assets.map(a=>url(a.file)))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await Promise.all(assets.map(async a=>{
  const response=await fetch(url(a.file),{cache:'no-store',credentials:'omit'})
  const data=await response.clone().arrayBuffer()
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),v=>v.toString(16).padStart(2,'0')).join('')
  if(!response.ok||hash!==a.hash)throw Error('Inconsistent build')
  await cache.put(url(a.file),response)
 }))
})()))
// Wait for all old tabs to close. Never hot-swap an in-progress journal draft.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('daytrip-pocket-')&&k!==cacheName)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return
 const target=new URL(event.request.url)
 if(target.origin!==self.location.origin||!target.href.startsWith(self.registration.scope))return
 target.search='';target.hash=''
 const path=target.href===self.registration.scope?url('index.html'):target.href
 if(known.has(path))event.respondWith(caches.open(cacheName).then(c=>c.match(path)).then(hit=>hit||fetch(path)))
})
