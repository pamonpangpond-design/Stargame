'use strict';
/* clip 5: life of a star - 6 stages x 4 s, with a flowchart that shows the path */
const STG=['เนบิวลา','ดาวเกิดใหม่','วัยกลางคน','ยักษ์แดง','ดาวแคระขาว','ซูเปอร์โนวา'];
const STX=['ก๊าซและฝุ่นลอยรวมกัน','แรงโน้มถ่วงดึงก๊าซเข้าหากัน','ส่องแสงนิ่งๆ นานพันล้านปี','พองตัวใหญ่ ผิวเย็นลงเป็นสีแดง','ชั้นก๊าซหลุดออก เหลือแกนเล็กๆ','ดาวมวลมากระเบิดแรงมาก!'];
const STTOP=[66,96,126,156,200,232];
function starArrow(c,x1,y1,x2,y2,col){
  c.strokeStyle=col;c.fillStyle=col;c.lineWidth=2.5;c.lineCap='round';
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  const a=Math.atan2(y2-y1,x2-x1);
  c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-9*Math.cos(a-.5),y2-9*Math.sin(a-.5));c.lineTo(x2-9*Math.cos(a+.5),y2-9*Math.sin(a+.5));c.closePath();c.fill();
}
function nebula(c,t,alpha,cx,cy){
  const cols=[CL.pink,CL.violet,CL.aqua];blend(c,true);
  for(let i=0;i<14;i++){const an=i*.9+t*.1,rad=22+(i%4)*20;glow(c,cx+Math.cos(an)*rad*1.2,cy+Math.sin(an*1.3)*rad*.9,36+(i%3)*12,cols[i%3],alpha)}
  blend(c,false);
}
function starFlow(c,st){
  c.fillStyle='rgba(10,5,40,.55)';rr(c,276,34,194,228,14);c.fill();
  txt(c,'เส้นทางชีวิตดาว',373,56,13,'#cfc5fa');
  const lines='rgba(255,255,255,.35)';
  c.strokeStyle=lines;c.lineWidth=2;c.beginPath();
  for(let i=0;i<3;i++){c.moveTo(338,STTOP[i]+24);c.lineTo(338,STTOP[i+1])}
  c.moveTo(338,180);c.lineTo(338,190);c.lineTo(286,190);c.lineTo(286,244);
  c.moveTo(286,212);c.lineTo(292,212);c.moveTo(286,244);c.lineTo(292,244);c.stroke();
  for(let i=0;i<6;i++){
    const x=292,y=STTOP[i],cur=i===st,done=i<st&&i<4;
    c.fillStyle=cur?'#ffd23f':done?'rgba(255,210,63,.28)':'rgba(255,255,255,.1)';
    rr(c,x,y,92,24,12);c.fill();
    txt(c,STG[i],x+46,y+17,12,cur?'#3a2400':done?'#ffe9a0':'#cfc5fa');
  }
  txt(c,'มวลน้อย',388,216,12,'#cfc5fa','left');
  txt(c,'มวลมาก',388,248,12,'#cfc5fa','left');
}
function drawStar(c,t){
  clipBg(c,t);
  const st=Math.floor((t%24)/4),u=(t%4)/4,cx=150,cy=125;
  if(st===0){
    nebula(c,t,.55,cx,cy);
    for(let i=0;i<26;i++){const x=70+((i*79)%160),y=70+((i*47)%110),a=.4+.6*Math.abs(Math.sin(t*1.5+i));c.fillStyle='rgba(255,255,255,'+a+')';c.fillRect(x,y,2,2)}
  }else if(st===1){
    nebula(c,t,.5*(1-u),cx,cy);
    for(let i=0;i<70;i++){const an=i*2.399+t*.8,rad=(14+((i*37)%90))*(1-.8*u);c.fillStyle='rgba(255,235,200,.85)';c.fillRect(cx+Math.cos(an)*rad,cy+Math.sin(an)*rad*.85,1.8,1.8)}
    glow(c,cx,cy,16+u*44,[255,240,200],.9);disc(c,cx,cy,3+u*8,'#fff8ea');
    for(let i=0;i<6;i++){const an=i*TAU/6+.3,ro=108-((t*30)%26);starArrow(c,cx+Math.cos(an)*ro,cy+Math.sin(an)*ro*.8,cx+Math.cos(an)*(ro-24),cy+Math.sin(an)*(ro-24)*.8,'rgba(255,210,63,.85)')}
  }else if(st===2){
    glow(c,cx,cy,78+Math.sin(t*3)*5,CL.sun,.7);
    c.save();c.translate(cx,cy);c.rotate(t*.2);c.strokeStyle='rgba(255,210,63,.5)';c.lineWidth=2;c.lineCap='round';
    for(let i=0;i<14;i++){c.rotate(TAU/14);c.beginPath();c.moveTo(28,0);c.lineTo(38+Math.sin(t*2+i)*4,0);c.stroke()}
    c.restore();sphere(c,cx,cy,24,[255,214,90],-.2,-.2);
    c.strokeStyle='rgba(200,190,255,.25)';c.setLineDash([3,5]);c.lineWidth=1;c.beginPath();c.arc(cx,cy,78,0,TAU);c.stroke();c.setLineDash([]);
    sphere(c,cx+Math.cos(t*.9)*78,cy+Math.sin(t*.9)*78,5,[74,169,255],-.7,-.4);
  }else if(st===3){
    const r=24+46*u,col=mix([255,214,90],[255,90,50],clamp(u*1.5,0,1));
    glow(c,cx,cy,r*2.2,CL.red,.5);sphere(c,cx,cy,r,col,-.2,-.2);
    c.fillStyle='rgba(120,20,10,.22)';
    for(let i=0;i<6;i++){c.beginPath();c.arc(cx+Math.cos(i*1.05+t*.4)*r*.5,cy+Math.sin(i*1.4+t*.3)*r*.5,r*.2,0,TAU);c.fill()}
    for(let i=0;i<6;i++){const an=i*TAU/6+.5,ro=r+8+((t*24)%14);starArrow(c,cx+Math.cos(an)*ro,cy+Math.sin(an)*ro*.8,cx+Math.cos(an)*(ro+20),cy+Math.sin(an)*(ro+20)*.8,'rgba(255,210,63,.85)')}
  }else if(st===4){
    const p=u;
    blend(c,true);
    c.lineWidth=10;c.strokeStyle='rgba(255,111,166,'+.5*(1-p*.5)+')';c.beginPath();c.arc(cx,cy,24+p*72,0,TAU);c.stroke();
    c.lineWidth=6;c.strokeStyle='rgba(51,227,210,'+.45*(1-p*.5)+')';c.beginPath();c.arc(cx,cy,16+p*54,0,TAU);c.stroke();
    blend(c,false);
    const r=p<.4?40-(p/.4)*33:7,col=mix([255,120,70],[235,245,255],clamp(p*2.5,0,1));
    glow(c,cx,cy,r*2.6+10,[200,225,255],.8);sphere(c,cx,cy,r,col,-.2,-.2);
  }else{
    blend(c,true);
    if(u<.25){const sh=Math.sin(t*40)*(u*3);sphere(c,cx+sh,cy,32-u*40,[150,190,255],-.2,-.2);glow(c,cx,cy,70,[120,170,255],.5)}
    else if(u<.4){const p=(u-.25)/.15;glow(c,cx,cy,30+p*80,CL.white,.95*(1-p*.4));c.strokeStyle='rgba(255,230,180,'+(1-p)+')';c.lineWidth=5;c.beginPath();c.arc(cx,cy,15+p*100,0,TAU);c.stroke()}
    else{
      const p=(u-.4)/.6;
      c.lineWidth=12;c.strokeStyle='rgba(255,111,166,'+.55*(1-p)+')';c.beginPath();c.arc(cx,cy,34+p*70,0,TAU);c.stroke();
      c.lineWidth=7;c.strokeStyle='rgba(51,227,210,'+.5*(1-p)+')';c.beginPath();c.arc(cx,cy,24+p*50,0,TAU);c.stroke();
      glow(c,cx,cy,34,CL.blue,.9);
      c.save();c.translate(cx,cy);c.rotate(t*3);c.strokeStyle='rgba(51,227,210,.6)';c.lineWidth=3;c.beginPath();c.moveTo(-60,0);c.lineTo(60,0);c.stroke();c.restore();
    }
    blend(c,false);
    if(u>=.4)disc(c,cx,cy,5,'#fff');
  }
  starFlow(c,st);
  pill(c,STX[st],cx,246,14,{bg:'#ffd23f',fg:'#3a2400'});
  title(c,'ขั้นที่ '+(st+1)+': '+STG[st],cx);
}
