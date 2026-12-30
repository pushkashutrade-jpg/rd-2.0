'use strict';
let moneyTab='history';
A.moneyPage=({k})=>{moneyTab=k;render(false)};
function balanceCurve(month){
 const last=month===T().slice(0,7)?pd(T()).getDate():dim(pd(sel).getFullYear(),pd(sel).getMonth());
 const deltas=Array(last).fill(0);
 let base=0;
 for(const t of RDStore.transactions){
   const amount=cardDelta(t,'sav');
   if(t.date<month+'-01')base+=amount;
   else if(t.date.startsWith(month)&&pd(t.date).getDate()<=last)deltas[pd(t.date).getDate()-1]+=amount;
 }
 return deltas.map(change=>+(base+=change).toFixed(6));
}
function money(){
  const P=[['d','День'],['w','Неделя'],['m','Месяц'],['y','Год']],av=S.cards.reduce((a,c)=>a+bal(c.id),0),sv=bal('sav'),spend=Math.max(0,av-sv),lim=S.budget||0;
  const chp=k=>`<button class="cch" data-a="pcur" data-k="${k}" aria-label="Валюта панели">${csym(pcc(k))}</button>`;
  const days=new Map(Array.from({length:7},(_,k)=>[add(sel,k-6),k]));
  const dsp=Array(7).fill(0), h=[], selectedMonth=sel.slice(0,7);
  let i=0,o=0,spent=0;
  for(const t of RDStore.transactions){
    if(t.k==='out'){
      const k=days.get(t.date);if(k!==undefined)dsp[k]+=t.a;
      if(t.date.startsWith(selectedMonth))spent+=t.a;
    }
    if(!inP(t.date))continue;
    h.push(t);
    if(t.k==='in')i+=t.a;
    if(t.k==='out')o+=t.a;
  }
  h.sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  const mx=Math.max(...dsp,1),dsum=dsp.reduce((a,b)=>a+b,0);
  const pct=S.goal>0?sv/S.goal*100:0,used=100-free(),hc=pcc('hist');
  const hist=t=>{
    const nm=t.n||(t.k=='in'?'Пополнение':t.k=='out'?'Списание':'Перевод');
    const cn=id=>esc((S.cards.find(c=>c.id==id)||{n:'--'}).n);
    let sub=`<small>${t.date}${t.k=='out'?' · '+cn(t.c):''}</small>`;
    if((t.k=='out'||t.k=='in')&&t.cc&&t.cc!=hc&&t.ca)sub+=`<br><small>${fm(t.ca,t.cc)}</small>`;
    if(t.k=='in')sub+=Object.keys(t.al).filter(k=>t.al[k]>0).map(k=>{const c=S.cards.find(x=>x.id==k);return`<br><small>${c?esc(c.n):'удалённая карта'} · ${Math.round(t.al[k]/t.a*100)}% · ${cv(t.al[k],hc)}</small>`}).join('');
    if(t.k=='tr')sub+=`<br><small>${cn(t.c)} → ${cn(t.to)}</small>`;
    return`<div class="t" data-a="tx" data-i="${t.id}"><div class="tt">${esc(nm)}<br>${sub}</div><b class="${t.k==='in'?'growth':''}">${t.k=='in'?'+':t.k=='out'?'−':'⇄ '}${cv(t.a,hc)}</b></div>`;
  };

  const balance=lim-spent;
  const head=screenHead('Деньги',`<button class="plain" data-a="hm" aria-label="${S.hideMoney?'Показать':'Скрыть'}">${svg('<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(S.hideMoney?'<path d="M3 3L21 21"/>':''))}</button>`);
  if(S.hideMoney)return head+'<div class="c"><h3>Суммы скрыты</h3><button class="link" data-a="hm">Показать счета и операции</button></div>';
  const curve=balanceCurve(selectedMonth),savingsName=S.cards.find(c=>c.id==='sav')?.n||'Накопления';
  const tabs=selector22('moneyPage',moneyTab,[['history','Операции'],['cards','Счета'],['goals','Цели']]);
  const stat=(label,key,total,action,arrow)=>`<div class="c">${chp(key)}<button class="plain" data-a="${action}"><span class="row"><i>${svg('<path d="'+arrow+'"/>',18)}</i> ${label} +</span><strong>${pfm(key,total)}</strong></button></div>`;
  const panel=`<section class="finance"><div class="row weekNav"><button class="plain" data-a="mn" data-n="-1" aria-label="Предыдущий месяц">‹</button><button class="plain" data-a="today">${MN[pd(sel).getMonth()]} ${sel.slice(0,4)}</button><button class="plain" data-a="mn" data-n="1" aria-label="Следующий месяц">›</button></div>
  ${chp('hero')}<small>${esc(savingsName)} · на ${curve.length}.${sel.slice(5,7)}</small><div class="amount">${pfm('hero',curve.at(-1))}</div>
  ${pcc('hero')!=='RUB'?'<small data-fx-status>'+esc(FX.status())+'</small>':''}
  ${spark22(curve,'moneyCurve',true)}
  <div class="row sp"><small>1</small><small>${Math.ceil(curve.length/2)}</small><small>${curve.length}</small></div></section>
  <div class="flows">${stat('Доходы','in',i,'inc','M5 5l14 14m-12 0h12V7')}${stat('Расходы','out',o,'qsp','M5 19 19 5M7 5h12v12')}</div>
    <div class="seg">${P.map(x=>`<div class="${per==x[0]?'on':''}" data-a="per" data-p="${x[0]}">${x[1]}</div>`).join('')}</div>
  ${tabs}`;
  if(moneyTab==='cards')return head+panel+`<div class="c"><small>На всех счетах</small><h2>${pfm('hero',av)}</h2><small>Доступно без накоплений · ${pfm('hero',spend)}</small><br><button data-a="trf" class="link">Перевод между счетами ›</button></div>
  <section class="c"><div class="row sp"><h3>Счета</h3><button class="link" data-a="nc">+ Счёт</button></div>
  ${S.cards.map(c=>`<div class="t" data-a="oc" data-i="${c.id}"><div class="tt">${esc(c.n)}<br><small>${c.p}% поступлений</small></div><b>${cfm(c.id)} ›</b></div>`).join('')}
  <small>Свободно для распределения · ${free()}%</small></section>`;
  if(moneyTab==='goals')return head+panel+`  <section class="c"><div class="row sp"><h3>Лимит · ${MN[pd(sel).getMonth()]}</h3><button class="link" data-a="bud">${lim?'Изменить':'Задать'}</button></div>
  ${lim?`${prog(spent/lim*100)}<small>Расходы ${dfm(spent)} из ${dfm(lim)}</small><p>${balance<0?'Превышение':'Осталось'} · ${dfm(Math.abs(balance))}</p>`:'Лимит пока не задан'}</section>
  <div class="c">${chp('goal')}<h3 data-a="gl">Цель накоплений ›</h3><div class="row sp"><b>${pfm('goal',sv)}</b><span class="mu">из ${pfm('goal',S.goal)}</span></div><div style="margin:8px 0">${prog(pct)}</div><small>${sv>=S.goal?'Превышение '+pfm('goal',sv-S.goal):'Осталось '+pfm('goal',S.goal-sv)} · ${Math.round(pct)}%</small></div>`;
  return head+panel+`<div class="row sp"><button class="link" data-a="ct">${dateLabel(sel)} ⌄</button><button class="link" data-a="today">Сегодня</button></div>${calOpen?bodyCal(1):''}
  <div class="c">${chp('hist')}<h3>История</h3>${h.length?h.slice(0,HL).map(hist).join(''):'<p class="mu">Нет операций за период</p>'}${h.length>HL?`<button class="b gh" data-a="hmore" style="width:100%;margin-top:10px">Показать ещё (${h.length-HL})</button>`:''}</div>
    <div class="c">${chp('chart')}<h3>Расходы за 7 дней</h3><small style="display:block;margin:-4px 0 6px">всего ${pfm('chart',dsum)}</small>${bars(dsp.map(x=>x/mx*100),[...Array(7)].map((_,k)=>pd(add(sel,k-6)).getDate()))}</div>`;
}
