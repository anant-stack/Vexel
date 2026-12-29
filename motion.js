'use strict';
/* Vexel Motion Graphics Library — original clean-room code.
   Ideas inspired by public motion-design patterns and open-source projects
   checked in ~/workspace/custom-skills: hyperframes (Apache-2.0),
   openmotion (Apache-2.0), motion-canvas (MIT), video-shotcraft (Apache-2.0).
   No code/assets copied from them or any premium app; attribution kept here. */
window.VexelMotion=(function(){
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const easeOut=t=>1-Math.pow(1-clamp(t,0,1),3);
const easeBack=t=>{t=clamp(t,0,1);const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const easeInOut=t=>{t=clamp(t,0,1);return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function txt(ctx,s,x,y,size,color,weight,align){ctx.font=(weight||900)+' '+Math.round(size)+'px Inter,system-ui,sans-serif';ctx.textAlign=align||'center';ctx.fillStyle=color;ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=size*.18;ctx.fillText(s,x,y);ctx.shadowBlur=0}
const TEMPLATES=[
 ['none','None'],['lower-third','Lower Third'],['kinetic','Kinetic Typography'],['counter','Counting Number Pro'],
 ['chart','Animated Chart / Graph'],['logo-reveal','Logo Reveal'],['subscribe','Subscribe / Follow Button'],
 ['notification','Notification Popup'],['cash-pop','Cash / Money Pop'],['arrow-fall','Falling Arrow'],
 ['arrow-rise','Rising Arrow'],['pill-pop','Pill Label Pop'],['sticker-pop','Emoji / Sticker Pop'],
 ['glitch','Glitch'],['light-leak','Light Leak'],['grain-vignette','Film Grain + Vignette']];
function draw(ctx,W,H,c,p,local){
 const m=c.motion||'none';if(m==='none')return;
 const label=(c.text||c.pill||'VEXEL'),pill=c.pill||'2026',num=c.number||495000;
 const inn=easeOut(local/.45),out=clamp((c.dur-local)/.35,0,1),a=Math.min(inn,out);
 ctx.save();ctx.globalAlpha=a;
 if(m==='lower-third'){const w=W*.62,h=H*.13,x=-w+ (W*.06+w)*easeOut(local/.5),y=H*.68;
  ctx.fillStyle='rgba(10,10,16,.88)';rr(ctx,x,y,w,h,16);ctx.fill();ctx.fillStyle='#e50914';ctx.fillRect(x,y,8,h);
  txt(ctx,label,x+28,y+h*.45,H*.045,'#fff',900,'left');txt(ctx,pill,x+28,y+h*.78,H*.03,'#ffd60a',700,'left')}
 else if(m==='kinetic'){const words=label.split(/\s+/);words.forEach((w,i)=>{const q=easeBack((local-i*.14)/.4);if(q<=0)return;
  ctx.save();ctx.translate(W/2,H*(.30+i*.11));ctx.scale(q,q);ctx.rotate((i%2?-.02:.02)*(1-q));
  txt(ctx,w,0,0,H*.085,i%2?'#ffd60a':'#fff');ctx.restore()})}
 else if(m==='counter'){const v=num*easeInOut(p*1.35);const s=v>=1e9?'$'+(v/1e9).toFixed(2)+'B':v>=1e6?'$'+(v/1e6).toFixed(2)+'M':Math.round(v).toLocaleString('en-US');
  const q=easeBack(local/.4);ctx.save();ctx.translate(W/2,H*.46);ctx.scale(q,q);txt(ctx,s,0,0,H*.12,'#ffd60a');ctx.restore();
  ctx.fillStyle='rgba(255,255,255,.18)';rr(ctx,W*.25,H*.53,W*.5,H*.018,9);ctx.fill();
  ctx.fillStyle='#e50914';rr(ctx,W*.25,H*.53,W*.5*easeInOut(p*1.35),H*.018,9);ctx.fill()}
 else if(m==='chart'){const bx=W*.16,by=H*.66,bw=W*.68,bh=H*.42;ctx.fillStyle='rgba(8,8,14,.78)';rr(ctx,bx-24,by-bh-24,bw+48,bh+70,20);ctx.fill();
  txt(ctx,label,W/2,by-bh-2,H*.038,'#fff');
  const bars=[.25,.45,.7,1,.62,.34];bars.forEach((v,i)=>{const h=bh*v*easeOut((local-i*.1)/.5);ctx.fillStyle=i<3?'#22c55e':'#e50914';
   rr(ctx,bx+i*(bw/6)+8,by-h,bw/6-16,Math.max(2,h),8);ctx.fill()});
  ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.beginPath();bars.forEach((v,i)=>{const x=bx+i*(bw/6)+bw/12,y=by-bh*v*easeOut((local-i*.1)/.5);i?ctx.lineTo(x,y):ctx.moveTo(x,y)});ctx.stroke()}
 else if(m==='logo-reveal'){const q=easeBack(local/.7);ctx.save();ctx.translate(W/2,H*.42);ctx.scale(q,q);
  const g=ctx.createLinearGradient(-90,-90,90,90);g.addColorStop(0,'#ff2a4d');g.addColorStop(1,'#ff7a18');
  ctx.fillStyle=g;rr(ctx,-H*.09,-H*.09,H*.18,H*.18,H*.045);ctx.fill();txt(ctx,'V',0,H*.055,H*.13,'#fff');
  txt(ctx,label==='VEXEL'?'VEXEL':label,0,H*.19,H*.06,'#fff');ctx.restore()}
 else if(m==='subscribe'){const q=easeBack(local/.45),clicked=local>1.1;ctx.save();ctx.translate(W/2,H*.72);ctx.scale(q,q);
  ctx.fillStyle=clicked?'#27272a':'#e50914';rr(ctx,-W*.17,-H*.045,W*.34,H*.09,H*.045);ctx.fill();
  txt(ctx,clicked?'✓ FOLLOWING':'▶  SUBSCRIBE',0,H*.016,H*.04,'#fff');
  if(local>.7&&local<1.2){ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(W*.1,0,H*.05*(local-.7)*2.4,0,7);ctx.stroke()}
  ctx.restore()}
 else if(m==='notification'){const w=W*.52,h=H*.11,x=W-w-W*.05+ (1-easeOut(local/.45))*w,y=H*.08;
  ctx.fillStyle='rgba(20,20,28,.94)';rr(ctx,x,y,w,h,18);ctx.fill();txt(ctx,'🔔',x+42,y+h*.62,H*.045,'#fff');
  txt(ctx,label,x+78,y+h*.42,H*.032,'#fff',800,'left');txt(ctx,pill+' · now',x+78,y+h*.72,H*.026,'#a1a1aa',600,'left')}
 else if(m==='cash-pop'){for(let i=0;i<14;i++){const q=clamp((local-i*.05)/1.1,0,1);if(!q)continue;
   const x=W*(.12+((i*37)%76)/100),y=H*.85-q*H*.62+Math.sin(q*9+i)*14;ctx.save();ctx.translate(x,y);ctx.rotate(Math.sin(i*3+q*6)*.5);
   ctx.globalAlpha=a*(1-q*.55);ctx.fillStyle='#22c55e';rr(ctx,-42,-20,84,40,8);ctx.fill();txt(ctx,'$',0,11,30,'#052e16');ctx.restore()}
  txt(ctx,'+$'+Math.round(num*easeInOut(p)).toLocaleString('en-US'),W/2,H*.34,H*.075,'#4ade80')}
 else if(m==='arrow-fall'||m==='arrow-rise'){const fall=m==='arrow-fall',q=easeInOut(p*1.5);
  const x1=W*.24,y1=fall?H*.30:H*.62,x2=x1+(W*.52)*q,y2=y1+(fall?H*.34:-H*.34)*q;
  ctx.strokeStyle=fall?'#ff2a2a':'#22c55e';ctx.lineWidth=Math.max(7,H*.016);ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
  ctx.fillStyle=ctx.strokeStyle;ctx.save();ctx.translate(x2,y2);ctx.rotate(Math.atan2(y2-y1,x2-x1));
  ctx.beginPath();ctx.moveTo(H*.055,0);ctx.lineTo(-H*.03,-H*.035);ctx.lineTo(-H*.03,H*.035);ctx.closePath();ctx.fill();ctx.restore();
  txt(ctx,fall?'▼ CRASH':'▲ GROWTH',W/2,fall?H*.24:H*.74,H*.055,fall?'#ff4d4d':'#4ade80')}
 else if(m==='pill-pop'){const q=easeBack(local/.4);ctx.save();ctx.translate(W/2,H*.16);ctx.scale(q,q);
  ctx.font='800 '+Math.round(H*.04)+'px Inter,system-ui';const w=ctx.measureText(pill).width+64;
  ctx.fillStyle='#e50914';rr(ctx,-w/2,-H*.038,w,H*.076,H*.038);ctx.fill();txt(ctx,pill,0,H*.014,H*.04,'#fff');ctx.restore()}
 else if(m==='sticker-pop'){const em=['🔥','😱','💸','🚀','👀'];em.forEach((e,i)=>{const q=easeBack((local-i*.13)/.38);if(q<=0)return;
  ctx.save();ctx.translate(W*(.2+i*.15),H*.38+Math.sin(local*5+i)*10);ctx.scale(q,q);txt(ctx,e,0,0,H*.1,'#fff');ctx.restore()});
  txt(ctx,label,W/2,H*.56,H*.05,'#fff')}
 else if(m==='glitch'){const n=local<.6?1:.35;for(let i=0;i<9;i++){ctx.fillStyle=i%2?'rgba(255,0,80,.5)':'rgba(0,229,255,.5)';
   ctx.fillRect(Math.random()*W*.7,Math.random()*H,W*(.15+Math.random()*.3)*n,H*.012)}
  txt(ctx,label,W/2+(Math.random()-.5)*10,H*.42,H*.08,'#fff');txt(ctx,label,W/2-5,H*.42,H*.08,'rgba(0,229,255,.65)')}
 else if(m==='light-leak'){const x=W*(p*1.4-.2);const g=ctx.createRadialGradient(x,H*.25,10,x,H*.25,W*.65);
  g.addColorStop(0,'rgba(255,180,80,.75)');g.addColorStop(.45,'rgba(255,80,60,.28)');g.addColorStop(1,'rgba(255,80,60,0)');
  ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over'}
 else if(m==='grain-vignette'){const v=ctx.createRadialGradient(W/2,H/2,H*.32,W/2,H/2,H*.95);
  v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.78)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
  ctx.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<420;i++)ctx.fillRect(Math.random()*W,Math.random()*H,1.6,1.6)}
 ctx.restore();
}
return{TEMPLATES,draw};
})();
