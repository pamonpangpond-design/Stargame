'use strict';
/* 2. moon phases */
const PH=['เดือนดับ','ข้างขึ้นเสี้ยว','ข้างขึ้นครึ่งดวง','ข้างขึ้นค่อนดวง','เดือนเพ็ญ','ข้างแรมค่อนดวง','ข้างแรมครึ่งดวง','ข้างแรมเสี้ยว'];
function moonFace(c,x,y,r,phi){
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
  const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'#fff6d6');g.addColorStop(1,'#d9cfae');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  c.fillStyle='rgba(140,135,165,.5)';
  [[-.3,-.25,.26],[.28,-.08,.2],[-.05,.38,.18],[.4,.38,.13],[-.45,.15,.12]].forEach(m=>{c.beginPath();c.arc(x+m[0]*r,y+m[1]*r,m[2]*r,0,TAU);c.fill()});
  c.restore();
  c.save();c.translate(x,y);if(phi>Math.PI)c.scale(-1,1);
  const cs=Math.cos(phi);
  c.fillStyle='rgba(14,8,56,.9)';c.beginPath();c.arc(0,0,r+.6,0,TAU);
  c.moveTo(0,-r);c.arc(0,0,r,-Math.PI/2,Math.PI/2,false);c.ellipse(0,0,Math.abs(cs)*r,r,0,Math.PI/2,-Math.PI/2,cs>0);c.closePath();
  c.fill('evenodd');c.restore();
  c.strokeStyle='rgba(255,246,214,.3)';c.lineWidth=1;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
}
function drawMoon(c,t){
  clipBg(c,t);title(c,'ข้างขึ้นข้างแรม');
  const ex=150,ey=150,R=70,phi=(t*.5)%TAU;
  c.strokeStyle='rgba(255,210,63,.75)';c.lineWidth=3;c.lineCap='round';
  [110,150,190].forEach(y=>{c.beginPath();c.moveTo(10,y);c.lineTo(46,y);c.moveTo(46,y);c.lineTo(39,y-6);c.moveTo(46,y);c.lineTo(39,y+6);c.stroke()});
  pill(c,'แสงอาทิตย์',52,236,14);
  c.strokeStyle='rgba(200,190,255,.3)';c.lineWidth=1.2;c.setLineDash([4,5]);c.beginPath();c.arc(ex,ey,R,0,TAU);c.stroke();
  const mx=ex-R*Math.cos(phi),my=ey-R*Math.sin(phi);
  c.beginPath();c.moveTo(ex,ey);c.lineTo(mx,my);c.strokeStyle='rgba(255,255,255,.25)';c.stroke();c.setLineDash([]);
  glow(c,ex,ey,34,[80,150,255],.35);sphere(c,ex,ey,18,[50,115,230],-1,0);
  pill(c,'โลก',ex,ey+36,14);
  disc(c,mx,my,10,'#2b2f5c');
  c.save();c.beginPath();c.rect(mx-11,my-11,11,22);c.clip();sphere(c,mx,my,10,[246,238,205],-1,0);c.restore();
  pill(c,'ภาพที่เห็นจากโลก',372,52,14);
  glow(c,372,118,70,[255,240,200],.12*(.5-.5*Math.cos(phi)+.2));
  moonFace(c,372,118,50,phi);
  const idx=Math.floor(((phi+TAU/16)%TAU)/(TAU/8));
  pill(c,PH[idx],372,190,18,{bg:'#ffd23f',fg:'#3a2400'});
  for(let i=0;i<8;i++){const x=284+i*26;moonFace(c,x,236,10,i*TAU/8);if(i===idx){c.strokeStyle='#ffd23f';c.lineWidth=2.2;c.beginPath();c.arc(x,236,13.5,0,TAU);c.stroke()}}
}

