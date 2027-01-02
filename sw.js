const prefix='rd-shell:'+self.registration.scope+':';
const version=prefix+'3.0.0-a879088245cb';
const expected={"app.js":"31f4d268e2a9a11e72116a3bd83c37ff8d8767fa86f6c35cedbdb3b561e06eca","backup.js":"b1b41908478cef4ffb80326a2cf7556dea0d6f74bc3cdd23f4393ffdfd217170","dashboard.js":"f2decb3198434f674c90b175277329ac1bcfeff83eea535663951c2f05a5b2b2","evolution.css":"bcb8fe64e4c710cbc887ec04019b2cd9cdc3b7c9470691c0e9d1d206a3ecd215","index.html":"7fd2a4d7af61ed52df43e4f95a5c7fc07f1cf47fb9b6516d42c9ed5e23394be1","insights.js":"22d19eff5f2e951a3726ba3bb3fbfff15578200dc89c877525a3e7dbb9715365","local.css":"0b9fe179f139818e0a52bc42bd5c1801e9c36444c1e510fbcbd8b8d89efad264","local.js":"e4e2ad232a0c7faef4e7431840dcc6946ea1040250ebb60c2a370abb4b649637","manifest.webmanifest":"15da0f3400320e5c0b2705eeaac70c1bf4371dbde5a12f09207c773572e5a4ec","money.js":"15f88e7cd26331952725f28d9ce7074436a320072d57634b2f26be86f5c71038","motion.css":"e9a4269a9ff7c1ae37c00c884b616db2026871d743c3d3cd3ee6e4ff8a41f88e","motion.js":"a07b8137b242ed4ac713c0c4afcdc72bcc873c01d9182ffd64dd3f1f5ce640f0","settings.js":"035e0e00f3c407e90bc7a497e028f930b7f8dfd4a06cb1acc8c0438d73764be5","start.js":"da2453829deaf0fe7b9efe8e4f8463dca459cd2c4a1938b8dd4a09c7803f3cbc","storage.js":"c91beed76fbd76ee28b58584db2d7c336e0bba269d0e38b5db89156fdc03f6da","style.css":"057cb516f70bc34f3d597266b2f1250277325a46dc05992ec9d2ba919da3280b","system.js":"38200e7abf7eb2284523ae3ae8c52356956438da726b50cfc35278b19e44bf6b","training.js":"f8e25b2a4fbf2f7bd17ae0da1f887198036dfadee7c52ed49247087924e9e8be","screens.js":"9e0eb8993de9acc20ad3190fcb1a48fc7ff65f62b3914e6e64beba8d593d8804","rates.js":"3fa8199e6c5a103461fceca4be461fcece32246bf750512627f549a4219e838a","config.js":"bba70ae61ed2eb0b69c22303e8d1f48c49be1bd7fd5c4d17d0bf17f30f270742","social-auth.js":"18a5c7187c657ceb66f60bb4b187dafc46279dc23185daed778681797050afb1","community.js":"64e2797b8d30d2dbafd93186cd16a1d94cd7e7ea6f9abe38fb896697c6e1e1fa","supabase.js":"4ec3b7e87b1e41c3b11e62ff3a5a066bb8f35cc18a9f06ea97e03ed58952b782","community.css":"3223fce6010a27dbd15553a0ce8e83befc2520a271dbcd062886ae096761e5e0","vault.js":"37ac463ebd322bc16bda9234eb351d988e3e95a02ed074aaa2afa15b7512e078","polish.css":"fb4379b88b18b192f72a8bddb9696c4e34488e6d7efc546a75f1618cfedb90ab","dialog.js":"e0f7365ddc245d3550970b3406265bfc014c2d0c06c63591efc8670f40b8b4da","notifications.js":"01fbf210f0202273dc6e702309fa276bd3acfab58f53e36ec2fa6dc29f4ea6e0","notifications.css":"5171bf6c40cffd51c5dec41fec9e0e1cf1247c889fb95e889ded5383afd0c98d","summer.css":"c013df43d702805357ae1ba09704a0bdb3fb318a104d896d339c58e31f2d41ae","summer.js":"62bd6e587a10d949834a99410cccfa3b47350eeec964cf384f29e0d736b00e99"};
const files=["app.js","backup.js","dashboard.js","evolution.css","index.html","insights.js","local.css","local.js","manifest.webmanifest","money.js","motion.css","motion.js","settings.js","start.js","storage.js","style.css","system.js","training.js","Archivo.ttf","rd-silver.jpg","apple-touch-icon-202.png","apple-touch-icon.png","rd-silver-192.png","rd-silver-512.png","screens.js","rates.js","config.js","social-auth.js","community.js","supabase.js","community.css","vault.js","polish.css","dialog.js","notifications.js","notifications.css","summer.css","summer.js"];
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

// Web Push is independent of the offline asset cache. Never trust a URL in a payload.
const noticeText={
 direct:['Личное сообщение','В RD тебе написали. Открой переписку.'],
 room:['Общий чат','В общем чате новое сообщение.'],
 friends:['Друзья','В списке друзей есть изменения. Проверь заявки.'],
 requests:['Заявка на вступление','Новый участник ждёт твоего решения.'],
 morning:['План на сегодня','Проверь задачи и выбери, с чего начать день.'],
 evening:['Итоги дня','В плане остались незавершённые задачи.'],
 streaks:['Стрики','Сегодня отмечены ещё не все привычки.'],
 tasks:['Время задачи','В плане есть задача на это время.'],
 test:['Проверка доставки','Уведомление получено. Нажми, чтобы открыть настройки RD.']
};
const validId=id=>typeof id==='string' && /^[a-f0-9]{8}-[a-f0-9-]{27}$/.test(id);
function noticeRoute(data){
 const kind=Object.hasOwn(noticeText,data?.kind)?data.kind:'home';
 return {kind,device:validId(data?.device)?data.device:'',peer:kind==='direct'&&validId(data?.peer)?data.peer:''};
}
// A local receipt means the worker received the push and handed it to the OS.
// Do not store message content, user details or endpoint tokens.
async function keepReceipt(data,eventId){
 if(!data.device||!Number.isSafeInteger(eventId)||eventId<1||
    !['test','morning','evening','streaks','tasks'].includes(data.kind))return;
 const scope=self.registration.scope;
 const info={job:eventId,kind:data.kind,at:Date.now()};
 try{
   const log=await caches.open('rd-receipt:'+scope);
   await log.put(new URL('./.notice/'+data.device,scope).href,new Response(JSON.stringify(info)));
 }catch{}
 try{
   for(const app of await self.clients.matchAll({type:'window',includeUncontrolled:true})){
     if(app.url.startsWith(scope))app.postMessage({type:'rd-received',device:data.device,info});
   }
 }catch{}
}
self.addEventListener('push',event=>{
 let msg;
 try{msg=event.data?.json()}catch{}
 const data=noticeRoute(msg);
 const [caption,body]=noticeText[data.kind]||['RD','Открой приложение, чтобы посмотреть обновления.'];
 const icon=new URL('rd-silver-192.png',self.registration.scope).href;
 // Keep chat threads grouped. A rescheduled reminder is a new notification.
 const timed=['morning','evening','streaks','tasks','test'].includes(data.kind);
 const suffix=timed&&Number.isSafeInteger(msg?.event)?'-'+msg.event:(data.peer?'-'+data.peer:'');
 event.waitUntil(self.registration.showNotification(caption==='RD'?'RD':'RD · '+caption,{
  body,icon,lang:'ru',data,tag:'rd-'+data.kind+suffix,dir:'auto'
 }).then(()=>keepReceipt(data,msg?.event)));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const route=noticeRoute(event.notification.data);
 event.waitUntil((async()=>{
   const base=new URL(self.registration.scope);
   const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
   const app=windows.find(c=>{
     const u=new URL(c.url);
     return u.origin===base.origin&&(u.pathname===base.pathname||u.pathname===base.pathname+'index.html');
   });
   if(app){
     try{
       const active=await app.focus();
       (active||app).postMessage({type:'rd-open',route});
       return;
     }catch{}
   }
   base.hash='rd-open='+encodeURIComponent(JSON.stringify(route));
   return self.clients.openWindow(base.href);
 })());
});
self.addEventListener('pushsubscriptionchange',event=>{
 event.waitUntil(self.clients.matchAll({type:'window'}).then(windows=>{
   for(const app of windows)if(app.url.startsWith(self.registration.scope))app.postMessage({type:'rd-resubscribe'});
 }));
});
