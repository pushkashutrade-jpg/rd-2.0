'use strict';
// A single accessible surface for destructive decisions, without closing the active editor.
const RDDialog=(()=>{
 let tail=Promise.resolve(),current=null;
 function ask(message,ok='Продолжить',title='Подтверждение',cancel='Отмена',danger=false){
   const run=()=>new Promise(resolve=>{
     if(rdLocked()||document.hidden)return resolve(false);
     const previous=document.activeElement, el=document.createElement('dialog');
     el.className='rd-question'+(danger?' danger':'');
     el.setAttribute('aria-labelledby','rd-q-title');
     el.setAttribute('aria-describedby','rd-q-body');
     el.innerHTML='<header><span>'+RD_MARK+'</span><button aria-label="Закрыть" type="button">'+svg('<path d="M6 6l12 12M18 6 6 18"/>',20)+'</button></header>'+
       '<h2 id="rd-q-title">'+esc(title)+'</h2><p id="rd-q-body">'+esc(message)+'</p>'+
       '<div><button class="b gh" type="button" autofocus>'+esc(cancel)+'</button><button type="button" class="b accept">'+esc(ok)+'</button></div>';
     document.body.append(el);
     let answered=false;
     function finish(value){
       if(answered)return;
       answered=true;current=null;el.close();el.remove();
       if(previous?.isConnected&&!rdLocked()&&!document.hidden)previous.focus({preventScroll:true});
       resolve(value);
     }
     current=()=>finish(false);
     el.addEventListener('cancel',e=>{e.preventDefault();finish(false)});
     el.addEventListener('click',e=>{
       const b=e.target.closest('button');
       if(b) finish(b.classList.contains('accept'));
       else if(e.target===el){
         const r=el.getBoundingClientRect();
         if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)finish(false);
       }
     });
     previous?.blur?.();el.showModal();
   });
   const next=tail.then(run,run);tail=next.catch(()=>false);return next;
 }
 addEventListener('rd-auth',()=>current?.());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)current?.()});
 return {ask,get showing(){return !!current}};
})();
const rdAsk=RDDialog.ask;
