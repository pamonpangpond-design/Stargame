'use strict';
const starsTxt=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function vLearn(){
  const done=Object.keys(S.lessons).length;
  return '<div class="wrap"><div><h2>เลือกหมวดที่อยากเรียน</h2><p class="dim">เรียนแล้ว '+done+' จาก '+LESSONS.length+' หมวด</p></div><div class="grid">'+
   LESSONS.map(l=>'<a class="cat" href="lesson.html#'+l.id+'" style="--cc:var('+l.color+')"><span class="ic" aria-hidden="true">'+l.icon+'</span><h3>'+l.title+'</h3><span class="st">'+
     (S.lessons[l.id]?'<span class="chip ok">เรียนแล้ว</span>':'<span class="chip">ใหม่</span>')+'<span class="stars" aria-label="ควิซ '+(S.best[l.id]||0)+' ดาว">'+starsTxt(S.best[l.id]||0)+'</span></span></a>').join('')+
   '</div></div>';
}
const PAGE={group:'learn',start:'learn',views:{learn:vLearn}};
