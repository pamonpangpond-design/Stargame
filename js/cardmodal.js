'use strict';
/* shared: card reveal modal (used by cards + missions pages) */
function cardModal(c,head,legend){
  const R=RAR[c.r];
  const face='<div class="big '+R.cls+'"><div class="art" aria-hidden="true">'+c.i+'</div><div class="nm">'+c.n+'</div><div class="rt">'+R.n+'</div></div>';
  if(legend&&c.r==='legend'){
    let ps='';for(let i=0;i<20;i++)ps+='<i class="lg-p" aria-hidden="true" style="--a:'+(i*18)+'deg;--d:'+(120+(i%3)*45)+'px;animation-delay:'+(1.3+(i%4)*.03)+'s">'+(i%2?'✦':'★')+'</i>';
    return '<div class="mbox lg"><div class="lg-flash" aria-hidden="true"></div><div class="lg-head">'+head+'</div>'+
     '<div class="lg-stage"><div class="lg-glow" aria-hidden="true"></div><div class="lg-rays" aria-hidden="true"></div>'+ps+
     '<div class="lg-card"><div class="face bk" aria-hidden="true">✦</div><div class="face front">'+face+'</div></div></div>'+
     '<h2 class="lg-title">✨ การ์ดระดับตำนาน! ✨</h2><p class="lg-late">'+c.f+'</p><button class="btn block lg-late" data-a="close">เก็บเข้าสมุด</button></div>';
  }
  return '<div class="mbox"><h2>'+head+'</h2>'+face+'<p>'+c.f+'</p><button class="btn block" data-a="close">เก็บเข้าสมุด</button></div>';
}
