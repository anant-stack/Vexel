'use strict';
/* Vexel Elements — free Canva-style elements section.
   Every element is ORIGINAL code-drawn canvas art (shapes, arrows, stickers,
   badges, frames, gradients, icons). No Canva assets, no copied artwork.
   Click an element -> added as an overlay layer on the selected clip
   (rendered in preview + export via pro.js drawOverlays). */
(function(){
const $=id=>document.getElementById(id);

/* ---------- tiny drawing helpers (unit space: -50..50) ---------- */
function poly(ctx,pts){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}
function regPoly(ctx,n,r,rot){const pts=[];for(let i=0;i<n;i++){const a=(rot||-90)*Math.PI/180+i*2*Math.PI/n;
  pts.push([Math.cos(a)*r,Math.sin(a)*r]);}poly(ctx,pts);}
function star(ctx,n,rO,rI,rot){const pts=[];for(let i=0;i<n*2;i++){const r=i%2?rI:rO;
  const a=((rot==null?-90:rot))*Math.PI/180+i*Math.PI/n;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}poly(ctx,pts);}
function rr(ctx,x,y,w,h,r){ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);}
function circ(ctx,x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,7);}
function grad(ctx,c1,c2){const g=ctx.createLinearGradient(-50,-50,50,50);
  g.addColorStop(0,c1);g.addColorStop(1,c2);return g;}
function pillText(ctx,text,c,bg,size){ctx.font='900 '+(size||26)+'px system-ui';
  const w=ctx.measureText(text).width+34;rr(ctx,-w/2,-24,w,48,24);
  ctx.fillStyle=bg;ctx.fill();ctx.fillStyle=c;ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillText(text,0,1);}
function heart(ctx){ctx.beginPath();ctx.moveTo(0,38);
  ctx.bezierCurveTo(-52,8,-44,-34,-18,-34);ctx.bezierCurveTo(-5,-34,0,-24,0,-16);
  ctx.bezierCurveTo(0,-24,5,-34,18,-34);ctx.bezierCurveTo(44,-34,52,8,0,38);ctx.closePath();}
function bolt(ctx){poly(ctx,[[8,-46],[-24,8],[-2,8],[-10,46],[26,-10],[3,-10]]);}
function check(ctx,w){ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=w||13;
  ctx.beginPath();ctx.moveTo(-30,2);ctx.lineTo(-9,24);ctx.lineTo(32,-26);ctx.stroke();}

/* ---------- catalog: id, name, category, tags, colours, draw(ctx,c1,c2) ---------- */
const E=(id,name,cat,tags,c1,c2,draw)=>({id,name,cat,tags,c1,c2,draw});
const CATALOG=[
 /* Shapes */
 E('shape-circle','Circle','Shapes','round dot ball','#e50914','#ec4899',(x,c)=>{circ(x,0,0,42);x.fillStyle=c;x.fill();}),
 E('shape-ring','Ring','Shapes','circle outline donut','#2563eb','#38bdf8',(x,c)=>{circ(x,0,0,36);x.strokeStyle=c;x.lineWidth=14;x.stroke();}),
 E('shape-square','Square','Shapes','box block','#f59e0b','#f97316',(x,c)=>{x.fillStyle=c;x.fillRect(-38,-38,76,76);}),
 E('shape-rounded','Rounded Box','Shapes','card pill box','#22c55e','#16a34a',(x,c)=>{rr(x,-44,-32,88,64,18);x.fillStyle=c;x.fill();}),
 E('shape-triangle','Triangle','Shapes','play peak','#8b5cf6','#6366f1',(x,c)=>{poly(x,[[0,-42],[40,32],[-40,32]]);x.fillStyle=c;x.fill();}),
 E('shape-diamond','Diamond','Shapes','gem rhombus','#06b6d4','#0891b2',(x,c)=>{poly(x,[[0,-44],[34,0],[0,44],[-34,0]]);x.fillStyle=c;x.fill();}),
 E('shape-hexagon','Hexagon','Shapes','honeycomb six','#eab308','#ca8a04',(x,c)=>{regPoly(x,6,42,0);x.fillStyle=c;x.fill();}),
 E('shape-pentagon','Pentagon','Shapes','five badge','#ef4444','#b91c1c',(x,c)=>{regPoly(x,5,42);x.fillStyle=c;x.fill();}),
 E('shape-star','Star','Shapes','rating sparkle','#facc15','#f59e0b',(x,c)=>{star(x,5,44,18);x.fillStyle=c;x.fill();}),
 E('shape-semicircle','Half Circle','Shapes','arch dome rainbow','#ec4899','#a855f7',(x,c)=>{x.beginPath();x.arc(0,20,42,Math.PI,0);x.closePath();x.fillStyle=c;x.fill();}),
 /* Arrows */
 E('arrow-right','Arrow Right','Arrows','next point direction','#22c55e','#16a34a',(x,c)=>{poly(x,[[-42,-14],[8,-14],[8,-32],[44,0],[8,32],[8,14],[-42,14]]);x.fillStyle=c;x.fill();}),
 E('arrow-down','Arrow Down','Arrows','download drop fall','#e50914','#991b1b',(x,c)=>{poly(x,[[-14,-42],[14,-42],[14,8],[32,8],[0,44],[-32,8],[-14,8]]);x.fillStyle=c;x.fill();}),
 E('arrow-up','Arrow Up','Arrows','rise growth up','#22c55e','#15803d',(x,c)=>{poly(x,[[-14,42],[14,42],[14,-8],[32,-8],[0,-44],[-32,-8],[-14,-8]]);x.fillStyle=c;x.fill();}),
 E('arrow-curved','Curved Arrow','Arrows','turn undo share','#38bdf8','#2563eb',(x,c)=>{x.strokeStyle=c;x.lineWidth=13;x.lineCap='round';x.beginPath();x.arc(0,6,32,Math.PI*0.9,Math.PI*1.95);x.stroke();poly(x,[[-40,-34],[-12,-38],[-26,-12]]);x.fillStyle=c;x.fill();}),
 E('arrow-double','Double Chevron','Arrows','fast forward next','#f97316','#ea580c',(x,c)=>{x.strokeStyle=c;x.lineWidth=14;x.lineCap='round';x.lineJoin='round';[-24,8].forEach(o=>{x.beginPath();x.moveTo(o,-32);x.lineTo(o+26,0);x.lineTo(o,32);x.stroke();});}),
 E('arrow-zigzag','Zigzag Arrow','Arrows','chart trend jagged','#e50914','#7f1d1d',(x,c)=>{x.strokeStyle=c;x.lineWidth=11;x.lineJoin='round';x.beginPath();x.moveTo(-44,-28);x.lineTo(-16,6);x.lineTo(4,-14);x.lineTo(34,26);x.stroke();poly(x,[[44,36],[16,32],[34,10]]);x.fillStyle=c;x.fill();}),
 E('arrow-target','Target Arrow','Arrows','goal aim bullseye','#ef4444','#facc15',(x,c,c2)=>{circ(x,0,8,34);x.fillStyle=c;x.fill();circ(x,0,8,22);x.fillStyle='#fff';x.fill();circ(x,0,8,11);x.fillStyle=c;x.fill();x.strokeStyle=c2;x.lineWidth=8;x.beginPath();x.moveTo(38,-38);x.lineTo(4,4);x.stroke();poly(x,[[44,-44],[24,-42],[42,-24]]);x.fillStyle=c2;x.fill();}),
 E('arrow-swipe','Swipe Up','Arrows','scroll swipe gesture','#ffffff','#cbd5e1',(x,c)=>{x.strokeStyle=c;x.lineWidth=12;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(-30,6);x.lineTo(0,-24);x.lineTo(30,6);x.stroke();x.globalAlpha=.55;x.beginPath();x.moveTo(-30,34);x.lineTo(0,4);x.lineTo(30,34);x.stroke();}),
 /* Stickers */
 E('sticker-heart','Heart','Stickers','love like favourite','#ec4899','#e50914',(x,c)=>{heart(x);x.fillStyle=c;x.fill();}),
 E('sticker-bolt','Lightning','Stickers','energy fast power','#facc15','#f59e0b',(x,c)=>{bolt(x);x.fillStyle=c;x.fill();}),
 E('sticker-flame','Flame','Stickers','hot fire trending','#f97316','#e50914',(x,c,c2)=>{x.beginPath();x.moveTo(0,-46);x.bezierCurveTo(30,-14,40,4,40,20);x.bezierCurveTo(40,42,22,48,0,48);x.bezierCurveTo(-22,48,-40,42,-40,20);x.bezierCurveTo(-40,2,-26,-8,-16,-24);x.bezierCurveTo(-12,-10,-4,-4,2,-8);x.bezierCurveTo(0,-22,-2,-34,0,-46);x.fillStyle=c;x.fill();x.beginPath();x.moveTo(0,6);x.bezierCurveTo(16,22,18,34,0,42);x.bezierCurveTo(-18,34,-16,22,0,6);x.fillStyle=c2;x.fill();}),
 E('sticker-crown','Crown','Stickers','king premium royal','#facc15','#d97706',(x,c)=>{poly(x,[[-42,30],[-46,-22],[-18,2],[0,-34],[18,2],[46,-22],[42,30]]);x.fillStyle=c;x.fill();x.fillRect(-42,36,84,10);}),
 E('sticker-check','Check Mark','Stickers','done correct yes','#22c55e','#16a34a',(x,c)=>{x.strokeStyle=c;check(x,16);}),
 E('sticker-cross','Cross Mark','Stickers','wrong no cancel','#ef4444','#b91c1c',(x,c)=>{x.strokeStyle=c;x.lineWidth=16;x.lineCap='round';x.beginPath();x.moveTo(-28,-28);x.lineTo(28,28);x.moveTo(28,-28);x.lineTo(-28,28);x.stroke();}),
 E('sticker-sparkle','Sparkles','Stickers','magic shine new','#facc15','#ec4899',(x,c,c2)=>{star(x,4,34,8);x.fillStyle=c;x.fill();x.save();x.translate(30,-28);star(x,4,16,4);x.fillStyle=c2;x.fill();x.restore();x.save();x.translate(-32,26);star(x,4,13,3);x.fill();x.restore();}),
 E('sticker-smiley','Smiley','Stickers','happy face emoji','#facc15','#854d0e',(x,c,c2)=>{circ(x,0,0,42);x.fillStyle=c;x.fill();x.fillStyle=c2;circ(x,-15,-12,5);x.fill();circ(x,15,-12,5);x.fill();x.strokeStyle=c2;x.lineWidth=6;x.lineCap='round';x.beginPath();x.arc(0,4,22,0.25,Math.PI-0.25);x.stroke();}),
 E('sticker-exclaim','Exclamation','Stickers','warning alert wow','#f59e0b','#ffffff',(x,c,c2)=>{star(x,12,44,34);x.fillStyle=c;x.fill();x.fillStyle=c2;x.font='900 52px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('!',0,2);}),
 E('sticker-question','Question','Stickers','quiz mystery why','#38bdf8','#ffffff',(x,c,c2)=>{circ(x,0,0,42);x.fillStyle=c;x.fill();x.fillStyle=c2;x.font='900 54px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('?',0,3);}),
 /* Badges */
 E('badge-sale','SALE Burst','Badges','offer discount shop','#e50914','#ffffff',(x,c,c2)=>{star(x,14,46,36);x.fillStyle=c;x.fill();x.fillStyle=c2;x.font='900 24px system-ui';x.textAlign='center';x.textBaseline='middle';x.fillText('SALE',0,1);}),
 E('badge-new','NEW Pill','Badges','fresh launch new','#22c55e','#ffffff',(x,c,c2)=>pillText(x,'NEW',c2,c,28)),
 E('badge-hot','HOT Pill','Badges','trending viral hot','#f97316','#ffffff',(x,c,c2)=>pillText(x,'HOT',c2,c,28)),
 E('badge-pro','PRO Pill','Badges','premium pro upgrade','#8b5cf6','#ffffff',(x,c,c2)=>pillText(x,'PRO',c2,c,28)),
 E('badge-free','FREE Pill','Badges','free offer zero','#06b6d4','#ffffff',(x,c,c2)=>pillText(x,'FREE',c2,c,26)),
 E('badge-percent','50% OFF','Badges','discount percent sale','#ec4899','#ffffff',(x,c,c2)=>{circ(x,0,0,43);x.fillStyle=c;x.fill();x.fillStyle=c2;x.textAlign='center';x.textBaseline='middle';x.font='900 27px system-ui';x.fillText('50%',0,-11);x.font='800 19px system-ui';x.fillText('OFF',0,16);}),
 E('badge-verified','Verified','Badges','verified tick trust','#2563eb','#ffffff',(x,c,c2)=>{star(x,12,43,36);x.fillStyle=c;x.fill();x.strokeStyle=c2;check(x,11);}),
 E('badge-stars','5 Star Rating','Badges','rating review stars','#facc15','#111827',(x,c)=>{rr(x,-48,-20,96,40,20);x.fillStyle='rgba(17,24,39,.92)';x.fill();x.fillStyle=c;for(let i=0;i<5;i++){x.save();x.translate(-34+i*17,0);star(x,5,8,3.4);x.fill();x.restore();}}),
 /* Frames */
 E('frame-rounded','Rounded Frame','Frames','border photo frame','#ffffff','#e50914',(x,c)=>{rr(x,-42,-34,84,68,16);x.strokeStyle=c;x.lineWidth=7;x.stroke();}),
 E('frame-polaroid','Polaroid','Frames','photo instant print','#ffffff','#cbd5e1',(x,c)=>{x.fillStyle=c;x.fillRect(-36,-44,72,88);x.fillStyle='#1e293b';x.fillRect(-28,-36,56,56);circ(x,12,-18,8);x.fillStyle='#facc15';x.fill();poly(x,[[-28,20],[-6,-8],[8,8],[18,-4],[28,20]]);x.fillStyle='#22c55e';x.fill();}),
 E('frame-circle','Circle Frame','Frames','round avatar profile','#ec4899','#8b5cf6',(x,c,c2)=>{circ(x,0,0,40);x.strokeStyle=grad(x,c,c2);x.lineWidth=9;x.stroke();}),
 E('frame-corners','Corner Brackets','Frames','focus camera corners','#ffffff','#e50914',(x,c)=>{x.strokeStyle=c;x.lineWidth=8;x.lineCap='round';[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sy])=>{x.beginPath();x.moveTo(sx*42,sy*20);x.lineTo(sx*42,sy*42);x.lineTo(sx*20,sy*42);x.stroke();});}),
 E('frame-film','Film Strip','Frames','cinema movie film','#111827','#ffffff',(x,c,c2)=>{x.fillStyle=c;x.fillRect(-46,-34,92,68);x.fillStyle=c2;for(let i=0;i<4;i++){x.fillRect(-40+i*22,-28,12,9);x.fillRect(-40+i*22,19,12,9);}x.fillStyle='#334155';x.fillRect(-34,-13,68,26);}),
 E('frame-phone','Phone Frame','Frames','mobile mockup phone','#111827','#38bdf8',(x,c,c2)=>{rr(x,-24,-46,48,92,12);x.fillStyle=c;x.fill();x.strokeStyle=c2;x.lineWidth=4;x.stroke();rr(x,-18,-36,36,66,6);x.fillStyle='#1e3a5f';x.fill();circ(x,0,38,4);x.fillStyle=c2;x.fill();}),
 E('frame-dashed','Dashed Frame','Frames','coupon cut border','#facc15','#f59e0b',(x,c)=>{rr(x,-44,-32,88,64,10);x.strokeStyle=c;x.lineWidth=6;x.setLineDash([12,9]);x.stroke();x.setLineDash([]);}),
 E('frame-double','Double Frame','Frames','elegant border gold','#d4af37','#92400e',(x,c)=>{x.strokeStyle=c;x.lineWidth=5;x.strokeRect(-44,-34,88,68);x.lineWidth=2;x.strokeRect(-36,-26,72,52);}),
 /* Gradients */
 E('grad-sunset','Sunset Gradient','Gradients','sunset orange pink blob','#f97316','#ec4899',(x,c,c2)=>{circ(x,0,0,42);x.fillStyle=grad(x,c,c2);x.fill();}),
 E('grad-ocean','Ocean Wave','Gradients','ocean blue wave water','#06b6d4','#2563eb',(x,c,c2)=>{x.beginPath();x.moveTo(-48,18);x.bezierCurveTo(-24,-22,0,38,24,-6);x.bezierCurveTo(36,-26,44,-18,48,-8);x.lineTo(48,42);x.lineTo(-48,42);x.closePath();x.fillStyle=grad(x,c,c2);x.fill();}),
 E('grad-glow-purple','Purple Glow','Gradients','glow neon purple light','#a855f7','#6366f1',(x,c)=>{const g=x.createRadialGradient(0,0,2,0,0,48);g.addColorStop(0,'#fff');g.addColorStop(.35,c);g.addColorStop(1,'rgba(99,102,241,0)');circ(x,0,0,48);x.fillStyle=g;x.fill();}),
 E('grad-glow-red','Red Glow','Gradients','glow red stage light','#e50914','#7f1d1d',(x,c)=>{const g=x.createRadialGradient(0,0,2,0,0,48);g.addColorStop(0,'#ffd7d7');g.addColorStop(.35,c);g.addColorStop(1,'rgba(127,29,29,0)');circ(x,0,0,48);x.fillStyle=g;x.fill();}),
 E('grad-rainbow','Rainbow Bar','Gradients','rainbow colour pride bar','#ef4444','#8b5cf6',(x)=>{const g=x.createLinearGradient(-48,0,48,0);['#ef4444','#f97316','#facc15','#22c55e','#38bdf8','#8b5cf6'].forEach((c,i)=>g.addColorStop(i/5,c));rr(x,-48,-14,96,28,14);x.fillStyle=g;x.fill();}),
 E('grad-ring','Gradient Ring','Gradients','ring gradient story','#ec4899','#f59e0b',(x,c,c2)=>{circ(x,0,0,36);x.strokeStyle=grad(x,c,c2);x.lineWidth=13;x.stroke();}),
 E('grad-triangle','Gradient Triangle','Gradients','triangle gradient mesh','#22d3ee','#a78bfa',(x,c,c2)=>{poly(x,[[0,-44],[42,34],[-42,34]]);x.fillStyle=grad(x,c,c2);x.fill();}),
 E('grad-aurora','Aurora Blob','Gradients','aurora blob organic gradient','#34d399','#818cf8',(x,c,c2)=>{x.beginPath();x.moveTo(-30,-34);x.bezierCurveTo(18,-52,48,-14,38,18);x.bezierCurveTo(28,48,-18,50,-36,26);x.bezierCurveTo(-52,4,-48,-22,-30,-34);x.fillStyle=grad(x,c,c2);x.fill();}),
 /* Icons */
 E('icon-play','Play Button','Icons','play video start','#e50914','#ffffff',(x,c,c2)=>{circ(x,0,0,42);x.fillStyle=c;x.fill();poly(x,[[-13,-20],[24,0],[-13,20]]);x.fillStyle=c2;x.fill();}),
 E('icon-pause','Pause Button','Icons','pause stop video','#111827','#ffffff',(x,c,c2)=>{circ(x,0,0,42);x.fillStyle=c;x.fill();x.fillStyle=c2;x.fillRect(-18,-20,12,40);x.fillRect(7,-20,12,40);}),
 E('icon-camera','Camera','Icons','camera photo shoot','#334155','#38bdf8',(x,c,c2)=>{rr(x,-44,-26,88,58,12);x.fillStyle=c;x.fill();x.fillRect(-16,-38,32,14);circ(x,0,3,19);x.fillStyle=c2;x.fill();circ(x,0,3,10);x.fillStyle='#0f172a';x.fill();circ(x,32,-14,5);x.fillStyle='#facc15';x.fill();}),
 E('icon-mic','Microphone','Icons','mic podcast voice record','#e50914','#1f2937',(x,c,c2)=>{rr(x,-13,-44,26,52,13);x.fillStyle=c;x.fill();x.strokeStyle=c2;x.lineWidth=7;x.lineCap='round';x.beginPath();x.arc(0,-4,26,0.15,Math.PI-0.15);x.stroke();x.beginPath();x.moveTo(0,24);x.lineTo(0,40);x.moveTo(-18,44);x.lineTo(18,44);x.stroke();}),
 E('icon-music','Music Note','Icons','music song audio note','#a855f7','#ec4899',(x,c,c2)=>{x.fillStyle=grad(x,c,c2);x.fillRect(14,-42,9,58);x.fillRect(-16,-32,9,48);poly(x,[[14,-42],[23,-42],[23,-28],[-7,-18],[-7,-32],[14,-32]]);circ(x,4,20,13);x.fill();circ(x,-26,20,13);x.fill();}),
 E('icon-bell','Bell','Icons','bell notify subscribe alert','#facc15','#92400e',(x,c)=>{x.beginPath();x.moveTo(0,-42);x.bezierCurveTo(24,-42,30,-18,30,4);x.lineTo(38,24);x.lineTo(-38,24);x.lineTo(-30,4);x.bezierCurveTo(-30,-18,-24,-42,0,-42);x.fillStyle=c;x.fill();circ(x,0,36,9);x.fill();}),
 E('icon-share','Share','Icons','share send forward','#2563eb','#ffffff',(x,c)=>{x.strokeStyle=c;x.lineWidth=8;[[34,-30],[-32,0],[34,30]].forEach(p=>{circ(x,p[0],p[1],13);x.fillStyle=c;x.fill();});x.beginPath();x.moveTo(-20,-6);x.lineTo(22,-24);x.moveTo(-20,6);x.lineTo(22,24);x.stroke();}),
 E('icon-download','Download','Icons','download save arrow','#22c55e','#ffffff',(x,c)=>{poly(x,[[-11,-42],[11,-42],[11,4],[28,4],[0,36],[-28,4],[-11,4]]);x.fillStyle=c;x.fill();x.fillRect(-36,40,72,8);}),
 E('icon-search','Search','Icons','search find magnifier','#ffffff','#38bdf8',(x,c)=>{circ(x,-10,-10,28);x.strokeStyle=c;x.lineWidth=11;x.stroke();x.lineCap='round';x.beginPath();x.moveTo(12,12);x.lineTo(38,38);x.stroke();}),
 E('icon-gear','Settings Gear','Icons','settings gear options','#94a3b8','#334155',(x,c,c2)=>{star(x,8,44,32);x.fillStyle=c;x.fill();circ(x,0,0,17);x.fillStyle=c2;x.fill();}),
];
const CATEGORIES=['All',...new Set(CATALOG.map(e=>e.cat))];
const byId=id=>CATALOG.find(e=>e.id===id);
function search(q,cat){
  q=(q||'').trim().toLowerCase();
  return CATALOG.filter(e=>(!cat||cat==='All'||e.cat===cat)&&
    (!q||(e.name+' '+e.cat+' '+e.tags).toLowerCase().includes(q)));
}
/* draw one element centred at 0,0, scaled so unit box = size px tall-ish */
function draw(ctx,el,size,color,color2){
  if(!el)return;
  ctx.save();ctx.scale(size/100,size/100);
  el.draw(ctx,color||el.c1,color2||el.c2);
  ctx.restore();
}
window.VexelElements={CATALOG,CATEGORIES,byId,search,draw};

/* ---------- UI: searchable grid, click = add overlay layer ---------- */
document.addEventListener('DOMContentLoaded',()=>{
  const grid=$('elementsGrid');if(!grid)return;
  const api=window.VexelAPI;
  let cat='All';
  const toast=msg=>{const t=$('toast');if(!t)return;t.textContent=msg;t.hidden=false;
    clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,4200);};
  /* category chips */
  const chips=$('elementCats');
  if(chips)CATEGORIES.forEach(c=>{
    const b=document.createElement('button');b.type='button';b.textContent=c;
    b.className='elChip'+(c==='All'?' on':'');b.setAttribute('aria-pressed',c==='All');
    b.onclick=()=>{cat=c;chips.querySelectorAll('.elChip').forEach(x=>{
      x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b);});render();};
    chips.append(b);});
  function render(){
    const q=$('elementSearch')?$('elementSearch').value:'';
    const list=search(q,cat);
    grid.innerHTML='';
    if($('elementCount'))$('elementCount').textContent=
      list.length+' free elements · tap to add to selected clip';
    if(!list.length){grid.innerHTML='<p class="elEmpty">No elements match — try “arrow”, “badge”, “frame”…</p>';return;}
    list.forEach(el=>{
      const b=document.createElement('button');b.type='button';b.className='elTile';
      b.title='Add '+el.name+' ('+el.cat+') as overlay layer';
      b.setAttribute('aria-label','Add element '+el.name);
      const cv=document.createElement('canvas');cv.width=96;cv.height=96;
      const ctx=cv.getContext('2d');ctx.translate(48,48);draw(ctx,el,82);
      const label=document.createElement('span');label.textContent=el.name;
      b.append(cv,label);
      b.onclick=()=>addElement(el);
      grid.append(b);});
  }
  function addElement(el){
    if(!api||!window.VexelPro)return toast('Editor still loading — try again');
    const c=api.sel();
    if(!c)return toast('Select a clip on the timeline first, then tap an element');
    const size=$('elementSize')?+$('elementSize').value:110;
    const useColor=$('elementColorOn')&&$('elementColorOn').checked;
    window.VexelPro.ensure(c).overlays.push({
      kind:'element',element:el.id,text:el.name,shape:el.cat,
      x:50,y:36,size:size,
      color:useColor&&$('elementColor')?$('elementColor').value:el.c1,
      bg:el.c2,opacity:1,blend:'normal',rotation:0,anim:'pop',start:0,end:1});
    api.draw();
    toast(el.name+' added as overlay layer ✓ (Layers list to remove)');
    /* refresh overlay list if pro.js rendered one */
    const list=$('overlayList');
    if(list){const row=document.createElement('div');row.className='row';
      const s=document.createElement('span');
      s.textContent=window.VexelPro.ensure(c).overlays.length+'. '+el.name+' (element)';
      const del=document.createElement('button');del.textContent='✕';
      del.setAttribute('aria-label','Delete element layer');
      const ov=window.VexelPro.ensure(c).overlays;
      del.onclick=()=>{const i=ov.findIndex(o=>o.kind==='element'&&o.element===el.id);
        if(i>=0)ov.splice(i,1);row.remove();api.draw();};
      row.append(s,del);list.append(row);}
  }
  if($('elementSearch'))$('elementSearch').addEventListener('input',render);
  render();
});
})();
