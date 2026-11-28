'use strict';
/* ---------- auth ---------- */
async function hashPw(salt,pw){
  const s=salt+'|'+pw;
  try{
    if(window.crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,'0')).join('')}
  }catch(e){}
  let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<s.length;i++){const ch=s.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return 'f'+(4294967296*(2097151&h2)+(h1>>>0)).toString(16);
}
function renderAuth(){
  const reg=AUTH.mode==='register';
  $('#auth').innerHTML=
   '<div class="logo"><div class="rocket" aria-hidden="true">🚀</div><h1>นักสำรวจจักรวาล</h1><p class="dim">เรียนดาราศาสตร์ผ่านเกม สะสมการ์ด แข่งกับเพื่อน</p></div>'+
   '<div class="panel form">'+
   '<div class="tabs" role="tablist"><button type="button" role="tab" data-a="auth-mode" data-m="login" aria-selected="'+(!reg)+'">เข้าสู่ระบบ</button><button type="button" role="tab" data-a="auth-mode" data-m="register" aria-selected="'+reg+'">สมัครใหม่</button></div>'+
   '<form id="authForm" class="form" autocomplete="on" novalidate>'+
   '<label class="f" for="au-name">ชื่อผู้เล่น<input id="au-name" type="text" autocomplete="username" maxlength="14" placeholder="เช่น ดาวน้อย99"></label>'+
   '<label class="f" for="au-pass">รหัสผ่าน<input id="au-pass" type="password" autocomplete="'+(reg?'new-password':'current-password')+'" placeholder="อย่างน้อย 4 ตัว"></label>'+
   (reg?'<label class="f" for="au-pass2">พิมพ์รหัสผ่านอีกครั้ง<input id="au-pass2" type="password" autocomplete="new-password"></label>'+
   '<div class="f" role="group" aria-label="เลือกตัวละคร">เลือกตัวละคร<div class="avs">'+AVATARS.map(a=>'<button type="button" data-a="av" data-v="'+a+'" aria-pressed="'+(a===AUTH.av)+'" aria-label="ตัวละคร '+a+'">'+a+'</button>').join('')+'</div></div>'+
   '<p class="small dim">ตั้งชื่อเล่นที่ไม่ใช่ชื่อจริง และไม่ใช้รหัสผ่านเดียวกับที่อื่นนะ '+(SRV()?'บัญชีและคะแนนเก็บบนเซิร์ฟเวอร์ เล่นได้ทุกเครื่อง':'บัญชีเก็บอยู่ในเครื่องนี้')+'</p>':'')+
   '<label class="chk"><input id="au-show" type="checkbox"> แสดงรหัสผ่าน</label>'+
   '<div class="err" id="au-err" role="alert"></div>'+
   '<button class="btn block" type="submit">'+(reg?'เริ่มผจญภัย':'เข้าเล่น')+'</button>'+
   '</form></div>';
}
async function doAuth(){
  const reg=AUTH.mode==='register',name=$('#au-name').value.trim(),pw=$('#au-pass').value,err=$('#au-err');err.textContent='';
  if(!NAME_RE.test(name)){err.textContent='ชื่อผู้เล่นมี 3–14 ตัว ใช้ตัวอักษรไทย อังกฤษ ตัวเลข หรือ _ เท่านั้น';return}
  if(pw.length<4){err.textContent='รหัสผ่านต้องมีอย่างน้อย 4 ตัว';return}
  const key=name.toLowerCase();
  if(SRV()){
    if(reg&&pw!==$('#au-pass2').value){err.textContent='รหัสผ่านสองช่องยังไม่ตรงกัน';return}
    const btn=$('#authForm button[type=submit]');btn.disabled=true;err.textContent='กำลังเชื่อมต่อเซิร์ฟเวอร์...';
    const r=await srvAuth(reg,name,pw,AUTH.av);btn.disabled=false;
    if(r.err){err.textContent=r.err;return}
    login(r.key);return;
  }
  if(RESERVED.indexOf(key)>=0){err.textContent='ชื่อนี้ใช้ไม่ได้ ลองชื่ออื่นนะ';return}
  if(Date.now()<(AUTH.lock||0)){err.textContent='ลองผิดหลายครั้ง รออีกสักครู่แล้วลองใหม่';return}
  if(reg){
    if(pw!==$('#au-pass2').value){err.textContent='รหัสผ่านสองช่องยังไม่ตรงกัน';return}
    if(USERS[key]){err.textContent='ชื่อนี้มีคนใช้แล้ว ลองชื่ออื่นนะ';return}
    const salt=(()=>{try{return Array.from(crypto.getRandomValues(new Uint8Array(16))).map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return Math.random().toString(36).slice(2)+Date.now().toString(36)}})();
    USERS[key]={name,av:AUTH.av,salt,hash:await hashPw(salt,pw),s:newState()};
  }else{
    const u=USERS[key];
    if(!u||u.hash!==await hashPw(u.salt,pw)){AUTH.fail=(AUTH.fail||0)+1;if(AUTH.fail>=5){AUTH.lock=Date.now()+30000;AUTH.fail=0}err.textContent='ชื่อผู้เล่นหรือรหัสผ่านไม่ถูกต้อง';return}
  }
  login(key);
}
function login(key){
  CUR=key;ME=USERS[key];S=Object.assign(newState(),ME.s);ME.s=S;ls.set('nq_cur',key);persist();queueSync();
  location.href=PAGES.learn;
}
function showAuth(){
  $('#auth').hidden=false;AUTH.mode='login';renderAuth();window.scrollTo(0,0);
}
const PAGE={group:'login',views:{}};
