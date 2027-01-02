'use strict';
/* ========== JS ========== */
const VER='3.0.0',RELEASE='Road to the Dream';
const $=s=>document.querySelector(s);
const DN=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],DL=['П','В','С','Ч','П','С','В'];
const DF=['Понедельник','Вторник','Среда','Четверг','Пятница','Суббота','Воскресенье'];
const MN=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const MG=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=s.split('-');return new Date(+a,b-1,+c)};
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const wd=s=>(pd(s).getDay()+6)%7,mon=s=>add(s,-wd(s));
const dim=(y,m)=>new Date(y,m+1,0).getDate();
let cachedUtcDay=-1,cachedDate='';
const moscowDay=()=>{
 const stamp=Date.now()+10800000,day=Math.floor(stamp/86400000);
 if(day!==cachedUtcDay){cachedDate=new Date(stamp).toISOString().slice(0,10);cachedUtcDay=day}
 return cachedDate
};
const T=()=>moscowDay()>='2027-01-05'?cachedDate:ymd(new Date());
const NF=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});
const rub=n=>NF.format(Math.round(n*100)/100)+' ₽';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),n=>n.toString(36)).join('');
const num=v=>{const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return Number.isFinite(n)?n:NaN};
const svg=(p,s=24)=>`<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

const FL='<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 1 2 2 3 1-2 1-5 1-8z"/>';
const NAVIC=['<rect x="3.5" y="3.5" width="7" height="9" rx="2"/><rect x="13.5" y="3.5" width="7" height="5" rx="2"/><rect x="13.5" y="11.5" width="7" height="9" rx="2"/><rect x="3.5" y="15.5" width="7" height="5" rx="2"/>','<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M9 15l2 2 4-4"/>','<path d="M12 20.5S3 15.5 3 9.2A4.7 4.7 0 0 1 7.7 4.5C9.6 4.5 11.2 5.5 12 7c.8-1.5 2.4-2.5 4.3-2.5A4.7 4.7 0 0 1 21 9.2C21 15.5 12 20.5 12 20.5z"/><path d="M7 12h2.5l1.5-2.5 2 5 1.5-2.5H17"/>','<path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3"/><path d="M4 7.5V17a2.500 2.500 0 0 0 2.5 2.5H19a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5z"/><circle cx="16" cy="13.5" r="1.2"/>','<path d="M12 21c4 0 7-2.800 7-7 0-3.500-2.300-5.600-3.800-7.600-.4 2-1.500 3-2.700 3.200C12.800 6.500 11.500 4 9.500 2.500 9.500 6 5 8.500 5 14c0 4.200 3 7 7 7z"/><path d="M12 21c-1.700 0-3-1.200-3-3 0-1.800 1.500-2.800 3-4.500 1.500 1.700 3 2.700 3 4.500 0 1.800-1.300 3-3 3z"/>'];
const GEAR='<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>';
const USER='<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>';
const SUN='<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>';
const EYE1='<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',EYE0=EYE1+'<path d="M4 4l16 16"/>';
const CHEV='<path d="M6 9l6 6 6-6"/>';
const ICO={snow:'<path d="M12 2v20M4.9 7l14.2 10M19.1 7L4.9 17"/>',goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',bell:'<path d="M6 16v-5a6 6 0 0112 0v5l2 2H4z"/><path d="M10 21h4"/>',ref:'<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>',rub:'<path d="M8 4h5a4 4 0 010 8H8M8 4v16M6 16h8"/>',up:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/>',dn:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',tr:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',inf:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',spk:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',fl:'<path d="M12 3c1 4 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9z"/>'};


const AR=x=>Array.isArray(x)?x.filter(q=>q&&typeof q=='object'):[];
const OB=x=>x&&typeof x=='object'&&!Array.isArray(x)?x:{};
const TASKS=x=>AR(x).filter(t=>t.id!=null).map(t=>({id:t.id,block:Season.kind(t),t:String(t.t==null?'':t.t),...(/^([01]\d|2[0-3]):[0-5]\d$/.test(t.time)?{time:t.time}:{}),...(t.w?{w:1}:{})}));
const OLDW=/(силов|футбол|тренир|бег|кардио|йог|растяж|плаван|ходьб|прогул|спорт|зал|фитнес|вело)/i;
const SEIDS=['std','ocean','forest','sunset','violet'],NVIDS=['classic','bold','soft','neon','fill','thin'],FZ_MAX=3,CUK=['RUB','USD','EUR','UZS'];
/* цвета обводки профиля: d = с какой серии, e = эффекты */
const mtl=(c,l,k)=>`conic-gradient(from 30deg,${k},${c},${l},${c},${k},${c},${l},${c},${k})`;
const RT=[
{d:0,n:'Росток',c:'#9aa0a6',l:'#e4e8ec',k:'#555b61',tk:[10,2,'#9aa0a6',2,3],e:''},
{d:3,n:'Искра',c:'#cd7f32',l:'#f8d2a0',k:'#6a3a10',tk:[15,3,'#cd7f32',2,3],e:''},
{d:7,n:'Привычка',c:'#30d158',l:'#c2f7d0',k:'#0d6b2a',tk:[12,4,'#7cf0a0',3,3],e:'',em:'leaf'},
{d:14,n:'Ритм',c:'#19c6b7',l:'#a8f7ef',k:'#0a625c',tk:[20,10,'#19c6b7',3,3],e:'glow'},
{d:21,n:'Закалка',c:'#0a84ff',l:'#a8d1ff',k:'#04388a',tk:[6,1.5,'#7db8ff',3,3],e:'glow'},
{d:30,n:'Стойкость',c:'#5e5ce6',l:'#c4c3ff',k:'#26258a',c2:'#a9a7ff',tk:[30,6,'#a9a7ff',3,3],e:'glow dbl',em:'mountain'},
{d:45,n:'Упорство',c:'#bf5af2',l:'#f0d0ff',k:'#561a96',tk:[15,7.5,'#e0aaff',4,3],e:'glow',em:'star'},
{d:60,n:'Дисциплина',c:'#ff375f',l:'#ffc0cd',k:'#85102e',c2:'#ff8aa3',tk:[10,3,'#ff8aa3',3,3],e:'breath glow dbl'},
{d:80,n:'Железная воля',c:'#ff9f0a',l:'#ffe2a8',k:'#7d4600',tk:[15,7.5,'#ffcf6b',4,3],e:'glow orbit tspin',em:'shield'},
{d:100,n:'Центурион',c:'#e10600',l:'#ff9a90',k:'#5e0000',c2:'#ffd60a',tk:[12,4,'#ffd60a',3,3],e:'breath glow dbl',em:'star'},
{d:140,n:'Гранит',c:'#6cc4ff',l:'#f0faff',k:'#1f5f8f',tk:[8,2,'#e8f6ff',3,3],e:'glow2 orbit',em:'diamond'},
{d:190,n:'Титан',c:'#00e08a',l:'#b8ffe0',k:'#005c37',c2:'#b8ffe0',tk:[18,9,'#00e08a',4,3],e:'glow2 dbl orbit2 tspin'},
{d:250,n:'Неукротимый',c:'#ff2bd6',l:'#ffb8f2',k:'#6e005c',tk:[10,5,'#ff8ae8',4,3],e:'glow2 breath fast',em:'bolt'},
{d:320,n:'Бессмертный',c:'#9b5de5',l:'#ecd4ff',k:'#34086a',c2:'#ffd60a',tk:[12,6,'#ffd60a',4,3],e:'glow2 dbl orbit tspin',em:'diamond'},
{d:400,n:'Гоггинс',c:'#ff2a2a',g:'conic-gradient(from 30deg,#120000,#ff2a2a,#120000,#8a0f0f,#120000,#ff5a3c,#120000)',c2:'#ff2a2a',tk:[18,6,'#ff2a2a',5,3],e:'glow2 breath fast dbl tspin',em:'flame'},
{d:500,n:'CR7',cr:1,c:'#ffd76a',c2:'#ffd76a',tk:[12,6,'var(--c7t)',4,3],e:'glow2 dbl orbit shine tspin'}];
const tierIdx=d=>{let k=0;RT.forEach((t,i)=>{if(d>=t.d)k=i});return k};
const ringCls=t=>'rg '+t.e.split(' ').filter(Boolean).map(x=>'rg-'+x).join(' ')+(t.cr?' rg-c7':'');
const numMap=x=>{const r={};Object.keys(OB(x)).forEach(k=>{if(isFinite(x[k])&&+x[k]!==0)r[k]=+x[k]});return r};

function fixS(o){
  if(!o||typeof o!='object'||Array.isArray(o))o={};
  const dm=!!o.demo;
  o.plan=Array.from({length:7},(_,i)=>TASKS(AR((Array.isArray(o.plan)?o.plan:[])[i]).filter(t=>!(dm&&t.d))));
  o.pastCycles=AR(o.pastCycles).filter(e=>isDay(e.until)&&Array.isArray(e.daily)&&Array.isArray(e.wdaily)&&[e.plan,e.wplan].every(a=>Array.isArray(a)&&a.length===7&&a.every(Array.isArray)));
  o.pastCycles.sort((a,b)=>a.until.localeCompare(b.until));
  o.done=OB(o.done);Object.keys(o.done).forEach(k=>{if(!Array.isArray(o.done[k]))delete o.done[k]});
  o.cards=AR(o.cards).filter(c=>c.id!=null);
  if(!o.cards.some(c=>c.id=='sav'))o.cards.unshift({id:'sav',n:'Накопления',p:100});
  o.cards.forEach(c=>{c.n=String(c.n==null?'':c.n);c.p=Math.max(0,+c.p||0)});
  o.tx=AR(o.tx).filter(t=>t.k&&isFinite(t.a)&&!(dm&&t.d));
  o.tx.forEach(t=>{t.a=+t.a;t.date=isDay(t.date)?t.date:T();if(t.k=='in')t.al=OB(t.al)});
  o.st=AR(o.st).filter(x=>x.id!=null&&!(dm&&x.d));
  o.st.forEach(x=>{x.ch=OB(x.ch);x.n=String(x.n==null?'':x.n);x.s=x.s||T()});
  if(dm)o.cards=o.cards.filter(c=>c.id=='sav'||!['c1','c2','c3','c4'].includes(c.id)||o.tx.some(t=>t.c==c.id||t.to==c.id||(t.al&&t.al[c.id])));
  
  o.goal=+o.goal>0?+o.goal:100000;
  o.budget=Math.max(0,+o.budget||0);
  o.body=OB(o.body);
  o.logs=OB(o.logs);o.programArchive=AR(o.programArchive).filter(p=>/^[a-z0-9]+$/i.test(p.id)&&Array.isArray(p.items));
  o.programs=AR(o.programs).filter(p=>/^[a-z0-9]+$/i.test(p.id)&&Array.isArray(p.items)&&p.items.every(e=>e&&Number.isInteger(e.sets)&&e.sets>0&&e.sets<=50));
  o.diaryIds=[...new Set([...(Array.isArray(o.diaryIds)?o.diaryIds.filter(id=>typeof id==="string"):[]),...o.programs.map(p=>p.id)])];
  o.g=OB(o.g);o.g.b=+o.g.b>=1&&+o.g.b<=100?Math.round(+o.g.b):80;o.g.day=Number.isInteger(o.g.day)&&o.g.day>=1&&o.g.day<=100?o.g.day:o.g.b;o.g.s=+o.g.s>=1?Math.round(+o.g.s):30;
  o.daily=TASKS(o.daily);
  o.once=OB(o.once);Object.keys(o.once).forEach(k=>{o.once[k]=TASKS(o.once[k])});
  o.goals=AR(o.goals).filter(x=>x.id!=null);
  o.goals.forEach(x=>{x.t=String(x.t==null?'':x.t);x.until=typeof x.until=='string'?x.until:'';x.done=!!(x.done||x.p>=100);delete x.p});
  o.ex=OB(o.ex);o.rates=OB(o.rates);
  for(const k of ['USD','EUR','UZS']){
    if(Number.isFinite(+o.rates[k])&&+o.rates[k]>0)o.rates[k]=+o.rates[k];else delete o.rates[k];
  }
  o.theme=['system','light','dark'].includes(o.theme)?o.theme:'dark';
  o.wplan=Array.from({length:7},(_,i)=>TASKS(AR((Array.isArray(o.wplan)?o.wplan:[])[i])).map(t=>({...t,w:1})));
  o.wdaily=TASKS(o.wdaily).map(t=>({...t,w:1}));
  if(!o.mig13){
    for(let i=0;i<7;i++){const mv=o.plan[i].filter(t=>OLDW.test(t.t));o.plan[i]=o.plan[i].filter(t=>!OLDW.test(t.t));o.wplan[i].push(...mv.map(t=>({...t,w:1})))}
    const md=o.daily.filter(t=>OLDW.test(t.t));o.daily=o.daily.filter(t=>!OLDW.test(t.t));o.wdaily.push(...md.map(t=>({...t,w:1})));
    Object.keys(o.once).forEach(k=>o.once[k].forEach(t=>{if(OLDW.test(t.t))t.w=1}));
    o.mig13=1;
  }
  o.pts=numMap(o.pts);o.own=OB(o.own);Object.keys(o.own).forEach(k=>{o.own[k]=!!o.own[k]});
  o.fz=Math.min(FZ_MAX,Math.max(0,Math.round(+o.fz)||0));
  o.st.forEach(x=>{x.fr=OB(x.fr);Object.keys(x.fr).forEach(k=>{if(!x.fr[k])delete x.fr[k]})});

  {const SEM={winter:'ocean',space:'violet',retro:'sunset'};if(SEM[o.season])o.season=SEM[o.season]}
  if(o.own['th:pack'])SEIDS.forEach(k=>{if(k!='std')o.own['th:'+k]=true});
  o.season=SEIDS.includes(o.season)&&(o.season=='std'||o.own['th:'+o.season])?o.season:'std';
  o.navSet=NVIDS.includes(o.navSet)&&(o.navSet=='classic'||o.own['nav:pack'])?o.navSet:'classic';

  o.promo=OB(o.promo);o.bn=OB(o.bn);o.bk=OB(o.bk);o.seenVer=typeof o.seenVer=='string'?o.seenVer:'';

  o.hideRg=!!o.hideRg;o.mGoal=Math.max(0,Math.round(+o.mGoal)||0);o.defCur=CUK.includes(o.defCur)?o.defCur:'RUB';o.pc=OB(o.pc);Object.keys(o.pc).forEach(k=>{if(!CUK.includes(o.pc[k]))delete o.pc[k]});
  o.mainSt=typeof o.mainSt=='string'?o.mainSt:'';o.shAt=typeof o.shAt=='string'?o.shAt:'';
  o.rb=o.rb&&+o.rb.d>=0?{d:Math.round(+o.rb.d),i:tierIdx(+o.rb.d),n:String(o.rb.n||'')}:null;
  delete o.frame;delete o.profSkin;
  delete o.demo;
  return o;
}
let FRESH=false;
const isDay=x=>typeof x=='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x);
let S=fixS({});
const bodyState=d=>OB(S.body[d]);


let tab=0,sel=T(),per='m',dir=0,F=null,HL=60,ps=0,ck='d',DR={},PEND=null,AFTER=null,calOpen=false,lastTab=-1,LT=0;

const CS={RUB:'₽',USD:'$',EUR:'€',UZS:'сум'};
const alloc=(a,cs)=>{const o={};let s=0;cs.forEach(c=>{o[c.id]=Math.floor(a*c.p)/100;s+=o[c.id]});o.sav=+((o.sav||0)+a-s).toFixed(2);return o};
const rate=c=>c=='RUB'||!c?1:((S.rates||{})[c]||0);
const CUR=[['RUB','Рубли ₽'],['USD','Доллары $'],['EUR','Евро €'],['UZS','Узбекский сум']],CURN={RUB:'Рубли ₽',USD:'Доллары $',EUR:'Евро €',UZS:'Узбекский сум'};
const NORATE='Сначала задайте курс валюты в настройках';
const dcur=()=>S.defCur&&rate(S.defCur)?S.defCur:'RUB';
const pcc=k=>{const c=S.pc&&S.pc[k];return c&&rate(c)?c:dcur()};
const csym=c=>c=='UZS'?'сум':CS[c]||'₽';
const cuOK=u=>u=='RUB'||!!rate(u);
const toR=(a,u)=>u=='RUB'?a:+(a*rate(u)).toFixed(6);
const ccur=id=>{const c=S.cards.find(x=>x.id==id),u=c&&c.cur||dcur();return rate(u)?u:'RUB'};
const cv=(n,c)=>!c||c=='RUB'?rub(n):fm(n/rate(c),c);
const pfm=(k,n)=>cv(n,pcc(k));
const fm=(n,c)=>{if(!c||c=='RUB')return rub(n);const v=NF.format(Math.round(n*100)/100);return c=='UZS'?v+' сум':CS[c]+v};
const dfm=n=>cv(n,dcur());
const scfm=n=>{const c=ccur('sav');return c=='RUB'?rub(n):fm(n/rate(c),c)};
// Use the same signed contribution for the account total and its daily chart.
function cardDelta(t,id){
  if(t.k==='in')return Number(t.al?.[id])||0;
  if(t.k==='out')return t.c==id?-t.a:0;
  return (t.to==id?t.a:0)-(t.c==id?t.a:0);
}
const bal=c=>+RDStore.transactions.reduce((sum,t)=>sum+cardDelta(t,c),0).toFixed(6);
const cbal=id=>{const c=ccur(id);return c=='RUB'?bal(id):bal(id)/rate(c)};
const cfm=id=>fm(cbal(id),ccur(id));
const sumK=(k,f=()=>true)=>RDStore.transactions.filter(t=>t.k==k&&f(t.date)).reduce((s,t)=>s+t.a,0);
let weekKey,weekStart,weekEnd;
function inWeek(d){if(weekKey!==sel){weekKey=sel;weekStart=mon(sel);weekEnd=add(weekStart,7)}return d>=weekStart&&d<weekEnd}
const inP=d=>per=='d'?d==sel:per=='w'?inWeek(d):per=='m'?d.slice(0,7)==sel.slice(0,7):d.slice(0,4)==sel.slice(0,4);
const free=ex=>100-S.cards.filter(c=>c.id!=ex).reduce((s,c)=>s+c.p,0);
const negOK=()=>S.cards.every(c=>bal(c.id)>=-0.001);
const col=i=>['#3a3a3a','#585858','#2a2a2a','#6e6e6e','#444','#858585','#222'][i%7];
function savMonthly(){const from=add(T(),-90);let s=0;RDStore.transactions.forEach(t=>{if(t.date<from)return;if(t.k=='in')s+=t.al.sav||0;else if(t.k=='tr'){if(t.to=='sav')s+=t.a;if(t.c=='sav')s-=t.a}});return s/3}

// Retain older diary links for backup only.
const dayExtras=d=>(S.once[d]||[]).filter(t=>!t.w||!S.diaryIds.includes(t.id));
function cycleFor(d){
  const arr=S.pastCycles;let lo=0,hi=arr.length;
  while(lo<hi){const mid=(lo+hi)>>1;if(arr[mid].until>d)hi=mid;else lo=mid+1}
  return arr[lo]||S;
}
// A completed occurrence stays available for undo even if its template changes.
function retainToday(t){
 const day=T();
 if(!S.done[day]?.includes(t.id))return;
 const rows=S.once[day]??=[];
 if(!rows.some(a=>a.id===t.id))rows.push({...t});
}
function freezeCycle(){
  const until=T();const arr=S.pastCycles??=[];
  if(!arr.length||arr.at(-1).until<until)arr.push(JSON.parse(JSON.stringify({until,plan:S.plan,wplan:S.wplan,daily:S.daily,wdaily:S.wdaily})));
}
const dayItems=d=>{const c=cycleFor(d),i=wd(d);return [...c.plan[i],...c.wplan[i],...c.daily,...c.wdaily,...dayExtras(d)]};
const dayS=d=>{const ids=dayItems(d).map(t=>t.id),dn=(S.done[d]||[]).filter(i=>ids.includes(i)).length;return[dn,ids.length]};
const pc=d=>{const r=dayS(d);return r[1]?Math.round(r[0]/r[1]*100):0};
const rangeS=(a,n)=>{let x=0,y=0;for(let i=0;i<n;i++){const d=add(a,i);if(d>T())break;const[p,q]=dayS(d);x+=p;y+=q}return y?Math.round(x/y*100):0};
const wkPct=d=>rangeS(mon(d),7);
const moPct=d=>{const dt=pd(d);return rangeS(d.slice(0,7)+'-01',dim(dt.getFullYear(),dt.getMonth()))};
const totDone=()=>Object.keys(S.done).reduce((s,d)=>s+dayS(d)[0],0);

const prevCache=new Map();
function prevDay(d){
  if(prevCache.size>5000)prevCache.clear();
  if(!prevCache.has(d))prevCache.set(d,add(d,-1));
  return prevCache.get(d)
}
const has=(s,d)=>!!(s.ch[d]||(s.fr&&s.fr[d]));
const cur=s=>{let d=has(s,T())?T():add(T(),-1),n=0;while(has(s,d)&&d>=s.s){n++;d=prevDay(d)}return n};
const best=s=>{let b=0,n=0,p=null;Object.keys(Object.assign({},s.ch,s.fr||{})).sort().forEach(k=>{n=p&&prevDay(k)==p?n+1:1;p=k;b=Math.max(b,n)});return b};
const spct=s=>{const n=Math.round((pd(T())-pd(s.s))/864e5)+1;return n>0?Math.round(Object.keys(s.ch).filter(k=>k>=s.s&&k<=T()).length/n*100):0};

const bars=(v,l,h=70)=>`<svg viewBox="0 0 ${v.length*40} ${h+18}" width="100%">${v.map((x,i)=>`<rect class="bar-r" x="${i*40+8}" y="${h-x*h/100}" width="24" height="${Math.max(x*h/100,2)}" rx="6" style="animation:gr .5s"/><text x="${i*40+20}" y="${h+14}" font-size="10" fill="var(--mu)" text-anchor="middle">${l[i]}</text>`).join('')}</svg>`;
const prog=p=>`<div class="bar"><i style="width:${Math.max(0,Math.min(p,100))}%"></i></div>`;
function toast(m){const t=$('#ts');t.textContent=m;t.className='on';clearTimeout(toast.h);toast.h=setTimeout(()=>{t.className=''},2400)}
let modalReturn=null,modalDirty=false;
function modal(h){if(!h.includes('data-a="ok"'))F=null;if(!modalOpen())modalReturn=document.activeElement;modalDirty=false;$('#app').inert=true;const m=$('#md');m.innerHTML=`<div class="sh" role="dialog" aria-modal="true">${h}</div>`;m.classList.add('open')}
function close(){
  if(!modalOpen())return;
  const m=$('#md'),ae=document.activeElement;
  /* снять фокус с поля в закрываемой шторке, иначе на iOS клавиатура и сдвиг экрана остаются */
  if(ae&&ae!==document.body&&m.contains(ae))ae.blur();
  closingUntil=performance.now()+220;m.classList.remove('open');F=null;$('#app').inert=rdLocked();modalDirty=false;
  if(modalReturn?.isConnected&&modalReturn.matches('button'))modalReturn.focus({preventScroll:true});
  modalReturn=null;
  queueMicrotask(()=>{if(!modalOpen()){updateDay();}});
  if(typeof resetViewport=='function')resetViewport();
}
const modalOpen=()=>$('#md').classList.contains('open');
function form(t,f,ok,del){
  F={f,ok,del};
  modal(`<h3>${t}</h3>${f.map(x=>x.count?counter(x.l,x.v,...x.count,x.k,!!x.optional):`<label>${x.l}${x.o?`<select id="f_${x.k}">${x.o.map(o=>`<option value="${esc(o[0])}" ${o[0]==x.v?'selected':''}>${esc(o[1])}</option>`).join('')}</select>`:`<input id="f_${x.k}" type="${x.t||'text'}" ${x.t=='number'?'inputmode="decimal"':''} value="${esc(x.v??'')}">`}</label>`).join('')}<div class="err" id="er"></div><div class="row"><button class="b" data-a="ok">Готово</button>${del?'<button class="b red" data-a="fdel">Удалить</button>':''}<button class="b gh" data-a="close">Отмена</button></div>`);
}
const avHTML=(n,ic)=>S.avatar?`<img src="${esc(S.avatar)}" alt="" style="width:${n}px;height:${n}px;border-radius:50%;object-fit:cover;display:block">`:svg(USER,ic||Math.round(n*.6));
function squarePhoto(file,size,cb){
  const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{const n=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,size,size);cb(c.toDataURL('image/jpeg',.85))};im.onerror=()=>toast('Не удалось открыть фото');im.src=r.result};
  r.onerror=()=>toast('Не удалось прочитать файл');r.readAsDataURL(file);
}

function strip(labels=DL){
  const m=mon(sel),td=T();
  return`<div class="strip"><button data-a="wk" data-n="-7" aria-label="Предыдущая неделя">‹</button>${labels.map((n,i)=>{const d=add(m,i),r=dayS(d);return`<div role="button" tabindex="0" aria-label="${dateLabel(d)}" class="day ${d==sel?'on':''} ${d==td?'td':''}" data-a="sel" data-d="${d}"><i class="${r[1]&&r[0]==r[1]?'ok':''}">${pd(d).getDate()}</i><span>${n}</span></div>`}).join('')}<button data-a="wk" data-n="7" aria-label="Следующая неделя">›</button></div>`;
}

const isWorkout=t=>!!(t&&t.w);
function workouts(d){return dayItems(d).filter(isWorkout)}
function workoutStats(d){const w=workouts(d),dn=S.done[d]||[];return[w.filter(t=>dn.includes(t.id)).length,w.length]}
const missedW=d=>{if(S.mGoal||d>=T())return 0;const[a,b]=workoutStats(d);return b-a};
function workoutRows(d){const w=workouts(d),dn=S.done[d]||[];if(!w.length)return'<p class="mu">На этот день тренировка не запланирована</p>';return w.map(t=>{const ok=dn.includes(t.id),miss=!ok&&d<T()&&!S.mGoal;return`<div class="t ${ok?'dn':''}"><div class="ck ${ok?'on':''}" tabindex="0" aria-label="${esc(t.t)}" data-a="tg" data-i="${t.id}" role="checkbox" aria-checked="${ok}">${ok?'✓':''}</div><div class="tt">${esc(t.t)}</div><small ${miss?'style="color:var(--rd)"':''}>${ok?'выполнено':miss?'пропуск':d<T()&&S.mGoal?'отдых':'запланировано'}</small></div>`}).join('')}

function monthGrid(){
  const d=pd(sel),y=d.getFullYear(),m=d.getMonth(),n=dim(y,m),off=(new Date(y,m,1).getDay()+6)%7,td=T();
  let h=DL.map(x=>`<span class="mw">${x}</span>`).join('');
  for(let i=0;i<off;i++)h+='<i class="mc of"></i>';
  for(let i=1;i<=n;i++){const ds=ymd(new Date(y,m,i)),r=dayS(ds);h+=`<i class="mc ${ds==sel?'on':''} ${ds==td?'td':''} ${r[1]&&r[0]==r[1]?'ok':''}" data-a="msel" data-d="${ds}">${i}</i>`}
  return h;
}
function bodyCal(can){
  const d=pd(sel),op=can&&calOpen;
  return`<div class="c"><div class="row sp" ${can?'data-a="ct"':''} style="margin-bottom:${op?10:6}px"><b style="font-size:17px">${MN[d.getMonth()]} ${d.getFullYear()}</b>${can?`<span class="row" style="gap:4px">${op?'<button class="ib w" data-a="mn" data-n="-1" style="font-size:22px;padding:0 10px" aria-label="Предыдущий месяц">‹</button><button class="ib w" data-a="mn" data-n="1" style="font-size:22px;padding:0 10px" aria-label="Следующий месяц">›</button>':''}<span class="chev ${op?'up':''}">${svg(CHEV,20)}</span></span>`:''}</div>${op?`<div class="mg">${monthGrid()}</div>`:strip()}</div>`;
}
function wkClean(){let n=0,d=T();for(let i=0;i<400;i++,d=add(d,-1)){const[a,b]=workoutStats(d);if(!b)continue;if(a==b)n++;else if(d<T())break}return n}
function monthStat(y,m){
  const n=dim(y,m),td=T();let dn=0,pl=0,ms=0;
  for(let i=1;i<=n;i++){const d=ymd(new Date(y,m,i)),r=workoutStats(d);pl+=r[1];if(d<=td)dn+=r[0];if(d<td)ms+=r[1]-r[0]}
  return{dn,pl,ms,end:ymd(new Date(y,m,n))<td};
}
function goalMet(){const g=S.mGoal;if(!g)return false;const t=new Date();return monthStat(t.getFullYear(),t.getMonth()).dn>=g}
const rawArr=k=>k=='d'?S.daily:k=='wd'?S.wdaily:k[0]=='w'?S.wplan[+k.slice(1)]:S.plan[+k];
const baseKey=k=>k.replace(/^[sr]/,'');
const blockKey=k=>k[0]==='s'?'skill':k[0]==='r'?'rest':k[0]==='w'?'sport':'home';
const getArr=k=>rawArr(baseKey(k)).filter(t=>Season.kind(t)===blockKey(k));
const arrTxt=k=>(getArr(k)||[]).map(t=>t.t).join('\n');
const dirty=()=>Object.keys(DR).some(k=>DR[k]!==arrTxt(k));
const draft=k=>k in DR?DR[k]:arrTxt(k);
const CK=['d','0','1','2','3','4','5','6'],CL=['Все дни',...DN];
function garland(){return'<div class="garland">'+'<i></i>'.repeat(9)+'</div>'}

function cyclePanel(){
  const wk=k=>k==='d'?'wd':'w'+k;
  const count=k=>[k,'s'+k,'r'+k,wk(k)].reduce((n,key)=>n+draft(key).split('\n').filter(line=>line.trim()).length,0);
  const dayButton=(k,i)=>`<button type="button" class="cycle-day" data-a="pc" data-k="${k}" aria-pressed="${ck===k}" aria-label="${i?DF[i-1]:'Все дни'}"><span>${CL[i]}</span><span class="cycle-count">${count(k)||'–'}</span></button>`;
  return `<section class="cycle-picker" aria-label="Дни цикла">
    <div class="cycle-top">${dayButton('d',0)}<div class="cycle-pager">
      <button type="button" data-a="cycleStep" data-n="-1" aria-label="Предыдущий день">${svg('<path d="M15 5l-7 7 7 7"/>',19)}</button>
      <b aria-live="polite">${ck==='d'?'Каждый день':DF[+ck]}</b>
      <button type="button" data-a="cycleStep" data-n="1" aria-label="Следующий день">${svg('<path d="M9 5l7 7-7 7"/>',19)}</button>
    </div></div>
    <div class="cycle-days">${CK.slice(1).map((k,i)=>dayButton(k,i+1)).join('')}</div>
  </section>
${[ck,'s'+ck,'r'+ck,wk(ck)].map(k=>`<div class="c cycle-block"><div class="row sp"><h3>${Season.name(blockKey(k))}</h3><small>+${String(Season.rate(blockKey(k))).replace('.',',')}</small></div><textarea data-w="${k}" rows="3" placeholder="По одной задаче на строку">${esc(draft(k))}</textarea></div>`).join('')}
<button class="b${dirty()?'':' gh'}" id="psv" data-a="psv" style="width:100%;margin-bottom:12px">Сохранить</button>`;
}
function goalsPanel(){
  const gl=S.goals;
  return`<button class="b" data-a="ga" style="width:100%;margin-bottom:12px">Новая цель</button>${gl.length?`<div class="tg2">${gl.map(x=>{const left=x.until?Math.ceil((pd(x.until)-pd(T()))/864e5):null;return`<div class="tl" data-a="ge" data-i="${x.id}"><div class="row sp" style="align-items:flex-start;gap:8px"><b style="font-size:18px;margin:0;${x.done?'text-decoration:line-through;color:var(--mu)':''}">${esc(x.t)}</b><div class="ck ${x.done?'on':''}" data-a="gd" data-i="${x.id}" role="checkbox" aria-checked="${x.done}">${x.done?'✓':''}</div></div><small style="display:block;margin-top:8px">${x.done?'выполнено':left==null?'без срока':left>=0?'осталось '+left+' дн.':'срок прошёл'}${x.until?' · '+x.until.split('-').reverse().join('.'):''}</small></div>`}).join('')}</div>`:'<p class="mu">Целей пока нет</p>'}`;
}
function profileDetails(){
  const g=S.g;
  let b='';
  if(ps==4)b=framePanel()+`<div class="tg2"><div class="tl" data-a="gs" data-k="b"><b>${g.b}%</b><small>Цель недели</small></div><div class="tl" data-a="gs" data-k="m"><b>${dfm(S.goal)}</b><small>Цель накоплений</small></div><div class="tl" data-a="gs" data-k="s"><b>${g.s} дн.</b><small>Цель серии</small></div><div class="tl" data-a="ps" data-p="3"><b>${S.goals.length}</b><small>Личные цели</small></div></div>`;
  else if(ps==2)b=cyclePanel();else b=goalsPanel();
  return `<header class="row sp"><h1>Профиль</h1><button class="b gh sm" data-a="ps" data-p="0">Назад</button></header>
<div class="seg">${[[4,'Обводки'],[2,'Цикл'],[3,'Цели']].map(([i,x])=>`<div class="${ps==i?'on':''}" data-a="ps" data-p="${i}">${x}</div>`).join('')}</div>${b}`;
}

const swt=x=>`<i class="sw ${x?'on':''}"></i>`,chv=v=>`<span class="v">${v}</span><span class="v">›</span>`;
const RW=(i,l,v,a,x,c)=>`<div class="rw ${c||''}" data-a="${a}" ${x||''}>${svg(i,22)}<span class="l">${l}</span>${v}</div>`;
ICO.gem='<path d="M6.5 3h11l4.5 6L12 21 2 9z"/><path d="M2 9h20"/>';

// Preserve focus, scroll position and animations when only data changes.
function syncContent(parent,source){
  const children=[...source.childNodes];
  for(const [index,next] of children.entries()){
    const current=parent.childNodes[index];
    if(!current){parent.append(next);continue}
    if(current.isEqualNode(next))continue;
    if(current.nodeName!==next.nodeName||current.nodeType!==1||
       current.dataset.a!==next.dataset.a||current.dataset.w!==next.dataset.w){
      current.replaceWith(next);
      continue;
    }
    const track=current.matches('.seg,.strip,.thp');
    for(const attr of [...current.attributes]){
      if(attr.name==='style'&&track||attr.name==='open'&&current.matches('details'))continue;
      if(!next.hasAttribute(attr.name))current.removeAttribute(attr.name);
    }
    for(const {name,value} of next.attributes){
      if(current.getAttribute(name)!==value)current.setAttribute(name,value);
    }
    if(current.matches('input,textarea')&&current!==document.activeElement&&current.value!==next.value)current.value=next.value;
    syncContent(current,next);
  }
  while(parent.childNodes.length>children.length)parent.lastChild.remove();
}
function render(write=true){
  applyTheme();
  const priorRecord=S.rb;
  const featured=mainSeries();
  if(featured){const days=cur(featured);if(days>(S.rb?.d||0))S.rb={d:days,i:tierIdx(days),n:featured.n}}
  const v=$('#v'),changed=lastTab!==tab;
  const html=([home,plan,body,money,streaks,settings,profile,progressView])[tab]();
  if(changed){
    lastTab=tab;
    v.innerHTML=html;
    v.scrollTop=0;
    
  }else{
    const template=document.createElement('template');
    template.innerHTML=html;
    syncContent(v,template.content);
  }
  if(dir&&!NB.rm){
    const strip=v.querySelector('.strip');
    if(strip){strip.getAnimations().filter(a=>a.id==='week').forEach(a=>a.cancel());strip.animate([{transform:'translateX('+dir*18+'px)',opacity:.78},{transform:'none',opacity:1}],{id:'week',duration:215,easing:'ease-out'})}
  }
  dir=0;
  if(changed||$('#nv').dataset.m!==interfaceLang())renderNav();
  positionSelectors();
  if(tab===0)dispatchEvent(new Event('rd-home-render'));
  if(tab===5)refreshHealth();
  if(tab===3||(tab===5&&settingPage==='other'))FX.refresh();
  if(write||priorRecord!==S.rb)save();
  if(tab===1&&rdReady)Season.ensureDay(sel);
}
function softRender(){if(Date.now()-LT<700){clearTimeout(softRender.h);softRender.h=setTimeout(softRender,750);return}if(tab!=6&&!modalOpen())render()}

const A={};
A.go=d=>{
  if(tab==6&&+d.n!=6&&dirty()){AFTER=+d.n;modal(`<h3>сохранить изменения?</h3><small>В цикле есть несохранённые изменения.</small><div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="b" data-a="psv2">Сохранить</button><button class="b gh" data-a="psd">Не сохранять</button><button class="b gh" data-a="close">Остаться</button></div>`);return}
  if(+d.n===6&&tab===6&&dirty())return;if(+d.n===6)ps=0;else if(+d.n===tab&&!modalOpen())return;
  if(+d.n===2)trainingTab='overview';tab=+d.n;close();render(false);$('#v').scrollTop=0;
};
A.sel=d=>{dir=0;sel=d.d;render(false)};
A.wk=d=>{dir=+d.n>0?1:-1;sel=add(sel,+d.n);render(false)};
A.close=()=>close();
A.ok=()=>{if(!F)return;const v={};F.f.forEach(x=>v[x.k]=$('#f_'+x.k).value);const r=F.ok(v);if(typeof r=='string')$('#er').textContent=r;else{close();render()}};
A.fdel=()=>{
  if(!F)return;
  if(!F.arm){F.arm=Date.now();$('#er').textContent='Удалить запись?';const b=document.querySelector('[data-a=fdel]');b.textContent='Подтвердить';b.disabled=true;setTimeout(()=>{if(b.isConnected)b.disabled=false},500);return}
  if(Date.now()-F.arm<500)return;
  const r=F.del();if(typeof r=='string')$('#er').textContent=r;else{close();render()}
};
A.tt=()=>{S.hideT=!S.hideT;render()};
A.ct=()=>{calOpen=!calOpen;render(false)};
A.msel=d=>{sel=d.d;calOpen=false;render(false)};
A.mn=d=>{const x=pd(sel),m=x.getMonth()+ +d.n,n=dim(x.getFullYear(),m);sel=ymd(new Date(x.getFullYear(),m,Math.min(x.getDate(),n)));render(false)};
A.ta=()=>form('Новая задача на день',[{k:'t',l:'Название'},{k:'d',t:'date',l:'Только на дату',v:sel},Season.field(),{k:'time',t:'time',l:'Время (по желанию)'}],v=>{if(!v.t.trim())return'Введите название';if(!v.d)return'Укажите дату';sel=v.d;planMode='day';if(tab===0)S.hideT=false;(S.once[v.d]=S.once[v.d]||[]).push({id:uid(),t:v.t.trim(),...Season.props(v.block),time:v.time})});
A.bodyDetail=()=>form('Тренировка',[{k:'t',l:'Что сделаете',v:'Прогулка 30 минут'}],v=>{if(!v.t.trim())return'Введите активность';const a=S.once[sel]=S.once[sel]||[];a.unshift({id:uid(),t:v.t.trim(),w:1});const b=bodyState(sel);b.session=true;S.body[sel]=b;toast('Тренировка добавлена в план')});

A.te=d=>{const w=wd(sel),t=S.plan[w].find(x=>x.id==d.i);if(!t)return;if(w===wd(T())&&S.done[T()]?.includes(t.id))return toast('Сначала сними сегодняшнюю отметку');form('Задача цикла',[{k:'t',l:'Название',v:t.t},{k:'time',t:'time',l:'Время',v:t.time},{k:'w',l:'Перенести на день',v:w,o:DF.map((x,i)=>[i,x])}],v=>{if(!v.t.trim())return'Введите название';freezeCycle();t.t=v.t.trim();t.time=v.time;if(+v.w!=w){S.plan[w]=S.plan[w].filter(x=>x!=t);S.plan[+v.w].push(t)}},1);F.del=()=>{freezeCycle();S.plan[w]=S.plan[w].filter(x=>x!=t)}};
A.te2=d=>{if(S.done[sel]?.includes(d.i))return toast('Сначала сними отметку выполнения');const arr=S.once[sel]||[],t=arr.find(x=>x.id==d.i);if(!t)return;form('Задача дня',[Season.field(t),{k:'t',l:'Название',v:t.t},{k:'d',t:'date',l:'Дата',v:sel},{k:'time',t:'time',l:'Время',v:t.time}],v=>{if(!v.t.trim())return'Введите название';if(!v.d)return'Укажите дату';if(S.done[sel]?.includes(t.id))return 'Сначала сними отметку выполнения';Object.assign(t,Season.props(v.block));if(v.d!=sel){if(S.done[sel]?.includes(t.id)){if(v.d>T())return 'Сначала сними отметку выполнения';S.done[sel]=S.done[sel].filter(id=>id!==t.id);const ids=S.done[v.d]??=[];if(!ids.includes(t.id))ids.push(t.id)}S.once[sel]=arr.filter(x=>x!=t);(S.once[v.d]=S.once[v.d]||[]).push(t)}t.t=v.t.trim();t.time=v.time},1);F.del=()=>{S.once[sel]=(S.once[sel]||[]).filter(x=>x!=t)}};
A.mv=d=>{const a=S.plan[wd(sel)],i=+d.i,j=i+ +d.n;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];render()};
A.per=d=>{per=d.p;HL=60;render(false)};
A.hmore=()=>{HL+=60;render(false)};
A.hm=()=>{S.hideMoney=!S.hideMoney;render()};
A.bud=()=>{const u=pcc('hero');form('Лимит расходов',[{k:'v',t:'number',l:'Лимит на месяц',v:S.budget?+(S.budget/rate(u)).toFixed(2):''},{k:'u',l:'Валюта',o:CUR,v:u}],v=>{const n=num(v.v);if(!(n>0))return'Введите сумму больше нуля';if(!cuOK(v.u))return NORATE;S.budget=toR(n,v.u)})};
A.qsp=()=>{const o=S.cards.filter(c=>bal(c.id)>0).map(c=>[c.id,c.n+' · '+cfm(c.id)]);if(!o.length)return toast('Нет карты с доступным остатком');form('Быстрый расход',[{k:'date',t:'date',l:'Дата операции',v:sel},{k:'c',l:'Счёт',o,v:o[0][0]},{k:'a',t:'number',l:'Сумма'},{k:'u',l:'Валюта',o:CUR,v:dcur()},{k:'n',l:'Категория',o:[['Продукты','Продукты'],['Транспорт','Транспорт'],['Кафе','Кафе'],['Подписки','Подписки'],['Другое','Другое']],v:'Другое'}],v=>{if(!isDay(v.date))return 'Укажи дату';const a0=num(v.a);if(!(a0>0))return'Введите сумму';if(!cuOK(v.u))return NORATE;const a=toR(a0,v.u);if(a>bal(v.c)+1e-6)return'Недостаточно средств';S.tx.push({id:uid(),k:'out',a,ca:a0,cc:v.u,c:v.c,date:v.date,n:v.n});setTimeout(chkBudget,400)})};
A.inc=()=>form('Пополнение',[{k:'date',t:'date',l:'Дата операции',v:sel},{k:'a',t:'number',l:'Сумма'},{k:'u',l:'Валюта',o:CUR,v:dcur()},{k:'n',l:'Описание',v:'Поступление'}],v=>{if(!isDay(v.date))return 'Укажи дату';const a0=num(v.a);if(!(a0>0))return'Введите сумму больше нуля';if(!cuOK(v.u))return NORATE;const a=Math.round(toR(a0,v.u)*100)/100;if(!a)return 'Сумма меньше копейки';const was=bal('sav')<S.goal;S.tx.push({id:uid(),k:'in',a,ca:a0,cc:v.u,date:v.date,n:v.n,al:alloc(a,S.cards)});if(was&&bal('sav')>=S.goal)setTimeout(()=>{toast('Цель накоплений достигнута');const m=$('#v');m.classList.remove('pulse');void m.offsetWidth;m.classList.add('pulse')},300)});
A.trf=()=>{if(S.cards.length<2)return toast('Для перевода нужно минимум две карты');const o=S.cards.map(c=>[c.id,c.n+' · '+cfm(c.id)]);form('Перевод между картами',[{k:'date',t:'date',l:'Дата операции',v:sel},{k:'f',l:'Откуда',o,v:o[0][0]},{k:'t',l:'Куда',o,v:o[1][0]},{k:'a',t:'number',l:'Сумма'},{k:'u',l:'Валюта',o:CUR,v:dcur()}],v=>{if(!isDay(v.date))return 'Укажи дату';const a0=num(v.a);if(v.f==v.t)return'Выберите разные карты';if(!(a0>0))return'Введите сумму';if(!cuOK(v.u))return NORATE;const a=toR(a0,v.u);if(a>bal(v.f)+1e-6)return'Недостаточно средств на карте';S.tx.push({id:uid(),k:'tr',a,c:v.f,to:v.t,date:v.date,n:'Перевод'})})};
function openCard(id,limit=60){
  const c=S.cards.find(x=>x.id==id);if(!c)return;
  const b=bal(id),h=RDStore.transactions.filter(t=>t.k=='in'?t.al[id]:t.c==id||t.to==id).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  const cc=ccur(id);modal(`<h3>${esc(c.n)} · ${c.p}%</h3><div class="big">${cfm(id)}</div>${cc!='RUB'?`<small>≈ ${rub(b)}</small>`:''}${id=='sav'?`<div style="margin-top:6px"><small>Цель ${cv(S.goal,cc)} · ${Math.round(b/S.goal*100)}%</small>${prog(b/S.goal*100)}</div>`:''}<div class="row" style="margin:12px 0;flex-wrap:wrap"><button class="b" data-a="sp" data-i="${id}">Списать</button><button class="b gh" data-a="ec" data-i="${id}">Править</button>${id=='sav'?'<button class="b gh" data-a="gl">Цель</button>':`<button class="b red" data-a="dc" data-i="${id}">Удалить</button>`}</div>${h.slice(0,limit).map(t=>{const a=t.k=='in'?t.al[id]:t.a,s=t.k=='in'||t.to==id?'+':'−';return`<div class="t" data-a="tx" data-i="${t.id}"><div class="tt">${esc(t.n||'Операция')}<br><small>${t.date}</small></div><b>${s}${t.k=='out'&&t.cc==cc&&t.ca?fm(t.ca,cc):cv(a,cc)}</b></div>`}).join('')||'<p class="mu">Операций нет</p>'}${h.length>limit?`<button class="b gh" data-a="cardMore" data-i="${id}" data-limit="${limit+60}">Показать ещё (${h.length-limit})</button>`:''}`);
}
A.oc=d=>openCard(d.i);
A.cardMore=d=>{const y=$('#md .sh').scrollTop;openCard(d.i,+d.limit);$('#md .sh').scrollTop=y};
function editTx(id){
  const t=S.tx.find(x=>x.id==id);if(!t)return;
  form('Операция '+dfm(t.a),[{k:'n',l:'Описание',v:t.n||''}],v=>{t.n=v.n},1);
  F.del=()=>{if(t.k==='tr'&&(!S.cards.some(c=>c.id===t.c)||!S.cards.some(c=>c.id===t.to)))return 'Перевод связан с закрытым счётом';const i=S.tx.indexOf(t);S.tx.splice(i,1);if(!negOK()){S.tx.splice(i,0,t);return'Нельзя удалить: баланс карты станет отрицательным'}};
}
A.tx=d=>editTx(d.i);
A.sp=d=>{const cu=ccur(d.i);form('Списание',[{k:'date',t:'date',l:'Дата операции',v:sel},{k:'a',t:'number',l:'Сумма'},{k:'u',l:'Валюта',o:CUR,v:cu},{k:'n',l:'Описание покупки'}],v=>{if(!isDay(v.date))return 'Укажи дату';const a0=num(v.a);if(!(a0>0))return'Введите сумму';if(!cuOK(v.u))return NORATE;const a=toR(a0,v.u);if(a>bal(d.i)+1e-6)return'Недостаточно средств: на карте '+cfm(d.i);S.tx.push({id:uid(),k:'out',a,ca:a0,cc:v.u,c:d.i,date:v.date,n:v.n||'Списание'});setTimeout(chkBudget,400)})};
A.nc=()=>{if(free()<=0)return toast('Свободных процентов нет -- уменьшите другую карту');form('Новая карта',[{k:'n',l:'Название'},{k:'p',t:'number',l:'Процент (доступно '+free()+'%)'}],v=>{const p=num(v.p);if(!v.n.trim())return'Введите название';if(!(p>0)||p>free())return'Процент должен быть от 1 до '+free();S.cards.push({id:uid(),n:v.n.trim(),p})})};
A.ec=d=>{const c=S.cards.find(x=>x.id==d.i);if(!c)return;form('Карта',[{k:'n',l:'Название',v:c.n},{k:'p',t:'number',l:'Процент (максимум '+free(c.id)+'%)',v:c.p},{k:'cu',l:'Валюта карты',o:[['','По умолчанию ('+csym(dcur())+')'],...CUR],v:c.cur||''}],v=>{const p=num(v.p);if(!v.n.trim())return'Введите название';if(!(p>=0)||p>free(c.id))return'Допустимо от 0 до '+free(c.id)+'%';if(v.cu&&!cuOK(v.cu))return NORATE;const ch=(c.cur||'')!=v.cu;c.n=v.n.trim();c.p=p;if(v.cu)c.cur=v.cu;else delete c.cur;if(ch)toast('Баланс пересчитан по курсу')})};
A.dc=d=>{const c=S.cards.find(x=>x.id==d.i);if(!c)return;const b=bal(c.id),o=S.cards.filter(x=>x.id!=c.id).map(x=>[x.id,x.n]);form('Удалить «'+esc(c.n)+'»? Баланс '+cv(b,ccur(c.id)),[{k:'t',l:'Перенести остаток на',o,v:'sav'}],v=>{if(b>0)S.tx.push({id:uid(),k:'tr',a:b,c:c.id,to:v.t,date:T(),n:'Перенос при удалении'});S.cards=S.cards.filter(x=>x!=c)})};
A.gl=()=>{const u=pcc('goal');form('Цель накоплений',[{k:'g',t:'number',l:'Цель',v:+(S.goal/rate(u)).toFixed(2)},{k:'u',l:'Валюта',o:CUR,v:u}],v=>{const g=num(v.g);if(!(g>0))return'Введите сумму';if(!cuOK(v.u))return NORATE;S.goal=toR(g,v.u)})};
A.sa=()=>form('Новый стрик',[{k:'n',l:'Название'},{k:'x',l:'Описание'},{k:'s',t:'date',l:'Дата начала',v:T()}],v=>{if(!v.n.trim())return'Введите название';S.st.push({fr:{},id:uid(),n:v.n.trim(),desc:v.x,s:v.s||T(),ch:{}})});
A.se=d=>{const s=S.st.find(x=>x.id==d.i);if(!s)return;form('Стрик',[{k:'n',l:'Название',v:s.n},{k:'x',l:'Описание',v:s.desc},{k:'s',t:'date',l:'Дата начала',v:s.s}],v=>{if(!v.n.trim())return'Введите название';if(v.s&&Object.keys({...s.ch,...s.fr}).some(k=>k<v.s))return 'Начало не может быть позже первой отметки';s.n=v.n.trim();s.desc=v.x;s.s=v.s||s.s},1);F.del=()=>{S.st=S.st.filter(x=>x!=s);if(S.mainSt==s.id)S.mainSt=''}};

A.ex=(d,el,event)=>{event.preventDefault();S.ex[d.i]=!S.ex[d.i];render()};
A.prof=()=>{if(tab===6&&dirty())return;tab=6;ps=0;render(false);$('#v').scrollTop=0};
A.set=()=>{settingPage='';tab=5;render(false);$('#v').scrollTop=0};
A.ps=d=>{if(ps===2&&dirty()&&+d.p!==2){AFTER=6;modal('<h3>Сохранить цикл?</h3><div class="row"><button class="b" data-a="psv2">Сохранить</button><button class="b gh" data-a="psd">Не сохранять</button><button class="b gh" data-a="close">Назад</button></div>');return}$('#v').scrollTop=0;document.querySelectorAll('textarea[data-w]').forEach(t=>{DR[t.dataset.w]=t.value});ps=+d.p;render(false)};
A.pc=d=>{
  document.querySelectorAll('textarea[data-w]').forEach(t=>{DR[t.dataset.w]=t.value});
  if(!CK.includes(d.k)||ck===d.k)return;
  ck=d.k;
  render(false);
};
A.cycleStep=({n})=>{
  const step=Math.sign(+n);
  const next=ck==='d'?(step>0?0:6):(+ck+step+7)%7;
  A.pc({k:String(next)});
};
A.cycleEdit=()=>{tab=6;ps=2;render(false);$('#v').scrollTop=0};
const sync=(arr,txt)=>{
  const old=arr.slice(),used=new Set();
  return txt.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>{
    const same=old.find(o=>!used.has(o.id)&&o.t===t);
    if(same)used.add(same.id);
    return {...same,id:same?.id||uid(),t};
  });
};
function doSave(after){
  document.querySelectorAll('textarea[data-w]').forEach(t=>{DR[t.dataset.w]=t.value});
  let removed=0;const plan=[];
  Object.keys(DR).forEach(k=>{const old=getArr(k)||[],nw=sync(old,DR[k]).map(t=>({...t,block:blockKey(k)}));removed+=old.filter(o=>!nw.some(q=>q.id==o.id)).length;plan.push([k,nw])});
  const apply=()=>{if(plan.length)freezeCycle();plan.forEach(([k,nw])=>{
    const slot=baseKey(k).replace(/^w/,'');
    if(slot==='d'||slot===String(wd(T())))for(const t of getArr(k))if(!nw.some(v=>v.id===t.id))retainToday(t);
    const arr=rawArr(baseKey(k)),kind=blockKey(k);arr.splice(0,arr.length,...arr.filter(t=>Season.kind(t)!==kind),...nw.map(t=>kind==='sport'?{...t,w:1}:t))});DR={};if(after===6)ps=0;if(after!=null)tab=after;close();render();flush().then(ok=>{if(ok)toast('План сохранён')})};
  if(removed>0){PEND=apply;modal(`<h3>удалить задачи?</h3><small>Из цикла будет удалено задач: ${removed}. Прошлые дни и выполненные сегодня задачи сохранятся. Новые строки начнут свои серии.</small><div class="row" style="margin-top:12px"><button class="b red" data-a="psy">Удалить и сохранить</button><button class="b gh" data-a="close">Отмена</button></div>`)}else apply();
}
A.psv=()=>doSave(null);A.psv2=()=>doSave(AFTER);
A.psy=()=>{const f=PEND;PEND=null;f&&f()};
A.psd=()=>{DR={};close();if(AFTER===6)ps=0;tab=AFTER==null?0:AFTER;AFTER=null;render()};
A.gs=d=>{
  if(d.k=='m')return A.gl();
  const b=d.k=='b';
  form(b?'Цель недели':'Цель серии',[{k:'v',t:'number',count:[1,b?100:Number.MAX_SAFE_INTEGER,1,1],l:b?'Процент выполнения плана (1–100)':'Дней подряд',v:b?S.g.b:S.g.s}],v=>{const n=Math.round(num(v.v));if(!(n>=1)||(b&&n>100))return b?'Введите число от 1 до 100':'Введите число от 1';b?S.g.b=n:S.g.s=n});
};
A.ga=()=>form('Новая цель',[{k:'t',l:'Название'},{k:'u',t:'date',l:'Срок',v:T().slice(0,4)+'-12-31'}],v=>{if(!v.t.trim())return'Введите название';if(!v.u)return'Укажите срок';S.goals.push({id:uid(),t:v.t.trim(),until:v.u,done:false})});
A.ge=d=>{const x=S.goals.find(q=>q.id==d.i);if(!x)return;form('Цель',[{k:'t',l:'Название',v:x.t},{k:'u',t:'date',l:'Срок',v:x.until}],v=>{if(!v.t.trim())return'Введите название';if(!v.u)return'Укажите срок';x.t=v.t.trim();x.until=v.u},1);F.del=()=>{S.goals=S.goals.filter(q=>q!=x)}};
A.gd=d=>{const x=S.goals.find(q=>q.id==d.i);if(x){x.done=!x.done;render()}};
function avModal(){modal(`<h3>аватарка</h3><div style="display:flex;justify-content:center;margin:12px 0"><div class="av" style="width:96px;height:96px">${avHTML(96,44)}</div></div><label class="b" style="display:block;text-align:center;color:var(--invt);font-size:15px;margin:0">Выбрать фото<input type="file" id="avf" accept="image/*" hidden></label><div class="row" style="margin-top:10px">${S.avatar?'<button class="b gh" data-a="avx" style="flex:1">Убрать</button>':''}<button class="b gh" data-a="close" style="flex:1">Закрыть</button></div>`)}
A.ava=avModal;
A.avx=()=>{delete S.avatar;close();render()};




function applyTheme(){
  const m=S.theme||'dark',d=m=='system'?(mqD.matches?'dark':'light'):m,r=document.documentElement;
  if(r.dataset.theme!=d){r.dataset.theme=d;const t=document.querySelector('meta[name=theme-color]');if(t)t.content=d=='dark'?'#000000':'#f2f2f7'}
  applyLook(r);
  if(r.dataset.skin!=S.season)r.dataset.skin=S.season;if(r.dataset.nav!=S.navSet)r.dataset.nav=S.navSet;
}
const mqD=matchMedia('(prefers-color-scheme: dark)');
function themeSwitch(fn){const h=document.documentElement;h.classList.add('nt');fn();void h.offsetHeight;requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>h.classList.remove('nt'),80)))}
if(mqD.addEventListener)mqD.addEventListener('change',()=>{if(S.theme=='system')themeSwitch(applyTheme)});
A.thm=({k})=>{
  if(!['system','light','dark'].includes(k)||S.theme===k)return;
  S.theme=k;
  render();
};
A.rmt=()=>{S.remOff=!S.remOff;render()};
A.nop=()=>{};


function checkRemind(){
  if(!rdReady||rdLocked()||!Object.keys(S.done).length&&!S.tx.length&&!S.st.length&&!Object.keys(S.body).length&&!S.daily.length&&!S.programs.length)return;
  if(S.remOff||modalOpen()||document.activeElement?.matches('input,textarea,select'))return;
  const w=wd(T());if(w!=5&&w!=6)return;
  const key=mon(T());if(S.rem==key)return;
  if(S.lastExp&&S.lastExp>=add(key,5))return;
  S.rem=key;save();
  modal(`<div class="row" style="gap:12px;margin-bottom:10px"><h3 style="margin:0">${w==5?'Суббота: время для копии':'Копия за неделю не сохранена'}</h3></div><small>Сохраните данные файлом, чтобы ничего не потерять.</small><div class="row" style="margin-top:14px"><button class="b" style="flex:1" data-a="expNow">Сохранить файл</button><button class="b gh" style="flex:1" data-a="close">Позже</button></div>`);
}
function chkBudget(){
  if(!S.budget||S.hideMoney||rdLocked())return;
  const spent=sumK('out',d=>d.startsWith(T().slice(0,7)));
  if(spent>=.9*S.budget)toast(spent>=S.budget?'Лимит расходов исчерпан':'Потрачено '+Math.round(spent/S.budget*100)+'% лимита');
}

/* ========== photo cropper ========== */
let CR=null;
const crClamp=()=>{const c=CR,sc=c.bs*c.z,iw=c.im.width*sc,ih=c.im.height*sc;c.ox=Math.min(0,Math.max(c.W-iw,c.ox));c.oy=Math.min(0,Math.max(c.W-ih,c.oy))};
function crDraw(){const c=CR,cv=$('#crc');if(!cv)return;const x=cv.getContext('2d'),W=c.W,sc=c.bs*c.z;x.clearRect(0,0,W,W);x.drawImage(c.im,c.ox,c.oy,c.im.width*sc,c.im.height*sc);
  x.save();x.fillStyle='rgba(0,0,0,.6)';x.beginPath();x.rect(0,0,W,W);x.arc(W/2,W/2,W/2-4,0,Math.PI*2,true);x.fill('evenodd');x.restore();
  x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2;x.beginPath();x.arc(W/2,W/2,W/2-4,0,Math.PI*2);x.stroke()}
function openCrop(file,cb){
  const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{
    const W=260,bs=Math.max(W/im.width,W/im.height);CR={im,cb,W,bs,z:1,ox:(W-im.width*bs)/2,oy:(W-im.height*bs)/2};
    modal(`<h3>Выберите область</h3><div style="display:flex;justify-content:center;margin:12px 0"><canvas id="crc" width="${W}" height="${W}" style="width:${W}px;height:${W}px;border-radius:20px;touch-action:none"></canvas></div><input id="crz" type="range" min="1" max="4" step="0.01" value="1" style="padding:0;border:0;background:none;margin:0 0 12px"><div class="row"><button class="b" style="flex:1" data-a="crOk">Готово</button><button class="b gh" style="flex:1" data-a="crX">Отмена</button></div>`);
    crDraw();const cv=$('#crc');let drag=null;
    cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};try{cv.setPointerCapture(e.pointerId)}catch(x){}});
    cv.addEventListener('pointermove',e=>{if(!drag||!CR)return;const k=CR.W/cv.getBoundingClientRect().width;CR.ox+=(e.clientX-drag.x)*k;CR.oy+=(e.clientY-drag.y)*k;drag={x:e.clientX,y:e.clientY};crClamp();crDraw()});
    ['pointerup','pointercancel'].forEach(n=>cv.addEventListener(n,()=>{drag=null}));
    $('#crz').addEventListener('input',e=>{if(!CR)return;const c=CR,o=c.bs*c.z,cx=(c.W/2-c.ox)/o,cy=(c.W/2-c.oy)/o;c.z=+e.target.value;const n=c.bs*c.z;c.ox=c.W/2-cx*n;c.oy=c.W/2-cy*n;crClamp();crDraw()});
  };im.onerror=()=>toast('Не удалось открыть фото');im.src=r.result};
  r.onerror=()=>toast('Не удалось прочитать файл');r.readAsDataURL(file);
}
A.crX=()=>{CR=null;close()};
A.crOk=()=>{const c=CR;if(!c)return;const o=document.createElement('canvas');o.width=o.height=256;const k=256/c.W,sc=c.bs*c.z,x=o.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);x.drawImage(c.im,c.ox*k,c.oy*k,c.im.width*sc*k,c.im.height*sc*k);const url=o.toDataURL('image/jpeg',.88),cb=c.cb;CR=null;close();cb(url)};

/* ========== points, streak freeze ========== */
A.mgoal=()=>form('Цель тренировок в месяц',[{k:'g',t:'number',count:[0,62,1,0],l:'Тренировок в месяц',v:S.mGoal||''}],v=>{const n=Math.round(num(v.g));if(String(v.g).trim()!==''&&!(n>=0&&n<=62))return'Введите число от 0 до 62';S.mGoal=n>0?n:0});
const curRows=(sel0,act,extra,first)=>(first?[first,...CUR]:CUR).map(([c,n])=>RW(ICO.rub,n,c==sel0?'<span class="v">✓</span>':(c&&c!='RUB'&&!rate(c)?'<span class="v">нет курса</span>':''),act,`data-c="${c}" ${extra||''}`)).join('');
function curModal(t,rows){modal(`<h3>${t}</h3><div class="grp" style="background:var(--s2)">${rows}</div><button class="b gh" data-a="close" style="width:100%">Закрыть</button>`)}
A.pcur=d=>curModal('Валюта панели',curRows(S.pc[d.k]||'','pcset',`data-k="${d.k}"`,['','Как в настройках · '+csym(dcur())]));
A.pcset=d=>{if(d.c&&!cuOK(d.c))return toast(NORATE);if(d.c)S.pc[d.k]=d.c;else delete S.pc[d.k];close();render()};
A.dcu=()=>curModal('Основная валюта',curRows(dcur(),'dcset'));
A.dcset=d=>{if(!cuOK(d.c))return toast(NORATE);S.defCur=d.c;close();render()};
A.pcres=()=>{S.pc={};render();toast('Валюты панелей сброшены')};
A.tg=d=>Season.toggle(d,()=>{
  if(sel>T())return toast('Будущие дни нельзя отметить');
  const a=S.done[sel]=S.done[sel]||[],i=a.indexOf(d.i);i<0?a.push(d.i):a.splice(i,1);
  render();
  if(i<0&&sel===T()){const [done,total]=dayS(sel);if(done===total&&total)celebrateDay()}
});
A.sk=d=>{const s=S.st.find(x=>x.id==d.i);if(!s)return;if(sel>T())return toast('Будущие дни нельзя отметить');if(sel<s.s)return toast('День раньше даты начала');if(s.fr&&s.fr[sel])return toast('День заморожен');
  s.ch[sel]?delete s.ch[sel]:s.ch[sel]=1;render();};

