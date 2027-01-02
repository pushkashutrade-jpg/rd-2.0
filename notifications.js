'use strict';
const RDAlerts=(()=>{
 const defaults={direct:true,room:true,friends:true,requests:true,tasks:true,
   morning:false,morningAt:'08:00',evening:true,eveningAt:'20:30',streaks:false,streaksAt:'21:30'};
 const fields={
   direct:['Личные сообщения','От друзей'],
   room:['Общий чат','Новые сообщения участников'],
   friends:['Друзья','Заявки и принятые приглашения'],
   requests:['Вступление в RD','Новые заявки на одобрение'],
   tasks:['Время задачи','Включая тренировки с указанным временем'],
   morning:['План на день','Напомнить открыть план'],
   evening:['Итоги дня','Если остались задачи'],
   streaks:['Стрики','Если остались привычки без отметки']
 };
 const path=new URL('.',location.href).pathname;
 const storeKey='rd:push:'+path;
 const owner=()=>RDCloud.user?.id;
 const stored=()=>{try{return JSON.parse(localStorage.getItem(storeKey)||'{}')||{}}catch{return {}}};
 const device=()=>{
   let item=stored();
   if(!item.id||item.uid!==owner()){
     item={uid:owner(),id:crypto.randomUUID()};
     localStorage.setItem(storeKey,JSON.stringify(item));
   }
   return item;
 };
 const enabledHere=()=>!!owner()&&stored().uid===owner()&&stored().enabled;
 const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
 const installed=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 const supported=()=>isSecureContext&&location.protocol!=='file:'&&'Notification' in window&&'serviceWorker' in navigator&&'PushManager' in window;
 const zone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
 const inPanel=()=>!!document.getElementById('rd-alerts');
 let config=null,prefs={...defaults},on=false,administrator=false,stage='initial',note='',busy='',again=false,reg;
 let revision=0,editVersion=0,refreshing=null,backgroundTimer=0;
 const rpc=(mode,details={},id=device().id)=>RDCloud.rpc('rd_webpush',{mode,installation:id,details});
 const label=()=>stage==='recover'?'Восстановить':supported()&&enabledHere()&&Notification.permission==='granted'?'Вкл.':'';
 const keyBytes=key=>Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-key.length%4)%4)),c=>c.charCodeAt(0));
 const fingerprint=async sub=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(sub.toJSON())))),n=>n.toString(16).padStart(2,'0')).join('');
 const sameKey=(sub,key)=>{
   const raw=sub.options?.applicationServerKey;
   if(!raw)return true;
   const a=new Uint8Array(raw),b=keyBytes(key);
   return a.length===b.length&&a.every((n,i)=>n===b[i]);
 };
 function record(enabled){
   const item=device();item.enabled=enabled;item.zone=zone();
   localStorage.setItem(storeKey,JSON.stringify(item));
 }
 let latest=null,received=null,renew=false;
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const receiptScope=new URL('.',location.href).href;
 const receiptPath=id=>new URL('./.notice/'+id,receiptScope).href;
 async function localReceipt(id){
   try{
     if(!('caches' in window))return null;
     const log=await caches.open('rd-receipt:'+receiptScope);
     const value=await (await log.match(receiptPath(id)))?.json();
     return value&&Number.isSafeInteger(value.job)&&Number.isFinite(value.at)?value:null;
   }catch{return null}
 }
 const confirmed=()=>!!latest&&received?.job===latest.job&&received.kind===latest.kind;
 function statusLine(){
   if(!latest)return '';
   const title=latest.kind==='test'?'Проверка':fields[latest.kind]?.[0];
   if(!title)return '';
   const here=confirmed();
   const d=new Date(here?received.at:latest.at);
   const now=new Date();
   const when=Number.isFinite(+d)?d.toLocaleString('ru-RU',{...(d.toDateString()===now.toDateString()?{}:{day:'2-digit',month:'2-digit'}),hour:'2-digit',minute:'2-digit'}):'';
   const success=latest.status>=200&&latest.status<300&&latest.status!==204;
   const state=here?'Получено на этом устройстве':!latest.done?(latest.attempts?'Сервер повторит отправку':'В очереди на отправку'):
      success?'Служба доставки приняла уведомление':latest.status===408?'Время доставки истекло':'Не удалось доставить';
   return '<div class="notice-state" data-state="'+(here?'ok':latest.done&&!success?'error':'pending')+'"><span>'+esc(title)+(when?' · '+esc(when):'')+'</span><strong>'+esc(state)+'</strong></div>';
 }
 function showStatus(){
   const card=document.querySelector('#rd-alerts .notice-history');
   if(card)card.innerHTML=statusLine();
   const msg=document.querySelector('#rd-alerts .notice-note');
   if(msg)msg.textContent=note;
 }
 function keepPrefs(id,next){
   const item=stored();
   if(item.id===id&&item.uid===owner()){
     item.prefs=next;
     localStorage.setItem(storeKey,JSON.stringify(item));
   }
 }
 async function subscription(manager,recheck){
   let sub=await manager.getSubscription();
   if(!sub&&recheck){
     // Retry a missing read on resume before showing the recovery action.
     for(const ms of [220,650]){
       await delay(ms);
       sub=await manager.getSubscription();
       if(sub)break;
     }
   }
   return sub;
 }
 const btn=(a,t,cls='')=>'<button class="b '+cls+'" data-a="'+a+'" '+(busy?'disabled':'')+'>'+t+'</button>';
 function option(k){
   const [title,hint]=fields[k],checked=prefs[k],time=k+'At';
   return '<div class="notice-row"><button type="button" class="notice-switch" role="switch" aria-checked="'+checked+'" data-a="noticeToggle" data-k="'+k+'" '+(busy?'disabled':'')+'>'+
     '<span><b>'+title+'</b><small>'+hint+'</small></span><i aria-hidden="true"></i></button>'+
     (checked&&time in prefs?'<label>Время<input aria-label="'+title+'" type="time" required value="'+esc(prefs[time])+'" data-notice-time="'+time+'" '+(busy?'disabled':'')+'></label>':'')+'</div>';
 }
 function panel(){
   const heading={
    initial:['Уведомления RD','Проверяем подключение…'],
    standalone:['Установи RD','На iPhone открой сайт в Safari. Нажми «Поделиться» → «На экран Домой». Затем открой RD с иконки. Нужна iOS 16.4 или новее.'],
    site:['Открой сайт RD','Для уведомлений нужен установленный RD с сайта по HTTPS.'],
    unsupported:['Уведомления недоступны','Проверь поддержку Web Push на устройстве и обнови браузер.'],
    offline:['Нет соединения','Настройки будут доступны, когда появится интернет.'],
    login:['Войди в RD','Уведомления доступны участникам после одобрения заявки.'],
    pending:['Ожидаем одобрения','Сначала получи доступ к сообществу.'],
    blocked:['Уведомления отключены',ios()?'Открой «Настройки» iPhone → «Уведомления» → RD и разреши уведомления. Затем вернись сюда.':'Разреши уведомления для RD в настройках браузера и вернись сюда.'],
    error:['Нет подключения к RD','Не удалось получить настройки. Проверь интернет и повтори попытку.'],
    recover:['Восстановление подписки','Устройство пока не подтвердило подключение.'],
    ready:on?['Уведомления включены','Для этого устройства · '+zone().replaceAll('_',' ')]:['Уведомления RD','Получай сообщения и напоминания, даже когда RD закрыт.']
   }[stage];
   let action='';
   if(stage==='ready'&&on)action=btn('noticeTest',busy==='test'?'Отправляем…':'Проверить доставку','gh');
   else if(stage==='recover')action=btn('noticeEnable',busy==='enable'?'Подключаем…':'Восстановить уведомления')+btn('noticeReload','Проверить снова','gh')+btn('noticeOff','Отключить на этом устройстве','red');
   else if(stage==='ready')action=btn('noticeEnable',busy==='enable'?'Подключаем…':'Включить уведомления');
   else if(stage==='login'||stage==='pending')action=btn('community','Открыть сообщество');
   else if(['offline','error','blocked'].includes(stage))action=btn('noticeReload','Проверить снова','gh');
   const group=(title,keys)=>'<h3>'+title+'</h3><section class="notice-block">'+keys.map(option).join('')+'</section>';
   return '<section id="rd-alerts"><div class="notice-hero"><div><img src="rd-silver-192.png" alt="RD"><span><b>'+esc(heading[0])+'</b><small>'+esc(heading[1])+'</small></span></div>'+action+
     '<div class="notice-history" role="status">'+(on&&stage==='ready'?statusLine():'')+'</div><div class="notice-note" role="status">'+esc(note)+'</div></div>'+
     (stage==='ready'&&on?
     group('Общение',administrator?['direct','room','friends','requests']:['direct','room','friends'])+
     group('Напоминания',['tasks','morning','evening','streaks'])+
     '<div class="notice-sync" role="status">'+(saving?'Сохраняем изменения…':'')+'</div>'+
     (RDStore.scope==='guest'?'<small class="notice-hint">Подключи сохранение данных для напоминаний о задачах и стриках.</small>'+RDVault.panel():'')+
     '<small class="notice-hint">Каждое выбранное время срабатывает раз в день. Чтобы получить ещё одно напоминание сегодня, выбери более позднее время. Для задач укажи время в «Плане». RD проверяет отметки, сохранённые на сервере. Тексты переписок и названия задач скрыты.</small>'+
     btn('noticeOff','Отключить на этом устройстве','red'):'')+'</section>';
 }
 function draw(){
   if(inPanel()){
     const el=$('#rd-alerts'),y=$('#v').scrollTop;
     el.outerHTML=panel();
     $('#v').scrollTop=y;
   }
 }
 async function refresh(){
   if(refreshing)return refreshing;
   if(busy||saving)return;
   const seq=revision,edit=editVersion;
   const current=()=>seq===revision&&edit===editVersion&&!busy&&!saving;
   refreshing=(async()=>{
     note='';
     if(location.protocol==='file:'||!isSecureContext){stage='site';return}
     if(ios()&&!installed()){stage='standalone';return}
     if(!supported()){stage='unsupported';return}
     if(!navigator.onLine){stage='offline';return}
     try{
       await RDCloud.init();
       if(!current())return;
       if(!owner()){stage='login';return}
       const person=await RDCloud.rpc('rd3_me');
       if(!current())return;
       if(!person?.approved||person.blocked){stage='pending';return}
       administrator=!!person.administrator;
       const id=device().id;
       if(Notification.permission==='denied'){
         if(enabledHere()){await rpc('unlink',{},id);if(current())record(false)}
         stage='blocked';on=false;return;
       }
       const [data,registration]=await Promise.all([rpc('config',{},id),navigator.serviceWorker.getRegistration()]);
       if(!current())return;
       reg=registration;
       if(!reg?.active){
         reg=await Promise.race([navigator.serviceWorker.ready,new Promise(resolve=>setTimeout(resolve,4500))]);
         if(!current())return;
       }
       if(!reg?.active||!data?.key||!reg.pushManager)throw Error('worker');
       config=data;
       prefs={...defaults,...stored().prefs,...data.prefs};
       const known=data.registered||enabledHere();
       const [sub,receipt]=await Promise.all([
          subscription(reg.pushManager,known&&Notification.permission==='granted'),localReceipt(id)
       ]);
       if(!current())return;
       latest=data.latest||null;
       received=receipt;
       on=false;
       if(known&&!renew&&Notification.permission==='granted'&&sub&&sameKey(sub,data.key)){
         const hash=await fingerprint(sub);
         if(!current())return;
         if(!data.registered||!data.current||data.zone!==zone()||again||stored().fingerprint!==hash){
           await bind(sub,id);
         }
         if(!current())return;
         on=true;again=false;record(true);keepPrefs(id,prefs);
       }else if(known){
         // An empty read is not consent to remove the user's server subscription.
         stage='recover';
         note='Расписание сохранено. Нажми «Восстановить уведомления», чтобы повторно подключить это устройство.';
         return;
       }
       stage='ready';
     }catch{if(current())stage='error'}
   })();
   try{await refreshing}finally{refreshing=null;if(current())draw()}
 }
 async function bind(sub,id){
   const subscription=sub.toJSON();
   await rpc('register',{subscription,prefs,zone:zone()},id);
   if(stored().id===id){
     const idHash=await fingerprint(sub);
     if(stored().id===id)localStorage.setItem(storeKey,JSON.stringify({...stored(),fingerprint:idHash}));
   }
 }
 const background=()=>{
   clearTimeout(backgroundTimer);
   backgroundTimer=setTimeout(()=>{
     if(!document.hidden&&!rdLocked()&&rdReady&&(inPanel()||enabledHere())&&!document.activeElement?.matches('[data-notice-time]'))refresh();
   },400);
 };
 A.noticeReload=()=>refresh();
 A.noticeEnable=async()=>{
   if(busy||!reg||!config||!owner()||!['ready','recover'].includes(stage))return;
   editVersion++;
   const seq=revision,id=device().id;
   // iOS requires the permission prompt to originate from this tap.
   let permission;
   try{permission=Notification.permission==='granted'?'granted':Notification.requestPermission()}
   catch{note='Не удалось запросить разрешение. Открой RD с экрана «Домой».';draw();return}
   busy='enable';note='';draw();
   let created;
   try{
     if(await permission!=='granted'){
       if(Notification.permission==='denied')stage='blocked';else note='Разрешение не выдано. Можно попробовать ещё раз.';
       return;
     }
     let sub=await reg.pushManager.getSubscription();
     if(seq!==revision)return;
     if(sub&&(!sameKey(sub,config.key)||renew)){await sub.unsubscribe();sub=null}
     if(!sub)sub=created=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:keyBytes(config.key)});
     if(seq!==revision){await created?.unsubscribe();return}
     await bind(sub,id);
     if(seq===revision){stage='ready';on=true;again=false;renew=false;record(true);keepPrefs(id,prefs);note='Готово. Отправь пробное уведомление.'}
   }catch{
     await created?.unsubscribe().catch(()=>{});
     if(seq===revision)note='Не удалось подключить устройство. Проверь разрешение и соединение.';
   }finally{busy='';draw()}
 };
 async function detach(signingOut=false){
   editVersion++;
   if(!owner()||stored().uid!==owner())return;
   const id=stored().id;
   if(!id)return;
   if(!enabledHere()&&!on&&stage!=='recover'&&!config?.registered){localStorage.removeItem(storeKey);return}
   const worker=await navigator.serviceWorker?.getRegistration().catch(()=>null);
   const sub=await worker?.pushManager?.getSubscription().catch(()=>null);
   const off=sub?.unsubscribe().catch(()=>false);
   try{await rpc('unlink',{},id)}
   catch(error){if(!await off&&!signingOut)throw error}
   await off;
   on=false;
   const list=await worker?.getNotifications?.().catch(()=>[]);
   for(const n of list||[])n.close();
   localStorage.removeItem(storeKey);
   latest=null;received=null;renew=false;
   try{await (await caches.open('rd-receipt:'+receiptScope)).delete(receiptPath(id))}catch{}
 }
 A.noticeOff=async()=>{
   if(busy||(!on&&stage!=='recover'))return;
   busy='off';note='';draw();
   try{await detach();stage='ready';config={...config,registered:false};prefs={...defaults};note='На этом устройстве уведомления отключены.'}
   catch{note='Не удалось отключить уведомления. Повтори попытку.'}
   finally{busy='';draw()}
 };
 let saving=false;
 // Keep the native time picker in the DOM while iOS scrolls through values.
 // Only one write is in flight; later taps replace the pending snapshot.
 async function save(change){
   if(busy||!on||!owner())return;
   editVersion++;
   const old=prefs,seq=revision,id=stored().id;
   prefs={...prefs,...change};note='';
   const info=document.querySelector('#rd-alerts .notice-note');
   if(info)info.textContent='';
   for(const k of Object.keys(change)){
     const button=document.querySelector('.notice-switch[data-k="'+k+'"]');
     if(!button)continue;
     button.setAttribute('aria-checked',String(prefs[k]));
     if((k+'At') in prefs){
       const el=document.createElement('template');el.innerHTML=option(k);
       button.parentNode.querySelector('label')?.remove();
       const label=el.content.querySelector('label');
       if(label)button.after(label);
     }
   }
   if(saving)return;
   saving=true;
   const sync=document.querySelector('#rd-alerts .notice-sync');
   if(sync)sync.textContent='Сохраняем изменения…';
   let saved=old;
   try{
     while(saved!==prefs&&seq===revision&&on&&stored().id===id){
       const snapshot=prefs;
       await rpc('update',{prefs:snapshot,zone:zone()},id);
       saved=snapshot;
       keepPrefs(id,saved);
     }
   }catch{
     if(seq===revision&&on&&stored().id===id){prefs=saved;note='Изменения не сохранены. Повтори попытку.';draw();toast(note)}
   }finally{
     if(seq===revision){
       saving=false;
       const sync=document.querySelector('#rd-alerts .notice-sync');
       if(sync)sync.textContent=saved===prefs&&!note?'Сохранено на сервере':'';
     }
   }
 }
 A.noticeToggle=({k})=>{if(Object.hasOwn(fields,k))return save({[k]:!prefs[k]})};
 function timeChange(e){
   const k=e.target.dataset.noticeTime;
   if(!k||!['morningAt','eveningAt','streaksAt'].includes(k))return;
   const time=e.target.value;
   if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)){if(e.type==='change')e.target.value=prefs[k];return}
   if(time!==prefs[k])save({[k]:time});
 }
 document.addEventListener('input',timeChange);
 document.addEventListener('change',timeChange);
 A.noticeTest=async()=>{
   if(busy||!on)return;
   const seq=revision,id=stored().id;
   const current=()=>seq===revision&&on&&stored().id===id;
   editVersion++;busy='test';note='';draw();
   let job;
   try{
     if(!navigator.onLine){stage='offline';return}
     if(Notification.permission!=='granted'){
       stage=Notification.permission==='denied'?'blocked':'recover';on=false;return;
     }
     let sub=await subscription(reg.pushManager,true);
     if(!current())return;
     if(!sub||!sameKey(sub,config.key)){
       stage='recover';on=false;note='Сначала восстанови подписку для этого устройства.';return;
     }
     if(stored().fingerprint!==await fingerprint(sub))await bind(sub,id);
     if(!current())return;
     try{job=await rpc('test',{},id)}
     catch(e){
       if(!current()||!String(e?.message).includes('push reconnect'))throw e;
       await bind(sub,id);
       if(!current())return;
       job=await rpc('test',{},id);
     }
     if(!current())return;
     latest={kind:'test',job,at:Date.now(),done:false};
     draw();
     for(const wait of [850,1400,2400,3700,5100]){
       if(confirmed())break;
       await delay(wait);
       if(!current()||confirmed())return;
       const r=await rpc('receipt',{job},id);
       if(!current())return;
       if(!r){
         // A missing job by itself says nothing about the phone's permission.
         const fresh=await rpc('config',{},id);
         if(!current())return;
         if(!fresh?.registered){
           stage='recover';on=false;renew=true;
           note='Служба доставки больше не принимает эту подписку. Восстанови её на этом устройстве.';
         }else note='Статус проверки недоступен. Подписка сохранена.';
         return;
       }
       latest={...latest,...r};
       showStatus();
       if(r.done){
         if(!confirmed()&&r.status>=200&&r.status<300&&r.status!==204){
           note='Если баннера нет, проверь фокусирование и настройки уведомлений на устройстве.';
         }else if(!confirmed())note='Проверь соединение и повтори проверку.';
         return;
       }
     }
     if(!confirmed())note='Проверка продолжается. Статус обновится при следующем открытии.';
   }catch(e){
     if(!current())return;
     const reason=String(e?.message||'');
     if(reason.includes('test limit'))note='Проверять доставку можно раз в 15 секунд.';
     else if(!navigator.onLine)stage='offline';
     else if(confirmed()&&job===latest.job)note='';
     else if(job)note='Запрос отправлен. Пока не удалось узнать результат.';
     else note='Сервер не подтвердил запуск проверки. Повтори попытку. Настройки сохранены.';
   }finally{
     busy='';
     if(seq===revision)draw();
     else background();
   }
 };
 let route=null,opening=false;
 function enqueue(data){
   if(!data||typeof data.kind!=='string'||!Object.hasOwn({...fields,test:1},data.kind))return;
   if(!data.device||data.device!==stored().id)return;
   route=data;
   resume();
 }
 async function resume(){
   if(!route||opening||!rdReady||rdLocked()||document.hidden||RDDialog.showing)return;
   if(!owner()){
     if(!localStorage.getItem('rd-community-auth'))route=null;
     return;
   }
   if(!enabledHere()||route.device!==stored().id){route=null;return}
   const item=route,seq=revision;
   opening=true;route=null;
   try{
     if(dirty()||modalDirty||document.querySelector('#rd-compose textarea')?.value){
       if(!await rdAsk('Текущая форма останется открытой, если выбрать «Остаться». При переходе несохранённые поля могут потеряться.','Открыть','Перейти из уведомления?','Остаться'))return;
       if(seq!==revision||rdLocked())return;
       if(dirty())DR={};
     }
     if(modalOpen())close();
     if(item.kind==='test'){A.set();A.prefPage({k:'alerts'});return}
     if(['friends','requests','room','direct'].includes(item.kind)){
       if(!navigator.onLine){route=item;toast('Перейдём в чат при подключении к сети');return}
       await RDCommunity.fromNotice(item.kind,item.peer);
       return;
     }
     sel=T();planMode='day';showDone=false;
     A.go({n:item.kind==='streaks'?4:1});render(false);$('#v').scrollTop=0;
   }catch{toast('Не удалось открыть уведомление. Проверь подключение.')}
   finally{opening=false;if(route&&navigator.onLine)setTimeout(resume,120)}
 }
 function capture(){
   if(!location.hash.startsWith('#rd-open='))return;
   const hash=location.hash.slice(9);
   history.replaceState(history.state,'',location.pathname+location.search);
   try{enqueue(JSON.parse(decodeURIComponent(hash)))}catch{}
 }
 navigator.serviceWorker?.addEventListener('message',e=>{
   if(e.data?.type==='rd-received'&&e.data.device===stored().id&&enabledHere()){
     const info=e.data.info;
     if(info&&Number.isSafeInteger(info.job)&&Number.isFinite(info.at)){
       received=info;if(!document.hidden&&!rdLocked())toast(info.kind==='test'?'RD · Проверка доставки пройдена':'RD · Новое уведомление');
       if(confirmed()){note='';showStatus()}
       else if(!busy&&!saving)background();
     }
   }
   if(e.data?.type==='rd-open')enqueue(e.data.route);
   if(e.data?.type==='rd-resubscribe'){again=true;background()}
 });
 addEventListener('hashchange',capture);
 addEventListener('rd-auth',()=>{
   revision++;saving=false;latest=null;received=null;renew=false;again=false;config=null;on=false;stage='initial';administrator=false;note='';prefs={...defaults};
   if(!owner()){route=null;stage='login';draw()}
   background();setTimeout(resume,80);
 });
 for(const evt of ['rd-ready','rd-unlocked','online','offline','pageshow','focus'])addEventListener(evt,()=>{background();setTimeout(resume,100)});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){background();setTimeout(resume,100)}});
 document.addEventListener('close',()=>setTimeout(resume,80),true);
 queueMicrotask(capture);
 return {panel,label,detach,refresh};
})();
