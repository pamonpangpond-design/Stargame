'use strict';
/* ---------- sky background ---------- */
const sky=$('#sky'),sc=sky.getContext('2d');
let SW=0,SH=0,stars=[],shoot=null,nextShoot=3;
const STARC=[[255,210,63],[255,255,255],[201,168,255],[255,236,150]];
function skyInit(){
  const d=Math.min(window.devicePixelRatio||1,2);
  SW=window.innerWidth;SH=window.innerHeight;
  sky.width=Math.round(SW*d);sky.height=Math.round(SH*d);sc.setTransform(d,0,0,d,0,0);
  const n=Math.round(Math.min(120,SW*SH/8000));stars=[];
  for(let i=0;i<n;i++){
    const big=Math.random()<.18;
    stars.push({x:Math.random()*SW,y:Math.random()*SH,r:big?Math.random()*3+3:Math.random()*1.3+.4,
      vy:-(Math.random()*.18+.04),amp:Math.random()*24+6,f:Math.random()*.5+.15,ph:Math.random()*TAU,tw:Math.random()*2+.8,
      col:big?STARC[Math.floor(Math.random()*3)]:STARC[3],big});
  }
}
function sparkle(c,x,y,r,col,a){
  c.fillStyle='rgba('+col[0]+','+col[1]+','+col[2]+','+a+')';
  c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill();
}
let lastT=0;
function skyFrame(ts){
  const t=ts/1000,dt=Math.min(.05,t-lastT);lastT=t;
  sc.clearRect(0,0,SW,SH);
  for(const s of stars){
    if(!REDUCED){s.y+=s.vy*dt*60;if(s.y<-10){s.y=SH+10;s.x=Math.random()*SW}}
    if(s.ox||s.oy){const k=Math.pow(.05,dt);s.ox*=k;s.oy*=k;if(Math.abs(s.ox)+Math.abs(s.oy)<.3)s.ox=s.oy=0}
    const x=s.x+(s.ox||0)+(REDUCED?0:Math.sin(t*s.f+s.ph)*s.amp);
    const a=.45+.55*(.5+.5*Math.sin(t*s.tw+s.ph));
    if(s.big)sparkle(sc,x,s.y+(s.oy||0),s.r,s.col,a);
    else{sc.fillStyle='rgba(255,255,255,'+a*.85+')';sc.beginPath();sc.arc(x,s.y+(s.oy||0),s.r,0,TAU);sc.fill()}
  }
  if(!REDUCED){
    nextShoot-=dt;
    if(nextShoot<=0&&!shoot){shoot={x:SW*(.4+Math.random()*.6),y:Math.random()*SH*.4,p:0};nextShoot=6+Math.random()*6}
    if(shoot){
      shoot.p+=dt/1.1;const px=shoot.x-shoot.p*SW*.45,py=shoot.y+shoot.p*SH*.22;
      const g=sc.createLinearGradient(px,py,px+90,py-45);g.addColorStop(0,'rgba(255,255,255,'+(1-shoot.p)+')');g.addColorStop(1,'rgba(255,255,255,0)');
      sc.strokeStyle=g;sc.lineWidth=2.5;sc.lineCap='round';sc.beginPath();sc.moveTo(px,py);sc.lineTo(px+90,py-45);sc.stroke();
      if(shoot.p>=1)shoot=null;
    }
    requestAnimationFrame(skyFrame);
  }
}
skyInit();
requestAnimationFrame(skyFrame);
let rzT;window.addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(()=>{skyInit();if(REDUCED)requestAnimationFrame(skyFrame)},150)});



/* ---------- interactive sky: tap = comet, hold = Big Bang ---------- */
const fxc=document.createElement('canvas');fxc.setAttribute('aria-hidden','true');
fxc.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none';
sky.after(fxc); /* same layer as the stars: drawn behind cards, HUD and menu */
const fx2=fxc.getContext('2d');
let fxFx=[],fxHold=null,fxRun=false,fxLast=0,fxFlash=0,fxD=1;
const BANGC=[[255,210,63],[255,255,255],[201,168,255],[255,236,150],[170,110,255]];
function fxResize(){fxD=Math.min(window.devicePixelRatio||1,2);fxc.width=Math.round(innerWidth*fxD);fxc.height=Math.round(innerHeight*fxD);fx2.setTransform(fxD,0,0,fxD,0,0)}
fxResize();window.addEventListener('resize',fxResize);
function fxKick(){if(!fxRun){fxRun=true;fxLast=performance.now();requestAnimationFrame(fxFrame)}}
function spark(x,y,n,sp,life){
  for(let i=0;i<n;i++){const a=Math.random()*TAU,v=sp*(.3+Math.random()*.7);
    fxFx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:0,L:life*(.6+Math.random()*.6),c:BANGC[Math.floor(Math.random()*BANGC.length)],r:1+Math.random()*2.2})}
}
function comet(x,y){
  const k=Math.min(220,innerWidth*.45),a=(200+Math.random()*40)*Math.PI/180;
  const dx=Math.cos(a)*k,dy=-Math.sin(a)*k;
  fxFx.push({k:'c',sx:x-dx,sy:y-dy,ex:x+dx,ey:y+dy,l:0,L:.95});
  spark(x,y,10,120,.7);fxKick();
}
function bang(x,y){
  fxHold=null;
  fxFx.push({k:'ring',x,y,l:0,L:1.5});fxFx.push({k:'ring',x,y,l:0,L:2.1,w:2});
  spark(x,y,110,Math.max(innerWidth,innerHeight)*.75,1.9);
  fxFlash=1;
  for(const s of stars){const dx=s.x-x,dy=s.y-y,d=Math.hypot(dx,dy)||1;const f=Math.min(220,9000/d);s.ox=(s.ox||0)+dx/d*f;s.oy=(s.oy||0)+dy/d*f}
  try{navigator.vibrate&&navigator.vibrate([30,40,90])}catch(e){}
  fxKick();
}
function fxFrame(now){
  const dt=Math.min(.05,(now-fxLast)/1000);fxLast=now;
  const c=fx2,W=innerWidth,H=innerHeight;c.clearRect(0,0,W,H);
  c.globalCompositeOperation='lighter';
  // growing orb
  if(fxHold&&fxHold.on){
    const h=fxHold;h.t+=dt;
    if(h.fizz){h.f+=dt/.3;if(h.f>=1)fxHold=null}
    else if(h.t>=h.T){bang(h.x,h.y)}
    if(fxHold){
      const q=Math.min(1,h.t/h.T),max=Math.min(W,H)*.34;
      let r=(6+q*q*max)*(h.fizz?Math.max(0,1-h.f):1);
      const jx=q>.6?(Math.random()-.5)*q*5:0,jy=q>.6?(Math.random()-.5)*q*5:0,x=h.x+jx,y=h.y+jy;
      const pul=1+Math.sin(h.t*14)*.05*q;r*=pul;
      // inward particles
      if(!h.fizz&&Math.random()<.9)for(let i=0;i<2;i++){const a=Math.random()*TAU,d=r*2.4+30+Math.random()*60;fxFx.push({k:'in',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,tx:x,ty:y,l:0,L:.5,c:BANGC[Math.floor(Math.random()*BANGC.length)]})}
      const g=c.createRadialGradient(x,y,0,x,y,r*2.2);
      g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.28,'rgba(255,236,150,.95)');g.addColorStop(.5,'rgba(255,210,63,.55)');g.addColorStop(.75,'rgba(170,110,255,.28)');g.addColorStop(1,'rgba(120,60,255,0)');
      c.fillStyle=g;c.beginPath();c.arc(x,y,r*2.2,0,TAU);c.fill();
    }
  }
  for(let i=fxFx.length-1;i>=0;i--){
    const e=fxFx[i];e.l+=dt;const p=e.l/e.L;
    if(p>=1){fxFx.splice(i,1);continue}
    if(e.k==='p'){
      const dr=Math.pow(.08,dt);e.vx*=dr;e.vy*=dr;e.x+=e.vx*dt;e.y+=e.vy*dt;
      const a=(1-p)*(1-p);c.fillStyle='rgba('+e.c[0]+','+e.c[1]+','+e.c[2]+','+a+')';c.beginPath();c.arc(e.x,e.y,e.r*(1+(1-p)),0,TAU);c.fill();
    }else if(e.k==='in'){
      const q=p*p;const x=e.x+(e.tx-e.x)*q,y=e.y+(e.ty-e.y)*q;
      c.fillStyle='rgba('+e.c[0]+','+e.c[1]+','+e.c[2]+','+(.8*(1-p))+')';c.beginPath();c.arc(x,y,1.6,0,TAU);c.fill();
    }else if(e.k==='ring'){
      const R=Math.max(W,H)*1.15*(1-Math.pow(1-p,3)),a=(1-p)*.8;
      c.strokeStyle='rgba(255,236,150,'+a+')';c.lineWidth=(e.w?3:7)*(1-p)+1;c.beginPath();c.arc(e.x,e.y,R,0,TAU);c.stroke();
    }else if(e.k==='c'){
      const q=1-Math.pow(1-p,2),x=e.sx+(e.ex-e.sx)*q,y=e.sy+(e.ey-e.sy)*q;
      const ang=Math.atan2(e.ey-e.sy,e.ex-e.sx),len=130*(1-p*.5),tx=x-Math.cos(ang)*len,ty=y-Math.sin(ang)*len;
      const fade=p<.12?p/.12:(p>.75?(1-p)/.25:1);
      const g=c.createLinearGradient(x,y,tx,ty);g.addColorStop(0,'rgba(255,255,255,'+fade+')');g.addColorStop(.35,'rgba(255,210,63,'+fade*.65+')');g.addColorStop(1,'rgba(170,110,255,0)');
      c.strokeStyle=g;c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(tx,ty);c.stroke();
      const hg=c.createRadialGradient(x,y,0,x,y,16);hg.addColorStop(0,'rgba(255,255,255,'+fade+')');hg.addColorStop(.4,'rgba(255,236,150,'+fade*.6+')');hg.addColorStop(1,'rgba(255,210,63,0)');
      c.fillStyle=hg;c.beginPath();c.arc(x,y,16,0,TAU);c.fill();
      if(Math.random()<.8)fxFx.push({k:'p',x:x+(Math.random()-.5)*6,y:y+(Math.random()-.5)*6,vx:(Math.random()-.5)*30,vy:(Math.random()-.5)*30+14,l:0,L:.5,c:BANGC[Math.floor(Math.random()*4)],r:1+Math.random()});
    }
  }
  c.globalCompositeOperation='source-over';
  if(fxFlash>0){c.fillStyle='rgba(255,250,225,'+Math.min(1,fxFlash)*.85+')';c.fillRect(0,0,W,H);fxFlash-=dt*1.7}
  if(fxFx.length||(fxHold&&fxHold.on)||fxFlash>0)requestAnimationFrame(fxFrame);
  else{fxRun=false;c.clearRect(0,0,W,H)}
}
(function(){
  const SKIP='button,a,input,select,textarea,label,summary,video,details,.panel,.hud,#nav,.qbox,.opt,.cat,.gcard,.fb,.facts li,.opts,.clipbox,#modal,#toasts,.tabs,.dtab';
  let st=null,tm=0;
  function okTarget(e){
    if(e.button>0||e.isPrimary===false)return false;
    const m=document.getElementById('modal');if(m&&!m.hidden)return false;
    return !(e.target.closest&&e.target.closest(SKIP));
  }
  document.addEventListener('pointerdown',e=>{
    if(!okTarget(e))return;
    st={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId};
    clearTimeout(tm);
    tm=setTimeout(()=>{if(!st)return;fxHold={x:st.x,y:st.y,t:0,T:2.6,on:true,fizz:false,f:0};st.held=true;try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}fxKick()},260);
  },{passive:true});
  document.addEventListener('pointermove',e=>{
    if(!st||e.pointerId!==st.id)return;
    if(!st.held&&Math.hypot(e.clientX-st.x,e.clientY-st.y)>12){clearTimeout(tm);st=null}
    else if(st.held&&fxHold){fxHold.x=e.clientX;fxHold.y=e.clientY}
  },{passive:true});
  function up(e){
    if(!st||e.pointerId!==st.id)return;
    clearTimeout(tm);
    if(st.held){if(fxHold&&!fxHold.fizz){fxHold.fizz=true;fxHold.f=0}}
    else if(e.type==='pointerup')comet(st.x,st.y);
    st=null;
  }
  document.addEventListener('pointerup',up,{passive:true});
  document.addEventListener('pointercancel',e=>{if(st&&st.held&&fxHold)fxHold.fizz=true;clearTimeout(tm);st=null},{passive:true});
  document.addEventListener('contextmenu',e=>{if(st&&st.held)e.preventDefault()});
  // one-time hint
  setTimeout(()=>{try{const g=document.getElementById('game');if(g&&!g.hidden&&typeof toast==='function'&&!localStorage.getItem('nq_skyhint')){localStorage.setItem('nq_skyhint','1');toast('✨ แตะพื้นหลังให้ดาวหางพุ่งผ่าน · กดค้างสร้างบิ๊กแบง!')}}catch(e){}},2500);
})();
