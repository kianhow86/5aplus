// Tutorial 05: Interview next week? Practice here.
// Records the real app inside stage.html (cover, zoom highlights, end card) and writes out/05-real-world.mp4.
// Run from the repo root: node scripts/tutorials/05-real-world.js   (needs Playwright + Chromium and ffmpeg)
// The scenario, the client's replies and K's notes below are sample data, and the spoken answers are simulated, so the video never depends on the live AI.
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
const b=await chromium.launch({args:['--disable-web-security','--allow-file-access-from-files']});const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir:OUT+'/raw-05',size:{width:1080,height:1920}}});
const T0=Date.now();const p=await ctx.newPage();await p.goto('file://'+__dirname+'/stage.html');await p.waitForTimeout(800);
let f=p.frames().find(x=>x.url().includes('index.html'));
await f.evaluate(()=>{S.agreedToTerms=true;S.persona=S.persona||'practice';save();});await f.goto(f.url());await p.waitForTimeout(1200);f=p.frames().find(x=>x.url().includes('index.html'));
const W=ms=>p.waitForTimeout(ms);const V=require('./pace.js')(p,'05');
const cap=(k,t)=>p.evaluate(([k,t])=>cap(k,t),[k,t]);
const rect=async(sel,scroll)=>{if(scroll)await f.evaluate(([s,sc])=>{const e=document.querySelector(s);if(!e)return;const box=e.closest('.tsh-sheet');const b=e.getBoundingClientRect();if(box){const bb=box.getBoundingClientRect();box.scrollTo({top:box.scrollTop+b.top-bb.top-(box.clientHeight-b.height)/2,behavior:'smooth'});}else{const H=innerHeight;if(b.top<70||b.bottom>H*.66)window.scrollTo({top:Math.max(0,scrollY+b.top-Math.max(70,(H*.72-b.height)/2)),behavior:'smooth'});}},[sel,scroll]);
 await p.waitForTimeout(180);let prev=null,stable=0;for(let i=0;i<60;i++){const r=await f.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height,sy:scrollY};},sel);
  if(r&&prev&&Math.abs(r.y-prev.y)<0.5&&Math.abs(r.x-prev.x)<0.5&&Math.abs(r.h-prev.h)<0.5){if(++stable>=4)return r;}else stable=0;prev=r;await p.waitForTimeout(60);}return prev;};
const focus=async(sel,k,t,sub,o,scroll)=>{if(o&&o.glide)await p.evaluate(()=>{off();document.getElementById('call').classList.remove('on');});else await p.evaluate(()=>hideSpot());await W(240);if(scroll){await p.evaluate(z=>{pullBack();if(STEADY&&!z)camTo(STEADY);},!!(o&&(o.zoom||o.keep)));await W(420);}const r=await rect(sel,scroll);if(scroll)await W(150);if(!r)throw new Error('no '+sel);const ok=await p.evaluate(([s,k,t,sub,o])=>focusEl(s,k,t,sub,o),[sel,k,t,sub||'',o||{}]);if(!ok)throw new Error('focus failed '+sel);};
const unf=()=>p.evaluate(()=>unfocus());
const tap=async sel=>{await p.evaluate(()=>hideSpot());await W(220);const r=await rect(sel);await p.evaluate(([x,y])=>tap(x,y),[r.x+r.w/2,r.y+r.h/2]);await W(430);await f.evaluate(s=>document.querySelector(s).click(),sel);};
await f.evaluate(()=>{S.agreedToTerms=true;S.theme='dark';S.homeCats=null;S.homeOff=[];S.askk=null;S.aiConfig={enabled:true};save();window.__applyTheme&&window.__applyTheme('dark');window._ttDailyDone=()=>false;_ttStreak=()=>4;ttpAnalyze=async()=>{};V.view='hub';render();});
const Q='So what would you charge to redesign our menu and signs?';
const A0="For the full menu and both signs, it's eight thousand. That includes three rounds of changes and print-ready files.";
const FU='Honestly, someone else quoted me five. Can you do better?';
const A1="I understand. I can't drop the price, but I could start with the menu only, for five thousand, and do the signs next month.";
await p.evaluate(()=>steady());
await p.evaluate(()=>setCover('Tutorial 5 · Real-world','Interview<br>next week?<br><i>Practice here.</i>','Clients, bosses, hard talks too.','assets/screen-real.png'));await W(400);
await p.evaluate(async()=>{await document.fonts.load('600 100px Inter');await document.fonts.ready;await document.getElementById('cvi').decode();});await W(400);await p.screenshot({path:OUT+'/05-real-world-cover.png'});await W(200);
const START=(Date.now()-T0)/1000;const PS0=await p.evaluate(()=>performance.now());V.begin(PS0);
await p.evaluate(()=>coverOff());await W(450);
await f.evaluate(()=>{const b=[...document.querySelectorAll('.ak-pill')].find(x=>x.innerText.includes('Real-world'));b.id='realpill';});
await focus('#realpill','Real-world','Practice the real thing','K plays the other person.',{max:2});await W(1300);
await tap('#realpill');await p.evaluate(()=>unfocus());await W(600);
const goal=async(t,id)=>{await f.evaluate(([t,id])=>{const b=[...document.querySelectorAll('.goal')].find(x=>x.innerText.includes(t));b.id=id;},[t,id]);await tap('#'+id);};
// "A job interview, a client pitch, a tough talk at work…": open each one as it is named
await V.say();await W(700);await goal('Clients','g1');await W(350);await goal('Work','g2');await V.done();
await goal('Clients','g3');await W(300);
await f.evaluate(()=>{document.querySelector('.sit[data-scenario="bargain"]').id='sbar';});
await tap('#sbar');await W(300);
await focus('.sits','Pick what’s coming up','Job, work, clients, people',null,{max:1.5});await W(1300);
await tap('.go[data-action="rwx-go"]');await p.evaluate(()=>hideSpot());
await f.evaluate(([Q])=>{TTP.scenario='bargain';TTP.question=Q;TTP.questionSource='ai';_rwResetConvo();TTP.rwBrief={q:Q,c:'A family café opening a second branch',job:'Redesign the menu and signs',pos:'8,000'};TTP.rwWho='Café owner, friendly but careful with money';TTP.rwSecret=RW_SECRETS.find(s=>s.k==='bluff');TTP.phase='question';render();window.scrollTo(0,0);},[Q]);
await p.evaluate(()=>unfocus());await W(600);
await focus('.brief','The brief','Who, what, your price','A new scene every time.',{max:1.6});await W(1300);
await p.evaluate(()=>hideSpot());await W(200);
await cap('Say it out loud','Answer like<br>it’s real');await W(1200);await V.done();
await f.evaluate(([Q,A0,FU])=>{TTP.convo=[{q:Q,a:A0,elapsed:14,words:20}];TTP.fuQ=FU;TTP.fuLoading=false;render();window.scrollTo(0,0);},[Q,A0,FU]);await W(500);
await focus('.quote','Then they push back','Just like a real client','',{zoom:true});await W(1300);
await p.evaluate(()=>unfocus());await W(700);
await f.evaluate(([Q,A0,FU,A1])=>{TTP.convo=[{q:Q,a:A0,elapsed:14,words:20},{q:FU,a:A1,elapsed:12,words:25}];
 _rwFinish();
 const d={decision:'deal',terms:'5,000 for the menu',say:'Okay, menu first. Let’s talk about the signs in June.',head:'You *explained your price* well. Next time, *ask about the other quote* first.',
  best:{turn:'answer',quote:'three rounds of changes and print-ready files',keys:['three rounds','print-ready files'],why:'Now they could see what the money pays for, so the price felt fair.'},
  why:[{turn:'answer',quote:'three rounds of changes',label:'three rounds',effect:'+',reason:'They could see what they were paying for.'},{turn:'fu1',quote:"I can't drop the price",label:"can't drop",effect:'-',reason:'It sounded like a no, so they pulled back for a moment.'},{turn:'fu1',quote:'start with the menu only',label:'the menu only',effect:'+',reason:'You gave them an easy way to say yes.'}],
  next:{turn:'fu1',lead:'Ask before you offer anything',say:'Does their price include print-ready files? Mine does, so …',keys:['print-ready files'],why:'You find out how real the other quote is, before you change yours.'},secret:'The cheaper quote was a bluff. They could have paid the full 8,000.'};
 TTP.rwDecision=d;TTP.aiResult='x';TTP.head=d.head;TTP.aiLoading=false;render();window.scrollTo(0,0);},[Q,A0,FU,A1]);await W(500);
await focus('.nx.bl','How they took it','The client decides','And how they felt along the way.',{zoom:true},'center');await W(1300);
await p.evaluate(()=>unfocus());await W(500);
await tap('.nx.bl .nx-m');await W(350);
await focus('.nx.bl .rwr','See more','What they didn’t tell you','',{max:1.5},'center');await W(1300);
await focus('.nx.vi','Do it better next time','A better line to try','Then try it again.',{zoom:true},'center');await W(1300);
await p.evaluate(()=>hideSpot());await W(250);
await p.evaluate(()=>endcard());await V.end();
{const MK=await p.evaluate(()=>window.__marks||[]);require('fs').writeFileSync(OUT+'/'+require('path').basename(__filename,'.js')+'-marks.json',JSON.stringify(MK.map(m=>Object.assign({},m,{t:+((m.t-PS0)/1000).toFixed(2)})),null,1));}
const vid=p.video();await p.close();await ctx.close();await b.close();
const raw=await vid.path();
execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-i',raw,'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-movflags','+faststart',OUT+'/05-real-world.mp4']);
fs.rmSync(OUT+'/raw-05',{recursive:true,force:true});console.log('Saved '+OUT+'/05-real-world.mp4');})();
