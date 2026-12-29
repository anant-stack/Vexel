'use strict';
const $=id=>document.getElementById(id);
const canvas=$('stage'),ctx=canvas.getContext('2d');
let clips=[],selId=null,playT=0,playing=false,lastTs=0,pxPerSec=46,uid=1;
const RATIOS={'16:9':[1280,720],'9:16':[720,1280],'1:1':[960,960],'4:5':[864,1080]};
function mkClip(o){return Object.assign({id:uid++,type:'demo',name:'Clip',dur:2.5,speed:1,vol:1,zoomA:1,zoomB:1.15,panX:0,panY:0,filter:'none',trans:'cut',text:'',pill:'',number:0,caption:'',motion:'none',hue:Math.random()*360,src:null,el:null},o)}
function total(){return clips.reduce((a,c)=>a+c.dur,0)}
function clipAt(t){let a=0;for(const c of clips){if(t<a+c.dur)return{clip:c,local:t-a,start:a};a+=c.dur}return clips.length?{clip:clips[clips.length-1],local:clips[clips.length-1].dur,start:total()-clips[clips.length-1].dur}:null}
function sel(){return clips.find(c=>c.id===selId)||null}
function demo(){clips=[mkClip({name:'Hook — Fatal Number',text:'THE NUMBER',number:495000,pill:'2026',caption:'495,000 gone. How?',filter:'darkred',motion:'counter',hue:0}),
mkClip({name:'Rise',text:'THE RISE',pill:'2019',caption:'It started small… then exploded.',motion:'arrow-rise',hue:220}),
mkClip({name:'Peak',text:'THE PEAK',number:2700000000,pill:'PEAK',caption:'At the peak, billions flowed in.',motion:'chart',hue:45}),
mkClip({name:'Crack',text:'THE CRACK',pill:'WARNING',caption:'Then one decision cracked everything.',trans:'shake',motion:'glitch',hue:280}),
mkClip({name:'Fall',text:'THE FALL',number:0,pill:'BANKRUPT',caption:'Months later, it was over.',trans:'flash',filter:'darkred',motion:'arrow-fall',hue:0})];
selId=clips[0].id;playT=0;renderTimeline();syncPanel();draw()}
function renderTimeline(){
 const mk=(c,cls)=>{const d=document.createElement('div');d.className='clip '+cls+(c.id===selId?' sel':'');d.style.width=Math.max(54,c.dur*pxPerSec)+'px';d.draggable=true;d.dataset.id=c.id;
  d.innerHTML='';d.append(document.createTextNode(c.name));const s=document.createElement('small');s.textContent=c.dur.toFixed(1)+'s · '+c.trans+' · '+c.filter;d.append(s);
  d.onclick=()=>{selId=c.id;let a=0;for(const x of clips){if(x.id===c.id)break;a+=x.dur}playT=a;renderTimeline();syncPanel();draw()};
  d.ondragstart=e=>e.dataTransfer.setData('text/plain',String(c.id));
  d.ondragover=e=>e.preventDefault();
  d.ondrop=e=>{e.preventDefault();const from=+e.dataTransfer.getData('text/plain');const i=clips.findIndex(x=>x.id===from),j=clips.findIndex(x=>x.id===c.id);if(i<0||j<0)return;const[m]=clips.splice(i,1);clips.splice(j,0,m);renderTimeline();draw()};
  return d};
 $('trackV').replaceChildren(...clips.map(c=>mk(c,'')));
 $('trackT').replaceChildren(...clips.filter(c=>c.text||c.caption).map(c=>mk(c,'textClip')));
 $('trackA').replaceChildren(...clips.map(c=>mk(c,'audioClip')));
 updatePlayhead()}
function updatePlayhead(){$('playhead').style.left=(5+playT*pxPerSec)+'px';$('timeLabel').textContent=playT.toFixed(1)+' / '+total().toFixed(1)+'s';$('scrub').value=total()?Math.round(playT/total()*1000):0}
function syncPanel(){const c=sel();$('selName').textContent=c?c.name:'None — tap a clip';if(!c)return;
 $('pDur').value=c.dur;$('pSpeed').value=c.speed;$('pVol').value=c.vol;$('pZoomA').value=c.zoomA;$('pZoomB').value=c.zoomB;$('pPanX').value=c.panX;$('pPanY').value=c.panY;
 $('pFilter').value=c.filter;$('pTrans').value=c.trans;$('pMotion').value=c.motion||'none';$('pText').value=c.text;$('pPill').value=c.pill;$('pNumber').value=c.number||''}
const FILTERS={none:'none',darkred:'contrast(1.15) saturate(1.2) brightness(.82)',cinematic:'contrast(1.1) saturate(.85) sepia(.25)',vivid:'saturate(1.6) contrast(1.1)',mono:'grayscale(1) contrast(1.15)',warm:'sepia(.45) saturate(1.2)',cold:'hue-rotate(25deg) saturate(.9) brightness(1.05)'};
function fmtNum(n){if(n>=1e9)return'$'+(n/1e9).toFixed(1)+'B';if(n>=1e6)return'$'+(n/1e6).toFixed(1)+'M';return Math.round(n).toLocaleString('en-US')}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function draw(){
 const W=canvas.width,H=canvas.height;ctx.filter='none';ctx.globalAlpha=1;ctx.fillStyle='#0a0a10';ctx.fillRect(0,0,W,H);
 const at=clipAt(playT);if(!at){ctx.fillStyle='#fff';ctx.font='700 42px system-ui';ctx.textAlign='center';ctx.fillText('Add media or tap Demo Clips',W/2,H/2);updatePlayhead();return}
 const c=at.clip,p=Math.min(1,at.local/c.dur);
 // transition in (first 0.35s)
 let alpha=1,slide=0,shake=0,flash=0,zoomT=0;
 if(at.local<0.35){const q=at.local/0.35;if(c.trans==='fade')alpha=q;if(c.trans==='slide')slide=(1-q)*W*0.6;if(c.trans==='shake')shake=(1-q)*18;if(c.trans==='flash')flash=1-q;if(c.trans==='zoom')zoomT=(1-q)*0.6;if(c.trans==='glitch')shake=(1-q)*26;if(c.trans==='lightleak')flash=(1-q)*0.55}
 const pr=window.VexelPro?VexelPro.ensure(c):null;
 const zoomBase=pr?VexelPro.kfVal(c,'zoom',c.zoomA+(c.zoomB-c.zoomA)*p,p):c.zoomA+(c.zoomB-c.zoomA)*p;
 const zoom=zoomBase*(1+zoomT)*(pr&&pr.stab?1.08:1);
 const panX=pr?VexelPro.kfVal(c,'panX',c.panX*p,p):c.panX*p;
 const panY=pr?VexelPro.kfVal(c,'panY',c.panY*p,p):c.panY*p;
 ctx.save();ctx.globalAlpha=alpha*(pr?VexelPro.kfVal(c,'opacity',pr.opacity,p):1);
 ctx.globalCompositeOperation=pr?pr.blend:'normal';
 ctx.filter=(FILTERS[c.filter]||'none')+(pr?VexelPro.filterFor(c,p):'');
 if(pr)VexelPro.maskPath(ctx,W,H,pr);
 ctx.translate(W/2+slide+(shake?(Math.random()-.5)*shake:0),H/2+(shake?(Math.random()-.5)*shake:0));
 if(pr)ctx.rotate(VexelPro.kfVal(c,'rotation',pr.rotation,p)*Math.PI/180);
 ctx.scale(zoom,zoom);ctx.translate(-W/2+panX,-H/2+panY);
 if(c.el&&(c.type==='video'||c.type==='image')){
   const el=c.el,iw=el.videoWidth||el.naturalWidth||W,ih=el.videoHeight||el.naturalHeight||H,s=Math.max(W/iw,H/ih);
   try{if(pr&&pr.chromaOn&&VexelPro.chromaDraw(ctx,el,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s,pr)){}else ctx.drawImage(el,(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s)}catch(e){}
 }else{
   const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'hsl('+c.hue+',70%,22%)');g.addColorStop(1,'hsl('+((c.hue+60)%360)+',80%,8%)');
   ctx.fillStyle=g;ctx.fillRect(-W*0.3,-H*0.3,W*1.6,H*1.6);
   ctx.fillStyle='rgba(255,255,255,.08)';for(let i=0;i<7;i++){ctx.beginPath();ctx.arc((i*197+at.local*30)%W,(i*131)%H,60+i*22,0,7);ctx.fill()}
 }
 ctx.restore();
 if(c.filter==='darkred'){const v=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(60,0,0,.75)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
 if(flash>0){ctx.fillStyle='rgba(255,255,255,'+(flash*0.85)+')';ctx.fillRect(0,0,W,H)}
 ctx.textAlign='center';
 if(c.pill&&!['pill-pop','lower-third','notification'].includes(c.motion)){ctx.font='700 '+Math.round(H*0.035)+'px system-ui';const w=ctx.measureText(c.pill).width+44;ctx.fillStyle='#e50914';roundRect(W/2-w/2,H*0.07,w,H*0.06,H*0.03);ctx.fill();ctx.fillStyle='#fff';ctx.fillText(c.pill,W/2,H*0.07+H*0.043)}
 if(c.text&&!['kinetic','lower-third','chart','logo-reveal','notification','glitch','sticker-pop'].includes(c.motion)){ctx.font='900 '+Math.round(H*0.085)+'px system-ui';ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=18;ctx.fillStyle='#fff';ctx.fillText(c.text,W/2,H*0.34);ctx.shadowBlur=0}
 if(c.number>0&&!['counter','cash-pop'].includes(c.motion)){const val=c.number*Math.min(1,p*1.6);ctx.font='900 '+Math.round(H*0.11)+'px system-ui';ctx.fillStyle='#ffd60a';ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=20;ctx.fillText(fmtNum(val),W/2,H*0.52);ctx.shadowBlur=0;
   // falling arrow
   ctx.strokeStyle='#ff2a2a';ctx.lineWidth=Math.max(5,H*0.012);ctx.beginPath();ctx.moveTo(W*0.72,H*0.40);ctx.lineTo(W*0.84,H*0.58);ctx.stroke();
   ctx.fillStyle='#ff2a2a';ctx.beginPath();ctx.moveTo(W*0.84,H*0.62);ctx.lineTo(W*0.80,H*0.55);ctx.lineTo(W*0.88,H*0.55);ctx.closePath();ctx.fill()}
 if(window.VexelMotion)VexelMotion.draw(ctx,W,H,c,p,at.local);
 if(pr)VexelPro.drawOverlays(ctx,W,H,c,p,at.local);
 if(c.caption){ // word-highlight captions in safe zone
   const words=c.caption.split(/\s+/),active=Math.floor(p*words.length);
   ctx.font='800 '+Math.round(H*0.042)+'px system-ui';
   const widths=words.map(w=>ctx.measureText(w+' ').width),tot=widths.reduce((a,b)=>a+b,0);
   let x=W/2-tot/2;const y=H*0.80;
   ctx.fillStyle='rgba(0,0,0,.55)';roundRect(W/2-tot/2-16,y-H*0.05,tot+32,H*0.075,14);ctx.fill();
   ctx.textAlign='left';words.forEach((w,i)=>{ctx.fillStyle=i===active?'#ffd60a':'#fff';ctx.fillText(w+' ',x,y);x+=widths[i]});ctx.textAlign='center'}
 if($('safeZone').checked){ctx.strokeStyle='rgba(0,255,170,.5)';ctx.setLineDash([8,8]);ctx.lineWidth=2;ctx.strokeRect(W*0.05,H*0.05,W*0.9,H*0.82);ctx.setLineDash([])}
 updatePlayhead()}
// playback + synth audio
let AC=null,master=null,exportDest=null,lastClipId=null,bassNode=null,trebleNode=null;
function audio(){if(AC)return AC;AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=0.5;bassNode=AC.createBiquadFilter();bassNode.type='lowshelf';bassNode.frequency.value=200;trebleNode=AC.createBiquadFilter();trebleNode.type='highshelf';trebleNode.frequency.value=4000;master.connect(bassNode);bassNode.connect(trebleNode);trebleNode.connect(AC.destination);return AC}
function tone(f,t0,dur,type,vol,dest){const o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.value=f;g.gain.setValueAtTime(vol||0.15,t0);g.gain.exponentialRampToValueAtTime(0.001,t0+dur);o.connect(g);g.connect(master);if(dest)g.connect(dest);o.start(t0);o.stop(t0+dur)}
function sfxFor(c,dest){if(!$('sfxToggle').checked)return;audio();const t=AC.currentTime+0.02;
 tone(180,t,0.18,'sawtooth',0.05,dest); // whoosh-ish impact
 if(c.number>0&&!['counter','cash-pop'].includes(c.motion)){tone(1568,t+0.1,0.25,'sine',0.16,dest);tone(2093,t+0.22,0.3,'sine',0.12,dest)} // cash ting
 if(/bankrupt|fall|crash/i.test(c.pill+' '+c.text))tone(880,t+0.05,0.35,'triangle',0.16,dest); // notification
 tone(55,t,Math.min(c.dur,2.5),'sine',0.07,dest);tone(82.4,t,Math.min(c.dur,2.5),'sine',0.04,dest)} // dark BGM root
function tick(ts){if(!playing)return;const dt=Math.min(0.05,(ts-lastTs)/1000||0);lastTs=ts;playT+=dt;
 if(playT>=total()){playT=0;playing=false;$('playBtn').textContent='▶ Play';draw();return}
 const at=clipAt(playT);
 if(at&&at.clip.id!==lastClipId){lastClipId=at.clip.id;sfxFor(at.clip,exportDest);
   clips.forEach(c=>{if(c.el&&c.type==='video'){if(c===at.clip){c.el.currentTime=Math.min(at.local*c.speed,c.el.duration||at.local);c.el.playbackRate=window.VexelPro?VexelPro.lerp(VexelPro.ensure(c).speedA,VexelPro.ensure(c).speedB,Math.min(1,at.local/c.dur)):c.speed;c.el.volume=c.vol;c.el.play().catch(()=>{})}else c.el.pause()}})}
 const at2=clipAt(playT);if(at2&&at2.clip.el&&at2.clip.type==='video'&&window.VexelPro){const pr2=VexelPro.ensure(at2.clip);let v=at2.clip.vol;if(pr2.fadeIn>0)v*=Math.min(1,at2.local/pr2.fadeIn);if(pr2.fadeOut>0)v*=Math.min(1,(at2.clip.dur-at2.local)/pr2.fadeOut);try{at2.clip.el.volume=Math.max(0,Math.min(1,v))}catch(e){}}
 draw();requestAnimationFrame(tick)}
$('playBtn').onclick=()=>{if(!clips.length)demo();audio();AC.resume();playing=!playing;$('playBtn').textContent=playing?'⏸ Pause':'▶ Play';lastTs=performance.now();lastClipId=null;if(playing)requestAnimationFrame(tick);else clips.forEach(c=>c.el&&c.el.pause&&c.el.pause())};
$('scrub').oninput=e=>{playT=total()*e.target.value/1000;draw()};
$('ratio').onchange=e=>{const[w,h]=RATIOS[e.target.value];canvas.width=w;canvas.height=h;draw()};
$('demoBtn').onclick=demo;
$('mediaInput').onchange=e=>{[...e.target.files].sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true})).forEach(f=>{
 const url=URL.createObjectURL(f);
 if(f.type.startsWith('video')){const v=document.createElement('video');v.src=url;v.muted=false;v.playsInline=true;v.preload='auto';v.onloadedmetadata=()=>{const c=mkClip({type:'video',name:f.name,dur:Math.min(15,v.duration||3),src:url,el:v});clips.push(c);selId=c.id;renderTimeline();syncPanel();draw()}}
 else if(f.type.startsWith('image')){const im=new Image();im.onload=()=>{const c=mkClip({type:'image',name:f.name,src:url,el:im});clips.push(c);selId=c.id;renderTimeline();syncPanel();draw()};im.src=url}
 else if(f.type.startsWith('audio')){const c=mkClip({type:'audio',name:'🎵 '+f.name,dur:5,hue:160});clips.push(c);renderTimeline();draw()}
});};
$('textBtn').onclick=()=>{const c=mkClip({name:'Text',text:'YOUR TEXT',caption:''});clips.push(c);selId=c.id;renderTimeline();syncPanel();draw()};
$('captionBtn').onclick=()=>{$('captions').focus()};
$('applyCaptions').onclick=()=>{const lines=$('captions').value.split('\n').map(s=>s.trim()).filter(Boolean);clips.forEach((c,i)=>{if(lines[i])c.caption=lines[i]});renderTimeline();draw()};
$('zoomIn').onclick=()=>{pxPerSec=Math.min(120,pxPerSec*1.25);renderTimeline();draw()};
$('zoomOut').onclick=()=>{pxPerSec=Math.max(16,pxPerSec/1.25);renderTimeline();draw()};
$('pMotion').innerHTML=VexelMotion.TEMPLATES.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('');
$('pMotion').onchange=e=>{const c=sel();if(c){c.motion=e.target.value;renderTimeline();draw()}};
// panel bindings
[['pDur','dur',parseFloat],['pSpeed','speed',parseFloat],['pVol','vol',parseFloat],['pZoomA','zoomA',parseFloat],['pZoomB','zoomB',parseFloat],['pPanX','panX',parseFloat],['pPanY','panY',parseFloat]].forEach(([id,k,f])=>{$(id).oninput=e=>{const c=sel();if(c){c[k]=f(e.target.value);renderTimeline();draw()}}});
$('pFilter').onchange=e=>{const c=sel();if(c){c.filter=e.target.value;renderTimeline();draw()}};
$('pTrans').onchange=e=>{const c=sel();if(c){c.trans=e.target.value;renderTimeline();draw()}};
$('pText').oninput=e=>{const c=sel();if(c){c.text=e.target.value.toUpperCase();renderTimeline();draw()}};
$('pPill').oninput=e=>{const c=sel();if(c){c.pill=e.target.value.toUpperCase();renderTimeline();draw()}};
$('pNumber').oninput=e=>{const c=sel();if(c){c.number=+e.target.value||0;draw()}};
$('splitBtn').onclick=()=>{const at=clipAt(playT);if(!at||at.local<0.2||at.local>at.clip.dur-0.2)return;const c=at.clip;const right=Object.assign({},c,{id:uid++,name:c.name+' (2)',dur:c.dur-at.local});c.dur=at.local;clips.splice(clips.indexOf(c)+1,0,right);selId=right.id;renderTimeline();syncPanel();draw()};
$('dupBtn').onclick=()=>{const c=sel();if(!c)return;const d=Object.assign({},c,{id:uid++,name:c.name+' copy'});clips.splice(clips.indexOf(c)+1,0,d);selId=d.id;renderTimeline();syncPanel();draw()};
$('delBtn').onclick=()=>{clips=clips.filter(c=>c.id!==selId);selId=clips[0]?.id||null;playT=0;renderTimeline();syncPanel();draw()};
function move(d){const i=clips.findIndex(c=>c.id===selId),j=i+d;if(i<0||j<0||j>=clips.length)return;[clips[i],clips[j]]=[clips[j],clips[i]];renderTimeline();draw()}
$('leftBtn').onclick=()=>move(-1);$('rightBtn').onclick=()=>move(1);
// Fortune & Fall preset + local AI rules
function applyPlan(plan){
 const pace=plan.pace||($('ratio').value==='9:16'?1.5:2.5);
 clips.forEach((c,i)=>{c.dur=pace;c.filter=plan.filter||'darkred';c.trans=['zoom','shake','glitch','flash'][i%4];c.motion=['counter','arrow-rise','chart','notification','arrow-fall','subscribe'][i%6];c.zoomA=1;c.zoomB=1.18;
   if(i===0&&plan.number)c.number=plan.number;if(i===0&&plan.pill)c.pill=plan.pill;if(i===0&&plan.text)c.text=plan.text});
 playT=0;renderTimeline();syncPanel();draw()}
$('fortuneBtn').onclick=()=>{if(!clips.length)demo();applyPlan({});$('aiStatus').textContent='Fortune & Fall preset applied ✓'};
function localPlan(prompt){const p=prompt.toLowerCase();const num=(p.replace(/,/g,'').match(/\d{3,}/)||[])[0];
 return{pace:/fast|short|quick/.test(p)?1.5:/slow/.test(p)?4:2.5,filter:/mono|black and white/.test(p)?'mono':/vivid|colorful/.test(p)?'vivid':/warm/.test(p)?'warm':'darkred',
 number:num?+num:0,pill:(prompt.match(/pill[:\s]+([A-Za-z0-9 ]{2,18})/i)||[])[1]?.trim().toUpperCase()||(/bankrupt/.test(p)?'BANKRUPT':''),text:/crash/.test(p)?'PRICE CRASHED':''}}
async function aiPlan(prompt){
 const provider=localStorage.getItem('vx_provider')||'local';
 const sys='Return ONLY JSON: {"pace":2.5,"filter":"darkred|cinematic|vivid|mono|warm|cold|none","number":0,"pill":"","text":""} for a Fortune & Fall style edit. User: '+prompt;
 try{
  if(provider==='gemini'&&localStorage.getItem('vx_gemini')){
   const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key='+encodeURIComponent(localStorage.getItem('vx_gemini')),
    {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:sys}]}]})});
   const j=await r.json();return JSON.parse(j.candidates[0].content.parts[0].text.replace(/```json|```/g,'').trim())}
  if(provider==='openrouter'&&localStorage.getItem('vx_or')){
   const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+localStorage.getItem('vx_or')},
    body:JSON.stringify({model:localStorage.getItem('vx_ormodel')||'openrouter/free',messages:[{role:'user',content:sys}]})});
   const j=await r.json();return JSON.parse(j.choices[0].message.content.replace(/```json|```/g,'').trim())}
 }catch(e){$('aiStatus').textContent='AI key/model error — used local rules instead.'}
 return localPlan(prompt)}
$('aiBtn').onclick=async()=>{if(!clips.length)demo();$('aiStatus').textContent='AI editing…';const plan=await aiPlan($('aiPrompt').value||'fortune and fall style');applyPlan(plan);$('aiStatus').textContent='AI edit applied ✓'};

// Prompt-to-Motion-Graphics: prompt -> safe spec JSON (never eval) -> canvas render
function localMotionSpec(prompt){const p=prompt.toLowerCase();
 const num=(p.replace(/,/g,'').match(/\$?\s*(\d+(?:\.\d+)?)\s*(b|m|k)?\b/)||[]);
 let number=0;if(num[1]){number=parseFloat(num[1])*(num[2]==='b'?1e9:num[2]==='m'?1e6:num[2]==='k'?1e3:1)}
 const motion=/chart|graph/.test(p)?'chart':/crash|fall|down|arrow/.test(p)?'arrow-fall':/rise|grow|up/.test(p)?'arrow-rise':
  /subscribe|follow/.test(p)?'subscribe':/notif|bell|alert/.test(p)?'notification':/cash|money|dollar|rich/.test(p)?'cash-pop':
  /logo|intro|reveal/.test(p)?'logo-reveal':/emoji|sticker|fire/.test(p)?'sticker-pop':/glitch/.test(p)?'glitch':
  /leak|light/.test(p)?'light-leak':/grain|film|vintage/.test(p)?'grain-vignette':/lower|name|title card/.test(p)?'lower-third':
  /kinetic|words|typography/.test(p)?'kinetic':/pill|label|badge/.test(p)?'pill-pop':'counter';
 const quoted=(prompt.match(/"([^"]{2,40})"/)||[])[1];
 return{motion,text:(quoted||(/crash/.test(p)?'PRICE CRASHED':/bankrupt/.test(p)?'BANKRUPT':'WATCH THIS')).toUpperCase(),
  pill:/bankrupt/.test(p)?'BANKRUPT':/2026/.test(p)?'2026':'VEXEL',number:number||495000,
  caption:prompt.slice(0,80),filter:/red|dark|crash|bankrupt/.test(p)?'darkred':'cinematic',dur:3,trans:'zoom'}}
async function motionSpec(prompt){
 const provider=localStorage.getItem('vx_provider')||'local';
 const sys='Return ONLY JSON motion spec {"motion":"counter|chart|arrow-fall|arrow-rise|kinetic|lower-third|logo-reveal|subscribe|notification|cash-pop|pill-pop|sticker-pop|glitch|light-leak|grain-vignette","text":"","pill":"","number":0,"caption":"","filter":"darkred","dur":3} for prompt: '+prompt;
 try{
  if(provider==='gemini'&&localStorage.getItem('vx_gemini')){
   const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key='+encodeURIComponent(localStorage.getItem('vx_gemini')),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:sys}]}]})});
   const j=await r.json();return JSON.parse(j.candidates[0].content.parts[0].text.replace(/```json|```/g,''))}
  if(provider==='openrouter'&&localStorage.getItem('vx_or')){
   const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+localStorage.getItem('vx_or')},body:JSON.stringify({model:localStorage.getItem('vx_ormodel')||'openrouter/free',messages:[{role:'user',content:sys}]})});
   const j=await r.json();return JSON.parse(j.choices[0].message.content.replace(/```json|```/g,''))}
 }catch(e){$('motionStatus').textContent='AI error — free local engine used.'}
 return localMotionSpec(prompt)}
$('motionGenBtn').onclick=async()=>{const prompt=$('motionPrompt').value.trim()||'red chart crashing $2.7B BANKRUPT';
 $('motionStatus').textContent='Generating motion…';const spec=await motionSpec(prompt);
 const valid=VexelMotion.TEMPLATES.map(t=>t[0]);
 const c=mkClip({name:'✨ '+prompt.slice(0,28),motion:valid.includes(spec.motion)?spec.motion:'counter',
  text:String(spec.text||'').toUpperCase().slice(0,40),pill:String(spec.pill||'').toUpperCase().slice(0,24),
  number:+spec.number||0,caption:String(spec.caption||'').slice(0,120),
  filter:FILTERS[spec.filter]?spec.filter:'darkred',dur:Math.max(1,Math.min(8,+spec.dur||3)),trans:'zoom',hue:0});
 clips.push(c);selId=c.id;playT=total()-c.dur;renderTimeline();syncPanel();draw();
 $('motionStatus').textContent='Motion added to timeline ✓ Previewing — tap Play.'};

// settings
$('settingsBtn').onclick=()=>{$('geminiKey').value=localStorage.getItem('vx_gemini')||'';$('orKey').value=localStorage.getItem('vx_or')||'';$('orModel').value=localStorage.getItem('vx_ormodel')||'openrouter/free';$('aiProvider').value=localStorage.getItem('vx_provider')||'local';$('settingsDlg').showModal()};
$('saveSettings').onclick=()=>{localStorage.setItem('vx_gemini',$('geminiKey').value.trim());localStorage.setItem('vx_or',$('orKey').value.trim());localStorage.setItem('vx_ormodel',$('orModel').value.trim());localStorage.setItem('vx_provider',$('aiProvider').value);$('settingsDlg').close()};
$('closeSettings').onclick=()=>$('settingsDlg').close();
// export (real-time capture; keep tab open)
$('exportBtn').onclick=async()=>{
 if(!clips.length)demo();audio();await AC.resume();
 const want=$('exportFmt').value;
 const mimes=want==='mp4'?['video/mp4;codecs=avc1,mp4a','video/mp4']:want==='webm'?['video/webm;codecs=vp9,opus','video/webm']:['video/mp4;codecs=avc1,mp4a','video/mp4','video/webm;codecs=vp9,opus','video/webm'];
 const mime=mimes.find(m=>window.MediaRecorder&&MediaRecorder.isTypeSupported(m));
 if(!mime){$('exportStatus').textContent='Export not supported in this browser. Try Chrome/Edge.';return}
 const stream=canvas.captureStream(30);exportDest=AC.createMediaStreamDestination();
 exportDest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
 const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:12000000}),chunks=[];
 rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
 rec.onstop=()=>{exportDest=null;const ext=mime.includes('mp4')?'mp4':'webm';const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(chunks,{type:mime}));a.download='vexel-video.'+ext;a.click();$('exportStatus').textContent='Exported '+ext.toUpperCase()+' ✓'};
 $('exportStatus').textContent='Exporting in real time — keep this tab open…';
 playT=0;playing=true;lastTs=performance.now();lastClipId=null;$('playBtn').textContent='⏸ Pause';
 rec.start(250);requestAnimationFrame(tick);
 const iv=setInterval(()=>{if(!playing||playT>=total()-0.05){clearInterval(iv);setTimeout(()=>rec.state!=='inactive'&&rec.stop(),300)}},200)};
window.VexelAPI={clips:()=>clips,sel,draw,renderTimeline,syncPanel,mkClip,clipAt,playT:()=>playT,
 setClips:list=>{clips=list;selId=clips[0]?.id||null;playT=0;renderTimeline();syncPanel();draw()},
 setMasterVol:v=>{audio();master.gain.value=v},setEQ:(b,t)=>{audio();if(bassNode)bassNode.gain.value=b;if(trebleNode)trebleNode.gain.value=t}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
demo();

/* ---- Installable app (PWA): web + system install ---- */
(function(){
  let deferred=null;
  const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const isiOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
  const dismissed=localStorage.getItem('vexel-install-dismissed')==='1';
  const show=()=>{ if(standalone) return; $('installBtn').hidden=false; if(!dismissed) $('installBar').hidden=false; };
  addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); deferred=e; show(); });
  if(isiOS&&!standalone) show(); // iOS has no beforeinstallprompt; show manual steps
  async function install(){
    if(deferred){ deferred.prompt(); const r=await deferred.userChoice; deferred=null;
      if(r.outcome==='accepted'){ $('installBtn').hidden=true; $('installBar').hidden=true; } return; }
    $('installSteps').textContent = isiOS
      ? 'On iPhone/iPad: tap the Share button in Safari, then "Add to Home Screen", then Add. Vexel will open full-screen like a normal app.'
      : 'In Chrome/Edge: open the browser menu (⋮) and tap "Install Vexel" / "Add to Home screen". On desktop you can also use the install icon in the address bar.';
    $('installDlg').showModal();
  }
  $('installBtn').onclick=install; $('installBtn2').onclick=install;
  $('installDismiss').onclick=()=>{ $('installBar').hidden=true; localStorage.setItem('vexel-install-dismissed','1'); };
  $('closeInstall').onclick=()=>$('installDlg').close();
  addEventListener('appinstalled',()=>{ $('installBtn').hidden=true; $('installBar').hidden=true; });
})();
