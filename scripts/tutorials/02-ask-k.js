// Tutorial 02: Ask K, any time.
// Records the real app inside stage.html (cover, zoom highlights, end card) and writes out/02-ask-k.mp4.
// Run from the repo root: node scripts/tutorials/02-ask-k.js   (needs Playwright + Chromium and ffmpeg)
// K's answer below is sample data, so the video never depends on the live AI.
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
const b=await chromium.launch({args:['--disable-web-security','--allow-file-access-from-files']});const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir:OUT+'/raw-02',size:{width:1080,height:1920}}});
const T0=Date.now();const p=await ctx.newPage();await p.goto('file://'+__dirname+'/stage.html');await p.waitForTimeout(800);
let f=p.frames().find(x=>x.url().includes('index.html'));
await f.evaluate(()=>{S.agreedToTerms=true;S.persona=S.persona||'practice';save();});await f.goto(f.url());await p.waitForTimeout(1200);f=p.frames().find(x=>x.url().includes('index.html'));
const W=ms=>p.waitForTimeout(ms);const V=require('./pace.js')(p,'02');
const cap=(k,t)=>p.evaluate(([k,t])=>cap(k,t),[k,t]);
const rect=async(sel,scroll)=>{if(scroll)await f.evaluate(([s,sc])=>{const e=document.querySelector(s);if(!e)return;const box=e.closest('.tsh-sheet');const b=e.getBoundingClientRect();if(box){const bb=box.getBoundingClientRect();box.scrollTo({top:box.scrollTop+b.top-bb.top-(box.clientHeight-b.height)/2,behavior:'smooth'});}else{const H=innerHeight;if(b.top<70||b.bottom>H*.66)window.scrollTo({top:Math.max(0,scrollY+b.top-Math.max(70,(H*.72-b.height)/2)),behavior:'smooth'});}},[sel,scroll]);
 await p.waitForTimeout(180);let prev=null,stable=0;for(let i=0;i<60;i++){const r=await f.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height,sy:scrollY};},sel);
  if(r&&prev&&Math.abs(r.y-prev.y)<0.5&&Math.abs(r.x-prev.x)<0.5&&Math.abs(r.h-prev.h)<0.5){if(++stable>=4)return r;}else stable=0;prev=r;await p.waitForTimeout(60);}return prev;};
const focus=async(sel,k,t,sub,o,scroll)=>{if(o&&o.glide)await p.evaluate(()=>{off();document.getElementById('call').classList.remove('on');});else await p.evaluate(()=>hideSpot());await W(240);if(scroll){await p.evaluate(z=>{pullBack();if(STEADY&&!z)camTo(STEADY);},!!(o&&(o.zoom||o.keep)));await W(420);}const r=await rect(sel,scroll);if(scroll)await W(150);if(!r)throw new Error('no '+sel);const ok=await p.evaluate(([s,k,t,sub,o])=>focusEl(s,k,t,sub,o),[sel,k,t,sub||'',o||{}]);if(!ok)throw new Error('focus failed '+sel);};
const unf=()=>p.evaluate(()=>unfocus());
const tap=async sel=>{await p.evaluate(()=>hideSpot());await W(220);const r=await rect(sel);await p.evaluate(([x,y])=>tap(x,y),[r.x+r.w/2,r.y+r.h/2]);await W(430);await f.evaluate(s=>document.querySelector(s).click(),sel);};
await f.evaluate(()=>{S.agreedToTerms=true;S.theme='dark';S.homeCats=null;S.homeOff=[];S.askk=null;S.upNext=null;S.aiConfig={enabled:true};save();window.__applyTheme&&window.__applyTheme('dark');window._ttDailyDone=()=>false;_ttStreak=()=>4;
 callCoach=async()=>{await new Promise(r=>setTimeout(r,900));return JSON.stringify({reply:"The Ice Breaker is 4 to 6 minutes about you. Pick one story that shows who you are, tell it simply, and end with what it means to you today.\n1. Choose one moment\n2. Practice out loud 3 times\n3. Time yourself",dest:'project:ice-breaker',chips:['What should I talk about?','How do I open strong?']});};
 V.view='hub';render();});
const markLast=()=>f.evaluate(()=>{document.querySelectorAll('#lk').forEach(e=>e.removeAttribute('id'));const ks=[...document.querySelectorAll('.ak-feed .ak-k')];const k=ks[ks.length-1];if(k)k.id='lk';const fd=document.getElementById('ak-feed');if(fd)fd.scrollTop=fd.scrollHeight;});
const ask=async(q,k,t)=>{await focus('#ak-form',k,t,null,{max:1.7,ty:1050});await W(700);await f.type('#ak-input',q,{delay:30});await W(300);await p.evaluate(()=>hideSpot());await f.evaluate(()=>document.getElementById('ak-form').requestSubmit());};
await p.evaluate(()=>steady());
await p.evaluate(()=>setCover('Tutorial 2 · Ask K','Ask K,<br><i>any time.</i>','Just ask,<br>like a chat.','assets/cover-askk.png'));await W(400);
await p.evaluate(async()=>{await document.fonts.load('600 100px Inter');await document.fonts.ready;await document.getElementById('cvi').decode();});await W(400);await p.screenshot({path:OUT+'/02-ask-k-cover.png'});await W(200);

const START=(Date.now()-T0)/1000;const PS0=await p.evaluate(()=>performance.now());V.begin(PS0);
await p.evaluate(()=>coverOff());await W(450);
await focus('.ak-box-btn','On your home screen','Ask K anything','Type or speak, like a chat.',{max:1.6});await W(1300);
await tap('.ak-box-btn');await p.evaluate(()=>unfocus());await W(700);
await ask('My Ice Breaker is next week. Where do I start?','Ask','In your own words');await W(1300);
await markLast();await W(200);
await focus('#lk .ak-b','K answers','A plain answer','With steps you can follow.',{zoom:true});await W(1300);
await focus('#lk .ak-card','One tap away','The right page','Your Ice Breaker: objectives and tips.',{max:1.8});await W(1300);
await focus('#lk .ak-chips','Keep going','Ideas for what to ask next',null,{max:1.8});await W(1300);
await p.evaluate(()=>unfocus());await W(400);
await ask("I'm Timer on Thursday",'Or keep it short','Tell K what’s coming up');await W(700);
await markLast();await W(200);
await focus('#lk .ak-card','Your role','Step by step','K opens the guide for your role.',{zoom:true});await W(1300);
await tap('#lk .ak-card');await p.evaluate(()=>unfocus());await W(800);
await focus('.role-content','Timer guide','Just what you need','In plain words, with a live timer ready.',{max:1.3});await W(1300);
await p.evaluate(()=>hideSpot());await W(250);
await p.evaluate(()=>endcard());await V.end();
{const MK=await p.evaluate(()=>window.__marks||[]);require('fs').writeFileSync(OUT+'/'+require('path').basename(__filename,'.js')+'-marks.json',JSON.stringify(MK.map(m=>Object.assign({},m,{t:+((m.t-PS0)/1000).toFixed(2)})),null,1));}
const vid=p.video();await p.close();await ctx.close();await b.close();
const raw=await vid.path();
execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-i',raw,'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-movflags','+faststart',OUT+'/02-ask-k.mp4']);
fs.rmSync(OUT+'/raw-02',{recursive:true,force:true});console.log('Saved '+OUT+'/02-ask-k.mp4');})();
