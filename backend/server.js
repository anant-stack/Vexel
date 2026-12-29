// Vexel backend — zero-dependency Node (free tier friendly: Render/Railway/Fly/Vercel node)
// User API keys are passed per-request in headers and NEVER stored/logged.
const http=require('http'),fs=require('fs'),path=require('path');
const PORT=process.env.PORT||8787, DB=path.join(__dirname,'projects.json');
let projects={}; try{projects=JSON.parse(fs.readFileSync(DB))}catch{}
const save=()=>fs.writeFileSync(DB,JSON.stringify(projects));
const json=(res,c,o)=>{res.writeHead(c,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type,X-Gemini-Key,X-OpenRouter-Key','Access-Control-Allow-Methods':'GET,POST,OPTIONS'});res.end(JSON.stringify(o))};
const body=req=>new Promise(r=>{let d='';req.on('data',c=>d+=c);req.on('end',()=>{try{r(JSON.parse(d||'{}'))}catch{r({})}})});
function motionSpec(prompt=''){const p=prompt.toLowerCase();const num=(p.match(/\$?([\d.]+)\s*([bmk])?/)||[]);
 let n=parseFloat(num[1]||0); if(num[2]==='b')n*=1e9; else if(num[2]==='m')n*=1e6; else if(num[2]==='k')n*=1e3;
 return {motion:/crash|fall|bankrupt/.test(p)?'arrow-fall':/chart|graph/.test(p)?'chart':/subscri|follow/.test(p)?'subscribe':/notif/.test(p)?'notification':/cash|money|\$/.test(p)?'cash':'kinetic',
  text:(prompt.match(/"([^"]+)"/)||[])[1]||prompt.slice(0,40).toUpperCase(),pill:/bankrupt/.test(p)?'BANKRUPT':'',number:n||0,filter:/red|dark/.test(p)?'darkred':'none',dur:2.5}}
async function aiProxy(req,prompt){const g=req.headers['x-gemini-key'],o=req.headers['x-openrouter-key'];
 const sys='Return ONLY JSON motion spec {motion,text,pill,number,filter,dur} for: '+prompt;
 if(g){const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${g}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:sys}]}]})});const j=await r.json();return j.candidates?.[0]?.content?.parts?.[0]?.text||null}
 if(o){const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+o,'Content-Type':'application/json'},body:JSON.stringify({model:'openrouter/free',messages:[{role:'user',content:sys}]})});const j=await r.json();return j.choices?.[0]?.message?.content||null}
 return null}
http.createServer(async(req,res)=>{if(req.method==='OPTIONS')return json(res,204,{});
 const u=new URL(req.url,'http://x');
 if(u.pathname==='/api/health')return json(res,200,{ok:true,app:'vexel-backend'});
 if(u.pathname==='/api/motion'&&req.method==='POST'){const b=await body(req);let spec=motionSpec(b.prompt||'');
   try{const ai=await aiProxy(req,b.prompt||'');if(ai)spec={...spec,...JSON.parse(ai.match(/\{[\s\S]*\}/)[0])}}catch{}
   return json(res,200,{spec,source:'local-or-user-key'})}
 if(u.pathname==='/api/projects'&&req.method==='POST'){const b=await body(req);const id=b.id||('p'+Date.now());projects[id]={...b,id,updated:Date.now()};save();return json(res,200,{id})}
 if(u.pathname.startsWith('/api/projects/')){const id=u.pathname.split('/')[3];return projects[id]?json(res,200,projects[id]):json(res,404,{error:'not found'})}
 if(u.pathname==='/api/stock'){const q=u.searchParams.get('q')||'';
   // Free stock proxy structure: set PEXELS_API_KEY / PIXABAY_API_KEY env on host (server-side, not in code)
   if(process.env.PEXELS_API_KEY){const r=await fetch('https://api.pexels.com/videos/search?query='+encodeURIComponent(q)+'&per_page=10',{headers:{Authorization:process.env.PEXELS_API_KEY}});return json(res,200,await r.json())}
   return json(res,200,{note:'Set PEXELS_API_KEY env on host to enable stock search',query:q,results:[]})}
 json(res,404,{error:'not found'})}).listen(PORT,()=>console.log('Vexel backend on '+PORT));
