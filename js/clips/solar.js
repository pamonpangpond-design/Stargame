'use strict';
/* 1. solar system */
const PL=[
 {n:'ดาวพุธ',r:24,s:2.6,c:[185,167,154]},{n:'ดาวศุกร์',r:36,s:4,c:[243,194,107]},{n:'โลก',r:48,s:4.4,c:[74,169,255]},{n:'ดาวอังคาร',r:60,s:3.4,c:[255,107,74]},
 {n:'ดาวพฤหัสบดี',r:80,s:9,c:[224,169,109]},{n:'ดาวเสาร์',r:98,s:7.5,c:[241,209,138],ring:1},{n:'ดาวยูเรนัส',r:112,s:5,c:[142,230,240]},{n:'ดาวเนปจูน',r:125,s:5,c:[92,123,255]}
];
function drawSolar(c,t){
  clipBg(c,t);title(c,'ระบบสุริยะ',380);
  const cx=140,cy=135,k=Math.floor((t%18)/6);
  PL.forEach((p,i)=>{const hi=(k===1&&i<4)||(k===2&&(i===4||i===5));c.strokeStyle=hi?'rgba(255,210,63,.6)':'rgba(200,190,255,.16)';c.lineWidth=hi?1.6:1;c.beginPath();c.arc(cx,cy,p.r,0,TAU);c.stroke()});
  glow(c,cx,cy,k===0?56:44,CL.sun,.85);
  c.save();c.translate(cx,cy);c.rotate(t*.3);c.strokeStyle='rgba(255,210,63,.65)';c.lineWidth=2;c.lineCap='round';
  for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(15,0);c.lineTo(20+Math.sin(t*3+i)*3,0);c.stroke()}
  c.restore();sphere(c,cx,cy,13,[255,205,60],-.3,-.3);
  PL.forEach((p,i)=>{
    const a=i*.9+t*1.5*Math.pow(24/p.r,1.5),x=cx+Math.cos(a)*p.r,y=cy+Math.sin(a)*p.r;
    for(let j=0;j<10;j++){c.strokeStyle=rgba(p.c,.45*(1-j/10));c.lineWidth=Math.max(1.4,p.s*.5);c.beginPath();c.arc(cx,cy,p.r,a-(j+1)*.07,a-j*.07);c.stroke()}
    if(p.ring){c.strokeStyle='rgba(241,209,138,.85)';c.lineWidth=2;c.beginPath();c.ellipse(x,y,p.s*1.9,p.s*.55,-.35,0,TAU);c.stroke()}
    sphere(c,x,y,p.s,p.c,(cx-x)/p.r,(cy-y)/p.r);
    if(p.ring){c.strokeStyle='rgba(255,235,170,.95)';c.lineWidth=2;c.beginPath();c.ellipse(x,y,p.s*1.9,p.s*.55,-.35,0,Math.PI);c.stroke()}
    if((k===1&&i<4)||(k===2&&(i===4||i===5))){c.strokeStyle='#ffd23f';c.lineWidth=1.8;c.beginPath();c.arc(x,y,p.s+4+Math.sin(t*6)*1.2,0,TAU);c.stroke()}
  });
  const hiRows=k===0?[0]:k===1?[1,2,3,4]:[5,6];
  const names=[{n:'ดวงอาทิตย์',c:CL.sun}].concat(PL.map(p=>({n:p.n,c:p.c})));
  names.forEach((r,i)=>{
    const y=54+i*24,hi=hiRows.indexOf(i)>=0;
    if(hi){c.fillStyle='rgba(255,210,63,.2)';rr(c,288,y-11,186,22,11);c.fill();c.strokeStyle='#ffd23f';c.lineWidth=1.5;c.stroke()}
    disc(c,302,y,6,rgb(r.c));
    txt(c,r.n,316,y+6,hi?17:16,hi?'#fff8ea':'#cfc5fa','left');
    const note=(k===0&&i===0)?'ศูนย์กลาง':(k===1&&hi)?'ดาวหิน':(k===2&&i===5)?'ใหญ่สุด':(k===2&&i===6)?'มีวงแหวน':'';
    if(note)txt(c,note,468,y+5,13,'#ffd23f','right');
  });
}

