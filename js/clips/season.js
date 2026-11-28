'use strict';
/* 4. day, night, seasons */
const SEAS=['ร้อน','ใบไม้ร่วง','หนาว','ใบไม้ผลิ'];
function drawSeason(c,t){
  clipBg(c,t);title(c,'แกนโลกเอียง เกิดฤดูกาล');
  const cx=240,cy=118,rx=170,ry=52,a=Math.PI-t*.42,tl=23.5*Math.PI/180;
  c.strokeStyle='rgba(200,190,255,.3)';c.lineWidth=1.5;c.setLineDash([4,6]);c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.stroke();c.setLineDash([]);
  const ex=cx+rx*Math.cos(a),ey=cy+ry*Math.sin(a),dep=Math.sin(a),r=19+dep*4;
  const sunDraw=()=>{glow(c,cx,cy,66,CL.sun,.8);sphere(c,cx,cy,22,[255,205,60],-.2,-.2)};
  const earthDraw=()=>{
    const sa=Math.atan2(cy-ey,cx-ex),lx=Math.cos(sa),ly=Math.sin(sa);
    c.strokeStyle='rgba(255,248,234,.9)';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(ex-Math.sin(tl)*(r+14),ey+Math.cos(tl)*(r+14));c.lineTo(ex+Math.sin(tl)*(r+14),ey-Math.cos(tl)*(r+14));c.stroke();
    sphere(c,ex,ey,r,[60,140,240],lx,ly);
    c.save();c.beginPath();c.arc(ex,ey,r+.5,sa+Math.PI/2,sa+Math.PI*1.5);c.closePath();c.fillStyle='rgba(8,10,50,.72)';c.fill();c.restore();
    disc(c,ex+Math.sin(tl)*(r+14),ey-Math.cos(tl)*(r+14),3.5,'#ff6fa6');
    const sp=t*2.2;
    if(Math.cos(sp)>0){const px=r*.8*Math.sin(sp),day=px*lx+4*ly>0;c.fillStyle=day?'#ffd23f':'rgba(255,255,255,.35)';c.beginPath();c.arc(ex+px,ey+4,3.2,0,TAU);c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;c.stroke()}
  };
  if(dep<0){earthDraw();sunDraw()}else{sunDraw();earthDraw()}
  pill(c,'โลก',ex+(ex>cx+90?-1:1)*(r+28),ey,13);
  const q=((a%TAU)+TAU)%TAU,cen=[Math.PI,Math.PI/2,0,Math.PI*1.5];let si=0,best=9;
  cen.forEach((cn,i)=>{let d=Math.abs(q-cn);d=Math.min(d,TAU-d);if(d<best){best=d;si=i}});
  txt(c,'ฤดูของซีกโลกเหนือ',240,213,14,'#cfc5fa');
  SEAS.forEach((s,i)=>pill(c,s,72+i*112,238,16,i===si?{bg:'#ffd23f',fg:'#3a2400'}:{bg:'rgba(255,255,255,.1)',fg:'#cfc5fa'}));
}

