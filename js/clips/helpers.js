'use strict';
const CW=480,CH=270;
const rgba=(c,a)=>'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';
const rgb=c=>'rgb('+c[0]+','+c[1]+','+c[2]+')';
const mix=(a,b,t)=>[Math.round(a[0]+(b[0]-a[0])*t),Math.round(a[1]+(b[1]-a[1])*t),Math.round(a[2]+(b[2]-a[2])*t)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const CL={sun:[255,210,63],aqua:[255,255,255],pink:[201,168,255],white:[255,255,255],red:[255,107,74],blue:[74,169,255],violet:[155,107,255],orange:[255,160,60]};
const FONT='"Mitr","Noto Sans Thai Looped",sans-serif';
function glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function disc(c,x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}
function sphere(c,x,y,r,col,lx,ly){
  const g=c.createRadialGradient(x+lx*r*.45,y+ly*r*.45,r*.08,x,y,r*1.05);
  g.addColorStop(0,rgb(mix(col,[255,255,255],.5)));g.addColorStop(.5,rgb(col));g.addColorStop(1,rgb(mix(col,[10,5,40],.75)));
  c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function pill(c,txt,x,y,size,o){
  o=o||{};size=size<=16?size*1.2:size;c.font='500 '+size+'px '+FONT;
  const w=c.measureText(txt).width+size*1.1,h=size*1.6;
  x=clamp(x,w/2+4,CW-w/2-4);y=clamp(y,h/2+2,CH-h/2-2);
  c.fillStyle=o.bg||'rgba(16,8,60,.8)';rr(c,x-w/2,y-h/2,w,h,h/2);c.fill();
  if(o.line){c.strokeStyle=o.line;c.lineWidth=1.5;c.stroke()}
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=o.fg||'#fff8ea';c.fillText(txt,x,y+size*.06);c.textBaseline='alphabetic';
}
function txt(c,s,x,y,size,col,al){c.font='500 '+size+'px '+FONT;c.textAlign=al||'center';c.textBaseline='alphabetic';c.fillStyle=col;c.fillText(s,x,y)}
function title(c,s,x){pill(c,s,x||CW/2,22,18,{bg:'#ffd23f',fg:'#3a2400'})}
function clipBg(c,t){
  const g=c.createLinearGradient(0,0,0,CH);g.addColorStop(0,'#16073f');g.addColorStop(1,'#3a1a9e');c.fillStyle=g;c.fillRect(0,0,CW,CH);
  glow(c,CW*.88,CH*.08,190,[120,70,255],.22);glow(c,CW*.08,CH*.98,170,[255,210,63],.10);
  for(let i=0;i<54;i++){const x=(i*97.31)%CW,y=(i*53.77)%CH,a=.3+.5*Math.abs(Math.sin(t*(.6+(i%5)*.25)+i)),s=i%7===0?1.9:1.1;c.fillStyle='rgba(255,255,255,'+a+')';c.fillRect(x,y,s,s)}
}
function blend(c,on){c.globalCompositeOperation=on?'lighter':'source-over'}
function poly(c,pts,fill){c.fillStyle=fill;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fill()}

