const prefix='rd-shell:'+self.registration.scope+':';
const version=prefix+'2.2.2-community.06453a874d';
const expected={"app.js":"250d7a999534fa824dea7effe76428d11f6a59c60d225058baed0fa52251be8f","backup.js":"1198249f45ff62b7b92b13ce912964f8cb151e3b26b474dc01a40381742ebb9b","dashboard.js":"f2decb3198434f674c90b175277329ac1bcfeff83eea535663951c2f05a5b2b2","evolution.css":"bcb8fe64e4c710cbc887ec04019b2cd9cdc3b7c9470691c0e9d1d206a3ecd215","index.html":"81a0cf8fd7eecdd6d685a8146e2231429f80fcc3069aada410f16fcad0b7ab9f","insights.js":"22d19eff5f2e951a3726ba3bb3fbfff15578200dc89c877525a3e7dbb9715365","local.css":"0b9fe179f139818e0a52bc42bd5c1801e9c36444c1e510fbcbd8b8d89efad264","local.js":"6a6cedbe712bccfbff2700312b6fcf8e36722179c70c3b5e69678461964c77ed","manifest.webmanifest":"2cf3fc92c81af0391ec02eaae04ec1bbe6ecbccd10440609086c5248ac609d93","money.js":"15f88e7cd26331952725f28d9ce7074436a320072d57634b2f26be86f5c71038","motion.css":"e9a4269a9ff7c1ae37c00c884b616db2026871d743c3d3cd3ee6e4ff8a41f88e","motion.js":"a07b8137b242ed4ac713c0c4afcdc72bcc873c01d9182ffd64dd3f1f5ce640f0","settings.js":"32950e41c3729ac8ee0d1ece3c174976099e7055217b13aca603272ed1fcb23b","start.js":"fd7e12170e44780aacd81ffcec623076ba6ba0b04174598689925d7d21d3e4bd","storage.js":"198e744c900b14e2bfa3bf5091c56f52935ce399bfd63d356a08f105f086eb47","style.css":"057cb516f70bc34f3d597266b2f1250277325a46dc05992ec9d2ba919da3280b","system.js":"b566c885656b39c342fc87100084bc7c25cf317722d8ecb8f268ee821b6473fc","training.js":"b0eb61295efdd677f6750302c2bd027ee0d2835960c4db0290b01b7d0f5ccec0","screens.js":"f997f190575c0905c92d763052242fd3bff48551aede3c4106b309e5d9ba8cd0","rates.js":"3fa8199e6c5a103461fceca4be461fcece32246bf750512627f549a4219e838a","config.js":"bba70ae61ed2eb0b69c22303e8d1f48c49be1bd7fd5c4d17d0bf17f30f270742","social-auth.js":"376bf3a83cc81e55a505b19491add328556cba6b3431d4818f45e8d76aa00349","community.js":"157eeac0ae8299966d8b3e4999d2932b7d7e40f4e043052770c2c687fdcaf5c3","supabase.js":"4ec3b7e87b1e41c3b11e62ff3a5a066bb8f35cc18a9f06ea97e03ed58952b782","community.css":"3223fce6010a27dbd15553a0ce8e83befc2520a271dbcd062886ae096761e5e0"};
const files=["app.js","backup.js","dashboard.js","evolution.css","index.html","insights.js","local.css","local.js","manifest.webmanifest","money.js","motion.css","motion.js","settings.js","start.js","storage.js","style.css","system.js","training.js","Archivo.ttf","rd-silver.jpg","apple-touch-icon-202.png","apple-touch-icon.png","rd-silver-192.png","rd-silver-512.png","screens.js","rates.js","config.js","social-auth.js","community.js","supabase.js","community.css"];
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
