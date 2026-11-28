'use strict';
/* cards */
function rollRar(){
  if(S.pity>=9)return Math.random()<.75?'rare':'epic';
  const r=Math.random()*100;return r<55?'common':r<83?'uncommon':r<96?'rare':'epic';
}
function drawOne(){
  const rar=rollRar(),pool=CARDS.filter(c=>c.r===rar),card=pool[Math.floor(Math.random()*pool.length)];
  S.draws++;S.pity=(rar==='rare'||rar==='epic')?0:S.pity+1;
  const dup=!!S.cards[card.id];S.cards[card.id]=(S.cards[card.id]||0)+1;if(dup)S.coins+=RAR[rar].refund;
  return {card,dup};
}
function doDraw(n){
  const cost=n===1?40:180;
  if(S.coins<cost){toast('เหรียญยังไม่พอ ไปเล่นควิซเพิ่มนะ');return}
  S.coins-=cost;const res=[];for(let i=0;i<n;i++)res.push(drawOne());
  save();renderHud();
  if(n===1){const r=res[0];openModal(cardModal(r.card,r.dup?'ได้การ์ดซ้ำ คืนเหรียญ +'+RAR[r.card.r].refund:'การ์ดใหม่!',false))}
  else openModal('<div class="mbox"><h2>ผลการสุ่ม '+n+' ใบ</h2><div class="mgrid">'+res.map((r,i)=>miniCard(r.card,r.dup,i)).join('')+'</div><button class="btn block" data-a="close">เยี่ยม!</button></div>');
  render();
}
function miniCard(c,dup,i){const R=RAR[c.r];return '<div class="gcard '+R.cls+'" style="animation-delay:'+i*.08+'s"><div class="art" aria-hidden="true">'+c.i+'</div><div class="nm">'+c.n+'</div><div class="rt">'+R.n+(dup?' · ซ้ำ':'')+'</div></div>'}
function vCards(){
  const own=Object.keys(S.cards).length;
  const order=['legend','epic','rare','uncommon','common'];
  const secs=order.map(r=>{
    const list=CARDS.filter(c=>c.r===r);
    return '<section><div class="sechead"><h3>'+RAR[r].n+'</h3><span class="small dim">'+list.filter(c=>S.cards[c.id]).length+'/'+list.length+'</span></div><div class="cgrid" style="margin-top:10px">'+
     list.map(c=>{const n=S.cards[c.id]||0;return n?'<button class="gcard '+RAR[r].cls+'" data-a="card" data-id="'+c.id+'" style="font:inherit;color:inherit"><span class="ct">x'+n+'</span><div class="art" aria-hidden="true">'+c.i+'</div><div class="nm">'+c.n+'</div><div class="rt">'+RAR[r].n+'</div></button>'
       :'<div class="gcard lock '+RAR[r].cls+'"><div class="art" aria-hidden="true">'+c.i+'</div><div class="nm">???</div><div class="rt">'+RAR[r].n+'</div></div>'}).join('')+'</div></section>';
  }).join('');
  return '<div class="wrap"><div><h2>สมุดสะสมการ์ด</h2><p class="dim">สะสมแล้ว '+own+' จาก '+CARDS.length+' ใบ</p></div>'+
   '<div class="panel" style="display:flex;flex-direction:column;gap:12px"><div class="draw"><button class="btn aqua" data-a="draw" data-n="1"'+(S.coins<40?' disabled':'')+'>สุ่ม 1 ใบ<br><small>40 เหรียญ</small></button><button class="btn pink" data-a="draw" data-n="5"'+(S.coins<180?' disabled':'')+'>สุ่ม 5 ใบ<br><small>180 เหรียญ</small></button></div>'+
   '<div class="odds"><span class="r-common">ธรรมดา 55%</span><span class="r-uncommon">ไม่ธรรมดา 28%</span><span class="r-rare">หายาก 13%</span><span class="r-epic">อีปิค 4%</span></div>'+
   '<p class="small dim">สุ่มครบทุก 10 ครั้ง รับประกันได้ใบหายากขึ้นไป ได้ใบซ้ำจะได้เหรียญคืนบางส่วน ส่วนการ์ดตำนานต้องปลดล็อคจากภารกิจ</p></div>'+secs+'</div>';
}

const PAGE={group:'cards',start:'cards',views:{cards:vCards}};
