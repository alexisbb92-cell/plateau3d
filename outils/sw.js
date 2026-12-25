// Plateau 3D __VERSION__ : tout est gardé sur l'appareil, l'appli s'ouvre donc sans réseau.
const V='plateau-__VERSION__',F=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(async c=>{for(let i=0;i<F.length;i+=8)await Promise.all(F.slice(i,i+8).map(async f=>{const r=await fetch(f,{cache:'no-store'});if(!r.ok)throw Error(f);await c.put(f,r)}))}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('plateau-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('/version.json'))return;e.respondWith(caches.open(V).then(async c=>await c.match(e.request.mode==='navigate'?'index.html':e.request,{ignoreSearch:true})||fetch(e.request)))});
