'use strict';
// Local metrics, progress and nutrition.
const clamp22=(v,min,max)=>Math.max(min,Math.min(v,max));
// Recompute historical totals only after a change, import or day rollover.
const derived22=new Map();
let calculatedFor,calculatedRev,calculatedDay;
function derive22(key,compute){
 const today=T();
 if(calculatedFor!==S||calculatedRev!==RDStore.revision||calculatedDay!==today){
   derived22.clear();calculatedFor=S;calculatedRev=RDStore.revision;calculatedDay=today
 }
 if(!derived22.has(key))derived22.set(key,compute());
 return derived22.get(key);
}

const icons22={
 people:PEOPLE,
 home:'<path d="M3 11 12 3l9 8v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M10 17h4"/>',
 gym:'<rect x="4" y="6" width="4" height="12" rx="1.5"/><rect x="16" y="6" width="4" height="12" rx="1.5"/><path d="M2 10v4m20-4v4M8 12h8"/>',
 stats:'<path d="M5 19v-7m7 7V5m7 14V9" stroke-width="3.7"/>',
 check:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m8 12 3 3 5-6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14Z"/>',
 money:'<ellipse cx="15" cy="5" rx="7" ry="3"/><path d="M22 5v10q0 3-7 3m7-8q0 3-7 3M8 5v3"/><ellipse cx="8" cy="14" rx="6" ry="2.5"/><path d="M2 14v5c0 3.5 12 3.5 12 0v-5"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12 22 2m-4 0v4h4"/>',
 flag:'<path d="M2 20 9 8l4 6 3-4 6 10ZM9 8V2h7l-2 2 2 2H9"/>',
 fire:FL,user:USER,gear:GEAR,
 bolt:'<path d="M14 2 4 14h7l-1 8 10-13h-7Z"/>',
 arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
 done:'<path d="m5 12 5 5 9-10" stroke-width="3"/>',
 laurel:'<path d="M20 22Q1 17 10 3"/><path fill="currentColor" stroke="none" d="M9 8Q7 3 14 1Q14 6 9 8M7 13Q2 12 3 6Q7 8 7 13M8 15Q8 10 14 8Q14 13 8 15M10 18Q4 19 2 14Q7 14 10 18M12 19Q11 14 17 13Q16 17 12 19M17 22Q11 25 8 21Q12 19 17 22"/>'
};
function art22(k,n=22){return svg(icons22[k],n)}
const chevron22=()=>`<span class="arr22">${rdArrow}</span>`;
const dates22=()=>DN.map((_,i)=>add(mon(sel),i));
function top22(title){return screenHead(title,'<button class="b gh sm" data-a="go" data-n="0">Готово</button>')}
function selector22(action,selected,items){
 return `<div class="seg select22">${items.map(([k,v])=>`<div role="button" tabindex="0" data-a="${action}" data-k="${k}" aria-pressed="${selected===k}" class="${selected===k?'on':''}">${v}</div>`).join('')}</div>`
}
function delta22(now,before,unit=' п. п.'){
 if(now==null||before==null)return '';
 const diff=Math.round((now-before)*10)/10;
 return `<span class="diff22 ${diff>0?'plus22':''}">${diff>0?'▴ +':diff<0?'▾ ':''}${diff}${unit}</span>`
}
function nutrition22(){
 const b=bodyState(sel),items=b.meals||[];
 return bodyCal(1)+`<section class="c"><div class="row sp"><b>${dateLabel(sel)}</b><button class="b sm" data-a="meal22">+ Еда</button></div>
 <div class="stats">${metric('Приёмов',items.length)}${metric('Ккал',items.reduce((a,e)=>a+e.kcal,0))}${metric('Вода',(b.water||0)+' мл')}</div>
 <button class="link" data-a="water22">Записать воду ›</button></section>
 <section class="c"><h3>Дневник питания</h3>${items.map((e,i)=>`<button class="line22" data-a="meal22" data-i="${i}">${esc(e.name)}<small>${e.kcal} ккал ›</small></button>`).join('')||'<small>Добавь блюдо и укажи калорийность.</small>'}</section>`
}
A.meal22=({i})=>{
 const b=bodyState(sel),list=b.meals||[],item=list[i];
 form('Приём пищи',[{k:'name',l:'Блюдо',v:item?.name},{k:'kcal',l:'Ккал',v:item?.kcal??0,count:[0,20000,5,0]}],v=>{
   if(!v.name.trim())return 'Укажи название';
   const next=list.slice();next[item?+i:list.length]={name:v.name.trim(),kcal:+v.kcal};S.body[sel]={...b,meals:next};
 },!!item);
 if(item)F.del=()=>{S.body[sel]={...b,meals:list.filter((_,k)=>k!==+i)}}
};
A.water22=()=>form('Вода',[{k:'ml',l:'Миллилитров за день',v:bodyState(sel).water||0,count:[0,30000,50,0]}],v=>{S.body[sel]={...bodyState(sel),water:+v.ml}});

let range22='week',compare22='me';
A.range22=({k})=>{range22=k;render(false)};
A.compare22=({k})=>{compare22=k;render(false)};
function datesFor22(prev=false,period=range22){
 const t=pd(T()),y=t.getFullYear(),m=t.getMonth(),off=Number(prev);
 const start=period==='year'?ymd(new Date(y-off,0,1)):period==='month'?ymd(new Date(y,m-off,1)):add(mon(T()),-off*7);
 const end=period==='week'?add(start,wd(T())):ymd(new Date(y-(period==='year'?off:0),m-(period==='month'?off:0),Math.min(t.getDate(),new Date(y-(period==='year'?off:0),m-(period==='month'?off:0)+1,0).getDate())));
 const res=[];for(let d=start;d<=end;d=add(d,1))res.push(d);return res;
}
const axes22=['Задачи','Спорт','Стрики','Сон','Энергия','Настрой'];
const avg22=arr=>arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:null;
function metrics22(dates){
 const totals=Array.from({length:6},()=>[0,0]),series=[];
 for(const d of dates){
  const rows=dayItems(d),y=rows.length,done=new Set(S.done[d]||[]);
  let x=0,a=0,b=0;
  for(const t of rows){const hit=done.has(t.id);if(hit)x++;if(isWorkout(t)){b++;if(hit)a++}}
  const v=bodyState(d),habits=S.st.filter(s=>d>=s.s&&!s.fr?.[d]);
  const pairs=[[x,y],[a,b],[habits.filter(s=>s.ch[d]).length,habits.length],[Math.min(8,v.sleep||0),v.sleep==null?0:8],[v.energy||0,v.energy?5:0],[v.mood||0,v.mood?5:0]];
  pairs.forEach(([val,max],i)=>{if(max){totals[i][0]+=val;totals[i][1]+=max}});
  series.push(avg22(pairs.filter(r=>r[1]).map(([val,max])=>val/max*10)));
 }
 const points=totals.map(([a,b])=>b?clamp22(a/b*10,0,10):null);
 return {points,score:avg22(points.filter(x=>x!=null)),series,totals}
}
function radar22(values){
 const vertex=(i,n)=>[155+Math.sin(Math.PI*i/3)*n,108-Math.cos(Math.PI*i/3)*n];
 const polygon=(fn)=>axes22.map((_,i)=>vertex(i,fn(i)).join(',')).join(' ');
 return `<svg class="radar22" viewBox="0 0 310 218" role="img" aria-label="Личные показатели по шести направлениям"><defs><linearGradient id="spider22" x2="0" y2="1"><stop stop-color="var(--green)" stop-opacity=".55"/><stop offset="1" stop-color="var(--green)" stop-opacity=".12"/></linearGradient></defs>
 <g fill="none" stroke="currentColor" opacity=".15" stroke-width=".75">${[1,2,3,4,5].map(x=>`<polygon points="${polygon(()=>x*15)}"/>`).join('')}${values.map((_,i)=>`<path d="M155 108L${vertex(i,75)}"/>`).join('')}</g>
 <polygon points="${polygon(i=>(values[i]||0)*7.5)}" stroke="var(--green)" stroke-width="1.7" fill="url(#spider22)"/>
 ${axes22.map((name,i)=>{const [cx,cy]=vertex(i,(values[i]||0)*7.5),x=[155,256,256,155,54,54][i],y=[12,60,146,201,146,60][i];return `${values[i]==null?'':`<circle cx="${cx}" cy="${cy}" r="3" fill="var(--green)"/>`}<text x="${x}" y="${y}" fill="currentColor" text-anchor="middle" font-size="12">${name}<tspan x="${x}" dy="14" font-weight="700">${values[i]?.toFixed(1)??'—'}</tspan></text>`}).join('')}</svg>`;
}
function graph22(series){
 const n=range22==='year'?12:range22==='month'?Math.ceil(dim(pd(T()).getFullYear(),pd(T()).getMonth())/7):7;
 const samples=Array.from({length:n},()=>[]),dates=datesFor22();
 dates.forEach((d,i)=>{if(series[i]!=null)samples[range22==='year'?pd(d).getMonth():range22==='month'?Math.floor(i/7):i].push(series[i])});
 const data=samples.map(avg22),x=i=>21+i*273/(n-1),y=v=>94-v*8.6;
 let line='',shade='',dots='';
 data.forEach((v,i)=>{
   if(v==null)return;
   const a=x(i),b=y(v),prev=data[i-1];
   if(prev==null){line+='M'+a+' '+b;shade+='M'+a+' 94L'+a+' '+b}
   else {const mid=(a+x(i-1))/2,c=`C${mid} ${y(prev)} ${mid} ${b} ${a} ${b}`;line+=c;shade+=c}
   if(data[i+1]==null)shade+='L'+a+' 94Z';
   dots+=`<circle cx="${a}" cy="${b}" r="3" fill="var(--green)"/>`
 });
 const labels=range22==='week'?DN:range22==='year'?Array.from('ЯФМАМИИАСОНД'):data.map((_,i)=>1+7*i);
 return `<svg class="dyn22" viewBox="0 0 310 118" role="img" aria-label="Средняя оценка по дням или периодам"><defs><linearGradient id="fade22" x2="0" y2="1"><stop stop-color="var(--green)" stop-opacity=".28"/><stop offset="1" stop-color="var(--green)" stop-opacity="0"/></linearGradient></defs>
 ${[0,5,10].map(v=>`<path d="M20 ${y(v)}H300" stroke="currentColor" opacity=".1"/><text x="0" y="${y(v)+4}">${v}</text>`).join('')}
 <path fill="url(#fade22)" d="${shade}"/><path fill="none" stroke="var(--green)" stroke-width="2.4" d="${line}"/>${dots}
 ${labels.map((v,i)=>`<text text-anchor="middle" x="${x(i)}" y="110">${v}</text>`).join('')}</svg>`
}
A.scoreInfo=()=>modal('<h3>Оценка прогресса</h3><p>Задачи, спорт и стрики считаются по доле выполнения. Энергия и настроение — по пятибалльной шкале. Для сна 8 часов дают 10 баллов.</p><p>Итог — среднее доступных показателей. Прочерк означает, что записей нет. Изменение сравнивает одинаковую часть двух периодов. На графике — средние оценки дней.</p><button class="b" data-a="close">Понятно</button>');
function progressView(){
 const [now,before]=derive22(range22,()=>[metrics22(datesFor22()),metrics22(datesFor22(true))]),score=now.score;
 const diff=delta22(score,before.score,'');
 return top22('Прогресс')+selector22('compare22',compare22,[['me','Мой прогресс'],['prior','Сравнение']])+`<section class="c report22">
 <button class="score22" data-a="scoreInfo" aria-label="Как рассчитывается оценка">${art22('laurel',38)}<strong>${score?.toFixed(1)??'—'}</strong> /10 ${diff}</button><small data-a="scoreInfo">Личная оценка · ${art22('info',14)}</small>
 ${compare22==='me'?radar22(now.points):`<div class="compare22"><small>Показатель</small><small>Прошлый</small><small>Сейчас</small>${axes22.map((a,i)=>`<span>${a}</span><b>${before.points[i]?.toFixed(1)??'—'}</b><b>${now.points[i]?.toFixed(1)??'—'}</b>`).join('')}</div>`}</section>`+
 selector22('range22',range22,[['week','Неделя'],['month','Месяц'],['year','Год']])+`<section class="c"><div class="row sp"><b>Динамика</b>${diff}</div>${graph22(now.series)}${score==null?'<small>Добавь замер или задачу, чтобы увидеть прогресс.</small>':''}</section>`+weeklyGraph()
}
A.localName=()=>form('Имя профиля',[{k:'name',l:'Как тебя зовут?',v:S.displayName||''}],v=>{if(!v.name.trim()||v.name.length>36)return 'Введи от 1 до 36 символов';S.displayName=v.name.trim()});
const XP_PER_LEVEL = 60;
const levelStats22=()=>derive22('level',()=>{
 let tasks=0,gym=0,streak=0,perfect=0;
 for(const [d,ids] of Object.entries(S.done)){
  if(!ids.length||d>T())continue;
  const items=dayItems(d),done=items.filter(t=>ids.includes(t.id));
  tasks+=done.length;gym+=done.filter(isWorkout).length;
  if(items.length&&items.length===done.length)perfect++;
 }
 for(const s of S.st)streak+=Object.keys(s.ch).filter(d=>s.ch[d]&&d<=T()).length;
 const goals=S.goals.filter(x=>x.done).length,xp=tasks+gym*2+streak+goals*5;
 const badges=[['fire','Отметки стриков',streak],['gym','Тренировки',gym],['book','Задачи',tasks],['target','Цели',goals],['flag','Идеальные дни',perfect]];
 return {xp,badges,earned:badges.reduce((a,b)=>a+[1,5,10,30,100].filter(n=>b[2]>=n).length,0)};
});
A.badges22=()=>{const {badges}=levelStats22();modal(`<h3>Достижения</h3><small>Рубежи — 1, 5, 10, 30 и 100 отметок.</small>${badges.map(([ic,name,num])=>`<div class="line22">${art22(ic)} ${name}<b>${num} / ${[1,5,10,30,100].find(x=>x>num)||'✓'}</b></div>`).join('')}<button class="b" data-a="close">Готово</button>`)};
A.level22=()=>modal(`<h3>Уровень профиля</h3><p>За задачу и отметку стрика — по 1 XP. За выполненную тренировку — ещё 2 XP, за цель — 5 XP. Каждые ${XP_PER_LEVEL} XP повышают уровень.</p><p>Считаются сохранённые отметки. Если снять отметку или удалить историю, опыт пересчитается.</p><button class="b" data-a="close">Понятно</button>`);
