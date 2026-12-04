const V="engelsiz-v2";
const CORE=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
const CDN=["https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js","https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"];
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all([
    c.addAll(CORE),
    ...CDN.map(u=>fetch(u,{mode:"no-cors"}).then(r=>c.put(u,r)).catch(()=>{}))
  ])).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
// Uygulama dosyaları ve Leaflet önbellekten gelir (çevrimdışı açılır), arka planda güncellenir. Harita ve engel verisi internet ister.
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(!(u.origin===location.origin||u.hostname==="cdnjs.cloudflare.com"))return;
  e.respondWith(caches.match(r).then(hit=>{
    const net=fetch(r).then(res=>{
      if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}
      return res;
    }).catch(()=>hit);
    return hit||net;
  }));
});
