'use strict';
/* 6. galaxy and black hole */
let GAL=null,HII=null;
function mkGal(){
  let s=11;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;GAL=[];HII=[];
  for(let i=0;i<1400;i++){const arm=i%2,r=Math.pow(rnd(),.7)*140+4;GAL.push([r,arm*Math.PI+r/140*4.4+(rnd()-.5)*(.75-.35*r/140),rnd()*1.3+.5,r<30?0:1])}
  for(let i=0;i<36;i++){const r=40+rnd()*100;HII.push([r,(i%2)*Math.PI+r/140*4.4+(rnd()-.5)*.2,rnd()*3+2])}
}
function drawGalaxy(c,t){
  clipBg(c,t);const m=t%20;
  if(m<10){
    if(!GAL)mkGal();
    const cx=240,cy=132;
    blend(c,true);glow(c,cx,cy,90,[255,215,150],.7);glow(c,cx,cy,36,[255,245,220],.8);
    for(const g of GAL){const th=g[1]+t*.22,x=cx+Math.cos(th)*g[0]*1.4,y=cy+Math.sin(th)*g[0]*.52;c.fillStyle=g[3]?'rgba(170,200,255,.8)':'rgba(255,225,160,.9)';c.fillRect(x,y,g[2],g[2])}
    for(const h of HII){const th=h[1]+t*.22;glow(c,cx+Math.cos(th)*h[0]*1.4,cy+Math.sin(th)*h[0]*.52,h[2]*3,CL.pink,.45)}
    blend(c,false);
    title(c,m<5?'กาแล็กซี':'ทางช้างเผือก');
    if(m>=5){const th=95/140*4.4+t*.22,x=cx+Math.cos(th)*95*1.4,y=cy+Math.sin(th)*95*.52;c.strokeStyle='#ffd23f';c.lineWidth=2.5;c.beginPath();c.arc(x,y,6+Math.sin(t*6)*1.5,0,TAU);c.stroke();pill(c,'ระบบสุริยะของเรา',x,y-24,15)}
    pill(c,m<5?'ดาวนับพันล้านดวง ก๊าซ และฝุ่น':'กาแล็กซีรูปก้นหอย',240,242,15);
  }else{
    const cx=240,cy=132,m2=m-10;
    title(c,'หลุมดำ');
    glow(c,cx,cy,95,[255,150,60],.28);
    const far=[],near=[];
    for(let i=0;i<110;i++){const base=(i*.6180339)%1,pr=(base+t*.06)%1,r=135-108*pr,an=i*2.399+t*(.7+34/r),x=cx+Math.cos(an)*r*1.3,y=cy+Math.sin(an)*r*.3,heat=1-pr;(Math.sin(an)<0?far:near).push([x,y,heat,pr])}
    const dr=arr=>arr.forEach(p=>{c.fillStyle=rgba(mix([150,110,255],[255,235,200],p[2]),clamp(Math.min((1-p[3])*3,p[3]*5+.15),0,1));const s=1.2+p[2]*1.8;c.fillRect(p[0]-s/2,p[1]-s/2,s,s)});
    blend(c,true);dr(far);
    c.strokeStyle='rgba(255,170,80,.45)';c.lineWidth=5;c.beginPath();c.arc(cx,cy,34,Math.PI*1.1,Math.PI*1.9);c.stroke();
    c.strokeStyle='rgba(255,170,80,.22)';c.lineWidth=4;c.beginPath();c.arc(cx,cy,32,Math.PI*.2,Math.PI*.8);c.stroke();
    blend(c,false);
    disc(c,cx,cy,22,'#000');c.strokeStyle='rgba(255,220,170,.95)';c.lineWidth=2.5;c.beginPath();c.arc(cx,cy,23,0,TAU);c.stroke();
    blend(c,true);dr(near);
    const u2=(m2%5)/5;
    for(let j=9;j>=0;j--){const uj=Math.max(0,u2-j*.014),r2=125-102*Math.pow(uj,1.1),an=2.2+uj*9,x=cx+Math.cos(an)*r2*1.3,y=cy+Math.sin(an)*r2*.3,sz=(5-j*.4)*(1-u2*.6);if(sz>0){glow(c,x,y,sz*3.2,CL.sun,.8-j*.07)}}
    blend(c,false);
    pill(c,'แสงหนีออกจากหลุมดำไม่ได้',240,242,16);
  }
}

