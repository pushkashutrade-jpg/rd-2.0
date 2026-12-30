'use strict';
/* Только визуальный слой: данные и обработчики приложения не меняются. */
(()=>{
  const ease='cubic-bezier(.2,.8,.2,1)';
  const play=(el,frames,duration,delay=0)=>el.animate?.(frames,{duration,delay,easing:ease,fill:'backwards'});
  function enter(from){
    if(from<0||NB.rm||!rdReady)return;
    const v=document.querySelector('#v');
    let items=[...v.children];
    if(items.length===1)items=[...items[0].children];
    const order=NAVS().map(Number),a=order.indexOf(from),b=order.indexOf(tab);
    const x=a<0||b<0?0:b>a?18:-18;
    items.slice(0,7).forEach((el,i)=>play(el,[{opacity:.68,transform:`translate(${x}px,${x?0:8}px)`},{opacity:1,transform:'none'}],210,i*10));
    v.querySelectorAll('.spark22 .stroke22,.dyn22 path[fill="none"]').forEach(el=>{
      const len=el.getTotalLength();if(len)play(el,[{strokeDasharray:len,strokeDashoffset:len},{strokeDasharray:len,strokeDashoffset:0}],440);
    });
    v.querySelectorAll('rect.bar-r').forEach((el,i)=>{
      el.style.transformBox='fill-box';el.style.transformOrigin='bottom';
      play(el,[{transform:'scaleY(0)'},{transform:'scaleY(1)'}],290,30+(i%7)*18);
    });
    v.querySelectorAll('svg polyline').forEach(el=>{
      const n=el.getTotalLength?.();
      if(n)play(el,[{strokeDasharray:n,strokeDashoffset:n},{strokeDasharray:n,strokeDashoffset:0}],700,150);
    });
  }
  const base=render;
  render=function(...args){
    const main=$('#v'),from=lastTab,viewKey=[trainingTab,planMode,moneyTab,ps,range22,compare22].join('/'),previous=main.dataset.panel;
    const oldGauge=main.querySelector('.gauge')?.dataset.p;
    const result=base.apply(this,args);
    if(!NB.rm&&from===0&&tab===0){
      const gauge=main.querySelector('.gauge');
      if(gauge&&oldGauge!==gauge.dataset.p){
        const label=gauge.querySelector('.hero');
        label.getAnimations().filter(a=>a.id==='day-score').forEach(a=>a.cancel());
        label.animate([{transform:'translateY(3px) scale(.96)'},{transform:'none'}],{id:'day-score',duration:240,easing:ease});
      }
    }
    main.dataset.panel=viewKey;
    if(from!==lastTab)enter(from);
    else if(previous&&previous!==viewKey&&!NB.rm){
      const parts=[...main.children].filter(e=>!e.matches('header,.seg,.strip,.weekNav,.finance,.flows,.dateHead'));
      for(const el of parts.slice(0,6)){
        el.getAnimations().filter(a=>a.id==='panel').forEach(a=>a.cancel());
        el.animate([{opacity:.78,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{id:'panel',duration:205,easing:ease});
      }
    }
    return result;
  };

})();
