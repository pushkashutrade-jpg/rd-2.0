'use strict';
// A separate IndexedDB scope for each login. Only approved, connected accounts send changes.
window.RDVault=(()=>{
 let owner='',offered='',activeSync,joinJob,subscription,timer,redraw,delay=0,stale=false;
 let last=0,copied=0,fault='',copyFault=false,again=false,attachTimer;
 const active=id=>!!id&&id===owner&&id===RDStore.scope&&id===RDCloud.user?.id;
 const check=id=>{if(!active(id))throw Error('account changed')};
 const live=()=>active(owner)&&navigator.onLine&&!document.hidden&&!rdLocked();
 const binding='rd223-diary';
 const htime=x=>new Date(x).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
 function status(){
   if(!active(owner))return RDStore.scope==='guest'?'Только на этом устройстве':'Ждём подключения к аккаунту';
   if(fault)return fault;
   if(RDStore.conflicts().length)return 'Есть разные версии записей';
   if(!navigator.onLine)return RDStore.queued?'Нет сети · изменения в очереди':'Нет сети · доступна сохранённая копия';
   if(activeSync||RDStore.queued)return 'Сохраняем изменения…';
   if(copyFault)return 'Данные на сервере · проверь копии';
   return last?'Сохранено · '+htime(last):'Подключение…';
 }
 function ping(){
   for(const node of document.querySelectorAll('[data-cloud-status]'))node.textContent=status();
 }
 function panel(){
   return '<button class="cloud-summary" data-a="cloudPanel">'+svg('<path d="M7 18H6a4 4 0 0 1-1-8 7 7 0 0 1 13-1 5 5 0 0 1 0 9h-1M12 21V10m-4 4 4-4 4 4"/>',23)+'<span><b>Сохранение данных</b><small data-cloud-status>'+esc(status())+'</small></span>'+chevron22()+'</button>';
 }
 function schedule(ms=550){
   if(!owner)return;
   if(activeSync){again=true;return}
   clearTimeout(timer);timer=setTimeout(sync,ms);
 }
 function refreshUI(){
   if(!stale)return;
   if(!modalOpen()&&!fieldFocused()&&!dirty()&&!rdLocked()&&!document.hidden){stale=false;render(false);return}
   clearTimeout(redraw);redraw=setTimeout(refreshUI,450);
 }
 function stop(){
   if(subscription)RDCloud.client?.removeChannel(subscription);
   subscription=null;owner='';again=false;last=copied=delay=0;fault='';copyFault=false;clearTimeout(timer);
 }
 async function boot(){
   try{
     const uid=localStorage.getItem(binding),session=JSON.parse(localStorage.getItem('rd-community-auth')||'null');
     if(uid&&uid===session?.user?.id&&await RDStore.known(uid))await RDStore.switchUser(uid);
   }catch{toast('Не удалось открыть сохранённый аккаунт')}
 }
 let queue=Promise.resolve();
 function switchTo(id,transfer=false){
   const work=async()=>{
     if(id && RDCloud.user?.id!==id)return;
     if(RDStore.scope!==(id||'guest')){
       await RDStore.switchUser(id,transfer);
       tab=0;lastTab=-1;ps=0;DR={};openedProgram=null;sel=T();F=null;PEND=null;AFTER=null;render(false);
     }
     if(id)localStorage.setItem(binding,id);
     else localStorage.removeItem(binding);
   };
   return queue=queue.then(work,work);
 }
 async function attach(person,force=false){
   const id=person?.id;
   clearTimeout(attachTimer);
   if(!id||!person.approved||person.blocked){if(owner){stop();offered=''}return}
   if(active(id))return;
   if(rdLocked()||document.hidden||RDCloud.user?.id!==id)return;
   if(joinJob)return joinJob;
   if(offered===id&&!force)return;
   if(dirty()||fieldFocused()||modalOpen()&&!document.querySelector('#social')&&!force){
     attachTimer=setTimeout(()=>{if(RDCloud.user?.id===id&&!active(id))attach(person).catch(()=>{})},1300);return;
   }
   joinJob=(async()=>{
     let transfer=false;
     const known=await RDStore.known(id);
     if(RDStore.scope==='guest'&&!known&&RDStore.used()){
       const allow=await rdAsk('Задачи, финансы, тренировки, фото и история с этого устройства будут сохранены в аккаунте @'+person.handle+'. Если записи отличаются, RD предложит выбрать версию.','Перенести','Перенести данные в аккаунт?','Позже');
       if(!allow){offered=id;ping();return}
       transfer=true;
     }
     if(RDCloud.user?.id!==id||rdLocked()||document.hidden)return;
     await switchTo(id,transfer);
     if(RDCloud.user?.id!==id||RDStore.scope!==id)return;
     stop();owner=id;offered=id;
     subscription=RDCloud.client.channel('diary-'+id).on('postgres_changes',
       {event:'*',schema:'public',table:'rd3_heads',filter:'owner=eq.'+id},()=>schedule(500))
       .subscribe(state=>{if(state==='SUBSCRIBED')schedule(300)});
     ping();schedule(10);
   })();
   try{await joinJob}finally{joinJob=null}
 }
 const mediaKey=k=>k==='avatar'||k==='buddyAvatar';
 const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await data.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('');
 async function pack(row,id){
   if(!mediaKey(row.key)||row.deleted||!row.value)return row;
   const [prefix,base64]=row.value.split(',');
   const type=prefix.slice(5).split(';')[0].replace('image/jpg','image/jpeg');
   const data=new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))],{type}),media=await sha(data);
   check(id);
   const {error}=await RDCloud.client.storage.from('rd3-private').upload(id+'/'+media,data,{contentType:data.type,upsert:false});
   if(error&&+error.statusCode!==409&&!/already exists/i.test(error.message))throw error;
   return {...row,value:{media}};
 }
 async function unpack(row,id,cache){
   if(!mediaKey(row.key)||row.deleted||!row.value)return row;
   const digest=row.value.media;
   if(!/^[a-f0-9]{64}$/.test(digest))throw Error('media');
   if(cache.has(digest))return {...row,value:cache.get(digest)};
   const {data,error}=await RDCloud.client.storage.from('rd3-private').download(id+'/'+digest);
   if(error||data.size>5242880||await sha(data)!==digest)throw Error('media');
   const value=await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=no;reader.readAsDataURL(data)});
   return {...row,value};
 }

 async function exchange(id){
   let cursor=await RDStore.getCursor();
   for(let round=0;round<300;round++){
     check(id);
     if(!live())return;
     if(dirty()||fieldFocused()&&!document.querySelector('#social')){again=true;return}
     const pending=await RDStore.pending(80),cache=new Map(),batch=[];
     let bytes=0;
     for(const item of pending){
       const row=await pack(item,id);
       bytes+=new Blob([JSON.stringify(row)]).size;
       if(bytes>1700000&&batch.length)break;
       if(row.value?.media)cache.set(row.value.media,item.value);
       batch.push(row);
     }
     check(id);
     const writing=batch.length>0;
     const data=await RDCloud.rpc(writing?'rd3_push':'rd3_pull',writing?
       {p_owner:id,p_changes:batch}:{p_owner:id,p_after:cursor,p_count:300});
     if(!data||data.head<cursor)throw Error('revision');
     const rows=await Promise.all(data.records.map(r=>unpack(r,id,cache)));
     check(id);
     if(rows.length)await RDStore.applyRemote(rows,id);
     check(id);
     if(writing&&data.before===cursor)cursor=data.head;
     else if(!writing&&rows.length)cursor=rows.at(-1).rev;
     await RDStore.setCursor(cursor,id);
     if(!writing&&cursor===data.head){
       last=Date.now();fault='';delay=0;
       if(cursor&&Date.now()-copied>3600000&&!RDStore.conflicts().length){
         try{await RDCloud.rpc('rd_copies',{mode:'auto'});check(id);copied=Date.now();copyFault=false}
         catch{if(active(id))copyFault=true}
       }
       return true;
     }
   }
   again=true;
 }
 function sync(){
   if(activeSync)return activeSync;
   if(!live())return Promise.resolve(false);
   const id=owner;
   clearTimeout(timer);
   activeSync=exchange(id).catch(()=>{
     if(active(id)){
       fault='Нет подтверждения от сервера · повторим автоматически';
       delay=Math.min(90000,delay?delay*2:3000);
     }
     return false;
   }).finally(()=>{
     activeSync=null;ping();
     if(again||delay){again=false;schedule(delay||900)}
   });
   ping();return activeSync;
 }
 async function beforeReplace(){
   if(RDStore.scope==='guest')return true;
   const id=owner;
   if(!live()||!await sync()||!active(id)||RDStore.queued||RDStore.conflicts().length){
     toast('Дождись сохранения данных и проверь версии записей');return false;
   }
   await RDCloud.rpc('rd_copies',{mode:'save'});check(id);
   return true;
 }
 function buttons(){
   const conflicts=RDStore.conflicts();
   return conflicts.map((r,i)=>'<button class="b gh" data-a="cloudConflict" data-i="'+i+'">'+esc(field(r.key))+' · выбрать версию</button>').join('');
 }
 function field(k){
   const [f,d]=k.split(':');
   const names={plan:'Цикл',daily:'Ежедневные задачи',wplan:'Тренировки',wdaily:'Ежедневные тренировки',once:'Задачи',done:'Отметки',tx:'Операция',st:'Стрик',body:'Тело',logs:'Дневник',avatar:'Фото',cards:'Карты',theme:'Тема',goals:'Цели',programs:'Программы'};
   return (names[f]||f)+(d&&/^\d{4}-/.test(d)?' · '+d:'');
 }
 const box=body=>modal('<section id="cloud-box"><h3>Сохранение данных</h3>'+body+'<button class="b gh" data-a="close">Готово</button></section>');
 A.cloudPanel=async()=>{
   if(!active(owner)){
     box('<p>'+esc(status())+'. У каждого аккаунта свои личные данные. После одобрения подключи облако, чтобы вернуть их на другом устройстве.</p><button class="b" data-a="'+(RDCloud.user?'cloudConnect':'community')+'">'+(RDCloud.user?'Подключить':'Войти в RD')+'</button>');return;
   }
   const id=owner;
   box('<small data-cloud-status>'+esc(status())+'</small><button class="b" data-a="cloudNow">Сохранить сейчас</button>'+buttons()+
     '<b class="cloud-history">Резервные копии</b><p>Хранятся три последние версии. При наличии изменений RD сохраняет копию раз в сутки и перед сбросом или восстановлением.</p><div id="cloud-copies">Загрузка…</div>'+
     '<button class="b gh" data-a="cloudCopy">Создать копию</button>');
   const list=$('#cloud-copies');
   try{
     const rows=await RDCloud.rpc('rd_copies');
     if(!active(id)||!list.isConnected)return;
     list.innerHTML=rows.map(c=>'<button class="b gh" data-a="cloudRestore" data-r="'+c.rev+'"><span>'+htime(c.at)+'</span><span>Восстановить</span></button>').join('')||'Копий пока нет';
   }catch{list.textContent='Не удалось открыть копии. Проверь интернет.'}
 };
 A.cloudNow=async()=>{if(await sync())toast(RDStore.conflicts().length?'Выбери версии записей':'Изменения сохранены');else toast('Проверь подключение');await A.cloudPanel()};
 A.cloudCopy=async()=>{if(await beforeReplace()){toast('Копия актуальна');await A.cloudPanel()}};
 A.cloudConnect=async()=>{
   const p=await RDCloud.rpc('rd3_me');
   if(!p?.approved)return A.community();
   await attach(p,true);await A.cloudPanel();
 };
 A.cloudRestore=async({r})=>{
   const id=owner;
   if(!active(id)||!await rdAsk('Существующие записи заменятся данными из этой копии на всех устройствах. Перед этим RD сохранит текущее состояние.','Восстановить','Вернуть копию?','Отмена',true))return;
   const rows=await RDCloud.rpc('rd_copies',{mode:'read',version_id:Number(r)});
   const state=RDStore.recover(await Promise.all(rows.map(row=>unpack(row,id,new Map()))));
   if(!await beforeReplace())return;
   check(id);
   await RDStore.replace(state);close();render(false);schedule(0);toast('Данные восстановлены');
 };
 let chosen;
 A.cloudConflict=({i})=>{
   const r=chosen=RDStore.conflicts()[i];
   if(!r)return A.cloudPanel();
   const view=o=>{
     if(o.deleted)return 'Удалено';
     const value=JSON.parse(o.raw);
     if(mediaKey(o.key))return '<img width="74" height="74" src="'+esc(value)+'" alt="Фото">';
     const labels={t:'Название',n:'Название',a:'Сумма',k:'Вид',c:'Карта',date:'Дата',goal:'Цель',name:'Название',weight:'Вес',energy:'Энергия',mood:'Настроение',sleep:'Сон',water:'Вода',kcal:'Калории',meals:'Еда'};
     function describe(v){
       if(v===null)return 'Нет данных';
       if(typeof v==='boolean')return v?'Да':'Нет';
       if(Array.isArray(v))return v.length?v.map(describe).join(' · '):'Пусто';
       if(typeof v==='object')return Object.entries(v).filter(([k])=>k!=='id').map(([k,x])=>(labels[k]||k)+' — '+describe(x)).join('\n');
       return String(v);
     }
     return esc(describe(value)||'Пусто');
   };
   box('<b>'+esc(field(r.key))+'</b><small>На устройстве</small><pre>'+view(r)+'</pre><button class="b" data-a="cloudPick" data-k="local">Оставить с устройства</button><small>На сервере</small><pre>'+view(r.remote)+'</pre><button class="b gh" data-a="cloudPick" data-k="remote">Взять с сервера</button>');
 };
 A.cloudPick=async({k})=>{
   if(!chosen||!RDStore.conflicts().includes(chosen))return A.cloudPanel();
   await RDStore.resolveConflict(chosen.localId,k);
   chosen=null;schedule(5);await A.cloudPanel();
 };
 addEventListener('rd-auth',()=>{
   const id=RDCloud.user?.id;
   if(owner&&id===owner)return;
   clearTimeout(attachTimer);stop();offered='';chosen=null;
   if(RDStore.scope!=='guest'&&id!==RDStore.scope){
     $('#app').inert=true;
     switchTo(null).then(()=>{$('#app').inert=modalOpen()||rdLocked();ping()}).catch(()=>location.reload());
   }
 });
 addEventListener('rd:dirty',()=>{ping();schedule()});
 addEventListener('rd:redraw',()=>{stale=true;refreshUI()});
 addEventListener('offline',ping);
 for(const e of ['online','pageshow','rd-unlocked'])addEventListener(e,()=>schedule(300));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){schedule(200);refreshUI()}});
 setInterval(()=>{if(live())schedule(100)},60000);
 return {attach,boot,panel,status,sync,beforeReplace};
})();
