'use strict';
function prep(q,id){return {id:id,q:q.q,o:q.o,a:q.a,e:q.e,order:shuffle([0,1,2,3])}}
function pickRound(id){
  const pool=LMAP[id].quiz,idx=pool.map((_,i)=>i);
  S.lastQ=S.lastQ||{};S.seenQ=S.seenQ||{};
  const last=S.lastQ[id]||[];let seen=(S.seenQ[id]||[]).filter(i=>i<pool.length);
  const fresh=shuffle(idx.filter(i=>seen.indexOf(i)<0));
  let pick;
  if(fresh.length>=QN){pick=fresh.slice(0,QN);seen=seen.concat(pick)}
  else{ /* cycle nearly done: use what is left, then start a new cycle without repeating last round */
    const others=shuffle(idx.filter(i=>fresh.indexOf(i)<0&&last.indexOf(i)<0));
    const extra=others.slice(0,QN-fresh.length);
    pick=fresh.concat(extra);seen=extra.slice();
  }
  S.lastQ[id]=pick;S.seenQ[id]=seen;persist();
  return shuffle(pick).map(i=>prep(pool[i],id));
}
function startQuiz(id){
  Q={id,list:pickRound(id),i:0,correct:0,answered:false,pick:-1};
  go('quiz');
}
function vQuiz(){
  const cur=Q.list[Q.i],L=LMAP[Q.id];
  const dots=Q.list.map((_,i)=>'<i class="d '+(i<Q.i||(i===Q.i&&Q.answered)?'done':i===Q.i?'now':'')+'"></i>').join('');
  const opts=cur.order.map((idx,k)=>{
    let cls='opt';if(Q.answered){if(idx===cur.a)cls+=' ok';else if(k===Q.pick)cls+=' no';else cls+=' dim'}
    return '<button class="'+cls+'" data-a="ans" data-k="'+k+'"'+(Q.answered?' disabled':'')+'><b>'+'กขคง'[k]+'</b><span>'+esc(cur.o[idx])+'</span></button>';
  }).join('');
  let fb='';
  if(Q.answered){
    const ok=cur.order[Q.pick]===cur.a;
    fb='<div class="fb '+(ok?'ok':'no')+'"><p>'+(ok?'ถูกต้อง! +10 XP':'ยังไม่ถูก ไม่เป็นไร ลองข้อต่อไปนะ')+'</p><p>'+esc(cur.e)+'</p></div>'+
       '<button class="btn block" data-a="qnext">'+(Q.i<Q.list.length-1?'ข้อต่อไป':'ดูผลลัพธ์')+'</button>';
  }
  return '<div class="wrap"><div class="qtop"><button class="back" data-a="lesson" data-id="'+Q.id+'" aria-label="ออกจากควิซ">✕</button><div class="dots" aria-label="ข้อ '+(Q.i+1)+' จาก '+Q.list.length+'">'+dots+'</div><div class="streak">🔥 '+S.streak+'</div></div>'+
   '<p class="dim small">'+L.title+' · ข้อ '+(Q.i+1)+'/'+Q.list.length+'</p><div class="qbox">'+esc(cur.q)+'</div><div class="opts">'+opts+'</div>'+fb+'</div>';
}
function answerQ(k){
  if(Q.answered)return;
  const cur=Q.list[Q.i],ok=cur.order[k]===cur.a;
  Q.answered=true;Q.pick=k;
  if(ok){Q.correct++;S.streak++;S.bestStreak=Math.max(S.bestStreak,S.streak);award(10,5+(S.streak>=3?3:0))}
  else{S.streak=0;save()}
  $('#view').innerHTML=vQuiz();
}
function nextQ(){
  if(Q.i<Q.list.length-1){Q.i++;Q.answered=false;Q.pick=-1;$('#view').innerHTML=vQuiz();window.scrollTo(0,0)}
  else finishQuiz();
}
function finishQuiz(){
  const n=Q.correct,total=Q.list.length,ratio=n/total,stars=ratio>=.9?3:ratio>=.7?2:ratio>=.4?1:0;
  Q.stars=stars;Q.bonus=0;
  if(stars>(S.best[Q.id]||0))S.best[Q.id]=stars;
  if(n===total){S.perfects[Q.id]=1;Q.bonus=1;award(20,30)}else save();
  go('result');
}
function vResult(){
  const L=LMAP[Q.id],n=Q.correct,total=Q.list.length;
  const msg=Q.stars===3?(n===total?'เก่งสุดๆ! ตอบถูกหมดเลย':'เก่งมาก เกือบเต็มแล้ว'):Q.stars===2?'เกือบเต็มแล้ว เก่งมาก':Q.stars===1?'ดีมาก ลองอีกรอบให้ได้ดาวเพิ่มนะ':'ไม่เป็นไร อ่านบทเรียนอีกรอบแล้วลองใหม่';
  return '<div class="wrap"><div class="panel result"><h2>ผลควิซ '+L.title+'</h2><div class="bigstars" aria-label="'+Q.stars+' ดาว">'+'★'.repeat(Q.stars)+'<span class="off">'+'★'.repeat(3-Q.stars)+'</span></div>'+
   '<p>ตอบถูก <b>'+n+'/'+total+'</b> ข้อ · '+msg+'</p><div class="rw"><span class="chip">+'+(n*10+(Q.bonus?20:0))+' XP</span><span class="chip">+'+(n*5+(Q.bonus?30:0))+' เหรียญ</span>'+(Q.bonus?'<span class="chip ok">โบนัสเต็มคะแนน</span>':'')+'</div></div>'+
   '<button class="btn block" data-a="quiz" data-id="'+Q.id+'">เล่นอีกครั้ง (สุ่มชุดคำถามใหม่)</button>'+
   '<button class="btn ghost block" data-a="nav" data-v="learn">กลับไปเลือกหมวด</button></div>';
}

const PAGE={group:'learn',views:{quiz:vQuiz,result:vResult},init(){
  const id=hashId()||ls.get('nq_lesson');
  if(!LMAP[id]){location.replace(PAGES.learn);return}
  ls.set('nq_lesson',id);startQuiz(id);
}};
