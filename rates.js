'use strict';
// A single public daily feed. All prices are stored as RUB per currency unit.
const FX=(()=>{
 const endpoint='https://www.cbr-xml-daily.ru/daily_json.js';
 const symbols=['USD','EUR','UZS'];
 const validDay=s=>isDay(s)&&ymd(pd(s))===s;
 const dayOf=stamp=>typeof stamp==='string'?stamp.slice(0,10):'';
 const visible=()=>tab===3||(tab===5&&settingPage==='other');
 const enabled=()=>S.autoRates!==false;
 const complete=()=>symbols.every(k=>Number.isFinite(S.rates[k])&&S.rates[k]>0);
 let loading=null,failed=false,retry=0,last=0;
 function decode(feed,today=T()){
   const date=dayOf(feed?.Date),prev=dayOf(feed?.PreviousDate);
   if(!validDay(date))throw Error('date');
   // The next business day's reference rates can be published ahead of time.
   const future=date>today,effective=future?prev:date;
   if(!validDay(effective)||effective>today||effective<add(today,-15))throw Error('date');
   const rates={};
   for(const k of symbols){
     const row=feed.Valute?.[k],v=row?.[future?'Previous':'Value'];
     if(row?.CharCode!==k||!Number.isInteger(row.Nominal)||row.Nominal<=0||!Number.isFinite(v)||v<=0||!Number.isFinite(1/(v/row.Nominal)))throw Error(k);
     rates[k]=v/row.Nominal;
   }
   return {rates,date:effective};
 }
 function status(){
   const stamp=validDay(S.ratesDate)?S.ratesDate.split('-').reverse().join('.'):'';
   const details=stamp?' · '+stamp:'';
   if(!enabled())return 'Ручной режим'+details;
   if(loading)return 'Проверяем курсы…';
   if(failed||navigator.onLine===false)return (navigator.onLine===false?'Нет сети':'Источник недоступен')+(Object.keys(S.rates).length?'. Сохранённые курсы'+details:'. Курсов пока нет');
   return S.fxChecked&&complete()?'Курсы ЦБ РФ на '+(stamp||'сегодня'):'Ожидание обновления';
 }
 function panel(){
   const info=enabled()?'Проверяем раз в день при открытии финансов. Без сети используем последние сохранённые значения.':'Нажми на валюту, чтобы изменить курс вручную.';
   return `<div class="grp">${RW(ICO.ref,'Автообновление',swt(enabled()),'fxMode')}</div>
   <div class="fx-info"><small data-fx-status role="status">${esc(status())}</small>
   ${enabled()?'<button class="link" data-a="fxUpdate">Обновить</button>':''}</div>
   <small>${info}</small><p><a class="fx-source" target="_blank" rel="noopener noreferrer" href="https://www.cbr-xml-daily.ru/">API для курсов ЦБ РФ</a></p>`;
 }
 function indicate(){
   document.querySelectorAll('[data-fx-status]').forEach(el=>{el.textContent=status()});
 }
 function cancel(){
   loading?.abort();loading=null;failed=false;retry=0;
 }
 async function refresh(force=false){
   if(!rdReady||rdLocked()||!enabled()||loading||document.hidden||modalOpen()||!visible())return;
   const now=Date.now();
   if(!force&&((S.fxChecked===T()&&complete())||now<retry))return;
   if(navigator.onLine===false){indicate();return}
   if(now>=last&&now-last<1100){if(force)toast('Повтори через секунду');return}
   const owner=S,ctrl=new AbortController();
   loading=ctrl;last=now;indicate();
   const timer=setTimeout(()=>ctrl.abort(),8500);
   try{
     const response=await fetch(endpoint,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:ctrl.signal});
     if(!response.ok)throw Error('HTTP');
     const result=decode(await response.json());
     if(owner!==S||loading!==ctrl||!enabled()||rdLocked())return;
     // Keep the rate stable throughout a transaction or manual edit.
     if(modalOpen()){retry=Date.now()+1500;return}
     if(S.fxChecked&&validDay(S.ratesDate)&&result.date<S.ratesDate&&S.ratesDate<=T())throw Error('older');
     S.rates=result.rates;S.ratesDate=result.date;S.fxChecked=T();S.ratesAt=Date.now();
     failed=false;retry=0;save();
     if(visible())render(false);
     if(force)toast('Курсы обновлены');
   }catch{
     if(owner===S&&loading===ctrl){
       failed=true;retry=Date.now()+300000;
       if(force)toast('Не удалось получить курсы. Значения не изменились');
     }
   }finally{
     clearTimeout(timer);
     if(loading===ctrl){loading=null;indicate()}
   }
 }
 A.fxMode=()=>{
   const on=!enabled();cancel();S.autoRates=on;
   if(on)delete S.fxChecked;
   render();
 };
 A.fxUpdate=()=>refresh(true);
 A.rt=({k})=>{
   if(!symbols.includes(k))return;
   if(enabled()){toast('Для ручного ввода выключи автообновление');return}
   const uz=k==='UZS',value=S.rates[k];
   form('Курс',[{k:'v',t:'number',l:uz?'Сколько сумов в 1 рубле':'Сколько рублей стоит 1 '+(k==='USD'?'доллар':'евро'),v:value?(uz?+(1/value).toFixed(4):value):''}],v=>{
     const n=num(v.v);if(!(n>0)||!Number.isFinite(1/n))return 'Введите число больше нуля';
     S.rates[k]=uz?1/n:n;S.ratesAt=Date.now();S.ratesDate=T();delete S.fxChecked;
   });
 };
 addEventListener('online',()=>{retry=0;refresh()});
 addEventListener('offline',indicate);
 addEventListener('rd-unlocked',()=>refresh());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
 setInterval(()=>{if(visible())refresh()},60000);
 return {panel,refresh,decode,enabled,status};
})();

