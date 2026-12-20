const KEY='Time2Escape-'+self.registration.scope+'-v3.1'
self.oninstall=e=>e.waitUntil(caches.open(KEY).then(c=>c.addAll(['./','index.html','style.css','cover.png','icon.svg','manifest.webmanifest','three.min.js','world.js','game.js','scene.js','ui.js','control.js'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(fetch(e.request).catch(()=>caches.open(KEY).then(c=>c.match(e.request))))}
