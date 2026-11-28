'use strict';
/* ---------- HUD ---------- */
function renderHud(){
  if(!S)return;
  const l=LV(S.xp),b=LVBASE(l),n=LVBASE(l+1),p=l>=MAXLV?100:Math.min(100,Math.round((S.xp-b)/(n-b)*100));
  $('#hud').innerHTML=
   '<div class="av" aria-hidden="true">'+esc(ME.av)+'</div>'+
   '<div class="meta"><div class="nm">'+esc(ME.name)+'</div><div class="lv">Lv '+l+' · '+titleOf(l)+'</div><div class="bar lg" role="progressbar" aria-label="XP" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+p+'%"></i><b>'+(l>=MAXLV?'MAX · '+S.xp+' XP':'XP '+(S.xp-b)+' / '+(n-b))+'</b></div></div>'+
   '<div class="coin" aria-label="เหรียญดาว">'+S.coins+'</div>'+
   '<button class="out" data-a="logout">ออก</button>';
}

