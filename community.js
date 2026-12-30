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
    const invite=mode==='invite';
    page('login',invite?'По приглашению':'Сообщество',`
      <form class="social-form" id="rd-login" data-mode="${mode}">
        ${invite?field('code','Код приглашения или администратора','type="password" autocomplete="off" maxlength="40"'):`
          <div class="social-welcome">
            <div class="rd-bubbles" aria-hidden="true">${svg('<path d="M5 15 3 19l5-1q2 1 4 1c5 0 9-3.5 9-8s-4-8-9-8-9 3.5-9 8q0 2 2 4Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.8"/>',32)}</div>
            <div><b>Чаты RD</b><small>Общий чат и личные сообщения друзьям</small></div>
          </div>`}
        ${field('login',invite?'Логин':'Логин или почта',
          'autocapitalize="none" spellcheck="false" autocomplete="username" '+(invite?'maxlength="24" placeholder="Например, dima_17"':''))}
        ${field('password','Пароль','type="password" '+(invite?'autocomplete="new-password" minlength="10" placeholder="От 10 символов"':'autocomplete="current-password"'))}
        <button class="b">${invite?'Создать аккаунт':'Войти'}</button>
        ${invite?button('login','Уже есть аккаунт'):button('invite','У меня есть код')}
        <small>${invite?'Сохрани логин и пароль. Вход по приглашению работает без почты.':'Впервые здесь? Попроси код у администратора. Дневником можно пользоваться без входа.'}</small>
      </form>`,invite?'login':'');
  }
  function profileForm() {
    const nick = me?.handle || RDCloud.user?.app_metadata?.rd_login || '';
    page('edit',me?'Изменить профиль':'Профиль сообщества',`
      <form class="social-form" id="rd-identity">
        ${field('name','Имя','maxlength="36"',me?.label || S.displayName || nick)}
        ${field('nick','Ник','maxlength="24" pattern="[A-Za-z0-9_]{3,24}" autocapitalize="none" placeholder="3–24 символа a–z, 0–9, _" '+(me?'readonly':''),nick)}
        <label>О себе<textarea name="bio" maxlength="180" rows="3">${esc(me?.bio || '')}</textarea></label>
        <small>Участники увидят имя, ник, описание, уровень с этого устройства и время посещения.</small>
        <button class="b">${me?'Сохранить':'Продолжить'}</button>
        ${!me?button('logout','Выйти'):''}
      </form>`, me?'home':'');
  }
  function waiting() {
    page('waiting',me.blocked?'Доступ закрыт':'Заявка отправлена',`
      <div class="social-form">${person(me,false)}
       <p>${me.blocked?'Администратор ограничил доступ к сообществу.':'Когда администратор одобрит заявку, здесь откроются чаты и список друзей.'}</p>
       ${button('refresh','Проверить статус','','')}
       ${me.blocked?'':button('claim','Код администратора','','link')}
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
  let inboxRevision = 0;
  const readKey = room => 'rd:read:'+current()+':'+(room||'room');
  const unread = (room,last) => !!last && !last.mine && last.id>Number(localStorage.getItem(readKey(room))||0);
  function paintBadge() {
    const hasNews = me?.approved && [...previews].some(([key,m])=>unread(key,m));
    document.querySelectorAll('.community-shortcut').forEach(el=>{
      el.classList.toggle('has-news',!!hasNews);
      el.setAttribute('aria-label',hasNews?'Сообщество, новые сообщения':'Сообщество');
    });
  }
  async function loadInbox() {
    if (!me?.approved || !online()) return;
    const seq=++inboxRevision;
    const result=await rpc('rd_inbox');
    if (seq!==inboxRevision || !me?.approved) return;
    previews.clear();
    for (const row of result) previews.set(row.peer||'',row);
    paintBadge();
    if (pane() && screen==='home' && section==='inbox') refreshView();
  }
  const shortTime = value => new Date(value).toDateString()===new Date().toDateString() ? time(value)
    : new Date(value).toLocaleDateString('ru-RU',{day:'numeric',month:'short'});
  const roomAvatar = () => `<span class="social-avatar room">${RD_MARK}</span>`;
  function badge(p) {
    const letter=Array.from(p.label)[0].toUpperCase();
    const tone=parseInt(p.id.slice(0,2),16)%3;
    return `<span class="social-avatar tone-${tone} ${p.active&&online()?'active':''}">${esc(letter)}</span>`;
  }
  function dialogRow(p) {
    const key=p?.id||'', last=previews.get(key);
    const origin=last?.mine?'Вы: ':!p&&last?last.label+': ':'';
    const line=last?origin+last.preview:(p?seen(p):'Для всех участников RD');
    return `<button class="social-person dialog-row" data-social="${p?'chat':'room'}" data-id="${key}">
      ${p?badge(p):roomAvatar()}<span><b>${esc(p?.label || 'Общий чат')}</b><small>${esc(line)}</small></span>
      <span class="dialog-meta">${last?shortTime(last.sent):''}${unread(key,last)?'<i aria-label="Новое сообщение"></i>':''}</span></button>`;
  }
  function directory() {
    const list = people.filter(p=>p.id!==current() && p.approved);
    const friends = list.filter(p=>p.status==='friend');
    const requests = list.filter(p=>p.status==='incoming');
    const group = (title,rows,open='profile') => rows.length ?
      `<h4>${esc(title)}</h4><div class="social-card">${rows.map(p=>person(p,true,open)).join('')}</div>`:'';
    if (section==='admin') {
      return button('createInvite','Создать приглашение','','') +
        group('Заявки',people.filter(p=>!p.approved&&!p.blocked)) +
        group('Участники',people.filter(p=>p.approved)) + group('Заблокированы',people.filter(p=>p.blocked));
    }
    const nav = `<nav class="social-tabs">${Object.entries(tabs).map(([k,t])=>
      `<button data-social="tab" data-id="${k}" aria-pressed="${section===k}">${t}${k==='friends'&&requests.length?' · '+requests.length:''}</button>`).join('')}</nav>`;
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
    return (section==='admin'?'':`<div class="social-card">${person(lookup(current())||me)}</div>`) +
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
      root.querySelector('.social-head .social-avatar')?.classList.toggle('active',!!p?.active&&online());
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
      const news=away && unread(conversation,last);
      jump.hidden=!away;
      jump.classList.toggle('has-news',news);
      jump.setAttribute('aria-label',news?'Перейти к новым сообщениям':'К последним сообщениям');
    }
    if (away || !online()) return;
    const id=history.at(-1)?.id;
    if (id && id>Number(localStorage.getItem(readKey(conversation))||0)) {
      localStorage.setItem(readKey(conversation),String(id));
      paintBadge();
    }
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
    if (box.rendered===content) return;
    const lastKey=box.querySelector('.message-line:last-child')?.dataset.key;
    const lastCount=box.querySelectorAll('.message-line').length;
    box.innerHTML=content;
    box.rendered=content;
    const tail=box.querySelector('.message-line:last-child');
    if (position==='prepend') box.scrollTop=top+box.scrollHeight-previous;
    else if (position==='bottom'||atBottom) {
      box.scrollTop=box.scrollHeight;
      if (tail && lastKey!==tail.dataset.key && !NB.rm && rows.length===lastCount+1) {
        tail.animate([{opacity:.3,transform:'translateY(7px) scale(.99)'},{opacity:1,transform:'none'}],{duration:185,easing:'ease-out'});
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
    const level = 1+Math.floor(levelStats22().xp / XP_PER_LEVEL);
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
      if (!me?.approved) {
        previews.clear();
        paintBadge();
        people=[];
        pending.clear();
        history=[];
        drafts.clear();
        if (me?.blocked) disconnect();
        if (pane() && (rev===revision||screen==='chat') && !['edit','login'].includes(screen)) refreshView();
        return;
      }
      if (!lastLevel) await heartbeat();
      if (!pane()) { await loadInbox();return; }
      const [result,inbox] = await Promise.all([members('list'),rpc('rd_inbox')]);
      if (current()!==uid||!pane()) return;
      people=result;
      previews.clear();
      for (const row of inbox) previews.set(row.peer||'',row);
      paintBadge();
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
  function authChanged() {
    if (identity === current()) return;
    identity=current();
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
    if (kind==='exit') {close();return;}
    if (['login','invite'].includes(kind)) return login(kind);
    if (kind==='logout') {
      if (confirm('Выйти из сообщества на этом устройстве?')) await RDCloud.logout();
      return;
    }
    if (kind==='refresh') return open();
    if (kind==='claim') return page('claim','Код администратора',
      '<form class="social-form" id="rd-claim">'+field('code','Одноразовый код','type="password" autocomplete="off"')+'<button class="b">Активировать</button></form>','waiting');
    if (kind==='waiting') return waiting();
    if (kind==='home') return home();
    if (kind==='tab') return home(id);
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
      pane().querySelector('.message-actions')?.remove();
      if (!confirm('Удалить сообщение у всех участников переписки?')) return;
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
      if (kind==='block'&&!confirm('Закрыть доступ для @'+lookup(id).handle+'?')) return;
      await members(kind,{peer:id});
    } else if (['request','remove','accept'].includes(kind)) {
      if (kind==='remove'&&lookup(id).status==='friend'&&!confirm('Удалить друга и закрыть переписку?')) return;
      await rpc('rd3_link',{peer:id,action:kind});
    } else return;
    const result = await members('list');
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
      submit.textContent = form.dataset.mode==='invite'?'Создаём аккаунт…':'Входим…';
      try { await RDCloud.authenticate(form.dataset.mode,data); }
      finally { submit.textContent=label; }
      return;
    }
    if (form.id==='rd-identity') {
      if (!data.name.trim()) throw Error('Укажи имя.');
      await rpc('rd3_identify',{nick:data.nick.trim().toLowerCase(),display_name:data.name.trim(),description:data.bio.trim(),avatar:null});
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
    input.style.height='auto';
    input.style.height=Math.min(110,input.scrollHeight+2)+'px';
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
    if (pane() && !['login','claim','edit','invitation'].includes(screen)) schedule();
  },20000);
  setInterval(()=>{
    if (current()&&pane()&&online()&&!connected&&['home','chat','waiting'].includes(screen)) schedule();
  },3000);
  new MutationObserver(paintBadge).observe($('#v'),{childList:true});
  A.community=open;
  return {open};
})();
