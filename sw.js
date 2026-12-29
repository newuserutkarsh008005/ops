const cacheName='kids-play-v30'
const files=['./tour.js','./tour.css','./gallery.html','./learning.jpg','./friends.jpg','./play.jpg','./entrance.jpg','./welcome.jpg','./','./index.html','./mobile.css','./app.js','./school.js','./illustrations.js','./manifest.webmanifest','./logo.png','./icon-192.png','./icon-512.png']
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)))
})
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(event.request.method!=='GET'||url.origin!==location.origin)return
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName)
    try{
      const response=await fetch(event.request)
      if(response.ok)await cache.put(event.request,response.clone())
      return response
    }catch(error){
      const saved=await cache.match(event.request,{ignoreSearch:true})
      if(saved)return saved
      if(event.request.mode==='navigate')return cache.match('./index.html')
      throw error
    }
  })())
})
