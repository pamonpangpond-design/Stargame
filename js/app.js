'use strict';
/* modal */
function openModal(html){const m=$('#modal');m.innerHTML=html;m.hidden=false;const b=m.querySelector('button');if(b)b.focus()}
function closeModal(){$('#modal').hidden=true;$('#modal').innerHTML=''}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-a]');
  if(!el){if(e.target.id==='modal')closeModal();return}
  const a=el.dataset.a;
  switch(a){
    case 'auth-mode':AUTH.mode=el.dataset.m;renderAuth();break;
    case 'av':AUTH.av=el.dataset.v;document.querySelectorAll('.avs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===AUTH.av));break;
    case 'logout':logout();break;
    case 'nav':go(el.dataset.v);break;
    case 'sec-all':{const ds=[...document.querySelectorAll('details.sec')],open=ds.some(d=>!d.open);ds.forEach(d=>d.open=open);el.textContent=open?'ปิดทั้งหมด':'เปิดทั้งหมด';break}
    case 'clip-toggle':toggleClip();break;
    case 'clip-replay':replayClip();break;
    case 'quiz':if(PAGE.views.quiz)startQuiz(el.dataset.id);else location.href=PAGES.quiz+'#'+el.dataset.id;break;
    case 'ans':answerQ(+el.dataset.k);break;
    case 'qnext':nextQ();break;
    case 'claim':claim(el.dataset.id);break;
    case 'draw':doDraw(+el.dataset.n);break;
    case 'card':{const c=CMAP[el.dataset.id];if(c){const R=RAR[c.r];openModal('<div class="mbox"><div class="big '+R.cls+'"><div class="art" aria-hidden="true">'+c.i+'</div><div class="nm">'+c.n+'</div><div class="rt">'+R.n+' · มี '+(S.cards[c.id]||0)+' ใบ</div></div><p>'+c.f+'</p><button class="btn block" data-a="close">ปิด</button></div>')}break}
    case 'close':closeModal();break;
    case 'duel-start':startDuel();break;
    case 'dans':duelAnswer(+el.dataset.k);break;
    case 'dnext':duelNext();break;
    case 'btab':boardTab=el.dataset.t;render();break;
  }
});
document.addEventListener('submit',e=>{if(e.target.id==='authForm'){e.preventDefault();doAuth()}});
document.addEventListener('change',e=>{if(e.target.id==='au-show'){['au-pass','au-pass2'].forEach(id=>{const i=document.getElementById(id);if(i)i.type=e.target.checked?'text':'password'})}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});

/* ---------- boot ---------- */
boot();
