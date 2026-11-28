'use strict';
/* board */
function rowHtml(rank,av,name,lv,xp,me,extra){
  const medal=rank===1?'🥇':rank===2?'🥈':rank===3?'🥉':rank;
  return '<div class="row'+(me?' me':'')+'"><div class="rk">'+medal+'</div><div class="a" aria-hidden="true">'+esc(av||'🧑‍🚀')+'</div><div class="n"><b>'+esc(name)+'</b><span class="small dim">Lv '+lv+(extra||'')+'</span></div><div class="x">'+xp+' XP</div></div>';
}
function vBoard(){
  const tabs=[['local','ในเครื่องนี้'],['online','ออนไลน์'],['duel','ผลดวล']];
  let body='';
  if(boardTab==='local'){
    const list=Object.values(USERS).map(u=>({name:u.name,av:u.av,xp:(u.s&&u.s.xp)||0,cards:Object.keys((u.s&&u.s.cards)||{}).length,dr:Math.min((u.s&&u.s.drank)||0,DRANKS.length-1)})).sort((a,b)=>b.xp-a.xp);
    body='<div class="rows">'+list.map((u,i)=>rowHtml(i+1,u.av,u.name,LV(u.xp),u.xp,u.name===ME.name,' · การ์ด '+u.cards+' · '+DRANKS[u.dr||0].e+DRANKS[u.dr||0].n)).join('')+'</div>'+
     (list.length<2?'<p class="small dim">ชวนเพื่อนสมัครชื่อผู้เล่นบนเครื่องนี้ แล้วมาแข่งกันได้เลย</p>':'');
  }else if(boardTab==='online'){
    if(onlineState==='loading')body='<div class="panel">กำลังเชื่อมต่อ...</div>';
    else if(onlineState==='none')body='<div class="panel"><p>ตอนนี้ยังใช้อันดับออนไลน์ไม่ได้ ต้องเปิดเกมผ่านบัญชี Claude ที่ได้รับสิทธิ์ใช้งานร่วมกัน</p><p class="small dim" style="margin-top:6px">ระหว่างนี้ใช้อันดับในเครื่องและโหมดดวลได้ตามปกติ</p></div>';
    else if(onlineState==='error')body='<div class="panel">เชื่อมต่ออันดับออนไลน์ไม่สำเร็จ ลองใหม่อีกครั้งภายหลังนะ</div>';
    else{
      const rows=(onlineRows||[]).filter(r=>r&&r.name);
      body=rows.length?'<div class="rows">'+rows.map((r,i)=>rowHtml(i+1,r.av,r.name,r.lv||LV(r.xp||0),r.xp||0,r.name===ME.name,' · การ์ด '+(r.cards||0)+(r.dr!=null&&DRANKS[r.dr]?' · '+DRANKS[r.dr].e+DRANKS[r.dr].n:''))).join('')+'</div>':'<div class="panel">ยังไม่มีใครบนอันดับออนไลน์ เล่นต่อเพื่อขึ้นอันดับแรก</div>';
    }
  }else{
    const g={};S.duels.forEach(d=>{const k=d.opp.toLowerCase();g[k]=g[k]||{n:d.opp,w:0,l:0,d:0};g[k][d.res]++});
    const list=Object.values(g).sort((a,b)=>b.w-a.w);
    body=list.length?'<div class="rows">'+list.map(x=>'<div class="row duel"><div class="n"><b>กับ '+esc(x.n)+'</b></div><div class="x">'+x.w+' ชนะ</div><div class="small dim">'+x.l+' แพ้ · '+x.d+' เสมอ</div></div>').join('')+'</div>':'<div class="panel">ยังไม่มีผลดวล ไปท้าเพื่อนที่หน้าดวลได้เลย</div>';
  }
  const rk='<details class="panel ranks"><summary>🎖️ ยศทั้งหมด (Lv 1–'+MAXLV+')</summary><div class="rkl">'+RANKS.map((r,i)=>{const nx=RANKS[i+1],to=nx?nx[0]-1:MAXLV;return '<div><b>Lv '+r[0]+(to>r[0]?'–'+to:'')+'</b><span>'+r[1]+'</span><small>'+LVBASE(r[0])+' XP</small></div>'}).join('')+'</div></details>';
  return '<div class="wrap"><h2>กระดานอันดับ</h2>'+rk+'<div class="dtab" role="tablist">'+tabs.map(t=>'<button role="tab" data-a="btab" data-t="'+t[0]+'" aria-selected="'+(boardTab===t[0])+'">'+t[1]+'</button>').join('')+'</div>'+body+'</div>';
}

const PAGE={group:'board',start:'board',views:{board:vBoard}};
