'use strict';
const Season=(()=>{
// Distinct stops for the first 59 levels. Silver, ocean, jade, amber, ruby and violet.
 const hues=[210,203,195,186,177,167,157,150,141,129,111,94,77,64,54,46,38,31,24,16,8,1,354,347,339,331,323,314,305,295,285,276,268,260,252,244,235,226,217,208,198,188,174,162,148,125,86,67,48,32,14,357,341,317,291,265,231,173,43];
 function metal(l){
 const h=hues[l-1]??(l*137.508)%360,s=l===1?10:l<40?68:90,edge=l<40?18:-25;
 return '--tint:hsl('+h+' '+s+'% 65%);--edge:hsl('+((h+edge+360)%360)+' '+s+'% 46%);--shine:hsl('+h+' 90% 94%)'
 }
 const jewel=l=>'<span class="levelJewel" style="'+metal(l)+'" aria-label="Уровень '+l+'"><span>'+l+'</span></span>';
 function promote(l){
 if(rdLocked())return;
 document.getElementById('promotionRD')?.remove();
 const e=document.createElement('div');e.id='promotionRD';e.setAttribute('role','status');e.innerHTML=jewel(l)+'<b>Новый уровень</b>';document.body.append(e);setTimeout(()=>e.remove(),2450)
 }
 function previousRank(t){
 let latest=view.stats?.reduce((day,s)=>s.day>day?s.day:day,'')||'';
 const before=m=>m.score-(view.stats?.find(s=>s.uid===m.uid&&s.day===latest)?.points||0);
 return 1+view.team.filter(m=>before(m)>before(t)).length-rank(t)
 }
 const start='2027-01-05',end='2027-06-01',final='2027-06-02';
 const names={home:'Бытовая',skill:'Навык',rest:'Восстановление',sport:'Тренировка',month:'Норматив',decision:'Решение',bonus:'Итоги',undo:'Отмена',cancel:'Аннулировать',fine:'Только штраф'};
 const rates={home:.5,skill:1.5,rest:1.5,sport:2},name=k=>names[k]||'Задача',rate=k=>rates[k],kind=t=>t?.w?'sport':['rest','skill'].includes(t?.block)?t.block:'home';
 const props=block=>({block,w:block==='sport'?1:0}),num=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:8}),sign=n=>(n>0?'+':'')+num(n);
 const options=Object.keys(rates).map(k=>[k,name(k)+' · +'+num(rate(k))]);
 const field=t=>({k:'block',l:'Блок и баллы',o:options,v:kind(t)});
 const today=moscowDay;
 const who=()=>RDCloud.user?.id, api=(op,x={})=>RDCloud.rpc('rd_summer',{op,x}),C=()=>RDCommunity;
 const key=()=> 'rd-300:'+RDStore.scope;
 let fallbackKey='',fallbackData={};
 const get=()=>{
   if(RDStore.season)return RDStore.season;
   if(key()!==fallbackKey){fallbackKey=key();try{fallbackData=JSON.parse(localStorage.getItem(key()))||{}}catch{fallbackData={}}}
   return fallbackData
 };
 const put=data=>RDStore.stageSeason(data);
 const snapshot=()=>({owner:RDStore.scope,...structuredClone(get())});
 function guestRestore(o){
   if(RDStore.scope!=='guest'||o?.owner!=='guest'||!Number.isFinite(o.total))return null;
   return {total:o.total,day:o.day,marks:o.marks||{},days:o.days||{}}
 }
 function resume(o){
   if(!who()||who()!==RDStore.scope||o?.owner!==who()||!Array.isArray(o.queue))return;
   const s=get(),queue=[...(s.queue||[])],ids=new Set(queue.map(e=>e.token));
   for(const e of o.queue){
     if(!e||!isDay(e.day)||typeof e.item!=='string'||!e.item||e.item.length>150||typeof e.token!=='string'||!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(e.token)||!Object.hasOwn(rates,e.kind)||typeof e.text!=='string'||!e.text.trim()||e.text.length>200||typeof e.on!=='boolean'||(e.kind==='sport'&&e.on&&!e.tracked)||ids.has(e.token))continue;
     queue.push(e);ids.add(e.token)
   }
   put({...s,queue});refresh()
 }
 const fetching=new Set(),checked=new Map();
 function archive(s,day){
   if(s.day&&s.day!==day&&s.marks)s.days={...s.days,[s.day]:s.marks}
 }
 async function ensureDay(day){
   if(day<start||day>=today()||!who()||who()!==RDStore.scope||!navigator.onLine||rdLocked())return;
   const owner=key(),id=owner+day;
   if(fetching.has(id)||Date.now()-(checked.get(id)||0)<60000)return;
   fetching.add(id);
   try{
     const marks=await api('historyDay',{day});
     if(owner!==key()||rdLocked())return;
     checked.set(id,Date.now());
     const s=get();
     if(JSON.stringify(s.days?.[day])!==JSON.stringify(marks)){
       put({...s,days:{...s.days,[day]:marks}});
       if(tab===1&&sel===day&&!modalOpen())render(false);
     }
   }catch{}finally{fetching.delete(id)}
 }
 let st={},busy=false,again=false,view,screenId=0,read=0,period=7,history=[],lastPull=0;
 const reset=()=>{st={};view=null;history=[];read=0;screenId++;lastPull=0};
 const level=xp=>today()<start?1+Math.floor(xp/XP_PER_LEVEL):1+Math.floor(Math.max(0,get().total||0)/15);
 function bar(xp){
 if(today()<start)return prog(xp%60*100/60)+'<small>'+xp%60+' / 60 XP · с 5 января новая шкала</small>';
 const t=get().total||0;
 return prog(Math.max(0,t)%15*100/15)+'<small>'+num(t)+' балл. · ещё '+num(level()*15-t)+' до повышения</small>'+(get().queue?.length?'<small>Ожидает отправки · '+get().queue.length+'</small>':'');
 }
 
 A.level22=async({n=0}={})=>{
 if(today()<start)return modal('<h3>Уровень профиля</h3><p>До 5 января сохраняется прежняя шкала по 60 XP. С 5 января 2027, 00:00 по Москве все начинают с уровня 1. Дневник и история остаются.</p><p>Каждые 15 баллов — новый уровень. Баллы за первые пять задач дня считаются по их блокам.</p><button class="b" data-a="close">Понятно</button>');
 const snap=get(),owner=key();let rows=[];
 if(who())try{rows=await api('ledger',{offset:+n})}catch{toast('Для истории нужна сеть')}
 if(rdLocked()||owner!==key()||tab!==6)return;
 modal('<h3>Уровень '+level()+'</h3>'+bar()+'<p>Каждые 15 баллов дают уровень. В зачёт идут первые пять отметок в день по Москве. Стрики и цели баллов не дают.</p>'+
 (snap.queue?.length?'<small>Ждут отправки · '+snap.queue.length+'</small>':'')+
 (snap.late?.length?'<p>Подтверди через голосование просроченные отметки за '+esc([...new Set(snap.late.map(t=>t.day))].join(', '))+'</p>':'')+
 rows.map(j=>'<div class="line22"><small>'+esc(j.day)+' · '+esc(j.reason)+'</small><b>'+sign(j.points)+'</b></div>').join('')+
 (rows.length===60?'<button class="b gh" data-a="level22" data-n="'+(+n+60)+'">Дальше</button>':'')+'<button class="b" data-a="close">Готово</button>');
 };
 const alerts=()=>Number(st.state==='pending')+Number(st.state==='in'&&(st.latest||0)>read);
 const slots=d=>{if(today()<start||d!==today())return '';let snap=get();return '<small>Зачёт '+(snap.day===d?Object.values(snap.marks||{}).filter(v=>v>0).length:0)+'/5</small>'};
 function label(t,d,done){
   const k=kind(t),s=get(),now=today();
   const marks=s.day===d?s.marks:s.days?.[d];
   const points=marks?.[t.id];
   if(done&&typeof points==='number')return name(k)+' · '+(points===0?'вне зачёта':sign(points));
   if(d<now||done)return name(k);
   return name(k)+' · '+sign(rate(k))
 }
 async function toggle(d,go){
 const day=sel,t=dayItems(day).find(t=>String(t.id)===d.i),now=today();
 if(!t||day>T())return go();
 if(day!==now||day<start){
 if((get().participant||st.state==='in')&&(now>=start&&now<end||day>=start&&day<end&&now>=end)&&day!==now)return toast('Во время summerd отметки доступны только за сегодня по Москве');
 return go()
 }
 const on=!S.done[day]?.includes(d.i),k=kind(t),owner=key();
 if(on&&k==='sport'&&!await rdAsk('Одно занятие от 40 минут. Сохрани запись трекера для проверки.','Подтверждаю','Тренировка завершена?','Отмена'))return;
 if(owner!==key()||day!==sel||day!==today()||rdLocked()||on===!!S.done[day]?.includes(d.i))return;
 let s={...get()};archive(s,day);if(s.day!==day){s.day=day;s.marks={}}
 const marks={...s.marks},prev=marks[d.i]||0;
 if(on)marks[d.i]=Object.values(marks).filter(x=>x>0).length<5?rate(k):0;else delete marks[d.i];
 s.total=(s.total||0)+(marks[d.i]||0)-prev;s.marks=marks;
 if(RDStore.scope!=='guest'){s.queue=[...(s.queue||[])];s.queue.push({day,on,item:d.i,kind:k,tracked:k==='sport',text:t.t.slice(0,200)||name(k),token:crypto.randomUUID()})}
 try{put(s)}catch{return toast('Нет места для записи. Освободи память.')}
 go();if(on&&marks[d.i]===0)toast('Выполнено · пять мест уже заняты');
 if(on&&s.total>=15&&s.total%15<marks[d.i])promote(level());
 if(RDStore.scope!=='guest')refresh()
 }
 async function refresh(){
 if(!who()||who()!==RDStore.scope||!navigator.onLine||rdLocked())return;
 if(busy){again=true;return}
 busy=true;const owner=key();
 try{
 let data;
 if(get().queue?.length){
   if(!await flush()||!await RDVault.sync()||owner!==key()||RDStore.queued||RDStore.conflicts().length){lastPull=0;return}
   if(!who()||who()!==RDStore.scope||rdLocked())return;
   const events=get().queue.slice(0,500);
   data=await api('batch',{events});
   if(owner!==key()||!Array.isArray(data?.rejected))return;
   const current=get(),sent=new Set(events.map(e=>e.token)),bad=new Set(data.rejected.map(r=>r.token));
   const queue=(current.queue||[]).filter(e=>!sent.has(e.token));
   const late=[...(current.late||[]),...events.filter(e=>bad.has(e.token))];
   if(bad.size)toast('Отметка требует проверки · см. историю уровня');
   put({...current,queue,late});
   if(queue.length){again=true;return}
 }else data=await api('status');
 if(owner!==key())return;
 const s={...get()};if(s.queue?.length){again=true;return}
 archive(s,data.day);
 const changed=s.participant!==(data.state==='in')||s.total!==data.total||s.day!==data.day||JSON.stringify(s.marks)!==JSON.stringify(data.marks||{});
 s.participant=data.state==='in';
 st=data;read=s.read||0;lastPull=Date.now();
 if(data.state==='in'&&data.day>=final&&!data.final&&C().admin()&&!s.reviewShown){s.reviewShown=true;put(s);toast('summerd · Проверь итоги в сообществе')}
 if(changed){put({...s,total:data.total,marks:data.marks||{},day:data.day});if(!rdLocked()&&rdReady&&[0,1,6].includes(tab)&&!modalOpen()&&!(tab===6&&ps===2))render(false)}
 if(rdLocked())return;
 C().paintBadge();
 const root=document.querySelector('#md.open #social');
 if(root?.dataset.screen==='home')C().refreshView();
 if(root?.dataset.screen==='summer'){
 if(st.state!=='in'&&root.querySelector('.privateRD'))return C().home();
 if(st.state==='in'&&root.querySelector('#summer-question')&&!val('question')&&!fieldFocused()){
 const next=await api('view');if(root.isConnected&&area()&&root.querySelector('#summer-question')&&!val('question')&&!fieldFocused()&&JSON.stringify(next.polls)!==JSON.stringify(view.polls)){const y=area().scrollTop;view=next;polls();area().scrollTop=y}
 }
 if(root.querySelector('#seasonThread'))await messages();
 else if(root.querySelector('#scoreBoard'))await board(true);
 }
 }catch(e){if(e.code==='42501'){reset();if(document.querySelector('#md.open #social[data-screen=summer]'))close()}}
 finally{busy=false;if(again){again=false;setTimeout(refresh,100)}}
 }
 window.addEventListener('online',refresh);
 setInterval(()=>{if(!document.hidden&&Date.now()-lastPull>(document.querySelector('#md.open #social[data-screen=summer]')?14000:58000))refresh()},5000);
 const b=(op,title,id='',primary=false)=>'<button type="button" class="b '+(primary?'':'gh')+'" data-season="'+op+'" data-id="'+esc(String(id))+'">'+esc(title)+'</button>';
 function entry(section,me){
 if(!me?.approved||(!me.administrator&&!['in','pending'].includes(st.state))||!['admin','inbox'].includes(section))return '';
 let sub=st.state==='pending'?'Тебя пригласили · ответить':st.state==='in'?(st.final?'Итоги':st.day>=final?'Проверка итогов':alerts()?'Новое сообщение':'Рейтинг и закрытый чат'):'Выбрать участников';
 return '<button class="seasonHero" data-social="summer"><span>summerd<small>'+sub+'</small></span><i>2027  ›</i></button>'
 }
 const area=()=>document.querySelector('#md.open #social .seasonArea');
 const draw=(title,html,back='summer')=>{
 screenId++;C().page('summer',title,'<div class="social-body seasonArea">'+html+'</div>',back)
 };
 const card=html=>'<section class="sumCard">'+html+'</section>';
 const person=id=>esc(C().lookup(id)?.label||view?.team?.find(t=>t.uid===id)?.label||'Участник');
 const line=(left,right)=>'<div class="sumLine"><span>'+left+'</span><b>'+right+'</b></div>';
 const rules='<p>5 января — 31 мая 2027 · Москва. Первые пять отметок по порядку нажатий. Отмена освобождает место без автозамены.</p><p>Быт · 0,5. Навык и восстановление · 1,5. Тренировка · 2. Только отдельные занятия от 40 минут с записью трекера.</p><p>За месяц меньше 8 тренировок — минус балл за каждую недостающую. От 8 до 17 — плюс 3, от 18 — плюс 5.</p><p>Фото 5 января и 1 июня. Итоги 2 июня. Подарок до 10 000 ₽ оплачивают проигравшие до 21 июня. Выход до 1 апреля · 5 000 ₽ в фонд.</p>';
 async function open(){
 const id=++screenId,root=document.querySelector('#md.open #social'),data=await api('status');if(id!==screenId||!root?.isConnected||!modalOpen()||rdLocked())return;st=data;
 if(get().participant!==(st.state==='in'))put({...get(),participant:st.state==='in'});if(st.state==='in')return board();
 const join=st.state==='pending'&&st.day<start;
 draw('summerd',card('<h3>Сезон 2027</h3>'+rules)+(join?b('join','Принять приглашение','',true)+b('reject','Отклонить'):'')+(C().admin()?b('roster','Участники и приглашения'):''),'home')
 }
 async function roster(){
 const root=area(),v=await api('roster');if(!root?.isConnected||!area())return;
 draw('Приглашения',C().people().filter(p=>p.approved).map(p=>card(line(person(p.id),({in:'Участвует',pending:'Ожидает',no:'Отклонено',left:'Вышел'})[v[p.id]]||'')+
 (st.day<start&&(!v[p.id]||v[p.id]==='no')?b('invite',p.id===who()?'Пригласить себя':'Пригласить',p.id):''))).join(''))
 }
 function score(t){return t.score+(!view.finish.closed&&st.day>=final?25*(Number(!!t.personal)+Number(!!t.optional)+Number(view.finish.body===t.uid)):0)}
 const rank=t=>1+view.team.filter(other=>score(other)>score(t)).length;
 function panel(){
 const finished=view.finish.closed,admin=C().admin(),ready=st.day>=final,items=view.team.slice().sort((a,b)=>score(b)-score(a));
 return '<div class="privateRD" id="scoreBoard">'+
 '<div class="sumTitle">'+(finished?'Итоги · '+person(view.finish.winner):ready?'Предварительный итог':st.day<start?'До старта · '+Math.ceil((Date.parse(start)-Date.parse(st.day))/86400000)+' дн.':st.day===end?'Финальные фото':'До финиша · '+Math.ceil((Date.parse(end)-Date.parse(st.day))/86400000)+' дн.')+'</div>'+
 items.map(t=>{const s=score(t),lv=Math.floor(Math.max(0,s)/15)+1,p=C().lookup(t.uid);
 const drift=previousRank(t);
 return '<button class="rankRD" style="'+metal(lv)+'" data-season="member" data-id="'+t.uid+'"><strong>'+rank(t)+(drift?'<em class="'+(drift<0?'down':'')+'">'+(drift>0?'↑':'↓')+Math.abs(drift)+'</em>':'')+'</strong>'+(p?C().badge(p):'<span class="emptyFace"></span>')+'<span class="rankText"><b>'+person(t.uid)+'</b><small><span class="score">'+num(s)+' б.</span> · '+t.workouts+' трен.</small>'+prog(Math.max(s,0)%15*100/15)+'<small>Ещё '+num(lv*15-s)+' до ур. '+(lv+1)+'</small></span>'+jewel(lv)+'</button>'}).join('')+
 '<div class="sumPair">'+b('room','Чат'+(alerts()?' •':''),'',true)+b('polls','Опросы')+'</div>'+
 b('member','Мои задания и фото',who())+b('stats','Статистика и журнал')+
 (admin?b('roster','Управление участниками')+(ready&&!finished?b('final','Подвести итоги'):''):'')+
 '<details class="sumCard"><summary>Правила summerd</summary>'+rules+(st.day<'2027-04-01'?b('leave','Выйти из челленджа'):'')+'</details></div>'
 }
 async function board(soft=false){
 const id=screenId,root=document.querySelector('#md.open #social'),next=await api('view');if(id!==screenId||!root?.isConnected||!modalOpen()||rdLocked())return;
 if(soft&&JSON.stringify(view)===JSON.stringify(next))return;
 view=next;
 if(soft){const el=area()?.querySelector('#scoreBoard');if(!el)return;
 const old=[...el.querySelectorAll('.rankRD')].map(e=>[e.dataset.id,e.offsetTop]);el.outerHTML=panel();
 if(!NB.rm)for(let [uid,y] of old){const e=area().querySelector('.rankRD[data-id="'+uid+'"]');if(e&&e.offsetTop!==y)e.animate([{transform:'translateY('+(y-e.offsetTop)+'px)'},{transform:'none'}],{duration:380})}
 }else draw('summerd',panel(),'home')
 }
 function stats(){
 const to=st.day<end?st.day:'2027-05-31',from=period===7?mon(to):period===30?to.slice(0,8)+'01':period===1?to:start;
 draw('Статистика','<div class="sumPair">'+[1,7,30,0].map((n,i)=>b('period',['День','Неделя','Месяц','Сезон'][i],n,period===n)).join('')+'</div>'+
 view.team.map((t,i)=>{const a=(view.stats||[]).filter(s=>s.uid===t.uid&&s.day>=from&&s.day<=to).sort((a,b)=>a.day.localeCompare(b.day));let total=0;const points=[0,...a.map(s=>total+=s.points)];
 const sum=k=>a.reduce((n,r)=>n+(r[k]||0),0), monthly=(view.stats||[]).filter(s=>s.uid===t.uid&&s.day.slice(0,7)===to.slice(0,7)).reduce((n,r)=>n+(r.sport||0),0);
 const timeline=a.map(row=>{const before=uid=>view.stats.filter(s=>s.uid===uid&&s.day<=row.day).reduce((n,r)=>n+r.points,0);return row.day+' · '+sign(row.points)+' · место '+(1+view.team.filter(m=>before(m.uid)>before(t.uid)).length)});
 return card(line(person(t.uid),sign(total))+spark22(points,'seasonGraph'+i,true)+(a.length?'<output>'+timeline.at(-1)+'</output><input type="range" min="0" max="'+(a.length-1)+'" value="'+(a.length-1)+'" aria-label="День активности" data-dates="'+esc(JSON.stringify(timeline))+'">':'<small>Пока нет активности</small>')+line('Задачи · тренировки',sum('tasks')+' · '+sum('sport'))+line('Бонусы · списания',sign(sum('bonus'))+' · '+sign(sum('loss')))+line('Норма за '+to.slice(0,7),monthly+' / 8')+prog(monthly/8*100))}).join('')+
 '<h3>Последние события</h3>'+card((view.feed||[]).map(e=>line(person(e.uid)+'<small>'+esc(e.day)+' · '+esc(e.reason||name(e.kind))+(e.actor?' · '+person(e.actor):'')+'</small>',sign(e.points))).join('')||'Пока пусто'))
 }
 const input=(key,title,val='',tag='text')=>'<label>'+title+'<input id="summer-'+key+'" type="'+tag+'" value="'+esc(val)+'" maxlength="600"></label>';
 const val=k=>document.getElementById('summer-'+k)?.value.trim();
 function member(id){
 const t=view.team.find(t=>t.uid===id),mine=id===who(),admin=C().admin(),review=admin&&st.day>=final&&!view.finish.closed;
 draw(t.label,card(line('Тренировки',t.workouts)+(t.audit?'<small>Проверено</small>':'')+line('Тело',view.finish.body===id?'+25':t.photos+' / 6 фото')+line('Личное дело',t.personal?'+25':t.personal===false?'0':'')+esc(t.goal||'Не указано')+line('Дополнительное',t.optional?'+25':t.optional===false?'0':'')+esc(t.extra||'Не указано'))+
 (mine&&st.day<start?card(input('goal','Личное дело · результат и способ проверки',t.goal||'')+input('extra','Согласованная дополнительная цель',t.extra||'')+b('goal','Сохранить до старта')):'')+
 (mine||admin?b('photos','Фотографии · закрытый доступ',id):'')+
 (review?card('<h3>Итоговая проверка</h3><p>Сверь отметки с трекером и подтверждениями целей.</p>'+['personal','optional'].map((k,i)=>'<label><input type="checkbox" id="summer-'+k+'" '+(t[k]?'checked ':'')+(!(i?t.extra:t.goal)?'disabled':'')+'>'+['Личное дело','Дополнительная цель'][i]+' · +25</label>').join('')+b('audit','Тренировки проверены · сохранить',id)+(t.photos===6?b('body','Победитель по телу',id):'')):'')+
 (st.day>=start?card(input('day','Запросить подтверждение за дату',st.day>=end?'2027-05-31':st.day,'date')+b('proof','Показать отметки',id)):''))
 }
 async function photos(id){
 draw('Фото · summerd',card('Спереди, сзади и сбоку. Один свет, одинаковая поза, без фильтров. Снимки видны тебе и администратору. Для передачи в ChatGPT нужно отдельное согласие. После загрузки заменить снимок нельзя.')+
 [start,end].map(d=>card('<h3>'+d+'</h3><div class="sumPair">'+[1,2,3].map(i=>'<label class="photoRD" data-path="'+id+'/'+d+'/'+i+'.jpg">'+['Спереди','Сзади','Сбоку'][i-1]+'</label>').join('')+'</div>')).join(''));
 for(let node of area().querySelectorAll('[data-path]')){
 const path=node.dataset.path;
 const {data}=await RDCloud.client.storage.from('rd-summerd').download(path);
 if(!node.isConnected||!area()||rdLocked())return;
 if(data){const img=new Image(),url=URL.createObjectURL(data);img.onload=img.onerror=()=>URL.revokeObjectURL(url);img.src=url;node.append(img);img.onclick=()=>node.classList.toggle('zoomRD')}
 else if(id===who()&&path.split('/')[1]===st.day){
 const file=document.createElement('input');file.type='file';file.accept='image/*';node.append(file);
 file.onchange=async()=>{
 if(!file.files[0]||!await rdAsk('Замена после загрузки недоступна.','Сохранить','Загрузить фото?'))return;
 file.disabled=true;
 try{
 const img=new Image(),url=URL.createObjectURL(file.files[0]);img.src=url;try{await img.decode()}finally{URL.revokeObjectURL(url)}
 const canvas=document.createElement('canvas'),s=Math.min(1,1800/Math.max(img.width,img.height));canvas.width=img.width*s;canvas.height=img.height*s;canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
 const blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.88));
 const {error}=await RDCloud.client.storage.from('rd-summerd').upload(path,blob,{contentType:'image/jpeg'});
 if(error)throw error;if(node.isConnected)photos(id)
 }catch{toast('Не удалось загрузить фото');file.disabled=false}
 }
 }else node.append(' · нет')
 }
 }
 let target=null;
 function polls(){
 draw('Опросы',(!view.finish.closed?input('question','Общий вопрос')+b('question','Создать опрос')+card('Для проверки баллов открой участника в рейтинге и выбери дату.'):'')+
 (view.polls||[]).map(q=>{
 const votes=Object.entries(q.votes),eligible=view.team.filter(t=>t.uid!==q.subject);
 return card('<small>№'+q.id+' · '+person(q.author)+' · '+esc(q.day||q.at.slice(0,10))+'</small><h3>'+esc(q.reason)+'</h3>'+
 (q.subject?line(person(q.subject),name(q.proposal))+line('Было · '+num(q.oldscore||0),'Изменение '+sign(q.delta))+line('Штраф','−'+num(q.fine)):'')+
 votes.map(([u,yes])=>line(person(u),yes?'За':'Против')).join('')+
 (q.applied?'<small>Решение исполнено</small>':view.finish.closed?'':(who()!==q.subject&&!(who() in q.votes)?'<div class="sumPair">'+b('yes','За',q.id)+b('no','Против',q.id)+'</div>':'')+
 (C().admin()&&q.subject&&eligible.length>=2&&eligible.every(t=>q.votes[t.uid])?b('apply','Исполнить решение',q.id):'')))
 }).join(''))
 }
 async function proof(uid){
 const root=area(),day=val('day'),marks=await api('proof',{uid,day});if(!root?.isConnected||!area())return;target={uid,day,marks};
 draw('Проверка',card(person(uid)+' · '+esc(day)+'<p>Запроси доказательство в чате. Дай участнику ответить до голосования.</p>')+
 '<select id="summer-item">'+marks.map((m,i)=>'<option value="'+i+'">№'+(i+1)+' · '+name(m.kind)+' · '+sign(m.points)+'</option>').join('')+'<option value="-1">Пропущенная отметка</option></select>'+
 input('reason','Действие, причина и решение')+
 '<select id="summer-kind">'+['fine','cancel',...Object.keys(rates)].map(k=>'<option value="'+k+'">'+name(k)+'</option>').join('')+'</select>'+
 input('fine','Штраф в баллах','0','number')+b('dispute','Вынести на голосование')+b('room','Перейти в чат'))
 }
 async function messages(older=false){
 const box=document.getElementById('seasonThread');if(!box||!older&&history.length&&st.latest===history.at(-1).id&&box.dataset.noCache!=='yes')return;
 box.dataset.noCache='';const rows=await api('messages',older&&history.length?{before:history[0].id}:{});
 if(!box.isConnected||!area()||rdLocked())return;
 const top=box.scrollTop,h=box.scrollHeight,bottom=h-top-box.clientHeight<70;
 const prev=history.at(-1)?.id;
 history=[...new Map([...history,...rows].map(m=>[m.id,m])).values()].sort((a,b)=>a.id-b.id);
 if(!older&&prev&&prev===history.at(-1)?.id)return;
 if(older||!prev)box.dataset.more=String(rows.length===60);
 box.innerHTML=(box.dataset.more==='true'?b('older','Загрузить предыдущие'):'')+(history.map(m=>'<div class="summerMsg '+(m.author===who()?'self':'')+'"><small>'+(C().lookup(m.author)?C().badge(C().lookup(m.author)):'')+person(m.author)+' · '+new Date(m.at).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</small>'+esc(m.body)+'</div>').join('')||'<p class="social-note">Начни разговор</p>');
 box.scrollTop=older?top+box.scrollHeight-h:bottom||!prev?box.scrollHeight:top;
 if(!older&&prev&&!NB.rm)box.lastElementChild?.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:245});
 read=history.at(-1)?.id||0;put({...get(),read});C().paintBadge()
 }
 async function room(){
 history=[];draw('Чат · summerd','<div class="privateRD sumPair">'+b('polls','Опросы')+b('board','Рейтинг')+'</div><div id="seasonThread" role="log"></div><div class="sumCompose"><textarea rows="1" maxlength="2000" placeholder="Сообщение" id="summer-msg"></textarea>'+b('send','↑','',true)+'</div>');
 await messages()
 }
 async function run(op,id,el){
 if(op==='room')return room();
 if(op==='send'){
 const field=document.querySelector('#summer-msg'),text=field.value.trim();if(!text)return;
 field.focus();if(field.previous!==text){field.previous=text;field.token=crypto.randomUUID()}
 await api('send',{text,token:field.token});if(!field.isConnected)return;if(field.value.trim()===text){field.value='';field.style.height=''}field.previous=null;modalDirty=false;document.getElementById('seasonThread').dataset.noCache='yes';await messages();let box=document.getElementById('seasonThread');if(box)box.scrollTop=box.scrollHeight;return
 }
 if(op==='older')return messages(true);
 if(op==='member')return member(id);
 if(op==='photos')return photos(id);
 if(op==='proof')return proof(id);
 if(op==='roster')return roster();
 if(op==='invite'){if(await rdAsk('Приглашение увидит только выбранный участник.','Пригласить','Пригласить в summerd?')){await api(op,{uid:id});if(el.isConnected)return roster()}return}
 if(op==='period'||op==='stats'){if(id)period=Number(id);return stats()}
 if(op==='board')return board();
 if(op==='final'){
 draw('Проверка итогов',card('Выбери победителя по телу через профиль участника. При ничьей лидеров укажи лучшего из них по телу. Бонус второй раз не начисляется.')+view.team.map(t=>b('member',t.label+(t.audit?' · проверено':' · проверить'),t.uid)).join('')+
 '<select id="summer-winner"><option value="">По баллам</option>'+view.team.map(t=>'<option value="'+t.uid+'">'+esc(t.label)+'</option>').join('')+'</select>'+b('finish','Зафиксировать итог навсегда'));return
 }
 if(op==='polls'||op==='question'||op==='dispute'||op==='yes'||op==='no'||op==='apply'){
 if(op==='question'){if(val('question').length<4)return toast('Напиши вопрос подробнее');await api('poll',{text:val('question')})}
 if(op==='dispute'){
 const m=target.marks[+val('item')],k=val('kind'),fine=val('fine');
 if(!fine||+fine<0||(!m&&k==='cancel')||val('reason').length<4)return toast('Проверь решение, причину и штраф');
 if(!await rdAsk(name(k)+' · изменение '+sign(k==='fine'?0:k==='cancel'?-m.points:m?.points===0?0:rate(k)-(m?.points||0))+' · штраф '+fine,'Создать','Подтвердить опрос?'))return;
 await api('poll',{uid:target.uid,day:target.day,item:m?.item||'offline',kind:k,fine,text:val('reason')})
 }
 if(op==='yes'||op==='no'){if(!await rdAsk('После голосования ответ нельзя изменить.',op==='yes'?'За':'Против','Подтвердить голос?'))return;await api('vote',{id,yes:op==='yes'})}
 if(op==='apply'&&await rdAsk('Решение исполнится один раз.','Исполнить','Изменить баллы?'))await api('apply',{id});
 const next=await api('view');if(el.isConnected){view=next;polls()}return
 }
 if(op==='leave'&&!await rdAsk('Взнос в фонд 5 000 ₽. Доступ к чату закроется.','Выйти','Выйти из summerd?','Остаться',true))return;
 if(op==='finish'&&view.team.some(t=>!t.audit))return toast('Проверь каждого участника');
 if(op==='finish'&&!await rdAsk('Проверь голосования и все результаты. Отменить итог нельзя.','Завершить','Определить победителя?'))return;
 if(op==='body'&&!await rdAsk('Все участники дали отдельное согласие на передачу фото для сравнения?','Подтвердить','Результат по телу?'))return;
 if(op==='goal'&&val('goal').length<3)return toast('Опиши проверяемый результат');
 const x=op==='goal'?{text:val('goal'),extra:val('extra')}:op==='audit'?{uid:id,personal:$('#summer-personal').checked,optional:$('#summer-optional').checked}:op==='finish'?{uid:val('winner')||null}:id?{uid:id}:{};
 await api(op,x);if(!el.isConnected)return;
 if(['reject','leave'].includes(op)){put({...get(),participant:false});reset();C().home();refresh();return}
 await open()
 }
 document.addEventListener('click',async e=>{
 const el=e.target.closest('#md.open [data-season]');if(!el||el.disabled||rdLocked()||ignoreRelease&&e.isTrusted&&e.detail)return;
 el.disabled=true;try{await run(el.dataset.season,el.dataset.id,el)}catch(error){toast(error.code==='42501'?'Нет доступа или не завершена проверка':error.code==='23514'?'Проверь места, отметки и лимит задач':'Не удалось сохранить. Проверь данные и подключение.')}finally{el.disabled=false}
 });
 document.addEventListener('input',e=>{if(e.target.id==='summer-msg'){e.target.style.height='auto';e.target.style.height=Math.min(104,e.target.scrollHeight+2)+'px'}if(e.target.dataset.dates)e.target.previousElementSibling.textContent=JSON.parse(e.target.dataset.dates)[e.target.value]});
 document.addEventListener('keydown',e=>{if(e.target.id==='summer-msg'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();area().querySelector('[data-season=send]').click()}});
 let swipe;
 document.addEventListener('pointerdown',e=>{
 const root=e.target.closest('#social');if(!root||!e.isPrimary||e.button!==0||e.target.closest('input,button,textarea,select,.message-actions')||!root.querySelector('#rd-thread,#seasonThread'))return;
 swipe={root,id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),dx:0}
 });
 document.addEventListener('pointermove',e=>{
 const g=swipe;if(!g||g.id!==e.pointerId)return;const x=e.clientX-g.x,y=Math.abs(e.clientY-g.y);
 if(!g.dx&&(x< -6||y>8&&y>x))return swipe=null;
 if(!g.dx&&x<10)return;
 g.dx=Math.max(0,x);ignoreRelease=true;
 if(!NB.rm)g.root.style.transform='translate3d('+g.dx+'px,0,0)'
 });
 function stop(e){
 const g=swipe;if(!g||g.id!==e.pointerId)return;swipe=null;if(!g.dx)return;
 const commit=e.type==='pointerup'&&(g.dx>g.root.clientWidth*.3||g.dx>60&&g.dx/(performance.now()-g.t)>.55);
 const done=()=>{g.root.style.transform='';if(commit&&g.root.isConnected)g.root.querySelector('header button')?.click()};
 if(NB.rm)return done();
 g.root.animate([{transform:'translateX('+g.dx+'px)'},{transform:commit?'translateX(100%)':'none'}],{duration:190,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=done
 }
 document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',stop);
 A.seasonAdmin=async()=>{if(!C().admin())return;await C().open();if(document.querySelector('#md.open #social[data-screen=home]'))await open()};
 return {snapshot,guestRestore,resume,ensureDay,jewel,field,kind,name,rate,props,label,level,bar,slots,toggle,entry,alerts,open,refresh,reset}
})();

