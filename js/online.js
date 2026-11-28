'use strict';
/* ---------- online board (optional, shared) ---------- */
let DB=null,onlineRows=null,onlineState='loading',syncT=null,syncPending=false;
const slug=n=>{let h1=5381,h2=52711;for(const ch of n.toLowerCase()){const c=ch.codePointAt(0);h1=((h1*33)^c)>>>0;h2=((h2*31)+c)>>>0}return 'p'+h1.toString(36)+h2.toString(36)};
async function initOnline(listen){
  if(SRV()){
    if(listen){srvBoard();clearInterval(srvBoardT);srvBoardT=setInterval(srvBoard,15000)}
    queueSync();return;
  }
  try{if(window.claude&&claude.use)DB=await claude.use('db')}catch(e){DB=null}
  if(!DB){onlineState='none';if(view==='board')render();return}
  if(listen){
    try{
      DB.collection('board').orderBy('xp','desc').limit(50).onSnapshot(s=>{
        onlineRows=s.docs.map(d=>d.data());onlineState='ok';
        if(view==='board'&&boardTab==='online')render();
      },()=>{onlineState='error';if(view==='board'&&boardTab==='online')render()});
    }catch(e){onlineState='error'}
  }
  queueSync();
}
function syncNow(){
  syncPending=false;clearTimeout(syncT);
  if(SRV()){if(ME&&S&&TOKEN())srvSave();return}
  if(!DB||!ME||!S)return;
  try{
    DB.collection('board').doc(slug(ME.name)).set({name:ME.name,av:ME.av,xp:S.xp,lv:LV(S.xp),cards:Object.keys(S.cards).length,dr:S.drank||0,ts:Date.now()}).catch(()=>{});
  }catch(e){}
}
function queueSync(){
  if(!CUR)return;
  syncPending=true;clearTimeout(syncT);
  syncT=setTimeout(syncNow,2500);
}
window.addEventListener('pagehide',()=>{if(syncPending)syncNow()});
