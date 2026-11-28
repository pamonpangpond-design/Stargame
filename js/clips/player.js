'use strict';
const CLIPS={solar:drawSolar,moon:drawMoon,eclipse:drawEclipse,season:drawSeason,star:drawStar,galaxy:drawGalaxy,comet:drawComet};
const CLIPP={solar:18,moon:18,eclipse:16,season:18,star:24,galaxy:20,comet:18};

let clip=null;
function capIndex(L,t){
  if(L.capAt)return L.capAt(t);
  const P=CLIPP[L.id],n=L.caps.length;return Math.min(n-1,Math.floor((t%P)/(P/n)));
}
function startClip(L){
  stopClip();
  const cv=$('#clip');if(!cv)return;
  const d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.round(CW*d);cv.height=Math.round(CH*d);
  const c=cv.getContext('2d');c.setTransform(cv.width/CW,0,0,cv.height/CH,0,0);
  clip={L,c,t:0,play:!REDUCED,raf:0,last:0,ci:-1};
  const sub=$('#clipsub'),btn=$('#clipbtn');
  const frame=ts=>{
    if(!clip)return;
    const k=clip;
    if(k.play){const dt=k.last?Math.min(.06,(ts-k.last)/1000):0;k.t+=dt}
    k.last=ts;
    c.setTransform(cv.width/CW,0,0,cv.height/CH,0,0);
    CLIPS[k.L.id](k.c,k.t);
    const ci=capIndex(k.L,k.t);
    if(ci!==k.ci){k.ci=ci;sub.textContent=k.L.caps[ci]}
    k.raf=requestAnimationFrame(frame);
  };
  btn.textContent=clip.play?'⏸ หยุด':'▶ เล่น';
  clip.raf=requestAnimationFrame(frame);
}
function stopClip(){if(clip){cancelAnimationFrame(clip.raf);clip=null}}
function toggleClip(){if(!clip)return;clip.play=!clip.play;clip.last=0;$('#clipbtn').textContent=clip.play?'⏸ หยุด':'▶ เล่น'}
function replayClip(){if(!clip)return;clip.t=0;clip.last=0;if(!clip.play){clip.play=true;$('#clipbtn').textContent='⏸ หยุด'}}
