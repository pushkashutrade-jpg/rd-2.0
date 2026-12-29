const prefix='rd-shell:'+self.registration.scope+':';
const version=prefix+'2.2.0-local.1';
const expected={"app.js":"bd348c657ce43ec8a24ebcc70a625a70e27d4ed04a9296717d10e9694ce10466","backup.js":"687131dda4e995833b3db0fe9e9e930ffe783d630549cc759d43a967c5b25ffe","dashboard.js":"28b72e9dc7a553922c0423e1827f209c5ed015a807d6af5604e85eb0ddfcd4ec","evolution.css":"d752e7a9a0a43822fc360660082a46deb76cd7a23ede858c8e5c05f45a77cc80","index.html":"fd136494a7d513bf3b2dd067f9f61243790089aa5106062e21a42dfe5fff57e0","insights.js":"c9eaf2e493e836a733df6b2678344f6190811ab60db3960dd871cfc879b0ec07","local.css":"26b86c48b3be9a01cd8f52d49525d1b9c490793b3c4baec0b1602195a9e7040c","local.js":"1befbb50c0cc35cb1bae87669a5cff3e23b5dff2c30a611a5ea056040be0d447","manifest.webmanifest":"455e5b98474c4db717af6008f42dba7d2d906a0681aa4683be5f6e46300e5724","money.js":"33e5952f9a5ea3d92faa36d22f127b065dd05b4b30bfb17f1cc93d9b1608d1a0","motion.css":"338974e080f1d913887cd675198368e7228eea127a56305bdce4b65d9f320396","motion.js":"3bef01bbdffeeb4ac75b119aaae50c8b75ba1f19c16e2b9bdf0a4554dbc7e814","settings.js":"e5c3ea38eb8ecf4d05f73cc0515ed95d7e823a3c0ca9b053feeed4d9464ec16a","start.js":"d0460b8f0d32120b5f68d8e6dedfab5365d4aa6d4c9605089c6f4f35dd739af2","storage.js":"198e744c900b14e2bfa3bf5091c56f52935ce399bfd63d356a08f105f086eb47","style.css":"6e377c6bd4b2ff38694c4e0a7bfa52c89719246d2f2e145b207e10e01a3e0834","system.js":"55696169205dcc5e256d65a623f56bba04b2434855b0ae623c19e0e81e91fc8f","training.js":"b0eb61295efdd677f6750302c2bd027ee0d2835960c4db0290b01b7d0f5ccec0"};
const files=["app.js","backup.js","dashboard.js","evolution.css","index.html","insights.js","local.css","local.js","manifest.webmanifest","money.js","motion.css","motion.js","settings.js","start.js","storage.js","style.css","system.js","training.js","Archivo.ttf","rd-silver.jpg","apple-touch-icon-202.png","apple-touch-icon.png","rd-silver-192.png","rd-silver-512.png"];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version);
  try{
    await cache.addAll(files.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
    await Promise.all(Object.entries(expected).map(async ([name,hash])=>{
      const response=await cache.match(new URL(name,self.registration.scope));
      const data=(await response.text()).replaceAll(String.fromCharCode(13),'');
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(data));
      if(Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('')!==hash)throw Error('Incomplete build');
    }));
  }catch(error){await caches.delete(version);throw error}

})()));
self.addEventListener('message',e=>{if(e.data==='apply-update')e.waitUntil(self.skipWaiting())});
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if((key.startsWith(prefix)&&key!==version)||key==='rd-2-shell-2:'+self.registration.scope)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  const path=request.url.slice(self.registration.scope.length).split('?')[0]||'index.html';
  if(!files.includes(path))return;
  event.respondWith(caches.open(version).then(async cache=>(await cache.match(path))||fetch(request)));
});
