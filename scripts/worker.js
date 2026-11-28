const cacheName = __VERSION__;
const resources = __ASSETS__;
const pages = new Set(__PAGES__);
const resourceSet = new Set(resources);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(cacheName);
      await cache.addAll(resources.map(path => new Request(path,{cache:path.startsWith('/assets/') || path === '/portrait.jpg' ? 'default' : 'reload'})));
      await self.skipWaiting();
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith('sj-v3-')&&key!==cacheName).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.startsWith('/api/')||
    url.pathname.startsWith('/owner/')||event.request.headers.has('Authorization')) return;
  if(event.request.mode==='navigate') {
    event.respondWith(fetch(event.request).catch(async () => {
      const cache=await caches.open(cacheName);
      const path=url.pathname.endsWith('/') ? url.pathname : url.pathname+'/';
      return (pages.has(path) && await cache.match(path)) || await cache.match('/offline.html') || Response.error();
    }));
    return;
  }
  if(resourceSet.has(url.pathname)){
    event.respondWith((async()=> {
      const cache=await caches.open(cacheName);
      return await cache.match(url.pathname) || await fetch(event.request);
    })());
  }
});
