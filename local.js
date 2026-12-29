'use strict';
// Four primary destinations. Planning, finance and streaks keep their own views.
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
const nav22={0:'home',2:'gym',7:'stats',6:'check'};
const icons22={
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
function top22(title,dates=false){
 const center=dates?`<button data-a="shift22" data-n="-1" aria-label="Предыдущий день">‹</button><button data-a="today">${sel===T()?'Сегодня':pd(sel).getDate()+' '+MG[pd(sel).getMonth()].slice(0,3)}</button><button data-a="shift22" data-n="1" aria-label="Следующий день">›</button>`:esc(title);
 return `<header class="top22"><button data-a="go" data-n="0" aria-label="Главная">${brandMark()}</button><h1>${center}</h1><button data-a="set" aria-label="Настройки">${art22('gear',22)}</button></header>`;
}
A.shift22=({n})=>{sel=add(sel,+n);render(false)};
const dates22=()=>DN.map((_,i)=>add(mon(sel),i));
function selector22(action,selected,items){
 return `<div class="seg select22">${items.map(([k,v])=>`<div role="button" tabindex="0" data-a="${action}" data-k="${k}" aria-pressed="${selected===k}" class="${selected===k?'on':''}">${v}</div>`).join('')}</div>`
}
function circle22(percent,value,label){
 return `<div class="ring22"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46"/><circle cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="${clamp22(percent,0,100)} 100"/></svg><strong>${value}</strong><small>${label}</small></div>`
}
function tile22(icon,title,value,target){
 return `<button data-a="go" data-n="${target}" class="tile22 c">${art22(icon,25)}<span>${title}</span><b>${value}</b></button>`;
}
const currentWeek22=()=>mon(sel)===mon(T())?wd(T())+1:mon(sel)>T()?0:7;
function delta22(now,before,unit=' п. п.'){
 if(now==null||before==null)return '';
 const diff=Math.round((now-before)*10)/10;
 return `<span class="diff22 ${diff>0?'plus22':''}">${diff>0?'▴ +':diff<0?'▾ ':''}${diff}${unit}</span>`
}
A.focus22=()=>modal('<h3>Фокус дня</h3><p>Доля выполненных задач за выбранный день. До четверти — очень низкий, до половины — низкий, до 75% — средний, дальше — высокий.</p><p>Шкала недели сравнивает те же дни с прошлой неделей. Изменение показано в процентных пунктах.</p><button class="b" data-a="close">Понятно</button>');
A.taskList22=()=>{S.showList22=!S.showList22;render();if(S.showList22){const list=$('#daily-list');setTimeout(()=>{if(list?.isConnected&&S.showList22)list.closest('section').scrollIntoView({block:'nearest',behavior:NB.rm?'instant':'smooth'})},NB.rm?0:310)}};
function home(){
 const [x,y]=dayS(sel),p=pc(sel),s=mainSeries(),run=s?cur(s):0,goal=S.g.s;
 const days=dates22(),n=currentWeek22(),now=weekSummary(days[0],n),old=weekSummary(add(days[0],-7),n);
 const scale=now.rate??0,focus=y?['Очень низкий','Низкий','Средний','Высокий'][Math.min(3,Math.floor(p/25))]:'Нет задач';
 const workoutsWeek=days.map(workoutStats),wc=workoutsWeek.reduce((a,b)=>a+b[0],0),wt=workoutsWeek.reduce((a,b)=>a+b[1],0);
 const streakText=s?`Стрик · ${run} ${pluralRD(run,['день','дня','дней'])}`:'Создать стрик';
 const week=days.map((d,i)=>{const [a,b]=dayS(d),ok=a&&a===b;return `<button class="day chip22 ${sel===d?'on':''}" data-a="sel" data-d="${d}" aria-label="${dateLabel(d)}, выполнено ${a} из ${b}"><span>${DN[i]}</span><i class="${ok?'complete':''}">${ok?art22('done',18):sel===d?'<u></u>':''}</i></button>`}).join('');
 return `${top22('',true)}
 <div class="strip week22">${week}</div>
 <button class="c path22" data-a="go" data-n="4">
  ${circle22(p,p+'%',x+' из '+y)}
  <span><b>${p===100?'Все задачи выполнены!':x?'Ты на правильном пути!':y?'Начни с первого шага':'Составь план на день'}</b><span>${art22('fire',15)} ${streakText}</span><small>${!s?'Отмечай привычки каждый день':run>=goal?'Цель серии достигнута!':'До цели — '+(goal-run)+' '+pluralRD(goal-run,['день','дня','дней'])}</small></span>
 </button>
 <button class="c focus22" data-a="focus22"><span class="meter22" style="--pct:${p}%"><i></i></span><span>Фокус · <b>${focus}</b></span>${art22('info',19)}</button>
 <button class="c scale22" data-a="go" data-n="7"><span class="row"><b>Прогресс недели</b><span>${now.rate===null?'—':(scale/10).toFixed(1)} <small>/10</small></span>${delta22(now.rate,old.rate)}</span>
 <span class="ticks22">${Array.from({length:45},(_,i)=>`<i class="${now.rate!=null&&i===Math.round(scale*.44)?'lit':''}" style="height:${5+13*Math.exp(-((i-26)**2)/150)}px"></i>`).join('')}</span>
 <span class="labels22"><small>Очень низкий</small><small>Низкий</small><small>Средний</small><small>Высокий</small></span></button>
 <div class="tiles22">${tile22('gym','Тело',wc+'/'+wt,2)}${tile22('fire','Стрики',run+' дн.',4)}${tile22('book','План',x+'/'+y,1)}${tile22('money','Деньги',S.hideMoney?'•••':Math.round(100*derive22('savings',()=>bal('sav'))/S.goal)+'%',3)}</div>
 <div class="handle22"></div>
 <section class="c tasks22"><button class="jump22" data-a="taskList22" aria-controls="daily-list" aria-expanded="${!!S.showList22}"><i>${art22('check',24)}</i><span>Задачи ${sel===T()?'на сегодня':'на '+pd(sel).getDate()+' '+MG[pd(sel).getMonth()]}<small>${y?'Осталось '+(y-x)+' из '+y:'Добавь первую задачу'}</small></span><u>${art22('arrow',21)}</u></button>
 <div id="daily-list" ${S.showList22?'':'inert aria-hidden="true"'}><div>${tasks(sel,false)}<div class="row sp"><button class="link" data-a="go" data-n="1">Открыть план</button><button class="b gh sm" data-a="ta">+ Задача</button></div></div></div></section>
 <div class="c gauge" style="--p:${p}" data-p="${p}"><div class="row sp"><b>Шкала дня</b><strong class="hero">${p}%</strong></div><div class="gb"><div class="gf"></div><i class="gk" style="left:${S.g.b}%"></i><div class="gth"></div></div><div class="row sp"><small>Вчера ${pc(add(sel,-1))}%</small><small>Цель ${S.g.b}%</small></div></div>
 <div class="g2"><button class="b gh" data-a="measure">Самочувствие</button><button class="b gh" data-a="cycleEdit">Настроить цикл</button></div>`;
}
function body(){
 const tabs=[['overview','Тренировки'],['food','Питание'],['rest','Восстановление']];
 const head=top22('Тело')+selector22('training',trainingTab==='plans'?'overview':trainingTab,tabs);
 if(trainingTab==='plans')return head+'<button class="link" data-a="training" data-k="overview">‹ К тренировкам</button>'+strip()+plans();
 if(trainingTab==='rest')return head+recoveryView();
 if(trainingTab==='food')return head+nutrition22();
 const days=dates22(),ws=days.map(workoutStats),count=k=>ws.reduce((a,r)=>a+r[k],0);
 const n=currentWeek22(),prev=days.slice(0,n).reduce((a,d)=>a+workoutStats(add(d,-7))[0],0),done=count(0),total=count(1),title=sel===T()?'Сегодня':dateLabel(sel);
 const today=workouts(sel),folded=S.hideWork!==false,latest=today.find(t=>!S.done[sel]?.includes(t.id))||today[0];
 return head+`<div class="c bodyweek22">${circle22(total?100*done/total:0,done+'/'+total,'Тренировок')}
 <div><div class="row sp">Неделя ${prev?delta22(100*done/prev,100,'%'):'<small>'+done+' из '+total+'</small>'}</div><div class="bars22">${days.map((d,i)=>`<button data-a="sel" data-d="${d}"><i style="--level:${ws[i][1]?100*ws[i][0]/ws[i][1]:0}%"></i><small>${DN[i]}</small></button>`).join('')}</div></div></div>
 <div class="row sp text22"><b>${title}</b><button class="link" data-a="bodyDetail">+ Тренировка</button></div>
 <div class="c now22"><button class="jump22" data-a="${latest?'foldWork':'bodyDetail'}" aria-expanded="${!folded}"><i>${art22('gym')}</i><span>${latest?(folded?esc(latest.t):'Мои тренировки'):'День отдыха'}<small>${latest?'Выполнено '+workoutStats(sel).join(' из '):'Добавить тренировку'}</small></span><u>${folded?'▸':'⌄'}</u></button><div ${folded?'hidden':''}>${latest?workoutRows(sel):''}</div></div>
 <div class="row sp text22"><button class="link" data-a="cycleEdit">План недели ›</button><b>${done}/${total}</b></div>
 <div class="c schedule22">${days.map((d,i)=>{const [a,b]=ws[i],ok=b&&a===b;return `<button class="${sel===d?'today22':''}" data-a="sel" data-d="${d}"><span>${DN[i]}</span><span>${workouts(d).map(t=>esc(t.t)).join(' · ')||'Отдых'}</span><i class="${ok?'checked22':''}">${ok?art22('done',14):''}</i></button>`}).join('')}</div>
 <div class="row sp"><button class="b gh" data-a="library">Дневник</button><button class="link" data-a="mgoal">Цель месяца · ${S.mGoal||'—'} ›</button></div>
 <div class="row sp"><button class="link" data-a="wk" data-n="-7">‹ Неделя</button><button class="link" data-a="today">Сегодня</button><button class="link" data-a="wk" data-n="7">Неделя ›</button></div>`;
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
function datesFor22(prev=false){
 const t=pd(T()),y=t.getFullYear(),m=t.getMonth(),off=Number(prev);
 const start=range22==='year'?ymd(new Date(y-off,0,1)):range22==='month'?ymd(new Date(y,m-off,1)):add(mon(T()),-off*7);
 const end=range22==='week'?add(start,wd(T())):ymd(new Date(y-(range22==='year'?off:0),m-(range22==='month'?off:0),Math.min(t.getDate(),new Date(y-(range22==='year'?off:0),m-(range22==='month'?off:0)+1,0).getDate())));
 const res=[];for(let d=start;d<=end;d=add(d,1))res.push(d);return res;
}
const axes22=['Задачи','Спорт','Стрики','Сон','Энергия','Настрой'];
const avg22=arr=>arr.length?arr.reduce((a,b)=>a+b,0)/arr.length:null;
function metrics22(dates){
 const totals=Array.from({length:6},()=>[0,0]),series=[];
 for(const d of dates){
  const [x,y]=dayS(d),[a,b]=workoutStats(d),v=bodyState(d),habits=S.st.filter(s=>d>=s.s&&!s.fr?.[d]);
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
A.level22=()=>modal('<h3>Уровень профиля</h3><p>За задачу и отметку стрика — по 1 XP. За выполненную тренировку — ещё 2 XP, за цель — 5 XP. Каждые 100 XP повышают уровень.</p><p>Считаются сохранённые отметки. Если снять отметку или удалить историю, опыт пересчитается.</p><button class="b" data-a="close">Понятно</button>');
function profile(){
 if(ps!==0)return profileDetails();
 const {xp,badges,earned}=levelStats22(),lvl=1+Math.floor(xp/100);
 const entry=(icon,name,sub,a,extra='')=>`<button class="jump22" data-a="${a}" ${extra}><i>${art22(icon,20)}</i><span>${name}<small>${sub}</small></span>${chevron22()}</button>`;
 return top22('Профиль')+`<div class="c identity22"><div class="row"><button data-a="ava" aria-label="Фото профиля">${S.avatar?avHTML(83):art22('user',39)}</button><button data-a="localName"><span>${esc(S.displayName||'Мой профиль')}<small>${S.displayName?'RD · '+VER:'Указать имя'}</small></span>${chevron22()}</button></div>
 <button class="level22" data-a="level22"><svg width="50" height="52" viewBox="0 0 50 52" fill="none" stroke="currentColor" stroke-width="2"><path d="M25 2 46 14V38L25 50 4 38V14Z" fill="currentColor" fill-opacity=".12"/><path d="M25 7 42 17V35L25 45 8 35V17Z" opacity=".45"/><path d="m25 17 3 6 6 1-5 5 1 6-5-3-6 3 1-6-4-5 7-1Z"/></svg><span><span class="row sp">Уровень ${lvl}<small>${xp} / ${lvl*100} XP</small></span>${prog(xp%100)}</span></button></div>
 <button class="c awards22" data-a="badges22"><span class="row sp">Достижения <b>${earned} / 25</b></span><span class="icons22">${badges.map(([ic,name,num])=>`<i class="${num?'earned':''}">${art22(ic,25)}</i>`).join('')}</span></button>
 <section class="c menu22">${entry('target','Мои цели','В работе · '+S.goals.filter(g=>!g.done).length,'ps','data-p="3"')}${entry('stats','Статистика','Личная динамика','go','data-n="7"')}${entry('fire','Цикл и стрики','Привычки, цели и обводки','ps','data-p="4"')}${entry('gear','Настройки','Оформление и данные','set')}</section>
 <div class="g2"><button class="link" data-a="exp">Экспорт</button><button class="link" data-a="imp">Импорт</button></div>`;
}
