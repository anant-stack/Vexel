'use strict';
/* Vexel Pro module — original clean-room code.
   Feature ideas studied from public docs of CapCut / Premiere Pro / DaVinci Resolve /
   After Effects / Lightroom / Descript and premium YouTube explainer editing
   (motion graphics, layered overlays, kinetic text). No proprietary code or assets. */
(function(){
const $=id=>document.getElementById(id);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,p)=>a+(b-a)*p;

/* ---------- per-clip pro state ---------- */
function ensure(c){
  if(!c.pro)c.pro={opacity:1,blend:'normal',rotation:0,blur:0,
    mask:'none',maskSize:70,chromaOn:false,chromaColor:'#00ff00',chromaTol:60,
    bri:100,con:100,sat:100,hue:0,temp:0,tint:0,vig:0,lut:'none',
    wheelShadow:'#1b2a6b',wheelMid:'#000000',wheelHigh:'#ffb37a',wheelAmt:0,
    kf:{},speedA:c.speed||1,speedB:c.speed||1,fadeIn:0,fadeOut:0,stab:false,overlays:[]};
  return c.pro;
}
/* keyframe interpolation: kf[param]=[{t:0..1,v:number}] sorted */
function kfVal(c,param,fallback,p){
  const list=ensure(c).kf[param];
  if(!list||!list.length)return fallback;
  const s=[...list].sort((a,b)=>a.t-b.t);
  if(p<=s[0].t)return s[0].v;
  if(p>=s[s.length-1].t)return s[s.length-1].v;
  for(let i=0;i<s.length-1;i++){const a=s[i],b=s[i+1];
    if(p>=a.t&&p<=b.t){const q=b.t===a.t?0:(p-a.t)/(b.t-a.t);
      const e=q*q*(3-2*q); /* smoothstep easing */
      return lerp(a.v,b.v,e);}}
  return fallback;
}
const LUTS={none:'',tealorange:'contrast(1.12) saturate(1.25) hue-rotate(-12deg) sepia(.18)',
  bw:'grayscale(1) contrast(1.25)',vintage:'sepia(.5) contrast(.92) brightness(1.05) saturate(.8)',
  neon:'saturate(1.9) contrast(1.2) hue-rotate(18deg)',faded:'contrast(.82) brightness(1.12) saturate(.75)',
  moody:'contrast(1.25) brightness(.82) saturate(.85)',golden:'sepia(.35) saturate(1.35) brightness(1.06)'};
function filterFor(c,p){
  const pr=ensure(c);
  const blur=kfVal(c,'blur',pr.blur,p);
  return ' brightness('+(pr.bri/100)+') contrast('+(pr.con/100)+') saturate('+(pr.sat/100)+
    ') hue-rotate('+(pr.hue+pr.tint*0.6)+'deg) sepia('+clamp(Math.abs(pr.temp)/160,0,.6)+
    ')'+(blur>0?' blur('+blur+'px)':'')+' '+(LUTS[pr.lut]||'');
}
/* chroma key: key out a colour from video/image via offscreen canvas */
let keyCanvas=null;
function chromaDraw(ctx,el,x,y,w,h,pr){
  try{
    if(!keyCanvas)keyCanvas=document.createElement('canvas');
    const kw=Math.min(640,Math.round(w)),kh=Math.max(1,Math.round(h*kw/w));
    if(keyCanvas.width!==kw||keyCanvas.height!==kh){keyCanvas.width=kw;keyCanvas.height=kh;}
    const k=keyCanvas.getContext('2d',{willReadFrequently:true});
    k.drawImage(el,0,0,kw,kh);
    const img=k.getImageData(0,0,kw,kh),d=img.data;
    const hex=pr.chromaColor,kr=parseInt(hex.slice(1,3),16),kg=parseInt(hex.slice(3,5),16),kb=parseInt(hex.slice(5,7),16);
    const tol=pr.chromaTol*2.2;
    for(let i=0;i<d.length;i+=4){
      const dist=Math.hypot(d[i]-kr,d[i+1]-kg,d[i+2]-kb);
      if(dist<tol)d[i+3]=0;
      else if(dist<tol*1.6)d[i+3]=Math.round(255*(dist-tol)/(tol*0.6)); /* soft edge */
    }
    k.putImageData(img,0,0);
    ctx.drawImage(keyCanvas,x,y,w,h);
    return true;
  }catch(e){return false;}
}
function maskPath(ctx,W,H,pr){
  const s=pr.maskSize/100;
  ctx.beginPath();
  if(pr.mask==='circle')ctx.ellipse(W/2,H/2,W*0.5*s,H*0.5*s,0,0,7);
  else if(pr.mask==='rect')ctx.rect(W*(1-s)/2,H*(1-s)/2,W*s,H*s);
  else if(pr.mask==='rounded'){const x=W*(1-s)/2,y=H*(1-s)/2,w=W*s,h=H*s,r=Math.min(w,h)*0.18;
    ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
  else if(pr.mask==='letterbox'){ctx.rect(0,H*0.12,W,H*0.76);}
  else return false;
  ctx.clip();return true;
}
/* multi-layer overlays + colour wheels + vignette, drawn after base clip */
function drawOverlays(ctx,W,H,c,p,local){
  const pr=ensure(c);
  /* colour-wheel tint (shadows / mids / highlights approximation) */
  if(pr.wheelAmt>0){
    ctx.save();ctx.globalCompositeOperation='overlay';ctx.globalAlpha=pr.wheelAmt/100*0.55;
    const g=ctx.createLinearGradient(0,H,0,0);
    g.addColorStop(0,pr.wheelShadow);g.addColorStop(.5,pr.wheelMid);g.addColorStop(1,pr.wheelHigh);
    ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
  }
  if(pr.temp!==0){ctx.save();ctx.globalCompositeOperation='overlay';
    ctx.globalAlpha=Math.abs(pr.temp)/100*0.35;
    ctx.fillStyle=pr.temp>0?'#ff9a3c':'#3c7bff';ctx.fillRect(0,0,W,H);ctx.restore();}
  if(pr.vig>0){const v=ctx.createRadialGradient(W/2,H/2,H*0.32,W/2,H/2,H*0.95);
    v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,'+(pr.vig/100*0.85)+')');
    ctx.fillStyle=v;ctx.fillRect(0,0,W,H);}
  /* overlays */
  (pr.overlays||[]).forEach(o=>{
    if(p<o.start||p>o.end)return;
    const lp=(p-o.start)/Math.max(.01,(o.end-o.start));
    const pop=o.anim==='pop'?clamp(lp*4,0,1):1;
    const slide=o.anim==='slide'?(1-clamp(lp*3,0,1))*W*0.25:0;
    const fade=o.anim==='fade'?clamp(Math.min(lp,1-lp)*5,0,1):1;
    ctx.save();
    ctx.globalAlpha=(o.opacity==null?1:o.opacity)*fade;
    ctx.globalCompositeOperation=o.blend||'normal';
    ctx.translate(o.x/100*W+slide,o.y/100*H);
    ctx.rotate((o.rotation||0)*Math.PI/180);
    ctx.scale(pop,pop);
    if(o.kind==='element'&&window.VexelElements){
      const el=window.VexelElements.byId(o.element);
      if(el)window.VexelElements.draw(ctx,el,o.size*H/320,o.color,o.bg);
    }else if(o.kind==='shape'){
      ctx.fillStyle=o.color;
      if(o.shape==='circle'){ctx.beginPath();ctx.arc(0,0,o.size*H/200,0,7);ctx.fill();}
      else if(o.shape==='bar')ctx.fillRect(-o.size*W/200,-H*0.012,o.size*W/100,H*0.024);
      else if(o.shape==='arrow'){ctx.strokeStyle=o.color;ctx.lineWidth=H*0.014;
        ctx.beginPath();ctx.moveTo(-o.size*W/200,-o.size*H/400);ctx.lineTo(o.size*W/200,o.size*H/400);ctx.stroke();
        ctx.beginPath();ctx.moveTo(o.size*W/200,o.size*H/400+H*0.05);ctx.lineTo(o.size*W/200-W*0.035,o.size*H/400-H*0.01);
        ctx.lineTo(o.size*W/200+W*0.02,o.size*H/400-H*0.035);ctx.closePath();ctx.fill();}
      else ctx.fillRect(-o.size*W/200,-o.size*H/200,o.size*W/100,o.size*H/100);
    }else{
      ctx.font='900 '+Math.round(H*o.size/1000)+'px system-ui';
      ctx.textAlign='center';ctx.textBaseline='middle';
      if(o.bg){const w=ctx.measureText(o.text).width+36;
        ctx.fillStyle=o.bg;ctx.beginPath();
        ctx.roundRect?ctx.roundRect(-w/2,-H*o.size/1400,w,H*o.size/700,H*0.02):ctx.rect(-w/2,-H*o.size/1400,w,H*o.size/700);
        ctx.fill();}
      ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=14;
      ctx.fillStyle=o.color;ctx.fillText(o.text,0,0);
    }
    ctx.restore();
  });
}

/* ---------- captions: SRT + auto-split ---------- */
function srtTime(s){const h=Math.floor(s/3600),m=Math.floor(s%3600/60),sec=Math.floor(s%60),ms=Math.round((s%1)*1000);
  const p=(n,l)=>String(n).padStart(l||2,'0');return p(h)+':'+p(m)+':'+p(sec)+','+p(ms,3);}
function toSRT(clips){let t=0,out=[];
  clips.forEach((c,i)=>{if(c.caption)out.push((out.length+1)+'\n'+srtTime(t)+' --> '+srtTime(t+c.dur)+'\n'+c.caption+'\n');t+=c.dur;});
  return out.join('\n');}
function parseSRT(text){
  return text.replace(/\r/g,'').split(/\n\n+/).map(block=>{
    const lines=block.trim().split('\n');
    const timeLine=lines.find(l=>l.includes('-->'));
    if(!timeLine)return null;
    const cap=lines.slice(lines.indexOf(timeLine)+1).join(' ').trim();
    return cap?{caption:cap}:null;
  }).filter(Boolean);
}
function autoSplitCaptions(script,clips){
  const words=script.trim().split(/\s+/).filter(Boolean);
  if(!words.length||!clips.length)return 0;
  const totalDur=clips.reduce((a,c)=>a+c.dur,0)||1;
  let idx=0;
  clips.forEach(c=>{
    const n=Math.max(1,Math.round(words.length*c.dur/totalDur));
    c.caption=words.slice(idx,idx+n).join(' ');idx+=n;
  });
  if(idx<words.length&&clips.length)clips[clips.length-1].caption+=' '+words.slice(idx).join(' ');
  return clips.length;
}

/* ---------- templates library ---------- */
const TEMPLATES={
  decoding:{label:'Explainer / Decoding style',clips:[
    {name:'Cold Open',text:'WAIT — WHAT?',pill:'HOOK',caption:'This looks normal. It is not.',motion:'kinetic',filter:'cinematic',dur:2.5,hue:210},
    {name:'The Setup',text:'THE SETUP',pill:'STEP 1',caption:'First, understand the system.',motion:'lower-third',filter:'cinematic',dur:3,hue:230},
    {name:'The Mechanism',text:'HOW IT WORKS',number:1000000,pill:'MECHANISM',caption:'Watch the numbers move.',motion:'chart',filter:'cinematic',dur:3,hue:190},
    {name:'The Twist',text:'THE TWIST',pill:'WARNING',caption:'Then everything flips.',motion:'glitch',trans:'shake',filter:'darkred',dur:2.5,hue:280},
    {name:'Payoff',text:'THE PAYOFF',pill:'RESULT',caption:'That is the whole game.',motion:'logo-reveal',filter:'cinematic',dur:3,hue:150}]},
  fortune:{label:'Fortune & Fall collapse',clips:[
    {name:'Hook',text:'THE NUMBER',number:495000,pill:'2026',caption:'Gone. How?',motion:'counter',filter:'darkred',dur:2.5,hue:0},
    {name:'Rise',text:'THE RISE',pill:'2019',caption:'It started small, then exploded.',motion:'arrow-rise',dur:2.5,hue:220},
    {name:'Peak',text:'THE PEAK',number:2700000000,pill:'PEAK',caption:'At the peak, billions flowed in.',motion:'chart',dur:2.5,hue:45},
    {name:'Crack',text:'THE CRACK',pill:'WARNING',caption:'One decision cracked everything.',motion:'glitch',trans:'shake',dur:2.5,hue:280},
    {name:'Fall',text:'THE FALL',pill:'BANKRUPT',caption:'Months later, it was over.',motion:'arrow-fall',trans:'flash',filter:'darkred',dur:2.5,hue:0}]},
  product:{label:'Product ad',clips:[
    {name:'Problem',text:'TIRED OF THIS?',caption:'Stop wasting time and money.',motion:'kinetic',filter:'vivid',dur:2,hue:20},
    {name:'Product',text:'MEET THE FIX',pill:'NEW',caption:'One product. Zero hassle.',motion:'logo-reveal',filter:'vivid',dur:2.5,hue:160},
    {name:'Proof',text:'10,000+ HAPPY',number:10000,caption:'Thousands already switched.',motion:'counter',filter:'vivid',dur:2.5,hue:45},
    {name:'CTA',text:'GET YOURS',pill:'LINK IN BIO',caption:'Tap the link before it sells out.',motion:'subscribe',filter:'vivid',dur:2.5,hue:330}]},
  travel:{label:'Travel vlog',clips:[
    {name:'Intro',text:'DAY ONE',pill:'TRAVEL',caption:'We finally made it here.',motion:'lower-third',filter:'warm',dur:3,hue:190},
    {name:'Highlight',text:'THE VIEW',caption:'No filter needed for this.',motion:'pill-pop',filter:'vivid',dur:3,hue:140},
    {name:'Food',text:'TASTE TEST',caption:'Worth every rupee.',motion:'sticker-pop',filter:'warm',dur:2.5,hue:30},
    {name:'Outro',text:'SEE YOU NEXT',pill:'SUBSCRIBE',caption:'Next stop drops tomorrow.',motion:'subscribe',filter:'warm',dur:2.5,hue:260}]},
  gaming:{label:'Gaming highlight',clips:[
    {name:'Clutch',text:'CLUTCH OR KICK',caption:'One HP. No pressure.',motion:'kinetic',filter:'neon',dur:2,hue:280},
    {name:'Play',text:'INSANE PLAY',number:9999,caption:'Did that really just happen?',motion:'cash-pop',trans:'shake',dur:2.5,hue:120},
    {name:'Win',text:'VICTORY',pill:'GG',caption:'Clean sweep, no contest.',motion:'logo-reveal',trans:'flash',dur:2.5,hue:50}]},
  podcast:{label:'Podcast clip',clips:[
    {name:'Hook Quote',text:'HE SAID WHAT?',caption:'This line broke the internet.',motion:'kinetic',filter:'cinematic',dur:3,hue:240},
    {name:'Context',text:'THE STORY',pill:'CONTEXT',caption:'Here is what happened before.',motion:'lower-third',filter:'cinematic',dur:4,hue:210},
    {name:'Lesson',text:'THE LESSON',pill:'TAKEAWAY',caption:'Save this for later.',motion:'notification',filter:'cinematic',dur:3,hue:160}]}
};

/* ---------- project save / load (local, media by name only) ---------- */
function serialize(clips,ratio){
  return JSON.stringify({app:'vexel',version:2,ratio:ratio||'16:9',savedAt:new Date().toISOString(),
    clips:clips.map(c=>{const o={...c};delete o.el;delete o.src;return o;})},null,1);
}
function deserialize(json,mkClip){
  const data=JSON.parse(json);
  if(!data||data.app!=='vexel'||!Array.isArray(data.clips))throw new Error('Not a Vexel project file');
  return{clips:data.clips.map(o=>{const c=mkClip(o);c.type=o.el?'demo':(o.type==='video'||o.type==='image'?'demo':o.type);
    if(o.type==='video'||o.type==='image')c.name=o.name+' (re-add media)';ensure(c);return c;}),ratio:data.ratio};
}

window.VexelPro={ensure,kfVal,filterFor,chromaDraw,maskPath,drawOverlays,
  toSRT,parseSRT,autoSplitCaptions,TEMPLATES,serialize,deserialize,clamp,lerp,LUTS};

/* ---------- UI wiring (needs window.VexelAPI from app.js) ---------- */
function toast(msg){const t=$('toast');if(!t)return;t.textContent=msg;t.hidden=false;
  clearTimeout(t._h);t._h=setTimeout(()=>t.hidden=true,4200);}
window.addEventListener('error',e=>toast('Vexel recovered from an error: '+(e.message||'unknown')));
window.addEventListener('unhandledrejection',()=>toast('Something failed in the background — your project is safe.'));

document.addEventListener('DOMContentLoaded',()=>{
  const api=window.VexelAPI;if(!api)return;
  const sel=()=>api.sel(),refresh=()=>{api.renderTimeline();api.draw();};
  const bind=(id,fn)=>{const el=$(id);if(el)el.addEventListener('input',e=>{const c=sel();if(c){fn(ensure(c),e.target);api.draw();}});};
  const bindNum=(id,key)=>bind(id,(pr,el)=>pr[key]=parseFloat(el.value));
  bindNum('proOpacity','opacity');bind('proBlend',(pr,el)=>pr.blend=el.value);
  bindNum('proRotation','rotation');bindNum('proBlur','blur');
  bind('proMask',(pr,el)=>pr.mask=el.value);bindNum('proMaskSize','maskSize');
  bind('proChromaOn',(pr,el)=>pr.chromaOn=el.checked);
  bind('proChromaColor',(pr,el)=>pr.chromaColor=el.value);
  bindNum('proChromaTol','chromaTol');
  ['Bri','Con','Sat','Hue','Temp','Tint','Vig'].forEach(k=>bindNum('pro'+k,k.toLowerCase()));
  bind('proLut',(pr,el)=>pr.lut=el.value);
  bind('proWheelShadow',(pr,el)=>pr.wheelShadow=el.value);
  bind('proWheelMid',(pr,el)=>pr.wheelMid=el.value);
  bind('proWheelHigh',(pr,el)=>pr.wheelHigh=el.value);
  bindNum('proWheelAmt','wheelAmt');
  bindNum('proSpeedA','speedA');bindNum('proSpeedB','speedB');
  bindNum('proFadeIn','fadeIn');bindNum('proFadeOut','fadeOut');
  bind('proStab',(pr,el)=>{pr.stab=el.checked;
    if(el.checked)toast('Crop-stabilize is experimental: slight crop + smoothing. True stabilization needs the native app.');});
  /* sync pro panel when selection changes (poll lightly) */
  let lastSel=null;
  setInterval(()=>{const c=sel();if(!c||c.id===lastSel)return;lastSel=c.id;const pr=ensure(c);
    const set=(id,v)=>{const el=$(id);if(el)el.value=v;};
    set('proOpacity',pr.opacity);set('proBlend',pr.blend);set('proRotation',pr.rotation);
    set('proBlur',pr.blur);set('proMask',pr.mask);set('proMaskSize',pr.maskSize);
    if($('proChromaOn'))$('proChromaOn').checked=pr.chromaOn;
    set('proChromaColor',pr.chromaColor);set('proChromaTol',pr.chromaTol);
    set('proBri',pr.bri);set('proCon',pr.con);set('proSat',pr.sat);set('proHue',pr.hue);
    set('proTemp',pr.temp);set('proTint',pr.tint);set('proVig',pr.vig);set('proLut',pr.lut);
    set('proWheelAmt',pr.wheelAmt);set('proSpeedA',pr.speedA);set('proSpeedB',pr.speedB);
    set('proFadeIn',pr.fadeIn);set('proFadeOut',pr.fadeOut);
    if($('proStab'))$('proStab').checked=pr.stab;
    renderOverlays();renderKf();
  },350);
  /* overlays */
  function renderOverlays(){const c=sel(),box=$('overlayList');if(!box)return;box.innerHTML='';
    if(!c)return;ensure(c).overlays.forEach((o,i)=>{
      const row=document.createElement('div');row.className='row';
      const label=document.createElement('span');
      label.textContent=(i+1)+'. '+(o.kind==='element'?o.text+' (element)':o.kind==='shape'?o.shape:o.text)+' ('+o.anim+')';
      const del=document.createElement('button');del.textContent='✕';del.setAttribute('aria-label','Delete overlay');
      del.onclick=()=>{ensure(c).overlays.splice(i,1);renderOverlays();api.draw();};
      row.append(label,del);box.append(row);});}
  if($('addOverlay'))$('addOverlay').onclick=()=>{const c=sel();if(!c)return toast('Select a clip first');
    ensure(c).overlays.push({kind:$('ovKind').value,shape:$('ovShape').value,
      text:($('ovText').value||'OVERLAY').toUpperCase(),x:+$('ovX').value,y:+$('ovY').value,
      size:+$('ovSize').value,color:$('ovColor').value,bg:$('ovBgOn').checked?$('ovBg').value:'',
      opacity:1,blend:$('ovBlend').value,rotation:0,anim:$('ovAnim').value,start:0,end:1});
    renderOverlays();api.draw();toast('Overlay layer added ✓');};
  /* keyframes */
  function renderKf(){const c=sel(),box=$('kfList');if(!box)return;
    if(!c){box.textContent='';return;}
    const parts=Object.entries(ensure(c).kf).filter(([,v])=>v.length)
      .map(([k,v])=>k+': '+v.length+' kf');box.textContent=parts.join(' · ')||'No keyframes yet';}
  if($('addKf'))$('addKf').onclick=()=>{const c=sel();if(!c)return toast('Select a clip first');
    const param=$('kfParam').value,pr=ensure(c);
    const at=api.clipAt(api.playT());const p=at&&at.clip===c?clamp(at.local/c.dur,0,1):0;
    const cur={opacity:pr.opacity,zoom:c.zoomA,panX:c.panX,panY:c.panY,rotation:pr.rotation,blur:pr.blur}[param];
    (pr.kf[param]=pr.kf[param]||[]).push({t:+p.toFixed(3),v:+cur});
    renderKf();api.draw();toast('Keyframe added at '+Math.round(p*100)+'% of clip ✓');};
  if($('clearKf'))$('clearKf').onclick=()=>{const c=sel();if(c){ensure(c).kf={};renderKf();api.draw();}};
  /* audio mixer */
  if($('mixMaster'))$('mixMaster').oninput=e=>api.setMasterVol&&api.setMasterVol(+e.target.value);
  if($('mixBass'))$('mixBass').oninput=e=>api.setEQ&&api.setEQ(+e.target.value,+$('mixTreble').value);
  if($('mixTreble'))$('mixTreble').oninput=e=>api.setEQ&&api.setEQ(+$('mixBass').value,+e.target.value);
  /* templates */
  if($('applyTemplate'))$('applyTemplate').onclick=()=>{
    const t=TEMPLATES[$('templateSel').value];if(!t)return;
    api.setClips(t.clips.map(o=>{const c=api.mkClip({...o});ensure(c);return c;}));
    toast(t.label+' template loaded ✓');};
  /* project save/load */
  if($('saveProject'))$('saveProject').onclick=()=>{
    try{localStorage.setItem('vexel-project',serialize(api.clips(),$('ratio').value));
      toast('Project saved on this device ✓');}catch(e){toast('Save failed: storage full');}};
  if($('loadProject'))$('loadProject').onclick=()=>{
    const raw=localStorage.getItem('vexel-project');
    if(!raw)return toast('No saved project on this device');
    try{const d=deserialize(raw,api.mkClip);api.setClips(d.clips);
      if(d.ratio&&$('ratio')){$('ratio').value=d.ratio;$('ratio').dispatchEvent(new Event('change'));}
      toast('Project loaded ✓ (re-add media files if prompted)');}
    catch(e){toast('Load failed: '+e.message);}};
  if($('exportProject'))$('exportProject').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([serialize(api.clips(),$('ratio').value)],{type:'application/json'}));
    a.download='vexel-project.json';a.click();};
  if($('importProject'))$('importProject').onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    f.text().then(txt=>{try{const d=deserialize(txt,api.mkClip);api.setClips(d.clips);toast('Project imported ✓');}
      catch(err){toast('Import failed: '+err.message);}});};
  setInterval(()=>{try{if(api.clips().length)
    localStorage.setItem('vexel-autosave',serialize(api.clips(),$('ratio')?$('ratio').value:'16:9'));}catch(e){}},30000);
  /* auto captions */
  if($('autoCaptions'))$('autoCaptions').onclick=()=>{
    const script=$('captions').value.trim();
    if(!script)return toast('Paste your script above first, then Auto Captions');
    autoSplitCaptions(script,api.clips());refresh();toast('Captions auto-timed across clips ✓');};
  if($('voiceCaptions'))$('voiceCaptions').onclick=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR)return toast('Voice captions not supported in this browser — paste script instead');
    const rec=new SR();rec.lang='en-IN';rec.interimResults=false;
    toast('Listening… speak now');rec.start();
    rec.onresult=e=>{const txt=e.results[0][0].transcript;
      $('captions').value=txt;autoSplitCaptions(txt,api.clips());refresh();toast('Voice captions added ✓');};
    rec.onerror=()=>toast('Mic blocked or no speech heard');};
  if($('exportSrt'))$('exportSrt').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([toSRT(api.clips())],{type:'text/plain'}));
    a.download='vexel-captions.srt';a.click();};
  if($('importSrt'))$('importSrt').onchange=e=>{const f=e.target.files[0];if(!f)return;
    f.text().then(txt=>{const caps=parseSRT(txt);
      api.clips().forEach((c,i)=>{if(caps[i])c.caption=caps[i].caption;});
      refresh();toast(caps.length+' captions imported ✓');});};
  renderOverlays();renderKf();
});
})();
