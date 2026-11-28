'use strict';
/* 7. comets and meteors */
function drawMeteor(c,t,u){
  clipBg(c,t);title(c,'ดาวตก');
  const ex=240,ey=420,R=215;
  const g=c.createRadialGradient(ex,ey,R-6,ex,ey,R+70);g.addColorStop(0,'rgba(110,190,255,.75)');g.addColorStop(.25,'rgba(80,140,255,.25)');g.addColorStop(1,'rgba(80,140,255,0)');
  c.fillStyle=g;c.beginPath();c.arc(ex,ey,R+70,0,TAU);c.fill();
  const g2=c.createRadialGradient(ex-60,ey-120,20,ex,ey,R);g2.addColorStop(0,'#2f7fe0');g2.addColorStop(1,'#0c1f66');c.fillStyle=g2;c.beginPath();c.arc(ex,ey,R,0,TAU);c.fill();
  const rock=(x0,y0,x1,y1,p,size,fade)=>{
    const x=x0+(x1-x0)*p,y=y0+(y1-y0)*p,dx=x1-x0,dy=y1-y0,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,len=60*(1-.4*fade);
    const heat=mix([255,255,255],[255,140,50],clamp(p*1.4,0,1)),al=1-fade;
    blend(c,true);
    const gr=c.createLinearGradient(x,y,x-ux*len,y-uy*len);gr.addColorStop(0,rgba(heat,.9*al));gr.addColorStop(1,rgba(heat,0));
    c.strokeStyle=gr;c.lineWidth=size*1.4;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x-ux*len,y-uy*len);c.stroke();
    glow(c,x,y,size*4,heat,.85*al);blend(c,false);disc(c,x,y,size*(1-.5*fade),'rgba(255,250,235,'+al+')');
    return [x,y];
  };
  if(u<.52){const p=clamp(u/.5,0,1),h=rock(70,30,170,128,p,3.2,Math.pow(p,3));if(p<.97)pill(c,'ดาวตก',h[0]-8,h[1]-26,15)}
  if(u>=.28){
    const p=clamp((u-.28)/.55,0,1),lx=292,ly=211;
    if(p<1)rock(245,10,lx,ly,p,3.2,0);
    else{const f=clamp((u-.83)/.17,0,1);blend(c,true);glow(c,lx,ly,40*(1-f)+12,[255,190,110],.9*(1-f)+.2);blend(c,false);disc(c,lx,ly,3,'#fff0d0');pill(c,'อุกกาบาต',lx,ly-32,15,{bg:'#ffd23f',fg:'#3a2400'})}
  }
  pill(c,u<.5?'เศษหินเล็กๆ ลุกไหม้ในบรรยากาศ':'ชิ้นที่เหลือตกถึงพื้นเป็นอุกกาบาต',240,250,14);
}
function drawComet(c,t){
  const m=t%18;
  if(m>=12){drawMeteor(c,t,(m-12)/6);return}
  clipBg(c,t);title(c,'ดาวหาง');
  const sx=300,sy=135,a=140,e=.8,b=a*Math.sqrt(1-e*e),M=(m-9)*.5;let E=M;for(let i=0;i<6;i++)E=M+e*Math.sin(E);
  const dx=a*(Math.cos(E)-e),dy=b*Math.sin(E),x=sx+dx,y=sy+dy,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d;
  c.strokeStyle='rgba(200,190,255,.25)';c.lineWidth=1.2;c.setLineDash([4,5]);c.beginPath();c.ellipse(sx-a*e,sy,a,b,0,0,TAU);c.stroke();c.setLineDash([]);
  glow(c,sx,sy,56,CL.sun,.85);
  c.save();c.translate(sx,sy);c.rotate(t*.3);c.strokeStyle='rgba(255,210,63,.65)';c.lineWidth=2;c.lineCap='round';
  for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(15,0);c.lineTo(20+Math.sin(t*3+i)*3,0);c.stroke()}
  c.restore();sphere(c,sx,sy,13,[255,205,60],-.3,-.3);
  const L=Math.min(130,Math.max(0,(240-d)*.9));
  if(m>=6&&L>4){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.2;c.setLineDash([3,5]);c.beginPath();c.moveTo(sx,sy);c.lineTo(x+ux*L,y+uy*L);c.stroke();c.setLineDash([])}
  blend(c,true);
  for(let i=0;i<50;i++){
    const s=i/50,jit=Math.sin(i*13.1+t*5);
    glow(c,x+ux*s*L-uy*jit*3*s,y+uy*s*L+ux*jit*3*s,1.5+(1-s)*4,[120,220,255],(1-s)*.55);
    glow(c,x+ux*s*L*.95-uy*(s*s*L*.25+jit*2),y+uy*s*L*.95+ux*(s*s*L*.25+jit*2),2+(1-s)*5,[255,215,150],(1-s)*.45);
  }
  glow(c,x,y,20,CL.white,.9);blend(c,false);disc(c,x,y,4.2,'#fff');
  if(d>70)pill(c,'ดาวหาง',x,y-24,15);
  if(m>=6&&L>20)pill(c,'หางชี้ออกจากดวงอาทิตย์',240,240,14,{bg:'#ffd23f',fg:'#3a2400'});
  else pill(c,'ดวงอาทิตย์',sx,sy+36,14);
  if(m<6&&d>195)pill(c,'ไกลดวงอาทิตย์ ยังไม่มีหาง',240,248,14);
}

