'use strict';
function vLesson(){
  const L=LMAP[Q.id];
  return '<div class="wrap"><button class="back" data-a="nav" data-v="learn">‹ กลับ</button><h2>'+L.icon+' '+L.title+'</h2>'+
   '<div class="clipbox"><canvas id="clip" aria-label="คลิปแอนิเมชัน '+L.title+'"></canvas><div class="subs" id="clipsub" aria-live="off"></div>'+
   '<div class="clipctl"><button class="btn ghost" id="clipbtn" data-a="clip-toggle">⏸ หยุด</button><button class="btn ghost" data-a="clip-replay">↺ ดูใหม่</button></div></div>'+
   '<h3 class="sec-h">⭐ สรุปสั้นๆ</h3>'+
   '<ul class="facts">'+L.facts.map((f,i)=>'<li data-n="'+(i+1)+'">'+f+'</li>').join('')+'</ul>'+
   '<div class="sec-bar"><h3 class="sec-h">📖 เรียนรู้ให้ครบ</h3><button class="btn ghost sm" data-a="sec-all" id="secall">เปิดทั้งหมด</button></div>'+
   '<p class="sec-note">อ่านครบทุกหัวข้อ แล้วจะตอบควิซได้ทุกข้อ!</p>'+
   L.sections.map((sec,i)=>'<details class="sec"'+(i===0?' open':'')+'><summary><span class="si">'+sec.icon+'</span><span class="st">'+sec.title+'</span><span class="sn">'+sec.points.length+' ข้อ</span></summary><ul>'+sec.points.map(x=>'<li>'+x+'</li>').join('')+'</ul></details>').join('')+
   '<button class="btn block" data-a="quiz" data-id="'+L.id+'">เล่นควิซ '+QN+' ข้อ (สุ่มจากคลัง '+L.quiz.length+' ข้อ)</button></div>';
}
const PAGE={group:'learn',views:{lesson:vLesson},init(){
  const id=hashId()||ls.get('nq_lesson');
  if(!LMAP[id]){location.replace(PAGES.learn);return}
  ls.set('nq_lesson',id);Q={id};
  if(!S.lessons[id]){S.lessons[id]=1;award(20,10);toast('เรียนหมวดใหม่ +20 XP +10 เหรียญ')}
  go('lesson');
}};
