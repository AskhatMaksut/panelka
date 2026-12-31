// Работа без интернета: сначала сеть, при её отсутствии сохранённая копия.
const C='my-life', FILES=['./','index.html','fonts.css','style.css','sprites.js','scenes.js','sound.js','net.js','app.js','schedule.js','top.js','manifest.webmanifest','icons/180.png','icons/192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url),root=new URL('./',self.location).pathname;
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.startsWith(root+'story/'))return;
 const key=u.origin+u.pathname; // ?v= не важен
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(key,copy)))}return r}).catch(()=>caches.open(C).then(c=>c.match(key)).then(r=>r||Response.error())));
});
