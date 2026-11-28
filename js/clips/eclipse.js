'use strict';
/* 3. eclipses */
function drawEclipse(c,t){
  clipBg(c,t);
  const scn=Math.floor((t%16)/8),u=(t%8)/8,al=Math.sin(u*Math.PI),sh=Math.pow(al,3),ly=185;
  glow(c,46,ly,90,CL.sun,.55);sphere(c,46,ly,30,[255,205,60],.2,-.2);
  pill(c,'ดวงอาทิตย์',48,232,14);
  c.save();c.beginPath();c.arc(415,92,36,0,TAU);c.clip();c.fillStyle='#0b0636';c.fillRect(379,56,72,72);
  if(scn===0){
    const mx=290,my=ly-70*(1-al);
    title(c,'สุริยุปราคา');
    poly(c,[[mx,my-9],[398,ly-22],[398,ly+22],[mx,my+9]],'rgba(2,0,14,'+sh*.3+')');
    poly(c,[[mx,my-9],[392,ly-3],[392,ly+3],[mx,my+9]],'rgba(2,0,14,'+sh*.9+')');
    // inset: view from Earth (clip still active)
    glow(c,415,92,32,CL.white,Math.pow(al,10)*.95);
    sphere(c,415,92,24,[255,210,70],0,0);
    disc(c,415+(1-al)*60,92-(1-al)*12,25,'#07031f');
    c.restore();
    c.strokeStyle='#ffd23f';c.lineWidth=2;c.beginPath();c.arc(415,92,36,0,TAU);c.stroke();
    sphere(c,410,ly,20,[44,110,230],-1,0);
    c.fillStyle='rgba(0,0,0,'+sh*.75+')';c.beginPath();c.ellipse(392,ly,4,9,0,0,TAU);c.fill();
    sphere(c,mx,my,9,[200,200,225],-1,0);
    pill(c,'ดวงจันทร์',mx,my+27,14);pill(c,'โลก',410,232,14);pill(c,'มองจากโลก',415,142,13);
  }else{
    const ex=215,mx=380,my=ly-70*(1-al);
    title(c,'จันทรุปราคา');
    moonFace(c,415,92,26,Math.PI);disc(c,415,92,26,'rgba(200,70,40,'+sh*.65+')');
    disc(c,415+(1-al)*52,92,30,'rgba(25,4,18,'+(.6*al)+')');
    c.restore();
    c.strokeStyle='#ffd23f';c.lineWidth=2;c.beginPath();c.arc(415,92,36,0,TAU);c.stroke();
    poly(c,[[222,ly-27],[222,ly+27],[470,ly+16],[470,ly-16]],'rgba(2,0,14,.28)');
    poly(c,[[222,ly-21],[222,ly+21],[440,ly+3],[440,ly-3]],'rgba(2,0,14,.7)');
    sphere(c,ex,ly,22,[44,110,230],-1,0);
    sphere(c,mx,my,9,mix([225,222,240],[200,80,52],sh),-1,0);
    pill(c,'โลก',ex,232,14);pill(c,'เงาของโลก',300,ly-44,13);pill(c,'ดวงจันทร์',mx,my+26,14);pill(c,'มองจากโลก',415,142,13);
  }
}

