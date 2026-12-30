'use strict';
const dateLabel=d=>`${pd(d).getDate()} ${MG[pd(d).getMonth()]} ${d.slice(0,4)}`;
const daysTo=(d,count)=>Array.from({length:count},(_,i)=>add(d,i-count+1));
const metric=(label,value)=>`<div><small>${label}</small><strong>${value}</strong></div>`;
const screenHead=(name,action='')=>`<header class="row sp"><h1>${name}</h1>${action}</header>`;
A.today=()=>{sel=T();render()};
function pluralRD(n,forms){
  return forms[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
}
const rdArrow='<svg width="12" height="16" viewBox="0 0 12 16" aria-hidden="true"><path d="M3 3l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function mainSeries(){return S.st.find(s=>s.id==S.mainSt)||S.st[0]}
function frame(n,size,inside){
  const rank=tierIdx(n),style=RT[rank];
  const facets=Array.from({length:rank+3},(_,k)=>`<path transform="rotate(${360*k/(rank+3)} 50 50)" d="M47 6 50 1 53 6 50 9Z"/>`).join('');
  return `<span class="frame" style="width:${size}px;height:${size}px;--metal:${style.c};--shine:${style.l||'#fff'}">
  ${inside}<svg viewBox="0 0 100 100" aria-hidden="true" fill="var(--metal)">
  <circle cx="50" cy="50" r="44" stroke="var(--metal)" stroke-width="2" fill="none"/>
  <circle cx="50" cy="50" r="41" stroke="var(--shine)" stroke-width="1" fill="none" stroke-dasharray="${rank>=5?'10 3':'4 3'}"/>
  ${rank>0?facets:''}${rank>=6?'<path d="M39 8 36 0 45 4 50 0 55 4 64 0 61 8Z" stroke="var(--cd)"/>':''}</svg></span>`;
}
function portrait(size){
  const s=mainSeries();
  return frame(s?cur(s):0,size,avHTML(Math.round(size*.76),Math.round(size*.5)));
}
function framePanel(){
  const s=mainSeries();
  if(!s)return '<button class="b gh full" data-a="go" data-n="4">Создать стрик для обводки</button>';
  const n=cur(s),rank=tierIdx(n),next=RT[rank+1],record=Math.max(best(s),S.rb?.d||0);
  return `<section class="c"><small>Обводка · ${esc(s.n)}</small><h2>${RT[rank].n} · ${n} дн.</h2>
  ${next?`До «${next.n}» ещё ${next.d-n} дн.${prog((n-RT[rank].d)/(next.d-RT[rank].d)*100)}`:'Все обводки открыты'}
  <details><summary>Коллекция · рекорд ${record} дн.</summary><div class="frames">${RT.map(t=>`<div style="opacity:${t.d<=record?1:.5}">${frame(t.d,50,svg(USER,19))}<br>${t.n}<br>${t.d} дн.</div>`).join('')}</div></details></section>`;
}
const ringEl=(sz,t,inner,at)=>{
  if(!t)return`<div class="av-wrap" ${at||''} style="width:${sz}px;height:${sz}px">${inner}</div>`;
  const k=RT.indexOf(t),big=sz>=40,rt=(sz<40?2:3)+(k>=5&&big?1:0),rw=rt+(sz<40?2:3),es=sz<40?5:sz<60?7:9,no=t.e.includes('orbit2')?2:t.e.includes('orbit')?1:0;
  const tk=big&&t.tk?t.tk:null,out=rw+(tk?tk[4]+tk[3]:0),em=t.cr?(sz<44?'crown':''):t.em;
  const S2=(sz/2+out)*2*1.45,r=37,x=(r*Math.sin(1.082)).toFixed(2),y=(-r*Math.cos(1.082)).toFixed(2);
  const arc=t.cr&&sz>=44?`<svg class="rgs" width="${S2.toFixed(1)}" height="${S2.toFixed(1)}" viewBox="-50 -50 100 100" aria-hidden="true"><path id="c7p${sz}" d="M ${-x} ${y} A ${r} ${r} 0 0 1 ${x} ${y}" fill="none"/><text font-size="11" letter-spacing="4" text-anchor="middle"><textPath href="#c7p${sz}" startOffset="50%">CR7</textPath></text></svg>`:'';
  const lay=`${tk?`<i class="rgt" style="--ts:${tk[0]}deg;--tw:${tk[1]}deg;--tc:${tk[2]};--th:${tk[3]}px;--to:${tk[4]}px"></i>`:''}<i class="rgi"></i>`;
  return`<div class="av-wrap ${ringCls(t)}" ${at||''} style="--rc:${t.c};--re:${t.c2||t.c};${t.c2?`--rc2:${t.c2};`:''}${t.cr?'':`--rg:${t.g||mtl(t.c,t.l,t.k)};`}--rw:${rw}px;--rt:${rt}px;--es:${es}px;width:${sz}px;height:${sz}px">${inner}${lay}${no?'<i class="rgo"></i>':''}${no>1?'<i class="rgo rgo2"></i>':''}${em?`<i class="rgd rge-${em}"></i>`:''}${arc}</div>`;
};
function streaks(){
  const dt=pd(sel),y=dt.getFullYear(),mo=dt.getMonth(),nd=dim(y,mo),td=T(),ms=mainSeries();
  const card=s=>{
    const cells=!S.ex[s.id]?'':[...Array(nd)].map((_,i)=>{const d=ymd(new Date(y,mo,i+1));return`<i class="${s.ch[d]?'on':s.fr&&s.fr[d]?'fz':''} ${d==td?'td':''}">${i+1}</i>`}).join('');
    const c=cur(s),gl=S.g.s,isM=!!ms&&ms.id==s.id;
    return`<div class="c habit"><div class="row sp"><div class="row" style="flex:1;gap:12px;min-height:34px" data-a="ex" data-i="${esc(s.id)}"><h3 style="font-size:22px;margin:0">${esc(s.n)}</h3><span class="row" style="gap:4px;color:var(--mu)">${svg(FL,16)}<b>${c}</b></span></div><button class="ib star ${isM?'on':''}" data-a="mainSt" data-i="${esc(s.id)}" aria-label="Главный стрик для обводки профиля"><svg width="23" height="23" viewBox="0 0 24 24" fill="${isM?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round"><path d="M12 2 15 9 22.5 9.5 16.7 14.4 18.6 22 12 17.8 5.4 22 7.3 14.4 1.5 9.5 9 9Z"/></svg></button><div class="ck ${s.ch[sel]?'on':''}" data-a="sk" data-i="${esc(s.id)}" role="checkbox" aria-checked="${!!s.ch[sel]}">${s.ch[sel]?'✓':s.fr&&s.fr[sel]?svg(ICO.snow,16):''}</div></div><div class="habitDays">${dates22().map((d,j)=>`<button class="plain ${d===sel?'selected':''} ${s.ch[d]?'marked':''}" data-a="sel" data-d="${d}" aria-label="${dateLabel(d)}${s.ch[d]?', выполнено':''}">${s.fr?.[d]?svg(ICO.snow,16):DL[j]}</button>`).join('')}</div>${recoveryBar(s)}
${!S.ex[s.id]?'':`<div>${s.desc?`<small>${esc(s.desc)}</small>`:''}<div class="g3" style="border-radius:16px;margin:14px 0"><div><b class="row" style="justify-content:center;gap:4px">${c}${svg(FL,18)}</b><small>серия</small></div><div><b>${Object.keys(s.ch).length}</b><small>отметок</small></div><div><b>${spct(s)}%</b><small>выполнение</small></div></div>${prog(c/gl*100)}<div class="row sp" style="margin-top:6px"><small>цель серии</small><small>${c} / ${gl} дн.</small></div><div class="t" style="margin-top:10px"><span class="tt">Рекорд</span><span class="mu">${best(s)} дн.</span></div><div class="t"><span class="tt">Начало</span><span class="mu">${esc(s.s)}</span></div><div class="t" data-a="mainSt" data-i="${esc(s.id)}"><span class="tt">Главный для обводки профиля</span><span class="mu">${isM?'да ★':'сделать главным'}</span></div><small style="display:block;margin-top:12px">${MN[mo]} ${y}</small><div class="dots" style="margin-top:6px">${cells}</div><button class="b gh" data-a="se" data-i="${esc(s.id)}" style="width:100%;margin-top:12px">Изменить</button></div>`}</div>`;
  };
  let rc='';
  if(ms){
   const count=cur(ms),tier=tierIdx(count),rt=RT[tier],next=RT[tier+1];
   rc=`<button class="plain c spotlight row" data-a="prof">${portrait(92)}<span><b>${rt.n}</b><small>${esc(ms.n)} · ${count} дн.</small>${prog(next?count/next.d*100:100)}<small>${next?'До «'+next.n+'» ещё '+(next.d-count)+' дн.':'Все обводки открыты'}</small></span></button>`;
  }
  return screenHead('Стрики','<button class="b sm" data-a="sa">+ Стрик</button>')+`<div class="streak-view">${rc}${weekHeading()}<div class="stamp22">${sel===td?'Сегодня, ':''}${shortDay(sel)}</div>${S.st.length?S.st.map(card).join(''):'<p class="mu">Создай первый стрик, чтобы отслеживать серию.</p>'}</div>`;
}
A.mainSt=d=>{const s=S.st.find(x=>x.id==d.i);if(!s)return;S.mainSt=s.id;render();toast('Главный стрик для обводки: «'+s.n+'»')};
function recovery(s){
  const today=T();
  let day=add(today,-1),missed=0,run=0;
  while(day>=s.s&&!has(s,day)&&missed<4){
    missed++;
    day=add(day,-1);
  }
  if(!missed||missed>3)return null;
  while(day>=s.s&&has(s,day)){
    run++;
    day=add(day,-1);
  }
  if(run<5)return null;
  if(missed===1){
    if(Object.keys(s.fr||{}).some(d=>d>add(today,-7)))return null;
    return {missed,run,label:'Заморозить',ready:true};
  }
  return {missed,run,label:'Щит',ready:!S.shAt||add(S.shAt,14)<=today};
}
function recoveryBar(s){
  const info=recovery(s);
  if(!info)return '';
  const {missed,run,label,ready}=info;
  return `<div class="fzbar"><small>${missed===1?'Вчера пропущен':'Пропущено '+missed+' дн.'} · серия ${run} дн.</small>
    ${ready?`<button class="b sm" data-a="restoreAsk" data-i="${esc(s.id)}">${label}</button>`:'<small>Щит перезаряжается</small>'}</div>`;
}
A.restoreAsk=({i})=>{
  const s=S.st.find(x=>x.id==i);
  const info=s&&recovery(s);
  if(!info?.ready)return;
  modal(`<h3>${info.missed===1?'Заморозить вчерашний день?':'Использовать щит обводки?'}</h3>
    <p>«${esc(s.n)}» · серия ${info.run} дн. Заморозить пропущенные дни (${info.missed})?</p>
    <div class="row"><button class="b" data-a="restoreRun" data-i="${esc(i)}" data-d="${T()}">Применить</button>
    <button class="b gh" data-a="close">Отмена</button></div>`);
};
A.restoreRun=({i,d})=>{
  close();
  const s=S.st.find(x=>x.id==i);
  const info=s&&recovery(s);
  if(!info?.ready||d!==T())return toast('Проверь даты серии');
  s.fr??={};
  for(let k=1;k<=info.missed;k++)s.fr[add(d,-k)]=1;
  if(info.missed>1)S.shAt=d;
  render();
  toast('Серия восстановлена · '+cur(s)+' дн.');
};
