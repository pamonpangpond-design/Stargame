'use strict';
/* helpers + storage + game state */
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const TAU=Math.PI*2;
const REDUCED=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- storage ---------- */
const mem={};
let LSOK=true;try{localStorage.setItem('nq_t','1');localStorage.removeItem('nq_t')}catch(e){LSOK=false}
if(!LSOK){/* storage blocked: carry data between pages in window.name */
  try{if(window.name.indexOf('nqmem:')===0)Object.assign(mem,JSON.parse(window.name.slice(6)))}catch(e){}
  window.addEventListener('pagehide',()=>{try{window.name='nqmem:'+JSON.stringify(mem)}catch(e){}});
}
const ls={
  get(k){try{const v=localStorage.getItem(k);return v===null?(mem[k]??null):v}catch(e){return mem[k]??null}},
  set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}
};

/* ---------- state ---------- */
let USERS={},CUR=null,ME=null,S=null,view='learn',Q=null,D=null,boardTab='local',AUTH={mode:'login',av:AVATARS[0]};
let timerId=null;
const newState=()=>({xp:0,coins:30,lessons:{},best:{},perfects:{},streak:0,bestStreak:0,cards:{},claimed:{},notified:{},duelWins:0,drank:0,dw:0,duels:[],draws:0,pity:0,lastQ:{},seenQ:{}});
const RESERVED=['__proto__','constructor','prototype','tostring','valueof','hasownproperty'];
const isNum=(v,max)=>typeof v==='number'&&isFinite(v)&&v>=0&&v<=max;
function cleanUser(u){
  if(!u||typeof u!=='object'||typeof u.name!=='string'||!NAME_RE.test(u.name)||typeof u.hash!=='string'||typeof u.salt!=='string')return null;
  const base=newState(),src=(u.s&&typeof u.s==='object')?u.s:{},s=Object.assign({},base);
  Object.keys(base).forEach(k=>{
    const b=base[k],v=src[k];
    if(typeof b==='number'){s[k]=isNum(v,1e9)?v:b}
    else if(Array.isArray(b)){s[k]=Array.isArray(v)?v.slice(0,200):[]}
    else if(b&&typeof b==='object'){const o={};if(v&&typeof v==='object'&&!Array.isArray(v))Object.keys(v).slice(0,500).forEach(x=>{if(x!=='__proto__')o[x]=v[x]});s[k]=o}
  });
  s.drank=Math.min(Math.floor(s.drank),DRANKS.length-1);
  return {name:u.name,av:AVATARS.indexOf(u.av)>=0?u.av:AVATARS[0],salt:u.salt.slice(0,64),hash:u.hash.slice(0,80),s};
}
function loadAll(){
  USERS=Object.create(null);
  try{
    const raw=JSON.parse(ls.get('nq_users')||'{}');
    if(raw&&typeof raw==='object')Object.keys(raw).forEach(k=>{
      if(RESERVED.indexOf(k)>=0||k!==k.toLowerCase())return;
      const u=cleanUser(raw[k]);if(u&&u.name.toLowerCase()===k)USERS[k]=u;
    });
  }catch(e){USERS=Object.create(null)}
  const k=ls.get('nq_cur');
  if(k&&USERS[k]){CUR=k;ME=USERS[k];S=Object.assign(newState(),ME.s);ME.s=S}
}
function persist(){if(!CUR)return;USERS[CUR].s=S;ls.set('nq_users',JSON.stringify(Object.assign({},USERS)))}
function save(){persist();queueSync();checkMissions()}
function checkMissions(){
  let ch=false;
  MISSIONS.forEach(m=>{if(!S.claimed[m.id]&&!S.notified[m.id]&&m.cur(S)>=m.max){S.notified[m.id]=1;ch=true;toast('ภารกิจสำเร็จ! ไปรับการ์ดตำนานที่หน้าภารกิจ')}});
  if(ch)persist();
}
function award(xp,coins){
  const b=LV(S.xp);S.xp+=xp;S.coins+=coins;const a=LV(S.xp);
  save();renderHud();
  if(a>b)toast('เลเวลอัป! Lv '+a+' '+titleOf(a),'up');
}
function toast(msg,cls){
  const el=document.createElement('div');el.className='toast'+(cls?' '+cls:'');el.textContent=msg;
  $('#toasts').appendChild(el);setTimeout(()=>el.remove(),3100);
}

