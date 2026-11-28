'use strict';
/* ---------- page shell: navigation between pages + boot ----------
   Each page file defines const PAGE={group, views:{name:viewFn}, start?, init?}. */
const PAGES={login:'index.html',learn:'learn.html',lesson:'lesson.html',quiz:'quiz.html',missions:'missions.html',cards:'cards.html',duel:'duel.html',board:'board.html'};
function stopAll(){if(typeof stopClip==='function')stopClip();if(typeof stopTimer==='function')stopTimer()}
function hashId(){try{return decodeURIComponent((location.hash||'').slice(1))}catch(e){return ''}}
function go(v){
  stopAll();
  if(PAGE.views[v]){view=v;render();window.scrollTo(0,0)}
  else location.href=PAGES[v]||PAGES.learn;
}
function render(){
  if(!S)return;
  const fn=PAGE.views[view];if(!fn)return;
  $('#view').innerHTML=fn();
  if(view==='lesson')startClip(LMAP[Q.id]);
  if(view==='duelplay'&&!D.ans)startTimer();
}
function logout(){stopAll();CUR=null;ME=null;S=null;ls.set('nq_cur','');ls.set('nq_tok','');location.href=PAGES.login}
function boot(){
  loadAll();
  if(PAGE.group==='login'){if(S){location.replace(PAGES.learn);return}showAuth();return}
  if(!S){location.replace(PAGES.login);return}
  $('#game').hidden=false;$('#nav').hidden=false;
  document.querySelectorAll('#nav a').forEach(a=>{if(a.dataset.v===PAGE.group)a.setAttribute('aria-current','page')});
  renderHud();
  initOnline(PAGE.group==='board');
  if(PAGE.init)PAGE.init();else go(PAGE.start);
}
