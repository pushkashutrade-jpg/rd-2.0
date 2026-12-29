'use strict';
const RDStore = window.RDStore = (() => {
  const DB = 'rd-evolution:' + new URL('.', location.href).pathname;
  const stores = ['settings','history','transactions','media'];
  const maps = new Set(['once','done','logs','body']);
  const lists = new Set(['tx','st']);
  const media = new Set(['avatar','buddyAvatar']);
  const guest = 'guest';
  const bad = new Set(['__proto__','prototype','constructor']);
  const isObject = x => x && typeof x === 'object' && !Array.isArray(x);
  const isId = x => ['string','number'].includes(typeof x) && /^[a-zA-Z0-9._:-]{1,120}$/.test(String(x)) && !bad.has(String(x));
  const date = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && ymd(pd(x)) === x;
  const assert = (ok, field='данных') => { if (!ok) throw Error('Некорректный формат ' + field) };
  const text = JSON.stringify;
  const copy = x => JSON.parse(text(x));
  const fieldOf = k => k.split(':',1)[0];
  const storeFor = k => media.has(k) ? 'media' : k.startsWith('tx:') ? 'transactions' : k.includes(':') ? 'history' : 'settings';
  const signal = name => window.dispatchEvent(new Event('rd:'+name));
  let scope=guest, db, meta={}, rows=new Map(), timer=0, error='', channel, refreshTimer;
  let raw, dirtyKeys=new Set(), saving=Promise.resolve(), revision=0, busy=0;
  const guards = new WeakMap();
  function safeTree(x,depth=0){
    assert(depth<30);
    if(typeof x==='number')assert(Number.isFinite(x));
    if(x && typeof x==='object'){
      for(const k of Object.keys(x)){
        assert(!bad.has(k),'ключа');
        safeTree(x[k],depth+1);
      }
    }
  }
  function checkTasks(arr){
    assert(Array.isArray(arr) && arr.every(i=>i&&isId(i.id)&&typeof i.t==='string'),'задач');
  }
  function checkField(key, v){
    const f=fieldOf(key), id=key.slice(f.length+1);
    assert(/^[a-zA-Z][a-zA-Z0-9_]{0,80}$/.test(f)&&!bad.has(f)&&!['dm','demo'].includes(f),'ключа');
    if(maps.has(f))assert(date(id),'даты');
    else if(lists.has(f))assert(isId(id)&&v&&String(v.id)===id,'записи');
    else assert(key===f,'раздела');
    switch(f){
      case 'tx':
        assert(['in','out','tr'].includes(v.k)&&Number.isFinite(+v.a)&&date(v.date),'операции');
        if(v.cc)assert(/^[A-Z]{3}$/.test(v.cc),'валюты');
        if(v.al)assert(isObject(v.al)&&Object.entries(v.al).every(([k,n])=>isId(k)&&Number.isFinite(+n)),'распределения');
        for(const c of [v.c,v.to])if(c!=null)assert(isId(c),'счёта');
        break;
      case 'st':
        assert(date(v.s)&&['ch','fr'].every(k=>v[k]==null||(isObject(v[k])&&Object.keys(v[k]).every(date))),'стрика');
        break;
      case 'daily':case 'wdaily':case 'once': checkTasks(v);break;
      case 'plan':case 'wplan':assert(Array.isArray(v)&&v.length===7,'плана');v.forEach(checkTasks);break;
      case 'pastCycles':
        assert(Array.isArray(v),'циклов');
        for(const c of v){assert(date(c.until),'цикла');for(const k of ['plan','wplan','daily','wdaily'])checkField(k,c[k])}
        break;
      case 'done':assert(Array.isArray(v)&&v.every(isId),'отметок');break;
      case 'body':
        assert(isObject(v),'замеров');
        if(v.meals!=null)assert(Array.isArray(v.meals)&&v.meals.every(m=>m&&typeof m.name==='string'&&Number.isFinite(m.kcal)&&m.kcal>=0&&m.kcal<=20000),'питания');
        if(v.water!=null)assert(Number.isFinite(v.water)&&v.water>=0&&v.water<=30000,'воды');
        for(const k of ['sleep','weight','mood','energy'])if(v[k]!=null)assert(Number.isFinite(+v[k]),'замера');
        break;
      case 'logs':assert(isObject(v)&&Object.entries(v).every(([k,a])=>isId(k)&&Array.isArray(a)&&a.every(isId)),'дневника');break;
      case 'goals':case 'cards':
        assert(Array.isArray(v)&&v.every(i=>i&&isId(i.id)&&(!i.until||date(i.until))&&(!i.cur||/^[A-Z]{3}$/.test(i.cur))),'списка');
        break;
      case 'programs':case 'programArchive':
        assert(Array.isArray(v)&&v.every(p=>p&&isId(p.id)&&Array.isArray(p.items)&&p.items.every(e=>e&&Number.isInteger(e.sets)&&e.sets>0&&e.sets<=50)),'программ');
        break;
      case 'avatar':case 'buddyAvatar':
        assert(!v || (typeof v==='string' && /^data:image\/(?:png|webp|jpeg|jpg|gif);base64,[A-Za-z0-9+/=]+$/i.test(v)),'изображения');break;
      case 'ratesDate':case 'lastExp': if(v)assert(typeof v==='string'&&!/[<>"'&]/.test(v),'даты');break;
      case 'goal':case 'budget':case 'mGoal':case 'fz':case 'ratesAt':assert(Number.isFinite(+v),'числа');break;
    }
  }
  function flatten(state){
    const out=new Map();
    for(const [f,v] of Object.entries(state)){
      if(v===undefined)continue;
      if(maps.has(f)){
        assert(isObject(v),f);
        for(const [k,item] of Object.entries(v))out.set(f+':'+k,item);
      }else if(lists.has(f)){
        assert(Array.isArray(v),f);
        for(const item of v){
          const k=f+':'+item?.id;
          assert(!out.has(k),'повторяющегося идентификатора');
          out.set(k,item);
        }
      }else out.set(f,v);
    }
    return out;
  }
  function validate(state){
    assert(isObject(state));
    safeTree(state);
    const x=copy(state);
    if(Array.isArray(x.tx))for(const t of x.tx)if(t&&t.id==null)t.id=uid();
    if(Array.isArray(x.st))for(const s of x.st)if(s&&!s.s)s.s=T();
    for(const [k,v] of flatten(x)) checkField(k,v);
    return fixS(x);
  }
  function unpack(list){
    const x={}, arr={tx:[],st:[]};
    for(const r of list){
      if(r.deleted)continue;
      const f=fieldOf(r.key),id=r.key.slice(f.length+1),v=JSON.parse(r.raw);
      if(maps.has(f))(x[f]??={})[id]=v;
      else if(lists.has(f))arr[f].push([r.pos||0,v]);
      else x[f]=v;
    }
    for(const f of lists)x[f]=arr[f].sort((a,b)=>a[0]-b[0]).map(i=>i[1]);
    return fixS(x);
  }
  // Existing RD actions edit nested objects in place. Observe touched records
  // instead of stringifying a decade of diary and finance data on every tap.
  function watch(state){
    raw=state;dirtyKeys.clear();
    const seen=new WeakMap();
    const mark=k=>{if(state===raw){dirtyKeys.add(k);revision++}};
    const wrap=(obj,key)=>{
      if(!obj||typeof obj!=='object')return obj;
      if(seen.has(obj))return seen.get(obj);
      const child=k=>key===''?String(k):maps.has(key)?key+':'+String(k):key;
      const proxy=new Proxy(obj,{
        get(t,k){
          const v=t[k];
          if(!v||typeof v!=='object'||typeof k==='symbol')return v;
          return wrap(v,lists.has(key)&&v.id!=null?key+':'+v.id:child(k));
        },
        set(t,k,v){
          v=guards.get(v)??v;
          if(t[k]!==v){
            // A new transaction does not invalidate older transactions.
            if(lists.has(key)&&String(t.length)===k&&v?.id!=null)mark(key+':'+v.id);
            else if(k==='id'&&lists.has(fieldOf(key)))mark(fieldOf(key));
            else mark(child(k));
            t[k]=v;
          }
          return true;
        },
        deleteProperty(t,k){if(k in t)mark(child(k));return delete t[k]}
      });
      seen.set(obj,proxy);guards.set(proxy,obj);
      return proxy;
    };
    return wrap(state,'');
  }
  function open(){
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open(DB,1);
      req.onupgradeneeded=()=>{
        for(const name of stores){
          const store=req.result.createObjectStore(name,{keyPath:['scope','key']});
          for(const i of ['scope'])store.createIndex(i,i);
          if(name==='history'||name==='transactions')store.createIndex('byDay',['scope','date']);
        }
        req.result.createObjectStore('meta',{keyPath:'scope'});
        req.result.createObjectStore('undo',{keyPath:'scope'});
      };
      req.onblocked=()=>reject(Error('Закрой другие окна RD и открой приложение снова.'));
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result)};
    });
  }
  const request = req => new Promise((resolve,reject)=>{
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  async function load(owner){
    const tr=db.transaction([...stores,'meta']);
    const [info,...groups]=await Promise.all([request(tr.objectStore('meta').get(owner)),
      ...stores.map(name=>request(tr.objectStore(name).index('scope').getAll(owner)))]);
    return {info,entries:groups.flat()};
  }
  function row(key,value,prior,owner,pos){
    const deleted=value===undefined, data=deleted?'':text(value);
    const r={scope:owner,key,raw:data,deleted,pos:prior?.pos??pos};
    if(maps.has(fieldOf(key)))r.date=key.slice(key.indexOf(':')+1);
    if(key.startsWith('tx:')&&!deleted)r.date=value.date;
    return r;
  }
  function rowsOf(state,owner){
    let n=0;
    return [...flatten(state)].map(([key,v])=>row(key,v,null,owner,++n));
  }
  // Compare the scope revision inside the write transaction, including during
  // migration. A stale browser window must never replace a newer snapshot.
  function commit(changes, next={}, snapshot=null){
    const owner=scope, expected=meta.generation||0;
    const info={...meta,...next,scope:owner,generation:expected+1};
    return new Promise((resolve,reject)=>{
      const tr=db.transaction([...stores,'meta','undo'],'readwrite');
      const m=tr.objectStore('meta');
      let stale=false,cause;
      const guarded=fn=>()=>{try{fn()}catch(e){cause=e;try{tr.abort()}catch{}}};
      tr.onabort=()=>reject(stale?Error('Данные изменились в другом окне. Скачай копию перед перезапуском.'):cause||tr.error||Error('Не удалось записать данные.'));
      tr.oncomplete=()=>{
        for(const r of changes)rows.set(r.key,r);
        meta=info;
        channel?.postMessage({owner});
        signal('store'); resolve();
      };
      const q=m.get(owner);
      q.onsuccess=guarded(()=>{
        if((q.result?.generation||0)!==expected){stale=true;tr.abort();return}
        for(const r of changes)tr.objectStore(storeFor(r.key)).put(r);
        if(snapshot){info.undoAt=Date.now();tr.objectStore('undo').put({scope:owner,state:snapshot})}
        m.put(info);
      });
    });
  }
  function serial(fn){
    const result=saving.then(fn);
    saving=result.catch(()=>{});
    return result;
  }
  function warn(e){
    error=e?.name==='QuotaExceededError'?'Не хватает места. Сохрани копию до выхода.':e?.name==='Error'?e.message:'Не удалось сохранить данные. Скачай копию перед выходом.';
    let a=document.getElementById('save-alert');
    if(!a){
      a=document.createElement('aside');a.id='save-alert';a.setAttribute('role','alert');
      a.innerHTML='<span></span><button class="b gh sm" data-a="expNow">Скачать</button><button class="b gh sm" data-a="retrySave">Повторить</button>';
      document.body.append(a);
    }
    a.firstChild.textContent=error;
  }
  function changedValues(keys){
    const out=new Map();
    for(const key of keys){
      const f=fieldOf(key);
      if(key!==f){
        const id=key.slice(f.length+1);
        out.set(key,lists.has(f)?raw[f]?.find(item=>String(item.id)===id):raw[f]?.[id]);
      }
      else if(maps.has(f)||lists.has(f)){
        for(const r of rows.values())if(r.key.startsWith(f+':')&&!r.deleted)out.set(r.key,undefined);
        for(const [k,v] of flatten({[f]:raw[f]??(maps.has(f)?{}:[])}))out.set(k,v);
      }else out.set(key,raw[key]);
    }
    return out;
  }
  async function persist(){
    clearTimeout(timer);timer=0;
    if(!raw)throw Error('Хранилище ещё не открыто.');
    if(!dirtyKeys.size)return;
    const keys=dirtyKeys;dirtyKeys=new Set();
    busy++;
    try {
      const changes=[];
      let pos=meta.pos||rows.size;
      for(const [key,value] of changedValues(keys)){
        const prior=rows.get(key);
        if(value===undefined?(!prior||prior.deleted):prior?.raw===text(value))continue;
        if(value!==undefined)checkField(key,value);
        changes.push(row(key,value,prior,scope,++pos));
      }
      if(changes.length)await commit(changes,{pos});
      error='';document.getElementById('save-alert')?.remove();
    }catch(e){for(const k of keys)dirtyKeys.add(k);warn(e);throw e}
    finally{busy--}
  }
  function schedule(){
    if(!timer)timer=setTimeout(()=>flush(),70);
  }
  async function init(){
    db=await open();
    if('BroadcastChannel' in window){
      channel=new BroadcastChannel(DB);
      channel.onmessage=({data})=>{
        if(data.owner!==scope)return;
        clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,100);
      };
    }
    const {info,entries}=await load(guest);
    if(info){
      meta=info;rows=new Map(entries.map(r=>[r.key,r]));
      FRESH=!entries.length;
      return watch(unpack(entries));
    }
    let old=null;
    for(const k of localStorage.getItem('rd2_nomig')?['rd2']:['rd2','rd','chal26']){
      const raw=localStorage.getItem(k);
      if(raw){old=JSON.parse(raw);break}
    }
    FRESH=!old;
    const state=old?validate(old):fixS({});
    if(FRESH)state.seenVer=VER;
    const initial=rowsOf(state,guest);
    await commit(initial,{migratedAt:Date.now(),pos:initial.length});
    return watch(state);
  }
  async function refresh(){
    if(modalOpen()||dirty()||fieldFocused()||dirtyKeys.size||busy||error){
      if(!error)refreshTimer=setTimeout(refresh,500);
      return;
    }
    try{await serial(async()=>{
      const {info,entries}=await load(scope);
      if(!info||meta.generation===info.generation)return;
      if(modalOpen()||dirty()||fieldFocused()||dirtyKeys.size){refreshTimer=setTimeout(refresh,500);return}
      meta=info;rows=new Map(entries.map(r=>[r.key,r]));
      S=watch(unpack(entries));DR={};render(false);signal('store');
    })}catch(e){warn(e)}
  }
  async function replace(next,keys=null){
    const validated=validate(next);
    const owner=scope;
    return serial(async()=>{
      await persist();
      const state=keys?validate({...raw,...Object.fromEntries(keys.map(k=>[k,validated[k]]))}):validated;
      const wanted=flatten(state),changes=[];
      let pos=meta.pos||rows.size;
      for(const k of new Set([...rows.keys(),...wanted.keys()])){
        const prior=rows.get(k),v=wanted.get(k);
        if(v===undefined?!prior||prior.deleted:prior?.raw===text(v))continue;
        changes.push(row(k,v,prior,scope,++pos));
      }
      if(changes.length){
        const target=document.getElementById('app'),was=target?.inert;
        if(target)target.inert=true;
        try{await commit(changes,{pos},text(raw));S=watch(state);DR={}}
        finally{if(target)target.inert=was}
      }
      return changes.length;
    });
  }
  async function stats(){
    let bytes=0;
    const enc=new TextEncoder();
    for(const r of rows.values()){
      bytes+=enc.encode(r.raw).length;
    }
    return {bytes,lastBackup:meta.lastBackup||raw?.lastExp||null,error,undoAt:meta.undoAt};
  }
  window.addEventListener('beforeunload',event=>{
    if(dirtyKeys.size||busy||error){event.preventDefault();event.returnValue=''}
  });
  return {init,validate,stats,replace,
    get scope(){return scope},get revision(){return revision},get ready(){return !!raw},
    get transactions(){return raw?.tx||S.tx},
    save:schedule,flush:()=>serial(persist).then(()=>true,()=>false),
    reset:()=>replace(fixS({})),
    hasLegacy:()=>{try{return !!localStorage.getItem('rd2_dm')}catch{return false}},
    noteBackup:(owner=scope)=>serial(()=>owner===scope&&commit([],{lastBackup:Date.now()})),
    readUndo:async()=>{const r=await request(db.transaction('undo').objectStore('undo').get(scope));return r&&JSON.parse(r.state)}
  };
})();
function save(){RDStore.save()}
function flush(){return RDStore.flush()}
A.retrySave=async()=>{if(await flush())toast('Сохранено')};
