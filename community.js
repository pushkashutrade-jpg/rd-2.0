'use strict';
const RDCommunity = (() => {
  const rpc = RDCloud.rpc;
  const members = (action, params = {}) => rpc('rd_members', {action, ...params});
  const pane = () => document.querySelector('#md.open #social');
  const current = () => RDCloud.user?.id;
  const online = () => navigator.onLine && !document.hidden && !rdLocked();
  const field = (name,title,options,value='') =>
    `<label>${title}<input name="${name}" ${options} value="${esc(value)}" required></label>`;
  const button = (action, title, id='', style='gh') =>
    `<button type="button" class="b ${style}" data-social="${action}" data-id="${esc(id)}">${esc(title)}</button>`;
  const date = value => new Date(value).toLocaleDateString('ru-RU', {day:'numeric', month:'long',year:'numeric'});
  const time = value => new Date(value).toLocaleTimeString('ru-RU', {hour:'2-digit', minute:'2-digit'});
  const backIcon = svg('<path d="M15 5L8 12l7 7"/>',22);
  const closeIcon = svg('<path d="M6 6l12 12M6 18L18 6"/>',21);
  const sendIcon = svg('<path d="M12 20V4M5 11l7-7 7 7" stroke-width="2.3"/>',23);
  const tabs = {inbox:'Чаты', friends:'Друзья', people:'Все'};
  const drafts = new Map(), pending = new Map();
  let me = null, people = [], screen = '', selected = '', section = 'inbox', channel;
  let revision = 0, refreshTimer, connected = false, change = 0, identity;
  let history = [], hasOlder = false, conversation = '', lastLevel = 0, activeLoad;

  function report(error) {
    const status = pane()?.querySelector('.social-error');
    if (!status) return;
    let message = 'Не удалось связаться с RD. Повтори попытку.';
    if (!navigator.onLine) message='Нет сети. Проверь подключение.';
    else if (error?.code==='23505') message='Этот ник уже занят. Выбери другой.';
    else if (error?.code==='42501') message='Нет доступа. Проверь статус заявки или код.';
    else if (error?.constructor===Error) message=error.message;
    status.textContent = error ? message : '';
  }
  function page(view, title, html, back='') {
    screen = view;
    revision++;
    modal(`<div id="social" data-screen="${view}">
      <header class="social-head">
       <button class="plain" data-social="${back || 'exit'}" aria-label="${back?'Назад':'Закрыть'}">${back?backIcon:closeIcon}</button>
       <strong>${esc(title)}</strong>
       ${back?`<button class="plain" data-social="exit" aria-label="Закрыть">${closeIcon}</button>`:'<span></span>'}
      </header>
      <div class="social-error" role="status"></div>${html}</div>`);
    pane().parentElement.classList.add('social-sheet');
  }
  function login(mode='login') {
    const invite=mode==='invite', create=mode!=='login';
    page('login',invite?'По приглашению':create?'Заявка на вступление':'Сообщество',`
      <form class="social-form" id="rd-login" data-mode="${mode}">
        <div class="social-welcome">
          <div class="rd-bubbles" aria-hidden="true">${svg('<path d="M5 15 3 19l5-1q2 1 4 1c5 0 9-3.5 9-8s-4-8-9-8-9 3.5-9 8q0 2 2 4Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.8"/>',32)}</div>
          <div><b>${create?'Создай аккаунт':'Чаты RD'}</b><small>${create?'Затем заполни профиль и отправь заявку администратору.':'Общий чат и личные сообщения друзьям'}</small></div>
        </div>
        ${invite?field('code','Ранее выданный код','type="password" autocomplete="off" maxlength="40"'):''}
        ${field('login',create?'Логин':'Логин или почта',
          'autocapitalize="none" spellcheck="false" autocomplete="username" '+(create?'minlength="3" maxlength="24" placeholder="Например, dima_17"':''))}
        ${field('password','Пароль','type="password" '+(create?'autocomplete="new-password" minlength="10" placeholder="От 10 символов"':'autocomplete="current-password"'))}
        <button class="b">${create?'Далее · Профиль':'Войти'}</button>
        ${create?button('login','Уже есть аккаунт'):button('requestLogin','Подать заявку')}
        ${create&&!invite?button('invite','Есть приглашение','','link'):''}
        <small>${create?'Сохрани логин и пароль. Без почты автоматического восстановления пароля нет.':'Для первого входа отправь заявку. Код не нужен.'}</small>
      </form>`,create?'login':'');
  }
  let draftPhoto=null;
  const portraits=new Map();
  const validPhoto=value=>typeof value==='string' && value.length<=24000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value);
  async function loadPortraits(list){
    const known={},ids=new Set(list.map(p=>p.id));
    for(const [id,p] of portraits)if(ids.has(id))known[id]=p.tag;else portraits.delete(id);
    const missing=list.some(p=>p.photo_tag&&known[p.id]!==p.photo_tag);
    const uid=current();
    const photos=missing?await members('photos',{secret:JSON.stringify(known)}):{};
    if(current()!==uid)return;
    for(const p of list){
      if(!p.photo_tag)portraits.delete(p.id);
      else if(validPhoto(photos[p.id]))portraits.set(p.id,{url:photos[p.id],tag:p.photo_tag});
      p.photo=portraits.get(p.id)?.url||null;
    }
  }
  async function changePhoto(source){
    const form=pane()?.querySelector('#rd-identity');
    if(!form)return;
    const url=source instanceof Blob?URL.createObjectURL(source):source;
    const image=new Image();
    const save=form.querySelector('button:not([type=button])');
    save.disabled=true;
    try{
      if(!url)draftPhoto='';
      else{
        image.src=url;await image.decode();
        if(!form.isConnected)return;
        const canvas=document.createElement('canvas'),len=Math.min(image.naturalWidth,image.naturalHeight);
        canvas.width=canvas.height=144;
        const ctx=canvas.getContext('2d');ctx.fillStyle='#191919';ctx.fillRect(0,0,144,144);
        ctx.drawImage(image,(image.naturalWidth-len)/2,(image.naturalHeight-len)/2,len,len,0,0,144,144);
        for(const q of [.9,.76,.62,.48,.32]){
          const jpeg=canvas.toDataURL('image/jpeg',q);
          if(validPhoto(jpeg)){draftPhoto=jpeg;break}
          if(q===.32)throw Error('Фото слишком большое');
        }
      }
      form.querySelector('.portrait-preview').innerHTML=portraitPreview();
      form.querySelector('[data-social=clearPhoto]').hidden=!draftPhoto;
      report(null);modalDirty=true;
    } catch {report(Error('Не удалось прочитать фото. Выбери другое изображение.'))}
    finally{if(source instanceof Blob)URL.revokeObjectURL(url);save.disabled=false}
  }
  function portraitPreview(){
    return validPhoto(draftPhoto)?'<img alt="Фото профиля" src="'+draftPhoto+'">':svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',35);
  }
  document.addEventListener('change',e=>{
    if(e.target.id!=='rd-portrait-file')return;
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    if(file.size>16777216||!/^image\/(?:png|jpeg|jpg|webp|heic|heif)$/i.test(file.type))return report(Error('Выбери фото размером до 16 МБ.'));
    changePhoto(file);
  });
  function profileForm() {
    draftPhoto=me?.photo||null;
    const nick = me?.handle || RDCloud.user?.app_metadata?.rd_login || '';
    page('edit',me?'Изменить профиль':'Профиль сообщества',`
      <form class="social-form" id="rd-identity">
        <div class="portrait-edit">
          <input type="file" id="rd-portrait-file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden>
          <button type="button" class="portrait-preview" data-social="pickPhoto" aria-label="Выбрать фото">${portraitPreview()}</button>
          <div>${button('pickPhoto','Выбрать фото','','link')}${S.avatar?button('usePhoto','Из профиля RD','','link'):''}
          <button type="button" class="link red" data-social="clearPhoto" ${draftPhoto?'':'hidden'}>Удалить фото</button></div>
        </div>
        ${field('name','Имя','maxlength="36"',me?.label || S.displayName || nick)}
        ${field('nick','Ник','maxlength="24" pattern="[A-Za-z0-9_]{3,24}" autocapitalize="none" placeholder="3–24 символа a–z, 0–9, _" '+(me?'readonly':''),nick)}
        <label>О себе<textarea name="bio" maxlength="180" rows="3">${esc(me?.bio || '')}</textarea></label>
        <small>После одобрения участники увидят фото, имя, ник, описание, уровень и время посещения. Личные данные RD доступны только в твоём аккаунте.</small>
        <button class="b">${me?'Сохранить':'Отправить заявку'}</button>
        ${!me?button('logout','Выйти'):''}
      </form>`, me?'home':'');
  }
  function waiting() {
    page('waiting',me.blocked?'Доступ закрыт':'Заявка отправлена',`
      <div class="social-form">${person(me,false)}
       <p>${me.blocked?'Администратор ограничил доступ к сообществу.':'Когда администратор одобрит заявку, здесь откроются чаты и список друзей.'}</p>
       ${button('refresh','Проверить статус','','')}

       ${button('logout','Выйти')}</div>`);
  }
  function seen(p) {
    if (p.blocked) return 'Доступ закрыт';
    if (!p.approved) return 'Ждёт одобрения';
    if (p.active && online()) return 'В сети';
    if (!p.last_seen) return 'Не в сети';
    const minutes = Math.floor((Date.now()-Date.parse(p.last_seen))/60000);
    return minutes < 1 ? 'Был недавно' : minutes < 60 ? 'Был '+minutes+' мин назад' :
      'Был '+date(p.last_seen)+' в '+time(p.last_seen);
  }
  function person(p, clickable=true, open='profile') {
    const tag = clickable?'button':'div';
    const status = p.status==='incoming'?'Хочет добавить тебя':p.status==='sent'?'Заявка отправлена':seen(p);
    return `<${tag} class="social-person" ${clickable?'data-social="'+open+'" data-id="'+p.id+'"':''}>
      ${badge(p)}
      <span><b>${esc(p.label)}</b><small>@${esc(p.handle)} · ${esc(status)}</small></span>
      ${p.approved?`<span class="social-level">Ур. ${p.profile_level}</span>`:''}
      ${clickable?chevron22():''}</${tag}>`;
  }
  const lookup = id => people.find(p=>p.id===id);
  const previews = new Map();
  let inboxRevision=0,friendAlerts=0,joinAlerts=0,readTimer;
  const reading=new Map();
  const amount=(room,last)=>last && (reading.get(room)||0)<last.id ? Number(last.unread)||0 : 0;
  const unread=(room,last)=>amount(room,last)>0;
  const countText=n=>n>99?'99+':String(n);
  function paintBadge(){
    let messages=0;
    for(const [room,item] of previews)messages+=amount(room,item);
    const total=me?.approved?messages+friendAlerts+joinAlerts+Season.alerts():0;
    for(const el of document.querySelectorAll('.community-shortcut')){
      el.classList.toggle('has-news',total>0);
      if(total)el.dataset.count=countText(total);else delete el.dataset.count;
      el.setAttribute('aria-label',total?'Сообщество · сообщений '+messages+', заявок '+(friendAlerts+joinAlerts):'Сообщество');
    }
    const label=pane()?.querySelector('.social-tabs [data-id=inbox]');
    if(label)label.textContent='Чаты'+(messages?' · '+countText(messages):'');
  }
  function applyFeed(feed,seq){
    if(seq!==inboxRevision||!me?.approved)return;
    friendAlerts=feed.friends;joinAlerts=feed.applications;
    previews.clear();
    for(const item of feed.dialogs){
      const key=item.peer||'';
      if(item.seen>=(reading.get(key)||0))reading.delete(key);
      previews.set(key,item);
    }
    paintBadge();
  }
  async function loadInbox(room=null,through=null){
    if(!me?.approved||!online())return;
    const seq=++inboxRevision;
    const result=await rpc('rd_feed',room===null?{}:{mark_room:room||'room',through});
    applyFeed(result,seq);
    if(pane()&&screen==='home')refreshView();
  }
  function acknowledge(key,id){
    if(!id||id<=Math.max(reading.get(key)||0,previews.get(key)?.seen||0))return;
    reading.set(key,id);paintBadge();
    const uid=current();
    clearTimeout(readTimer);
    readTimer=setTimeout(async()=>{
      if(current()!==uid||!online())return;
      for(const [room,last] of [...reading]){
        if(current()!==uid||!online())break;
        try{await loadInbox(room,last)}catch{reading.delete(room);paintBadge()}
      }
    },180);
  }
  const shortTime = value => new Date(value).toDateString()===new Date().toDateString() ? time(value)
    : new Date(value).toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
  const roomAvatar = () => `<span class="social-avatar room">${RD_MARK}</span>`;
  function badge(p) {
    const letter=Array.from(p.label)[0].toUpperCase();
    const tone=parseInt(p.id.slice(0,2),16)%3;
    return `<span class="social-avatar tone-${tone} ${p.approved&&p.active&&online()?'active':''}">${validPhoto(p.photo)?'<img src="'+p.photo+'" alt="">':esc(letter)}</span>`;
  }
  function dialogRow(p) {
    const key=p?.id||'', last=previews.get(key);
    const origin=last?.mine?'Вы: ':!p&&last?last.label+': ':'';
    const line=last?origin+last.preview:(p?seen(p):'Для всех участников RD');
    return `<button class="social-person dialog-row" data-social="${p?'chat':'room'}" data-id="${key}">
      ${p?badge(p):roomAvatar()}<span><b>${esc(p?.label || 'Общий чат')}</b><small>${esc(line)}</small></span>
      <span class="dialog-meta">${last?shortTime(last.sent):''}${unread(key,last)?'<i aria-label="Новые сообщения">'+countText(amount(key,last))+'</i>':''}</span></button>`;
  }
  function directory() {
    const list = people.filter(p=>p.id!==current() && p.approved);
    const friends = list.filter(p=>p.status==='friend');
    const requests = list.filter(p=>p.status==='incoming');
    const group = (title,rows,open='profile') => rows.length ?
      `<h4>${esc(title)}</h4><div class="social-card">${rows.map(p=>section==='people'&& !['sent','friend'].includes(p.status)?`<div class=inlineFriend>${person(p,true,open)}${button(p.status==='incoming'?'accept':'request',p.status==='incoming'?'Принять':'+ Друг',p.id)}</div>`:person(p,true,open)).join('')}</div>`:'';
    if (section==='admin') {
      return '<div class="admin-info"><b>Заявки и доступ</b><small>Участники подают заявку без кода. Выбери профиль, чтобы принять или отклонить её.</small></div>' +
        group('Заявки',people.filter(p=>!p.approved&&!p.blocked)) +
        group('Участники',people.filter(p=>p.approved)) + group('Заблокированы',people.filter(p=>p.blocked));
    }
    const nav = `<nav class="social-tabs">${Object.entries(tabs).map(([k,t])=>
      `<button data-social="tab" data-id="${k}" aria-pressed="${section===k}">${t}${k==='inbox'&&[...previews].some(([key,m])=>unread(key,m))?' · '+countText([...previews].reduce((n,[key,m])=>n+amount(key,m),0)):''}${k==='friends'&&requests.length?' · '+requests.length:''}</button>`).join('')}</nav>`;
    if (section==='inbox') {
      friends.sort((a,b)=>(Date.parse(previews.get(b.id)?.sent)||0)-(Date.parse(previews.get(a.id)?.sent)||0));
      return nav+'<div class="social-card dialogs">'+dialogRow(null)+friends.map(dialogRow).join('')+'</div>'+
        (friends.length?'':'<p class="social-note">Добавь друга во вкладке «Все», чтобы начать личную переписку.</p>');
    }
    if (section==='friends') return nav+(group('Входящие',requests)+group('Мои друзья',friends)+group('Отправленные',list.filter(p=>p.status==='sent')) ||
      '<p class="social-note">Здесь появятся твои друзья и заявки.</p>');
    return nav+(group('Участники',list)||'<p class="social-note">Другие участники появятся после одобрения.</p>');
  }
  function mainContent() {
    const count = people.filter(p=>!p.approved&&!p.blocked).length;
    return Season.entry(section,me)+(section==='admin'?'':`<div class="social-card">${person(lookup(current())||me)}</div>`) +
      directory() + (me.administrator && section!=='admin'?button('admin','Управление участниками'+(count?' · '+count:'')):'');
  }
  function home(tab=section) {
    if (!me?.approved) return me?waiting():profileForm();
    section = tab;
    page('home',section==='admin'?'Участники':'Сообщество',
       '<div class="social-body">'+mainContent()+'</div>',section==='admin'?'inbox':'');
  }
  function profileContent(p) {
    let actions = '';
    if (p.id===current()) actions = button('edit','Изменить профиль')+button('logout','Выйти из аккаунта','','red');
    else {
      if (p.approved) {
        if (p.status==='friend') actions = button('chat','Написать',p.id,'') + button('remove','Убрать из друзей',p.id);
        else if (p.status==='incoming') actions = button('accept','Принять заявку',p.id,'') + button('remove','Отклонить',p.id);
        else if (p.status==='sent') actions = button('remove','Отозвать заявку',p.id);
        else actions = button('request','Добавить в друзья',p.id,'');
      }
      if (me.administrator) {
        if (!p.approved) actions += button('approve',p.blocked?'Разблокировать':'Одобрить',p.id,'');
        if (!p.blocked) actions += button('block',p.approved?'Заблокировать':'Отклонить заявку',p.id,'red');
      }
    }
    return `<div class="social-card">${person(p,false)}
      <p>${esc(p.bio || '')}</p><small>${p.administrator?'Администратор · ':''}В RD с ${date(p.joined)}</small></div>${actions}`;
  }
  function profile(id) {
    const p = lookup(id);
    if (!p) return home();
    selected = id;
    page('profile','Профиль','<div class="social-body">'+profileContent(p)+'</div>','home');
  }
  function refreshView() {
    const root = pane();
    if (!root) return;
    if (!me) return profileForm();
    if (!me.approved) {
      if (screen!=='claim' || me.blocked) waiting();
      return;
    }
    if (screen==='home' || screen==='profile') {
      const area = root.querySelector('.social-body');
      const p = lookup(selected);
      if (screen==='profile'&&!p) return home();
      const html = screen==='home'?mainContent():profileContent(p);
      if (area.dataset.rendered!==html) {
        const y = area.scrollTop;
        area.innerHTML = html;
        area.dataset.rendered = html;
        area.scrollTop = y;
      }
    } else if (screen==='chat') {
      const p = lookup(conversation);
      if (conversation && (!p?.approved || p.status!=='friend')) return home();
      root.querySelector('.social-head strong').textContent = conversation?p.label:'Общий чат';
      if(p){
        const face=root.querySelector('.social-head .social-avatar');
        if(face&&face.dataset.tag!==(p.photo_tag||'')){
          face.outerHTML=badge(p);
          root.querySelector('.social-head .social-avatar').dataset.tag=p.photo_tag||'';
        }
        root.querySelector('.social-head .social-avatar')?.classList.toggle('active',!!p.active&&online());
      }
      updateConnection();
    } else if (['waiting','loading','claim','login'].includes(screen)) home('inbox');
  }
  function updateConnection() {
    const node = pane()?.querySelector('.social-connection');
    if (!node) return;
    const peer = lookup(conversation);
    node.textContent = !navigator.onLine ? 'Нет сети' : !connected ? 'Проверяем новые сообщения…' :
      peer ? seen(peer) + ' · Ур. '+peer.profile_level : people.filter(p=>p.approved).length+' в группе · '+people.filter(p=>p.approved&&p.active).length+' в сети';
  }
  const receipt = svg('<path d="m4 12 5 5L20 6"/>',15);
  const follows = (a,b) => a && b && a.mine===b.mine && (a.mine||a.sender===b.sender) &&
    date(a.sent)===date(b.sent) && Date.parse(b.sent)-Date.parse(a.sent)<180000;
  function bubble(m, first, last) {
    const named=!conversation && !m.mine;
    const person=lookup(m.sender);
    const author = named && first ? `<b class="social-author">${esc(m.label)}</b>` : '';
    const action = m.failed ? button('retrySend','Повторить',m.nonce,'link')+button('discard','Убрать',m.nonce,'link')
      : m.mine&&m.id ? '<span aria-label="Отправлено">'+receipt+'</span>' : '';
    const identity = named && last && person ?
      `<button class="face" data-social="profile" data-id="${m.sender}" aria-label="Открыть профиль">${badge(person)}</button>`:'';
    const attributes=m.id?'role="button" tabindex="0" data-social="options" data-id="'+m.id+'"':'';
    const content = esc(m.body);
    return `<div class="message-line ${named?'named':''} ${m.mine?'mine':''} ${first?'first':''} ${last?'last':''}" data-key="${m.id||m.nonce}">${identity}<article ${attributes} class="social-message">${author}<span class="message-text">${content}</span><footer>${m.failed?'Не отправлено':m.id?time(m.sent):'Отправляется…'}${action}</footer></article></div>`;
  }
  function markRead(box) {
    if (!box || screen!=='chat') return;
    const away=box.scrollHeight-box.scrollTop-box.clientHeight>64;
    const jump=box.parentElement.querySelector('.jump-latest');
    if (jump) {
      const last=history.at(-1);
      const news=!!(away && unread(conversation,last));
      if(jump.hidden===away)jump.hidden=!away;
      if(jump.classList.contains('has-news')!==news){
        jump.classList.toggle('has-news',news);
        jump.setAttribute('aria-label',news?'Перейти к новым сообщениям':'К последним сообщениям');
      }
    }
    if (away || !online()) return;
    const id=history.at(-1)?.id;
    acknowledge(conversation,id);
  }
  function renderHistory(position='follow') {
    const box = pane()?.querySelector('#rd-thread');
    if (!box) return;
    const top=box.scrollTop, previous=box.scrollHeight;
    const atBottom=previous-top-box.clientHeight<64;
    const queue=[...pending.values()].filter(item=>item.room===conversation);
    const rows=[...history,...queue];
    const html = rows.map((item,i)=>{
      const day=date(item.sent);
      const caption=new Date(item.sent).toDateString()===new Date().toDateString()?'Сегодня':day;
      const separator=i===0||day!==date(rows[i-1].sent)?`<div class="social-date"><span>${caption}</span></div>`:'';
      return separator+bubble(item,!follows(rows[i-1],item),!follows(item,rows[i+1]));
    }).join('');
    const content=(hasOlder?button('older','Показать предыдущие'):'')+(html||'<p class="social-note">Здесь пока нет сообщений</p>');
    if (box.rendered===content){markRead(box);return}
    const lastKey=box.querySelector('.message-line:last-child')?.dataset.key;
    const lastCount=box.querySelectorAll('.message-line').length;
    // Keep previously rendered messages mounted, including focus and decoded thumbnails.
    const frag=document.createElement('template');
    frag.innerHTML=content;
    const old=new Map([...box.querySelectorAll('.message-line')].map(el=>[el.dataset.key,el]));
    let cursor=box.firstElementChild;
    for(const node of Array.from(frag.content.children)){
      const prev=node.dataset.key?old.get(node.dataset.key):cursor;
      const chosen=prev&&prev.isEqualNode(node)?prev:node;
      if(chosen===cursor)cursor=cursor.nextElementSibling;
      else box.insertBefore(chosen,cursor);
    }
    while(cursor){const next=cursor.nextElementSibling;cursor.remove();cursor=next}
    box.rendered=content;
    const tail=box.querySelector('.message-line:last-child');
    if (position==='prepend') box.scrollTop=top+box.scrollHeight-previous;
    else if (position==='bottom'||atBottom) {
      box.scrollTop=box.scrollHeight;
      if (tail && lastKey!==tail.dataset.key && !NB.rm && rows.length===lastCount+1) {
        tail.animate([{opacity:.3,transform:'translateY(12px) scale(.94)'},{opacity:1,transform:'none'}],{duration:265,easing:'cubic-bezier(.17,.82,.22,1.12)'});
      }
    } else box.scrollTop=top;
    markRead(box);
  }
  function options(id) {
    const item=history.find(m=>String(m.id)===id);
    if (!item) return;
    const menu=document.createElement('div');
    menu.className='message-actions';
    menu.dataset.social='cancelMenu';
    menu.innerHTML=`<section class="social-card" role="dialog" aria-label="Действия с сообщением">
      <p>${esc(item.body)}</p>
      ${button('copyText','Скопировать',id)}
      ${item.mine?button('delete','Удалить у всех',id,'red'):''}
      ${button('cancelMenu','Отмена')}</section>`;
    pane().append(menu);
    menu.querySelector('button').focus();
  }
  function mergeMessages(rows, older=false) {
    for (const row of rows) if (row.mine) pending.delete(row.nonce);
    if (older) {
      hasOlder = rows.length===60;
      history = rows.concat(history);
    } else {
      const first = rows[0]?.id;
      const earlier = rows.length===60 ? history.filter(m=>m.id<first) : [];
      if (!earlier.length) hasOlder = rows.length===60;
      history = earlier.concat(rows);
    }
    renderHistory(older?'prepend':'follow');
  }
  async function fetchMessages(older=false) {
    if (!pane() || screen!=='chat') return;
    const rev = revision, seq = ++change;
    const params = {peer:conversation||null};
    if (older) params.older_than = history[0]?.id;
    const rows = await rpc('rd_chat',params);
    if (rev!==revision || !pane() || (!older&&seq!==change)) return;
    if (older&&history[0]?.id!==params.older_than) return;
    mergeMessages(rows, older);
    report(null);
  }
  async function chat(peer) {
    const p = lookup(peer);
    if (peer && p?.status!=='friend') return home();
    conversation = peer;
    history = [];
    hasOlder = false;
    page('chat',p?p.label:'Общий чат',`
      
      <div id="rd-thread" role="log" aria-live="polite"><p class="social-note">Загрузка…</p></div>
      <form id="rd-compose">
        <button type="button" class="jump-latest" data-social="latest" hidden aria-label="К последним сообщениям">${svg('<path d="M12 4v16M5 13l7 7 7-7"/>',21)}</button>
        <textarea name="body" aria-label="Сообщение" maxlength="2000" rows="1" placeholder="Сообщение">${esc(drafts.get(peer)||'')}</textarea>
        <button type="submit" class="b" aria-label="Отправить">${sendIcon}</button>
      </form>`,'home');
    const root=pane();
    const label=root.querySelector('strong');
    const heading=document.createElement('button');
    heading.className='thread-person';
    if (peer) { heading.dataset.social='profile'; heading.dataset.id=peer; }
    else { heading.dataset.social='tab'; heading.dataset.id='people'; }
    label.replaceWith(heading);
    heading.innerHTML=(p?badge(p):roomAvatar())+'<span><strong>'+esc(p?.label||'Общий чат')+'</strong><small class="social-connection"></small></span>';
    const thread=root.querySelector('#rd-thread');
    thread.addEventListener('scroll',()=>markRead(thread),{passive:true});
    const input=root.querySelector('textarea');
    root.querySelector('[type=submit]').addEventListener('pointerdown',e=>{
      if(document.activeElement===input)e.preventDefault();
    });
    resizeInput(input);
    let pinned=true;
    thread.addEventListener('scroll',()=>{pinned=thread.scrollHeight-thread.scrollTop-thread.clientHeight<=64;},{passive:true});
    if (typeof ResizeObserver==='function') {
      const observer=new ResizeObserver(()=>{
        if (!thread.isConnected) {observer.disconnect();return;}
        if (pinned) thread.scrollTop=thread.scrollHeight;
        markRead(thread);
      });
      observer.observe(thread);
    }
    updateConnection();
    await fetchMessages();
  }
  async function send(item) {
    item.failed = false;
    pending.set(item.nonce,item);
    renderHistory('bottom');
    const room = item.room, id = current();
    try {
      if (!navigator.onLine) throw Error('Нет сети');
      const rows = await rpc('rd_chat',{peer:room||null,message:item.body,token:item.nonce});
      if (id!==current()) return;
      pending.delete(item.nonce);
      if (pane() && screen==='chat' && conversation===room) {
        if ((history.at(-1)?.id||0) <= (rows.at(-1)?.id||0)) {
          change++;
          mergeMessages(rows);
        } else await fetchMessages();
        report(null);
      }
    } catch (error) {
      if (id!==current()) return;
      item.failed = true;
      if (conversation===room && screen==='chat') renderHistory();
      if (error.code==='42501') schedule();
    }
  }
  function disconnect() {
    if (channel) RDCloud.client.removeChannel(channel);
    channel = null;
    connected = false;
    clearTimeout(refreshTimer);
  }
  function connect() {
    if (!current() || !online() || channel) return;
    const source = channel = RDCloud.client.channel('rd-community-'+current());
    source.on('postgres_changes',{event:'*',schema:'public',table:'rd3_social_updates'},({new:row})=>{
      if (source!==channel || !online()) return;
      if (row?.channel==='lounge' || row?.channel===current()) {
        if (screen==='chat' && pane() && (row.channel==='lounge')===!conversation) {
          fetchMessages().catch(handleFailure);
        }
        loadInbox().catch(()=>{});
        if (row.channel==='lounge') return;
      }
      schedule();
    }).subscribe(state=>{
      if (source!==channel) return;
      connected=state==='SUBSCRIBED';
      updateConnection();
      if (connected) schedule();
    });
  }
  function handleFailure(error) {
    if (error?.code==='42501' && pane() && screen==='chat') {
      history=[];
      page('loading','Сообщество',button('refresh','Проверить доступ'));
      schedule();
    }
    report(error);
  }
  function schedule() {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(()=>refresh().catch(handleFailure),100);
  }
  async function heartbeat() {
    if (!me?.approved || !rdReady || !online()) return;
    const level = Season.level(T()<"2027-01-05"?levelStats22().xp:0);
    const next = lastLevel!==level ? level : null;
    await members('touch',{new_level:next});
    lastLevel = level;
  }
  async function refresh() {
    if (!current() || !online()) return;
    if (activeLoad) {
      await activeLoad.catch(()=>{});
      schedule();
      return;
    }
    const uid=current(), rev=revision;
    activeLoad=(async()=>{
      const next = await rpc('rd3_me');
      if (uid!==current() || !online()) return;
      me=next;
      await RDVault.attach(me).catch(()=>toast('Открой «Сохранение данных» в настройках.'));
      if(current()!==uid)return;
      if (!me?.approved) {Season.reset();
        previews.clear();portraits.clear();reading.clear();friendAlerts=joinAlerts=0;
        paintBadge();
        people=[];
        pending.clear();
        history=[];
        drafts.clear();
        if (me?.blocked) disconnect();
        if (pane() && (rev===revision||screen==='chat') && !['edit','login'].includes(screen)) refreshView();
        return;
      }
      Season.refresh();if (!lastLevel) await heartbeat();
      if (!pane()) { await loadInbox();return; }
      const seq=++inboxRevision;
      const [result,inbox] = await Promise.all([members('list'),rpc('rd_feed')]);
      if(current()!==uid||!pane())return;
      await loadPortraits(result);
      if (current()!==uid||!pane()) return;
      people=result;
      applyFeed(inbox,seq);
      if (rev===revision || screen==='loading') {
        refreshView();
        if (screen==='chat') await fetchMessages();
      }
    })();
    try { await activeLoad; } finally { activeLoad=null; }
  }
  async function open() {
    if (!navigator.onLine) return toast('Для чата нужен интернет');
    page('loading','Сообщество','<p class="social-note">Подключение…</p>'+button('refresh','Повторить'));
    try {
      await RDCloud.init();
      if (!pane()) return;
      if (!current()) return login();
      connect();
      await refresh();
    } catch(error) {handleFailure(error);}
  }
  function authChanged() {Season.reset();
    if (identity === current()) return;
    identity=current();
    ++inboxRevision;clearTimeout(readTimer);reading.clear();portraits.clear();draftPhoto=null;friendAlerts=joinAlerts=0;
    disconnect();
    me=null;
    previews.clear();
    paintBadge();
    lastLevel=0;
    people=[];
    history=[];
    pending.clear();
    drafts.clear();
    revision++;
    section='inbox';
    if (!identity) {
      if (pane()) login();
      return;
    }
    if (pane()) page('loading','Сообщество','<p class="social-note">Загрузка…</p>'+button('refresh','Повторить'));
    connect();
    schedule();
  }
  async function action(kind,id) {
    if (kind==='exit'||kind==='home'||kind==='login'){
      if(modalDirty&&['login','edit'].includes(screen)&&!await rdAsk('Введённые данные не сохранятся.','Закрыть','Закрыть форму?','Остаться',true))return;
    }
    if(kind==='summer')return Season.open();if (kind==='exit') {close();return;}
    if(kind==='pickPhoto')return pane().querySelector('#rd-portrait-file').click();
    if(kind==='usePhoto')return changePhoto(S.avatar);
    if(kind==='clearPhoto')return changePhoto('');
    if(kind==='requestLogin')return login('request');
    if (['login','invite'].includes(kind)) return login(kind);
    if (kind==='logout') {
      if(await rdAsk('Чтобы снова открыть личные данные и переписку, понадобятся логин и пароль.','Выйти','Выйти из RD?','Отмена',true)){
        if(RDStore.scope!=='guest' && (!await flush()||RDStore.queued&&!await RDVault.sync()))return report(Error('Дождись сохранения изменений перед выходом.'));
        await RDCloud.logout();
      }
      return;
    }
    if (kind==='refresh') return open();
    if (kind==='claim') return page('claim','Код администратора',
      '<form class="social-form" id="rd-claim">'+field('code','Одноразовый код','type="password" autocomplete="off"')+'<button class="b">Активировать</button></form>','waiting');
    if (kind==='waiting') return waiting();
    if (kind==='home') return home();
    if (kind==='tab'&&screen==='home'&&section!=='admin'){
      const old=Object.keys(tabs).indexOf(section);
      section=id;refreshView();
      const pill=pane().querySelector('[aria-pressed=true]');
      if(!NB.rm&&pill&&old>=0&&old!==Object.keys(tabs).indexOf(id)){
        const x=(old-Object.keys(tabs).indexOf(id))*(pill.offsetWidth+2);
        pill.animate([{transform:'translateX('+x+'px)'},{transform:'none'}],{duration:245,easing:'cubic-bezier(.2,.8,.2,1)',pseudoElement:'::before'});
      }
      return;
    }
    if (kind==='tab')return home(id);
    if (kind==='inbox'||kind==='admin') return home(kind);
    if (kind==='profile') return profile(id);
    if (kind==='edit') return profileForm();
    if (kind==='room'||kind==='chat') return chat(id);
    if (kind==='latest') {
      const box=pane().querySelector('#rd-thread');
      box.scrollTo({top:box.scrollHeight,behavior:NB.rm?'auto':'smooth'});
      return;
    }
    if (kind==='older') return fetchMessages(true);
    if (kind==='options') return options(id);
    if (kind==='cancelMenu') return pane().querySelector('.message-actions')?.remove();
    if (kind==='copyText') {
      const row=history.find(m=>String(m.id)===id);
      if (row) {
        try {await navigator.clipboard.writeText(row.body);toast('Скопировано');}
        catch {
          const range=document.createRange();
          range.selectNodeContents(pane().querySelector('.message-actions p'));
          getSelection().removeAllRanges();
          getSelection().addRange(range);
          return;
        }
      }
      pane()?.querySelector('.message-actions')?.remove();
      return;
    }
    if (kind==='delete') {
      const currentPane=pane();
      currentPane.querySelector('.message-actions')?.remove();
      if (!await rdAsk('Оно исчезнет у всех участников этой переписки.','Удалить','Удалить сообщение?','Отмена',true)||pane()!==currentPane) return;
      const rev = revision;
      await rpc('rd_chat',{peer:conversation||null,remove_id:Number(id)});
      if (revision===rev) {
        history=history.filter(m=>String(m.id)!==id);
        renderHistory();
        await fetchMessages();
      }
      return;
    }
    if (kind==='retrySend' && pending.get(id)?.failed) return send(pending.get(id));
    if (kind==='discard') { pending.delete(id);renderHistory();return; }
    if (kind==='createInvite') {
      const rev = revision;
      const code=await members('invite');
      if (rev===revision&&pane()) page('invitation','Приглашение',`
        <div class="social-form"><p>Код для одного друга действует 48 часов. После регистрации одобри его заявку.</p>
         <input aria-label="Код приглашения" value="${esc(code)}" readonly>
         ${button('copy','Скопировать код','','')}</div>`,'admin');
      return;
    }
    if (kind==='copy') {
      const input=pane().querySelector('input');
      input.select();
      try { await navigator.clipboard.writeText(input.value);toast('Код скопирован'); }
      catch {toast('Скопируй выделенный код');}
      return;
    }
    const rev=revision;
    if (kind==='block'||kind==='approve') {
      if (kind==='block'&&!await rdAsk('Участник @'+lookup(id).handle+' потеряет доступ к чатам и списку участников.','Закрыть доступ','Ограничить доступ?','Отмена',true)) return;
      await members(kind,{peer:id});
    } else if (['request','remove','accept'].includes(kind)) {
      if (kind==='remove'&&lookup(id).status==='friend'&&!await rdAsk('Личная переписка станет недоступна.','Убрать','Убрать из друзей?','Отмена',true)) return;
      await rpc('rd3_link',{peer:id,action:kind});
    } else return;
    const result = await members('list');
    await loadPortraits(result);
    await loadInbox();
    if (rev!==revision || !pane()) return;
    people=result;
    if (kind==='accept'||kind==='request') profile(id);
    else home();
  }

  async function submit(form) {
    const data = Object.fromEntries(new FormData(form));
    if (form.id==='rd-login') {
      const submit = form.querySelector('button:not([type=button])');
      const label = submit.textContent;
      submit.textContent = form.dataset.mode!=='login'?'Создаём аккаунт…':'Входим…';
      try { await RDCloud.authenticate(form.dataset.mode,data); }
      finally { submit.textContent=label; }
      return;
    }
    if (form.id==='rd-identity') {
      if (!data.name.trim()) throw Error('Укажи имя.');
      await rpc('rd3_identify',{nick:data.nick.trim().toLowerCase(),display_name:data.name.trim(),description:data.bio.trim(),avatar:draftPhoto});
    }
    if (form.id==='rd-claim') await members('claim',{secret:data.code.trim().toLowerCase().replaceAll('-','')});
    if (form.isConnected && pane()) await open();
  }

  document.addEventListener('submit',async e=>{
    const f=e.target;
    if (!f.closest('#social') || rdLocked()) return;
    e.preventDefault();
    if (f.id==='rd-compose') {
      const input=f.elements.body, body=input.value.trim();
      if (!body) return;
      input.value='';
      resizeInput(input);
      drafts.delete(conversation);
      modalDirty=false;
      focusField(input);
      await send({room:conversation,body,nonce:crypto.randomUUID(),sent:Date.now(),mine:true});
      return;
    }
    const submitButton=f.querySelector('button:not([type=button])');
    if (submitButton.disabled) return;
    submitButton.disabled=true;
    report(null);
    try { await submit(f); } catch(error) { if (f.isConnected) report(error); }
    finally { submitButton.disabled=false; }
  });
  document.addEventListener('click',async e=>{
    const target=e.target.closest('#social [data-social]');
    if (!target || (target.classList.contains('message-actions') && e.target!==target) || target.disabled || !pane() || rdLocked() || ignoreRelease&&e.isTrusted&&e.detail) return;
    target.disabled=true;
    report(null);
    try {await action(target.dataset.social,target.dataset.id||'');}
    catch(error) {handleFailure(error);}
    finally {target.disabled=false;}
  });
  function resizeInput(input) {
    const wrap=input.value.includes('\n')||input.value.length>16||input.scrollHeight>50;
    if(!input.value||!wrap)input.style.height='46px';
    else {
      input.style.height='auto';
      input.style.height=Math.min(110,input.scrollHeight+2)+'px';
    }
    input.form.querySelector('button[type=submit]').disabled=!input.value.trim();
  }
  document.addEventListener('input',e=>{
    if (!e.target.matches('#rd-compose textarea')) return;
    drafts.set(conversation,e.target.value);
    resizeInput(e.target);
    modalDirty=false;
  });
  document.addEventListener('keydown',e=>{
    if (['Enter',' '].includes(e.key) && e.target.matches('[data-social=options]')) {
      e.preventDefault();e.target.click();return;
    }
    if (e.key==='Enter' && !e.shiftKey && !e.isComposing && e.target.matches('#rd-compose textarea') &&
        matchMedia('(pointer:fine)').matches) {
      e.preventDefault();
      e.target.form.requestSubmit();
    }
  });
  function resume() {
    if (current() && online()) {
      connect();
      schedule();
      heartbeat().catch(handleFailure);
    } else disconnect();
    updateConnection();
  }
  addEventListener('rd-auth',authChanged);
  for (const event of ['rd-unlocked','online','offline','pageshow','pagehide']) addEventListener(event,resume);
  document.addEventListener('visibilitychange',resume);
  setInterval(()=>{
    if (!current() || !online()) return;
    heartbeat().catch(handleFailure);
    if (!pane() || !['login','claim','edit','invitation'].includes(screen)) schedule();
  },20000);
  setInterval(()=>{
    if(current()&&online()&&!connected&&(!pane()||['home','chat','waiting'].includes(screen)))schedule();
  },3000);
  addEventListener('rd-home-render',paintBadge);
  A.community=open;
  async function fromNotice(kind,peer) {
    await open();
    if(activeLoad)await activeLoad.catch(()=>{});
    if(!pane()||!current())return;
    if(screen==='loading')await refresh();
    if(!me?.approved||screen!=='home')return;
    if(kind==='requests'&&me.administrator)return home('admin');
    if(kind==='friends')return home('friends');
    if(kind==='direct'&&lookup(peer)?.status==='friend')return chat(peer);
    if(kind==='room')return chat('');
    home('inbox');
  }
  return {open,fromNotice,page,home,lookup,badge,people:()=>people,paintBadge,refreshView,admin:()=>me?.administrator};
})();
