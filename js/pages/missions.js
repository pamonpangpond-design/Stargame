'use strict';
/* missions */
function vMissions(){
  return '<div class="wrap"><div><h2>ภารกิจการ์ดระดับตำนาน</h2><p class="dim">การ์ดตำนานไม่มีในตู้สุ่ม ต้องทำภารกิจเท่านั้น</p></div><div class="mis">'+
   MISSIONS.map(m=>{
     const cur=Math.min(m.cur(S),m.max),done=cur>=m.max,got=!!S.claimed[m.id],card=CMAP[m.card];
     return '<div class="panel mi"><div class="gem '+(got?'':'lock')+'" aria-hidden="true">'+card.i+'</div><div><h3>'+m.t+'</h3><p class="small dim">'+m.d+'</p><div class="bar"><i style="width:'+Math.round(cur/m.max*100)+'%"></i></div><p class="small dim">'+cur+'/'+m.max+(got?' · ได้การ์ด '+card.n+' แล้ว':'')+'</p></div>'+
     '<div style="grid-column:1/-1">'+(got?'<button class="btn ghost block" disabled>รับแล้ว ✓</button>':done?'<button class="btn pink block" data-a="claim" data-id="'+m.id+'">รับการ์ดตำนาน!</button>':'<button class="btn ghost block" disabled>ยังทำไม่ครบ</button>')+'</div></div>';
   }).join('')+'</div></div>';
}
function claim(id){
  const m=MISSIONS.find(x=>x.id===id);if(!m||S.claimed[id]||m.cur(S)<m.max)return;
  S.claimed[id]=1;S.cards[m.card]=(S.cards[m.card]||0)+1;save();
  openModal(cardModal(CMAP[m.card],'ภารกิจสำเร็จ!',true));
  render();
}

const PAGE={group:'missions',start:'missions',views:{missions:vMissions}};
