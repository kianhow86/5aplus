// Tutorial 04: Meeting roles, made easy.
// Records the real app inside stage.html (cover, zoom highlights, end card) and writes out/04-meeting-roles.mp4.
// Run from the repo root: node scripts/tutorials/04-meeting-roles.js   (needs Playwright + Chromium and ffmpeg)
// No AI is used in this one: the role guide and timer are the app's own.
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
const b=await chromium.launch({args:['--disable-web-security','--allow-file-access-from-files']});const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir:OUT+'/raw-04',size:{width:1080,height:1920}}});
const T0=Date.now();const p=await ctx.newPage();await p.goto('file://'+__dirname+'/stage.html');await p.waitForTimeout(800);
let f=p.frames().find(x=>x.url().includes('index.html'));
await f.evaluate(()=>{S.agreedToTerms=true;S.persona=S.persona||'practice';save();});await f.goto(f.url());await p.waitForTimeout(1200);f=p.frames().find(x=>x.url().includes('index.html'));
const W=ms=>p.waitForTimeout(ms);const V=require('./pace.js')(p,'04');
const cap=(k,t)=>p.evaluate(([k,t])=>cap(k,t),[k,t]);
const rect=async(sel,scroll)=>{if(scroll)await f.evaluate(([s,sc])=>{const e=document.querySelector(s);if(!e)return;const box=e.closest('.tsh-sheet');const b=e.getBoundingClientRect();if(box){const bb=box.getBoundingClientRect();box.scrollTo({top:box.scrollTop+b.top-bb.top-(box.clientHeight-b.height)/2,behavior:'smooth'});}else{const H=innerHeight;if(b.top<70||b.bottom>H*.66)window.scrollTo({top:Math.max(0,scrollY+b.top-Math.max(70,(H*.72-b.height)/2)),behavior:'smooth'});}},[sel,scroll]);
 await p.waitForTimeout(180);let prev=null,stable=0;for(let i=0;i<60;i++){const r=await f.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height,sy:scrollY};},sel);
  if(r&&prev&&Math.abs(r.y-prev.y)<0.5&&Math.abs(r.x-prev.x)<0.5&&Math.abs(r.h-prev.h)<0.5){if(++stable>=4)return r;}else stable=0;prev=r;await p.waitForTimeout(60);}return prev;};
const focus=async(sel,k,t,sub,o,scroll)=>{if(o&&o.glide)await p.evaluate(()=>{off();document.getElementById('call').classList.remove('on');});else await p.evaluate(()=>hideSpot());await W(240);if(scroll){await p.evaluate(z=>{pullBack();if(STEADY&&!z)camTo(STEADY);},!!(o&&(o.zoom||o.keep)));await W(420);}const r=await rect(sel,scroll);if(scroll)await W(150);if(!r)throw new Error('no '+sel);const ok=await p.evaluate(([s,k,t,sub,o])=>focusEl(s,k,t,sub,o),[sel,k,t,sub||'',o||{}]);if(!ok)throw new Error('focus failed '+sel);};
const unf=()=>p.evaluate(()=>unfocus());
const tap=async sel=>{await p.evaluate(()=>hideSpot());await W(220);const r=await rect(sel);await p.evaluate(([x,y])=>tap(x,y),[r.x+r.w/2,r.y+r.h/2]);await W(430);await f.evaluate(s=>document.querySelector(s).click(),sel);};
await f.evaluate(()=>{S.agreedToTerms=true;S.theme='dark';S.homeCats=null;S.homeOff=[];S.askk=null;save();window.__applyTheme&&window.__applyTheme('dark');window._ttDailyDone=()=>false;_ttStreak=()=>4;V.view='hub';render();});
const jump=s=>f.evaluate(s=>{T._pausedAt=s;T._startedAt=Date.now();T.elapsed=s;},s);
await p.evaluate(()=>steady());
await p.evaluate(()=>setCover('Tutorial 4 · Meeting roles','Every role,<br><i>made easy.</i>','Know what to do. Then do it.','assets/cover-roles.png'));await W(400);
await p.evaluate(async()=>{await document.fonts.load('600 100px Inter');await document.fonts.ready;await document.getElementById('cvi').decode();});await W(400);await p.screenshot({path:OUT+'/04-meeting-roles-cover.png'});await W(200);

const START=(Date.now()-T0)/1000;const PS0=await p.evaluate(()=>performance.now());V.begin(PS0);
await p.evaluate(()=>coverOff());await W(450);
await focus('.ak-pill[data-ak-go="roles"]','Got a role this week?','Every role, explained','In plain words.',{max:2});await W(1300);
await tap('.ak-pill[data-ak-go="roles"]');await p.evaluate(()=>unfocus());await W(600);
await V.say();await W(900);await tap('.rl-guide');await W(500);
await focus('.guide-coach-hero','K’s note','What matters most','One line to keep in mind.',{zoom:true});await W(1300);
await focus('.role-content','The steps','Just what you need','The no-nonsense version.',{max:1.3},'center');await W(1300);
await p.evaluate(()=>hideSpot());await W(200);
await f.evaluate(()=>{const b=[...document.querySelectorAll('#app button')].find(x=>x.innerText.includes('Open Speech Timer'));b.scrollIntoView({block:'center'});});await W(500);
await f.evaluate(()=>{const b=[...document.querySelectorAll('#app button')].find(x=>x.innerText.includes('Open Speech Timer'));b.id='opentimer';});
await tap('#opentimer');await p.evaluate(()=>unfocus());await W(400);await V.say();await W(700);
await f.evaluate(()=>{const b=[...document.querySelectorAll('.timer-pill')].find(x=>x.innerText.includes('Ice Breaker'));b.id='icebk';});
await tap('#icebk');await W(500);
await focus('#timer-screen','Timer','Lights, ready to run','Show it to the speaker from your seat.',{max:1.4});await W(1300);
await f.evaluate(()=>document.querySelector('[data-action="toggle-timer"]').click());await W(700);
await jump(240);await W(1100);await jump(300);await W(1100);await jump(360);await W(1500);
await p.evaluate(()=>hideSpot());await W(250);
await p.evaluate(()=>endcard());await V.end();
{const MK=await p.evaluate(()=>window.__marks||[]);require('fs').writeFileSync(OUT+'/'+require('path').basename(__filename,'.js')+'-marks.json',JSON.stringify(MK.map(m=>Object.assign({},m,{t:+((m.t-PS0)/1000).toFixed(2)})),null,1));}
const vid=p.video();await p.close();await ctx.close();await b.close();
const raw=await vid.path();
execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-i',raw,'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-movflags','+faststart',OUT+'/04-meeting-roles.mp4']);
fs.rmSync(OUT+'/raw-04',{recursive:true,force:true});console.log('Saved '+OUT+'/04-meeting-roles.mp4');})();
