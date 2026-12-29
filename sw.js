/* keeps the whole app on the phone so it works without internet. Raise V after every change. */
const V='faris-games-3',FILES=['./','index.html','style.css','art.js','app.js','manifest.webmanifest','img/goat.webp','img/goat_walk.webp','img/camel.webp','img/hen.webp','img/hen_walk.webp','img/icon-180.png','img/icon-192.png','img/icon-512.png','img/icon-mask.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('faris-games-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
