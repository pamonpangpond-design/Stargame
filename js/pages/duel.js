'use strict';
/* duel */
function stopTimer(){if(timerId){clearInterval(timerId);timerId=null}}
function rankPanel(){
  const t=S.drank||0,R=DRANKS[t],nx=DRANKS[t+1],w=S.dw||0,max=!nx,p=max?100:Math.round(w/R.need*100);
  return '<div class="panel rankp"><div class="rk-top"><div class="rk-ic" aria-hidden="true">'+R.e+'</div><div><p class="small dim">ยศดวลของคุณ</p><h3>'+R.n+'</h3></div></div>'+
   '<div class="bar lg" role="progressbar" aria-valuenow="'+p+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+p+'%"></i><b>'+(max?'ยศสูงสุดแล้ว!':'ชนะ '+w+' / '+R.need+' รอบ')+'</b></div>'+
   '<p class="small dim">'+(max?'คุณคือแก่นกลางจักรวาล หลุมดำใจกลางจักรวาล':'ชนะอีก '+(R.need-w)+' รอบ เพื่อเป็น '+nx.e+' '+nx.n)+'</p>'+
   '<details class="rk-ladder"><summary>ดูบันไดยศทั้งหมด</summary><ol>'+DRANKS.map((r,i)=>'<li class="'+(i<t?'done':i===t?'now':'')+'"><span>'+r.e+'</span><b>'+r.n+'</b><small>'+(r.need?'ชนะ '+r.need+' รอบ → '+DRANKS[i+1].n:'ยศสูงสุด')+'</small></li>').join('')+'</ol><p class="small dim">นับเฉพาะชนะ แพ้หรือเสมอไม่ทำให้ยศลด</p></details></div>';
}
function vDuel(){
  const hist=S.duels.slice(0,3);
  return '<div class="wrap"><div><h2>ดวลกับเพื่อน</h2><p class="dim">เล่นเครื่องเดียวกัน ผลัดกันตอบคนละ 5 ข้อ ข้อละ 12 วินาที</p></div>'+rankPanel()+
   '<div class="panel form"><label class="f" for="duel-name">ชื่อเพื่อนที่จะดวลด้วย<input id="duel-name" type="text" maxlength="14" placeholder="พิมพ์ชื่อเพื่อน" autocomplete="off"></label>'+
   '<button class="btn block" data-a="duel-start">เริ่มดวล (เครื่องเดียวกัน)</button><p class="small dim">ชนะได้ +50 เหรียญ +40 XP และนับเป็นภารกิจนักดวลจักรวาล</p></div>'+
   '<button class="btn pink block" data-oa="lobby">🌐 ดวลออนไลน์ข้ามเครื่อง</button>'+(hist.length?'<div><h3>ดวลล่าสุด</h3><div class="rows" style="margin-top:10px">'+hist.map(h=>'<div class="row duel"><div class="n"><b>กับ '+esc(h.opp)+'</b></div><div class="x">'+h.my+' - '+h.th+'</div><div>'+(h.res==='w'?'ชนะ':h.res==='l'?'แพ้':'เสมอ')+'</div></div>').join('')+'</div></div>':'')+'</div>';
}
function startDuel(){
  const name=($('#duel-name').value||'').trim().slice(0,14);
  if(!name){toast('ใส่ชื่อเพื่อนก่อนนะ');return}
  const all=[];LESSONS.forEach(l=>l.quiz.forEach(q=>all.push(prep(q,l.id))));
  D={opp:name,qs:shuffle(all).slice(0,10),i:0,sc:[0,0],ans:false,pick:-1,ms:12000};
  go('duelplay');
}
function vDuelPlay(){
  const p=D.i%2,cur=D.qs[D.i],who=p===0?ME.name:D.opp,last=D.i>=D.qs.length-1;
  const opts=cur.order.map((idx,k)=>{
    let cls='opt';if(D.ans){if(idx===cur.a)cls+=' ok';else if(k===D.pick)cls+=' no';else cls+=' dim'}
    return '<button class="'+cls+'" data-a="dans" data-k="'+k+'"'+(D.ans?' disabled':'')+'><b>'+'กขคง'[k]+'</b><span>'+esc(cur.o[idx])+'</span></button>';
  }).join('');
  let fb='';
  if(D.ans){
    const ok=D.pick>=0&&cur.order[D.pick]===cur.a;
    fb='<div class="fb '+(ok?'ok':'no')+'"><p>'+(D.pick<0?'หมดเวลา!':ok?'ถูกต้อง! +1 คะแนน':'ยังไม่ถูก')+'</p><p>'+esc(cur.e)+'</p></div><button class="btn block" data-a="dnext">'+(last?'ดูผลดวล':'ส่งต่อ: ตาของ '+esc(D.qs.length?(D.i%2===0?D.opp:ME.name):''))+'</button>';
  }
  return '<div class="wrap"><div class="vs"><div class="pl '+(p===0?'on':'')+'"><span>'+esc(ME.name)+'</span><b>'+D.sc[0]+'</b></div><div class="dim">VS</div><div class="pl '+(p===1?'on':'')+'"><span>'+esc(D.opp)+'</span><b>'+D.sc[1]+'</b></div></div>'+
   '<p class="small dim" style="text-align:center">ข้อ '+(D.i+1)+'/'+D.qs.length+' · ตาของ <b>'+esc(who)+'</b></p>'+
   '<div class="tbar" aria-hidden="true"><i id="tbar"></i></div><div class="qbox">'+esc(cur.q)+'</div><div class="opts">'+opts+'</div>'+fb+'</div>';
}
function startTimer(){
  stopTimer();D.ms=12000;const t0=performance.now();
  timerId=setInterval(()=>{
    const left=Math.max(0,12000-(performance.now()-t0)),bar=$('#tbar');
    if(bar){bar.style.width=(left/120)+'%';bar.style.background=left<4000?'var(--bad)':'var(--aqua)'}
    if(left<=0){stopTimer();if(!D.ans){D.ans=true;D.pick=-1;$('#view').innerHTML=vDuelPlay()}}
  },100);
}
function duelAnswer(k){
  if(D.ans)return;stopTimer();
  const cur=D.qs[D.i],ok=cur.order[k]===cur.a;D.ans=true;D.pick=k;if(ok)D.sc[D.i%2]++;
  $('#view').innerHTML=vDuelPlay();
}
function duelNext(){
  if(D.i<D.qs.length-1){D.i++;D.ans=false;D.pick=-1;go('duelplay')}
  else{
    finishDuel(D.sc[0],D.sc[1]);
  }
}
/* shared by the same-device duel and the online duel */
function finishDuel(my,th,res){
  res=res||(my>th?'w':my<th?'l':'d');
  D.res=res;D.promo=null;S.duels.unshift({opp:D.opp,my,th,res,ts:Date.now(),on:D.online?1:0});S.duels=S.duels.slice(0,40);
  if(res==='w'){S.duelWins++;award(40,50);const r0=S.drank||0;if(r0<DRANKS.length-1){S.dw=(S.dw||0)+1;if(S.dw>=DRANKS[r0].need){S.drank=r0+1;S.dw=0;D.promo=[r0,r0+1];toast('เลื่อนยศดวล! '+DRANKS[r0+1].e+' '+DRANKS[r0+1].n,'up')}save()}}
  else if(res==='d')award(20,25);else award(10,10);
  go('duelres');
}
function vDuelRes(){
  const r=D.res,head=r==='w'?'คุณชนะ!':r==='l'?D.opp+' ชนะ!':'เสมอกัน!';
  const rw=r==='w'?'+40 XP · +50 เหรียญ':r==='d'?'+20 XP · +25 เหรียญ':'+10 XP · +10 เหรียญ';
  return '<div class="wrap"><div class="panel result"><div style="font-size:3.4rem" aria-hidden="true">'+(r==='w'?'🏆':r==='l'?'🤝':'⚖️')+'</div><h2>'+esc(head)+'</h2><p>'+esc(ME.name)+' '+D.sc[0]+' - '+D.sc[1]+' '+esc(D.opp)+'</p><div class="rw"><span class="chip">'+rw+'</span></div>'+(D.promo?'<div class="promo"><span>'+DRANKS[D.promo[0]].e+'</span><b>→</b><span>'+DRANKS[D.promo[1]].e+'</span><p>เลื่อนยศเป็น '+DRANKS[D.promo[1]].n+'!</p></div>':'')+'</div>'+
   '<button class="btn block" data-a="nav" data-v="duel">ดวลอีกครั้ง</button><button class="btn ghost block" data-a="nav" data-v="board">ดูอันดับ</button></div>';
}



/* ===================== online duel (across devices) =====================
   Uses the artifact `room` capability: both players join the room "duel-<code>",
   get the SAME 10 questions from a seeded shuffle of the code, answer at their own
   pace, and share progress through presence. Needs the page opened in the Claude
   viewer (claude.use('room')); otherwise the lobby explains why it is unavailable. */
let ROOM=null,OD=null,odUnsub=null,roomMod=null;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hashStr(s){let h=2166136261;for(const c of s){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function seededRound(code){
  const r=mulberry(hashStr('nq'+code)),all=[];
  LESSONS.forEach(l=>l.quiz.forEach((q,i)=>all.push([l.id,i])));
  for(let i=all.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[all[i],all[j]]=[all[j],all[i]]}
  return all.slice(0,10).map(x=>{const q=LMAP[x[0]].quiz[x[1]],order=[0,1,2,3];
    for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
    return {id:x[0],q:q.q,o:q.o,a:q.a,e:q.e,order}});
}
const ODCAN=()=>SRV()?!!TOKEN():typeof window.claude!=='undefined'&&window.claude&&typeof window.claude.use==='function';
const odTxt=v=>String(v==null?'':v).replace(/[\u0000-\u001f<>]/g,'').slice(0,14);
function odPeers(){
  if(!ROOM)return {me:null,opp:null,full:false};
  const vs=ROOM.peers().filter(p=>p.kind==='viewer'&&p.presence&&p.presence.j);
  vs.sort((a,b)=>(a.presence.j-b.presence.j)||(a.peer<b.peer?-1:1));
  const me=vs.find(p=>p.sameTab),idx=vs.indexOf(me);
  const first=vs.slice(0,2),opp=first.find(p=>!p.isMe)||null;
  return {me,opp,full:!!me&&idx>1};
}
function odSet(patch){try{return ROOM&&ROOM.presence(patch).catch(e=>{console.error('odSet',e&&e.stack||e)})}catch(e){console.error('odSet2',e)}}
function vODLobby(){
  const o=OD||{st:'idle'},can=ODCAN();
  let body='';
  if(!can)body='<div class="panel"><p><b>ดวลออนไลน์ใช้ไม่ได้ตอนนี้</b></p><p class="small dim">ต้องเปิดเกมจากลิงก์ที่แชร์ในแอป Claude และล็อกอินบัญชี Claude ทั้งสองคน ถ้าเปิดจากไฟล์ในเครื่องจะใช้ไม่ได้ ลองดวลแบบเครื่องเดียวกันแทนนะ</p></div>';
  else if(o.st==='joining')body='<div class="panel"><p>กำลังเข้าห้อง '+esc(o.code||'')+'...</p></div>';
  else if(o.st==='waiting'){
    const {opp}=odPeers();
    body='<div class="panel rankp"><p class="small dim">รหัสห้อง</p><h3 style="font-size:2.4rem;letter-spacing:.3rem;text-align:center">'+esc(o.code)+'</h3><p class="small dim" style="text-align:center">บอกรหัสนี้ให้เพื่อน แล้วให้เพื่อนกด "เข้าห้อง"</p>'+
      '<p style="text-align:center"><b>'+(opp?'เพื่อนมาแล้ว! '+esc(odTxt(opp.presence.n)):'กำลังรอเพื่อน...')+'</b></p></div>'+
      '<button class="btn ghost block" data-oa="leave">ออกจากห้อง</button>';
  }else{
    body='<div class="panel form"><button class="btn block" data-oa="create">สร้างห้องใหม่</button>'+
      '<label class="f" for="od-code">หรือใส่รหัสห้องของเพื่อน<input id="od-code" type="text" inputmode="numeric" maxlength="4" placeholder="เช่น 4821" autocomplete="off"></label>'+
      '<button class="btn pink block" data-oa="join">เข้าห้อง</button>'+(o.err?'<p class="err">'+esc(o.err)+'</p>':'')+'</div>';
  }
  return '<div class="wrap"><button class="back" data-a="nav" data-v="duel">‹ กลับ</button><div><h2>🌐 ดวลออนไลน์</h2><p class="dim">ต่างคนต่างเครื่อง ตอบโจทย์ชุดเดียวกัน 10 ข้อ ข้อละ 12 วินาที ใครได้คะแนนมากกว่าชนะ (เท่ากันดูคนที่ตอบเร็วกว่า)</p></div>'+body+
   '<p class="small dim">ผลดวลนับเข้ายศดวลเหมือนปกติ ผลของเพื่อนส่งมาจากเครื่องเขา ใช้เล่นสนุกกันเท่านั้น</p></div>';
}
function odOppBox(){
  const {opp}=odPeers();
  if(!opp)return '<span class="dim">เพื่อนหลุดจากห้อง</span>';
  const p=opp.presence;
  return esc(odTxt(p.n))+' · ข้อ '+Math.min(10,+p.q||0)+'/10 · '+(p.dn?'ตอบครบแล้ว ✅':'กำลังตอบ...');
}
function vODPlay(){
  const cur=OD.qs[OD.i],last=OD.i>=OD.qs.length-1;
  const opts=cur.order.map((idx,k)=>{
    let cls='opt';if(OD.ans){if(idx===cur.a)cls+=' ok';else if(k===OD.pick)cls+=' no';else cls+=' dim'}
    return '<button class="'+cls+'" data-oa="ans" data-k="'+k+'"'+(OD.ans?' disabled':'')+'><b>'+'กขคง'[k]+'</b><span>'+esc(cur.o[idx])+'</span></button>';
  }).join('');
  let fb='';
  if(OD.ans){const ok=OD.pick>=0&&cur.order[OD.pick]===cur.a;
    fb='<div class="fb '+(ok?'ok':'no')+'"><p>'+(OD.pick<0?'หมดเวลา!':ok?'ถูกต้อง! +1 คะแนน':'ยังไม่ถูก')+'</p><p>'+esc(cur.e)+'</p></div><button class="btn block" data-oa="next">'+(last?'ส่งคำตอบและดูผล':'ข้อต่อไป')+'</button>';}
  return '<div class="wrap"><div class="vs"><div class="pl on"><span>'+esc(ME.name)+'</span><b>'+OD.sc+'</b></div><div class="dim">VS</div><div class="pl"><span id="opinfo" style="font-size:.8rem">'+odOppBox()+'</span></div></div>'+
   '<p class="small dim" style="text-align:center">ข้อ '+(OD.i+1)+'/'+OD.qs.length+'</p><div class="tbar" aria-hidden="true"><i id="tbar"></i></div><div class="qbox">'+esc(cur.q)+'</div><div class="opts">'+opts+'</div>'+fb+'</div>';
}
function vODWait(){
  return '<div class="wrap"><div class="panel result"><div style="font-size:3rem" aria-hidden="true">⏳</div><h2>ตอบครบแล้ว!</h2><p>คะแนนของคุณ <b>'+OD.sc+'</b>/10</p><p id="opinfo" class="dim">'+odOppBox()+'</p><p class="small dim">รอเพื่อนตอบให้ครบ...</p></div><button class="btn ghost block" data-oa="leave">ออกจากห้อง</button></div>';
}
function odUpdate(){
  if(!OD||!ROOM)return;
  const {opp,full}=odPeers();
  if(full){odLeave('ห้องเต็มแล้ว มีผู้เล่นครบ 2 คนแล้ว');return}
  if(OD.st==='waiting'&&opp&&view==='oduel')odBegin();
  else if(OD.st==='waiting'&&view==='oduel')$('#view').innerHTML=vODLobby();
  if(opp)OD.lastOpp=opp.presence;
  const el=$('#opinfo');if(el)el.innerHTML=odOppBox();
  if(OD.st==='wait'){
    if(opp&&opp.presence.dn)odFinish(opp);
    else if(!opp&&OD.lastOpp&&OD.lastOpp.dn)odFinish({presence:OD.lastOpp});
    else if(!opp&&!OD.gone){OD.gone=1;odLeave('เพื่อนออกจากห้องก่อนจบ ผลนี้ไม่นับ')}
  }
}
function odBegin(){
  OD.st='play';OD.lastOpp=null;OD.qs=seededRound(OD.code);OD.i=0;OD.sc=0;OD.t=0;OD.ans=false;OD.pick=-1;OD.gone=0;
  odSet({q:0,sc:0,t:0,dn:0});
  go('oplay');odStartTimer();
}
function odStartTimer(){
  stopTimer();const t0=performance.now();OD.qStart=t0;
  timerId=setInterval(()=>{
    const left=Math.max(0,12000-(performance.now()-t0)),b=$('#tbar');
    if(b){b.style.width=(left/120)+'%';b.style.background=left<4000?'var(--bad)':'var(--sun)'}
    if(left<=0){stopTimer();if(!OD.ans)odAnswer(-1)}
  },100);
}
function odAnswer(k){
  if(!OD||OD.ans||OD.st!=='play')return;stopTimer();
  const cur=OD.qs[OD.i],ok=k>=0&&cur.order[k]===cur.a;
  OD.t+=Math.min(12000,performance.now()-OD.qStart);if(ok)OD.sc++;
  OD.ans=true;OD.pick=k;odSet({q:OD.i+1,sc:OD.sc,t:Math.round(OD.t)});
  $('#view').innerHTML=vODPlay();
}
function odNext(){
  if(!OD||!OD.ans)return;
  if(OD.i<OD.qs.length-1){OD.i++;OD.ans=false;OD.pick=-1;$('#view').innerHTML=vODPlay();odStartTimer()}
  else{OD.st='wait';go('owait');odSet({dn:1});odUpdate()}
}
function odFinish(opp){
  if(OD.st!=='wait')return;OD.st='done';
  const th=+opp.presence.sc||0,tt=+opp.presence.t||0,my=OD.sc;
  const res=my>th?'w':my<th?'l':(OD.t<tt?'w':OD.t>tt?'l':'d');
  const name=odTxt(opp.presence.n)||'เพื่อน';
  odTeardown(4000);
  D={opp:name,sc:[my,th],online:1};
  finishDuel(my,th,res);
}
function odTeardown(delay){stopTimer();try{odUnsub&&odUnsub()}catch(e){}odUnsub=null;const r=ROOM;ROOM=null;if(r)setTimeout(()=>{try{r.leave()}catch(e){}},delay||0)}
function odLeave(msg){
  odTeardown();OD={st:'idle',err:msg||''};go('oduel');
}
async function odJoin(code){
  if(!/^[0-9]{4}$/.test(code)){OD={st:'idle',err:'รหัสห้องต้องเป็นตัวเลข 4 หลัก'};$('#view').innerHTML=vODLobby();return}
  OD={st:'joining',code};$('#view').innerHTML=vODLobby();
  try{
    if(SRV()){ROOM=makeServerRoom(code)}else{
    if(!roomMod){roomMod=await Promise.race([claude.use('room'),new Promise(r=>setTimeout(()=>r(null),8000))])}
    if(!roomMod)throw new Error('no room');
    ROOM=await roomMod.join('duel-'+code)}
    odUnsub=ROOM.onPeers(odUpdate,()=>{if(OD&&OD.st!=='idle')odLeave('การเชื่อมต่อห้องหลุด ลองใหม่อีกครั้ง')});
    if(SRV())ROOM.start();
    await ROOM.presence({n:odTxt(ME.name),av:odTxt(ME.av),j:Date.now(),q:0,sc:0,t:0,dn:0});
    OD.st='waiting';odUpdate();if(OD&&OD.st==='waiting'&&view==='oduel')$('#view').innerHTML=vODLobby();
  }catch(e){roomMod=roomMod||null;odTeardown();OD={st:'idle',err:'เข้าห้องไม่สำเร็จ ลองใหม่อีกครั้ง'};if(view==='oduel')$('#view').innerHTML=vODLobby()}
}
document.addEventListener('click',e=>{
  const el=e.target.closest&&e.target.closest('[data-oa]');if(!el)return;
  switch(el.dataset.oa){
    case 'lobby':OD=OD&&OD.st==='waiting'?OD:{st:'idle'};go('oduel');break;
    case 'create':odJoin(String(1000+Math.floor(Math.random()*9000)));break;
    case 'join':odJoin(($('#od-code').value||'').trim());break;
    case 'leave':odLeave();break;
    case 'ans':odAnswer(+el.dataset.k);break;
    case 'next':odNext();break;
  }
});

const PAGE={group:'duel',start:'duel',views:{duel:vDuel,duelplay:vDuelPlay,duelres:vDuelRes,oduel:vODLobby,oplay:vODPlay,owait:vODWait}};
