'use strict';
/* ---------- central server (Google Sheets + Apps Script) ---------- */
const SRV=()=>!!API_URL;
const TOKEN=()=>ls.get('nq_tok')||'';
async function api(action,data){
  if(!API_URL)return {ok:false,err:'no_api'};
  const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),20000);
  try{
    /* text/plain = "simple request" จึงไม่ต้อง preflight (Apps Script ไม่รองรับ OPTIONS) */
    const r=await fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(Object.assign({action},data||{})),signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
    const j=await r.json();
    return (j&&typeof j==='object')?j:{ok:false,err:'bad_response'};
  }catch(e){return {ok:false,err:'network'}}
  finally{clearTimeout(t)}
}
const API_ERR={bad_name:'ชื่อผู้เล่นมี 3–14 ตัว ใช้ตัวอักษรไทย อังกฤษ ตัวเลข หรือ _ เท่านั้น',bad_pw:'รหัสผ่านต้องมีอย่างน้อย 4 ตัว',reserved:'ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่นนะ',taken:'ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่นนะ',full:'ตอนนี้เต็มแล้ว',bad_login:'ชื่อผู้เล่นหรือรหัสผ่านไม่ถูกต้อง',locked:'ใส่ผิดหลายครั้ง บัญชีถูกล็อกชั่วคราว ลองใหม่ใน 5 นาที',network:'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่',busy:'เซิร์ฟเวอร์ยุ่งอยู่ ลองใหม่อีกครั้ง',server:'เซิร์ฟเวอร์มีปัญหา ลองใหม่อีกครั้ง'};
/* บัญชีบนเซิร์ฟเวอร์: เก็บเพียงสำเนาไว้ในเครื่อง (ไม่มีรหัสผ่านหรือ hash) */
async function srvAuth(reg,name,pw,av){
  const r=await api(reg?'register':'login',{name,pw,av});
  if(!r.ok)return {err:API_ERR[r.err]||'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง'};
  const key=r.user.name.toLowerCase();
  USERS[key]={name:r.user.name,av:AVATARS.indexOf(r.user.av)>=0?r.user.av:AVATARS[0],salt:'srv',hash:'srv',s:Object.assign(newState(),r.state)};
  ls.set('nq_tok',r.token);
  return {key};
}
let srvSaving=false,srvAgain=false;
async function srvSave(){
  if(srvSaving){srvAgain=true;return}
  srvSaving=true;
  try{
    const r=await api('save',{token:TOKEN(),state:S});
    if(r.err==='bad_token'){ls.set('nq_tok','');ls.set('nq_cur','');location.replace(PAGES.login);return}
    if(r.ok&&r.adj&&r.state&&S){Object.assign(S,r.state);persist();if(typeof renderHud==='function')renderHud()}
  }finally{srvSaving=false;if(srvAgain){srvAgain=false;srvSave()}}
}
let srvBoardT=null;
async function srvBoard(){
  const r=await api('board');
  if(r.ok){onlineRows=r.rows;onlineState='ok'}else onlineState='error';
  if(view==='board'&&boardTab==='online')render();
}
/* ห้องดวลผ่านเซิร์ฟเวอร์ — หน้าตาเหมือน room ของ Claude เพื่อให้โค้ดดวลใช้ร่วมกันได้ */
function makeServerRoom(code){
  let pres={},subs=[],errs=[],stopped=false,busy=false,again=false,players=[],last='',joined=false,fails=0,timer=null,myId=CUR;
  const peers=()=>players.map(p=>({peer:p.id,kind:'viewer',presence:{n:p.n,av:p.av,j:p.j,q:p.q,sc:p.sc,t:p.t,dn:p.dn},isMe:p.id===myId,sameTab:p.id===myId}));
  async function tick(leave){
    if(stopped&&!leave)return;
    if(busy){again=true;return}
    busy=true;
    try{
      const r=await api('rsync',{token:TOKEN(),code,p:pres,leave:leave?1:0});
      if(stopped&&!leave)return;
      if(r.ok){
        fails=0;joined=true;players=r.players;myId=r.me;
        const sig=JSON.stringify(players);
        if(sig!==last){last=sig;subs.slice().forEach(f=>f(peers()))}
      }else{
        fails++;
        if(r.err==='bad_token'||fails>=5){stopped=true;clearInterval(timer);errs.slice().forEach(f=>f(new Error(r.err||'net')))}
      }
    }finally{busy=false;if(again&&!stopped){again=false;tick()}}
  }
  return {
    peers,
    async presence(patch){Object.assign(pres,patch||{});await tick();if(!joined)throw new Error('join failed')},
    onPeers(fn,onErr){subs.push(fn);if(onErr)errs.push(onErr);return()=>{subs=subs.filter(x=>x!==fn);errs=errs.filter(x=>x!==onErr)}},
    leave(){if(stopped)return;stopped=true;clearInterval(timer);tick(true)},
    start(){timer=setInterval(()=>tick(),1500)}
  };
}
