const CACHE = "interventhor-games-v2";
const ASSETS = ["./","./index.html","./styles.css","./games.js","./app.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png","./spain-wars-cover.webp","./ultima-resistencia-cover.webp"];
self.addEventListener("install",event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate",event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith("interventhor-games-") && k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",event => {
  const request = event.request;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(fetch(request).then(response => {
    if (response.ok && response.type === "basic") {
      const copy=response.clone();
      event.waitUntil(caches.open(CACHE).then(cache=>cache.put(request,copy)));
    }
    return response;
  }).catch(async()=> {
    const hit=await caches.match(request);
    if (hit) return hit;
    if(request.mode==="navigate") return caches.match("./index.html");
    return Response.error();
  }));
});
