// Tutorial 06: Your app, your way.
// Records the real app inside stage.html (cover, zoom highlights, end card) and writes out/06-your-home.mp4.
// Run from the repo root: node scripts/tutorials/06-your-home.js   (needs Playwright + Chromium and ffmpeg)
// No AI is used in this one.
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
const b=await chromium.launch({args:['--disable-web-security','--allow-file-access-from-files']});const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir:OUT+'/raw-06',size:{width:1080,height:1920}}});
const T0=Date.now();const p=await ctx.newPage();await p.goto('file://'+__dirname+'/stage.html');await p.waitForTimeout(800);
let f=p.frames().find(x=>x.url().includes('index.html'));
await f.evaluate(()=>{S.agreedToTerms=true;S.persona=S.persona||'practice';save();});await f.goto(f.url());await p.waitForTimeout(1200);f=p.frames().find(x=>x.url().includes('index.html'));
const W=ms=>p.waitForTimeout(ms);const V=require('./pace.js')(p,'06');
const cap=(k,t)=>p.evaluate(([k,t])=>cap(k,t),[k,t]);
const rect=async(sel,scroll)=>{if(scroll)await f.evaluate(([s,sc])=>{const e=document.querySelector(s);if(!e)return;const box=e.closest('.tsh-sheet');const b=e.getBoundingClientRect();if(box){const bb=box.getBoundingClientRect();box.scrollTo({top:box.scrollTop+b.top-bb.top-(box.clientHeight-b.height)/2,behavior:'smooth'});}else{const H=innerHeight;if(b.top<70||b.bottom>H*.66)window.scrollTo({top:Math.max(0,scrollY+b.top-Math.max(70,(H*.72-b.height)/2)),behavior:'smooth'});}},[sel,scroll]);
 await p.waitForTimeout(180);let prev=null,stable=0;for(let i=0;i<60;i++){const r=await f.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height,sy:scrollY};},sel);
  if(r&&prev&&Math.abs(r.y-prev.y)<0.5&&Math.abs(r.x-prev.x)<0.5&&Math.abs(r.h-prev.h)<0.5){if(++stable>=4)return r;}else stable=0;prev=r;await p.waitForTimeout(60);}return prev;};
const focus=async(sel,k,t,sub,o,scroll)=>{if(o&&o.glide)await p.evaluate(()=>{off();document.getElementById('call').classList.remove('on');});else await p.evaluate(()=>hideSpot());await W(240);if(scroll){await p.evaluate(z=>{pullBack();if(STEADY&&!z)camTo(STEADY);},!!(o&&(o.zoom||o.keep)));await W(420);}const r=await rect(sel,scroll);if(scroll)await W(150);if(!r)throw new Error('no '+sel);const ok=await p.evaluate(([s,k,t,sub,o])=>focusEl(s,k,t,sub,o),[sel,k,t,sub||'',o||{}]);if(!ok)throw new Error('focus failed '+sel);};
const unf=()=>p.evaluate(()=>unfocus());
const tap=async sel=>{await p.evaluate(()=>hideSpot());await W(220);const r=await rect(sel);await p.evaluate(([x,y])=>tap(x,y),[r.x+r.w/2,r.y+r.h/2]);await W(430);await f.evaluate(s=>document.querySelector(s).click(),sel);};
await f.evaluate(()=>{S.agreedToTerms=true;S.theme='dark';S.homeCats=null;S.homeOff=[];S.askk=null;save();window.__applyTheme&&window.__applyTheme('dark');window._ttDailyDone=()=>false;_ttStreak=()=>4;V.view='hub';render();});
await p.evaluate(()=>steady());
await p.evaluate(()=>setCover('Tutorial 6 · Your home','Your app,<br><i>your way.</i>','Only the tools you use.','assets/cover-custom.png'));await W(400);
await p.evaluate(async()=>{await document.fonts.load('600 100px Inter');await document.fonts.ready;await document.getElementById('cvi').decode();});await W(400);await p.screenshot({path:OUT+'/06-your-home-cover.png'});await W(200);

const START=(Date.now()-T0)/1000;const PS0=await p.evaluate(()=>performance.now());V.begin(PS0);
await p.evaluate(()=>coverOff());await W(450);
await focus('.ak-edit','Too many buttons?','Make it yours','Tap Edit on your home.',{max:2.4});await W(1300);
await tap('.ak-edit');await p.evaluate(()=>unfocus());await W(700);
await f.evaluate(()=>{const t=document.querySelectorAll('.hc-top');t[0].id='hc0';t[1].id='hc1';});
await focus('#hc0','Step 1','Tick what you do','At your club, or on your own.',{max:1.7});await W(1300);
await tap('#hc0');await W(300);await V.say();await W(300);
await f.evaluate(()=>{document.querySelectorAll('.hc-top')[1].id='hc1';});
await tap('#hc1');await W(600);
await f.evaluate(()=>{const t=[...document.querySelectorAll('.hc-tool')].find(x=>x.innerText.includes('My path'));t.id='hcpath';});
await focus('#hcpath','Step 2','Untick what you don’t need',null,{zoom:true,max:1.6});await W(1300);
await tap('#hcpath');await W(1100);
await focus('.hc-cta','Step 3','Set up your home',null,{max:1.7,ty:1000});await W(1300);
await tap('.hc-cta');await p.evaluate(()=>unfocus());await W(600);
await f.evaluate(()=>{const sc=document.querySelector('.ak-scroll');const w=document.createElement('div');w.id='mytools';const ks=[...sc.children].filter(c=>c.classList.contains('ak-lbl')||c.classList.contains('ak-pills'));sc.insertBefore(w,ks[0]);ks.forEach(k=>w.appendChild(k));});
await W(300);
await focus('#mytools','Your home','Just your tools','Grouped by what you do.',{zoom:true});await W(1300);
await focus('.ak-box','Ask K','Follows your picks too','Change it any time with Edit.',{max:1.8});await W(1300);
await p.evaluate(()=>hideSpot());await W(250);
await p.evaluate(()=>endcard());await V.end();
{const MK=await p.evaluate(()=>window.__marks||[]);require('fs').writeFileSync(OUT+'/'+require('path').basename(__filename,'.js')+'-marks.json',JSON.stringify(MK.map(m=>Object.assign({},m,{t:+((m.t-PS0)/1000).toFixed(2)})),null,1));}
const vid=p.video();await p.close();await ctx.close();await b.close();
const raw=await vid.path();
execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-i',raw,'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-movflags','+faststart',OUT+'/06-your-home.mp4']);
fs.rmSync(OUT+'/raw-06',{recursive:true,force:true});console.log('Saved '+OUT+'/06-your-home.mp4');})();
