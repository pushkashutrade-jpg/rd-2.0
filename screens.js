'use strict';
// Visual components share the existing local day, history and transaction models.
const shortDay=d=>pd(d).getDate()+' '+MG[pd(d).getMonth()];
const dailyTarget=()=>Number.isInteger(S.g.day)&&S.g.day>=1&&S.g.day<=100?S.g.day:S.g.b;
A.dayGoal=()=>form('Цель дня',[{k:'pct',l:'Выполнение задач в процентах',v:dailyTarget(),count:[1,100,1,1]}],v=>{
 const pct=Number(v.pct);
 if(!Number.isInteger(pct)||pct<1||pct>100)return 'Выбери от 1 до 100%';
 S.g.day=pct;
});
function spark22(values,id,wide=false){
 const w=wide?320:130,h=wide?92:52;
 const data=values.flatMap((v,i)=>Number.isFinite(v)?[[i,v]]:[]);
 if(!data.length)return '';
 const nums=data.map(p=>p[1]),min=Math.min(...nums),max=Math.max(...nums);
 const points=data.map(([i,v])=>[values.length===1?w/2:6+(w-12)*i/(values.length-1),max===min?h/2:7+(h-16)*(max-v)/(max-min)]);
 let path='M'+points[0].join(' ');
 for(let i=1;i<points.length;i++){
   const [x,y]=points[i],[px,py]=points[i-1],m=(x+px)/2;
   path+=' C'+[m,py,m,y,x,y].join(' ');
 }
 const [x,y]=points.at(-1);
 return `<svg class="spark22" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".36"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs>
 <path fill="url(#${id})" d="${path} L${x} ${h} H${points[0][0]}Z"/>
 <path class="stroke22" d="${path}" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/><circle cx="${x}" cy="${y}" r="4" fill="currentColor"/></svg>`;
}
const weeklyScore=()=>derive22('week',()=>[metrics22(datesFor22(false,'week')),metrics22(datesFor22(true,'week'))]);
function dayScale(){
 const [x,y]=dayS(sel),goal=dailyTarget(),raw=y?100*x/y:0,r=raw/goal,p=r<1?Math.min(goal-1,Math.round(raw)):x<y?Math.min(99,Math.round(raw)):Math.round(raw);
 const state=r>=1?'green':r>=.7?'yellow':r>=.4?'orange':'red';
 return `<section class="c gauge" data-p="${p}" style="--p:${p};--goal:${goal};--tone:var(--${state})">
 <div class="row sp"><h3 class="row">${svg(SUN,20)} Шкала дня</h3><button class="plain target" data-a="dayGoal">Цель ${goal}% ${chevron22()}</button></div>
 <div class="row sp result"><strong class="hero">${p}%</strong><span>${y?'Выполнено '+x+' из '+y:'Нет задач'}</span></div>
 <div class="spectrum" role="progressbar" aria-label="Шкала дня" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100">
 <div class="colors"></div><i class="shade"></i><i class="notch"></i><i class="knob"></i></div>
 <div class="row sp"><small>Вчера ${pc(add(sel,-1))}%</small><b>${r>=1?'Цель достигнута':'До цели '+(goal-p)+' п. п.'}</b></div></section>`
}
A.taskTime=({i})=>{
 const d=sel,cycle=cycleFor(d);
 const task=dayItems(d).find(item=>item.id===i);
 if(!task)return;
 const once=dayExtras(d).includes(task);
 if(!once&&cycle!==S)return toast('Прошлый цикл сохранён в истории');
 form('Время задачи',[{k:'time',l:once?'На выбранную дату':'Для повторяющейся задачи',t:'time',v:task.time}],v=>{
   if(!once)freezeCycle();
   if(v.time)task.time=v.time;else delete task.time;
 });
};
let planMode='day',showDone=false;
A.doneList=()=>{showDone=!showDone;render(false)};
A.planMode=({k})=>{planMode=k;render(false)};
A.planDay=({d})=>{planMode='day';A.sel({d})};
// Count all preceding daily streaks in one pass. Today's taps reuse yesterday's values.
let streakCache;
function streakBase(cycle,day){
 if(streakCache?.date===day&&streakCache.owner===S&&streakCache.rev===RDStore.historyRev)return streakCache.counts;
 const counts=new Map(),active=new Set([...cycle.daily,...cycle.wdaily].map(t=>t.id));
 for(let d=prevDay(day);active.size;d=prevDay(d)){
   const hit=RDStore.pastHit(d);if(!hit)break;
   for(const id of active)if(hit.has(id))counts.set(id,(counts.get(id)||0)+1);else active.delete(id);
 }
 streakCache={date:day,owner:S,rev:RDStore.historyRev,counts};return counts
}
function tasks(d,edit,completed=false){
 const cycle=cycleFor(d),dn=S.done[d]||[],index=wd(d),today=T();
 const sets=[cycle.plan[index],cycle.daily,dayExtras(d),cycle.wplan[index],cycle.wdaily];
 const rows=sets.flatMap((a,c)=>a.map((t,i)=>({t,c,i}))).sort((a,b)=>(String(a.t.time||'99:99')).localeCompare(b.t.time||'99:99'));
 if(!rows.length)return '<p class="mu">Нет задач на этот день</p>';
 const list=rows.filter(({t})=>edit||dn.includes(t.id)===completed);
 if(!list.length)return completed?'':'<p class="growth">Все задачи выполнены</p>';
 return list.map(({t,c,i})=>{
   const done=dn.includes(t.id),daily=c===1||c===4,editable=edit&&(c===2||cycle===S);
   const action=c===2?'te2':c===0?'te':'cycleEdit',id=esc(t.id);
   let count=0;
   if(daily&&d<=today&&(done||today===d))count=(streakBase(cycle,d).get(t.id)||0)+Number(done);
   const sub=!edit?'':[Season.label(t,d,done),daily?'каждый день':''].filter(Boolean).join(' · ');
   const time=esc(t.time||'');
   return `<div class="t ${done?'dn':''}" data-task="${id}">
     ${edit?`<time ${editable?`role="button" tabindex="0" aria-label="Время задачи ${esc(t.t)}" data-a="taskTime" data-i="${id}"`:''}>${time||'—'}</time>`:''}
     <button class="ck ${done?'on':''}" aria-label="${esc(t.t)}" data-a="tg" data-i="${id}" role="checkbox" aria-checked="${done}">${done?'✓':''}</button>
     <div class="taskBox"><div class="tt" ${editable?`role="button" tabindex="0" data-a="${action}" data-i="${id}"`:''}>${esc(t.t)}${edit&&sub?`<small>${sub}</small>`:''}</div>
     ${!edit&&time?`<small>${time}</small>`:''}${daily?`<span class="row firecount">${svg(FL,16)} ${count}</span>`:''}
     ${editable&&c===0&&!time?`<button class="ib" data-a="mv" data-i="${i}" data-n="-1" aria-label="Выше">↑</button><button class="ib" data-a="mv" data-i="${i}" data-n="1" aria-label="Ниже">↓</button>`:''}</div></div>`
 }).join('');
}
const newTask='<button class="b sm" data-a="ta">+ Задача</button>';
function home(){
 const [score,old]=weeklyScore(),completed=dayS(sel)[0];
 return `<header class="row sp mast"><button class="plain brand" data-a="personalize" aria-label="Персонализация">${brandMark()}</button>
 <div class="row"><button class="plain community-shortcut" data-a="community" aria-label="Сообщество">${svg('<path d="M21 11a9 8 0 0 1-9 8 11 11 0 0 1-4-.7L3 20l1.4-4.3A8 8 0 0 1 3 11a9 8 0 0 1 18 0Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1"/>',26)}</button><button id="pb" class="plain" data-a="prof" aria-label="Профиль">${portrait(40)}</button><button class="plain" data-a="set" aria-label="Настройки">${svg(GEAR,26)}</button></div></header>
 <button class="plain today22" data-a="today">${shortDay(sel)}${sel!==T()?'<small>Сегодня</small>':''}</button>${strip()}
 ${dayScale()}
 <button class="c plain insightLink" data-a="openProgress"><span>Прогресс<span class="row"><b>${score.score?.toFixed(1)??'—'} <small>/10</small></b>${delta22(score.score,old.score,'')}</span></span>${spark22(score.series,'trendWeek')}${chevron22()}</button>
 <section class="c tasks22"><div class="row sp"><button class="plain row" data-a="tt" aria-expanded="${!S.hideT}" aria-controls="daily-list">Задачи ${Season.slots(sel)} ${svg(CHEV,17)}</button>${newTask}</div>
 <div id="daily-list" ${S.hideT?'inert aria-hidden="true"':''}><div>${tasks(sel,false)}
 ${completed?`<button class="plain row sp past" data-a="doneList" aria-expanded="${showDone}"><span>Выполнено　<small>${completed}</small></span>${chevron22()}</button>${showDone?tasks(sel,false,true):''}`:''}</div></div></section>`
}
A.personalize=()=>{A.set();A.prefPage({k:'design'})};
A.openProgress=()=>{range22='week';compare22='me';A.go({n:7})};
function plan(){
 const byWeek=planMode==='week';
 const summary=dates22().map((d,i)=>{
   const [x,y]=dayS(d);
   return `<button class="plain dayRow" data-a="planDay" data-d="${d}"><b>${DN[i]} ${pd(d).getDate()}</b><span>${dayItems(d).map(t=>esc(t.t)).join(' · ')||'Нет задач'}</span><small>${x}/${y}</small></button>`
 }).join('');
 return screenHead('План',newTask)+`<div class="row sp dateHead"><button class="plain" data-a="ct">${dateLabel(sel)} ${svg(CHEV,14)}</button><button class="link" data-a="today">Сегодня</button></div>`+(calOpen?bodyCal(1):strip())+
 selector22('planMode',planMode,[['day','День'],['week','Неделя']])+
 (byWeek?`<div class="c compact">${summary}</div>`:`<section class="agenda">${tasks(sel,true)}</section>`)+
 `<button class="plain c cycle22" data-a="cycleEdit">${svg(ICO.ref)}<span>Цикл задач<small>Настроить повторения</small></span>${chevron22()}</button>`;
}

function weekHeading(){
 const a=mon(sel),b=add(a,6);
 return `<div class="row sp weekNav"><button class="plain" data-a="wk" data-n="-7" aria-label="Предыдущая неделя">‹</button><button class="plain" data-a="today">${a.slice(0,7)===b.slice(0,7)?pd(a).getDate():shortDay(a)} — ${shortDay(b)}</button><button class="plain" data-a="wk" data-n="7" aria-label="Следующая неделя">›</button></div>`
}
const fiveUnits=(n,style='')=>`<span class="units ${style}">${Array.from({length:5},(_,i)=>`<i class="${n>i?'lit':''}"></i>`).join('')}</span>`;
function body(){
 const tabs=[['overview','Сводка'],['plans','Дневник'],['food','Питание'],['rest','Замеры']];
 const head=screenHead('Тело','<button class="b sm" data-a="measure">+ Замер</button>')+selector22('training',trainingTab,tabs);
 if(trainingTab==='plans')return head+strip()+plans();
 if(trainingTab==='rest')return head+recoveryView();
 if(trainingTab==='food')return head+nutrition22();
 const days=dates22(),stats=days.map(workoutStats),[done,total]=stats.reduce(([a,b],[x,y])=>[a+x,b+y],[0,0]);
 const b=bodyState(sel),history=daysTo(sel,7).map(bodyState),sleep=b.sleep==null?'—':Math.floor(Math.round(b.sleep*60)/60)+':'+String(Math.round(b.sleep*60)%60).padStart(2,'0');
 return head+`<section class="c workout22">
 <div class="row sp"><h3>Тренировки</h3><button class="link" data-a="today">${mon(sel)===mon(T())?'Эта неделя':'К текущей'}</button></div>
 <div class="row sp weeklyCount"><div><strong>${done}/${total}</strong><small>За неделю</small></div>
 <div class="columns22">${days.map((d,i)=>{const [x,y]=stats[i];return `<button class="plain ${d===sel?'selected':''}" data-a="sel" data-d="${d}" aria-label="${dateLabel(d)}, выполнено ${x} из ${y}"><i style="--filled:${y?100*x/y:0}%"></i>${DL[i]}</button>`}).join('')}</div></div>
 <div class="row sp"><b>${sel===T()?'Сегодня':shortDay(sel)}</b><button class="b sm" data-a="bodyDetail">+ Разовая</button></div>
 ${workouts(sel).length?workoutRows(sel):'<small>День отдыха</small>'}</section>
 <section class="c compact timetable">
 <div class="row sp"><h3>План недели</h3><button class="link" data-a="cycleEdit">Изменить ›</button></div>
 ${weekHeading()}
 ${days.map((d,i)=>{const [x,y]=stats[i];return `<button data-a="sel" data-d="${d}" class="plain dayRow ${sel===d?'active':''}" aria-pressed="${sel===d}">
 <b>${DN[i]} ${pd(d).getDate()}</b><span>${workouts(d).map(t=>esc(t.t)).join(' · ')||'<small>Отдых</small>'}</span>
 ${y&&x===y?art22('done',18):y?`<small>${x}/${y}</small>`:'–'}</button>`}).join('')}
 <button class="plain row sp past" data-a="mgoal">Цель месяца <small>${S.mGoal||'Задать'} ›</small></button></section>
 <button class="plain row sp recover" data-a="training" data-k="rest">Восстановление <small>${shortDay(sel)} ›</small></button>
 <div class="restore">
 <button class="c plain sleep" data-a="training" data-k="rest"><span class="row">${svg('<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>')} Сон</span><strong>${sleep}</strong>${spark22(history.map(v=>v.sleep),'sleepTrend')}</button>
 <button class="c plain" data-a="measure">Энергия <b>${b.energy?b.energy+'/5':'—'}</b>${fiveUnits(b.energy)}</button>
 <button class="c plain" data-a="measure">Настрой <b>${b.mood?b.mood+'/5':'—'}</b>${fiveUnits(b.mood,'mood')}</button>
 </div>
 <button class="c plain insightLink weight" data-a="training" data-k="rest"><span>Вес<b>${b.weight?Number(b.weight).toFixed(1).replace('.',',')+' кг':'—'}</b></span>${spark22(history.map(v=>v.weight),'weightTrend')}${chevron22()}</button>`;
}
A.yearReport=()=>{range22='year';compare22='me';A.go({n:7})};
function profile(){
 if(ps!==0)return profileDetails();
 const {xp,earned}=levelStats22(),lvl=Season.level(xp),s=mainSeries(),n=s?cur(s):0;
 const [current]=weeklyScore();
 const entry=(icon,name,a,extra='',value='')=>`<button class="plain row" data-a="${a}" ${extra}>${art22(icon)}<span>${name}</span><small>${value}</small>${chevron22()}</button>`;
 return top22('Профиль')+`<section class="profile22">
 <button class="plain" data-a="ava" aria-label="Фото профиля">${portrait(118)}</button>
 <button class="plain" data-a="localName">${esc(S.displayName||'Указать имя')} ›</button>
 <button class="plain" data-a="level22">${Season.jewel(lvl)}<strong>Уровень ${lvl}</strong>${Season.bar(xp)}</button>
 </section>
 <div class="pairs">
 <button class="plain c" data-a="ps" data-p="4">${frame(n,87,'')}Обводки<small>${RT[tierIdx(n)].n} · ${n} дн.</small></button>
 <button class="plain c" data-a="openProgress">${radar22(current.points).replace('0 0 310 218','70 23 170 170')}Прогресс<small>${current.score?.toFixed(1)??'—'} /10</small></button></div>
 <div class="c compact menu22">${entry('people','Сообщество','community')}${entry('target','Мои цели','ps','data-p="3"',S.goals.filter(x=>!x.done).length)}${entry('flag','Достижения','badges22','',earned+' / 25')}${entry('check','Цикл задач','cycleEdit')}${entry('stats','Итоги года','yearReport')}${entry('gear','Настройки','set')}</div>
 <div class="g2"><button class="link" data-a="exp">Экспорт</button><button class="link" data-a="imp">Импорт</button></div>`
}
