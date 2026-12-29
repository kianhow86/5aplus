// Tutorial 01: Table Topics, every day.
// Records the real app inside stage.html (cover, zoom highlights, end card) and writes out/01-table-topics.mp4.
// Run from the repo root: node scripts/tutorials/01-table-topics.js   (needs Playwright + Chromium and ffmpeg)
// The coaching text and Highlights cards below are sample data, so the video never depends on the live AI.
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
const b=await chromium.launch({args:['--disable-web-security','--allow-file-access-from-files']});const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir:OUT+'/raw-01',size:{width:1080,height:1920}}});
const T0=Date.now();const p=await ctx.newPage();await p.goto('file://'+__dirname+'/stage.html');await p.waitForTimeout(800);
let f=p.frames().find(x=>x.url().includes('index.html'));
await f.evaluate(()=>{S.agreedToTerms=true;S.persona=S.persona||'practice';save();});await f.goto(f.url());await p.waitForTimeout(1200);f=p.frames().find(x=>x.url().includes('index.html'));
const W=ms=>p.waitForTimeout(ms);
const cap=(k,t)=>p.evaluate(([k,t])=>cap(k,t),[k,t]);
const rect=async(sel,scroll)=>{if(scroll)await f.evaluate(([s,sc])=>{const e=document.querySelector(s);if(!e)return;const box=e.closest('.tsh-sheet');const b=e.getBoundingClientRect();if(box){const bb=box.getBoundingClientRect();box.scrollTo({top:box.scrollTop+b.top-bb.top-(box.clientHeight-b.height)/2,behavior:'smooth'});}else{const H=innerHeight;if(b.top<70||b.bottom>H*.66)window.scrollTo({top:Math.max(0,scrollY+b.top-Math.max(70,(H*.72-b.height)/2)),behavior:'smooth'});}},[sel,scroll]);
 await p.waitForTimeout(250);let prev=null,stable=0;for(let i=0;i<60;i++){const r=await f.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height,sy:scrollY};},sel);
  if(r&&prev&&Math.abs(r.y-prev.y)<0.5&&Math.abs(r.x-prev.x)<0.5&&Math.abs(r.h-prev.h)<0.5){if(++stable>=5)return r;}else stable=0;prev=r;await p.waitForTimeout(90);}return prev;};
const focus=async(sel,k,t,sub,o,scroll)=>{if(o&&o.glide)await p.evaluate(()=>document.getElementById('call').classList.remove('on'));else await p.evaluate(()=>hideSpot());await W(240);if(scroll){await p.evaluate(()=>pullBack());await W(420);}const r=await rect(sel,scroll);if(scroll)await W(150);if(!r)throw new Error('no '+sel);const ok=await p.evaluate(([s,k,t,sub,o])=>focusEl(s,k,t,sub,o),[sel,k,t,sub||'',o||{}]);if(!ok)throw new Error('focus failed '+sel);};
const unf=()=>p.evaluate(()=>unfocus());
const tap=async sel=>{await p.evaluate(()=>hideSpot());await W(220);const r=await rect(sel);await p.evaluate(([x,y])=>tap(x,y),[r.x+r.w/2,r.y+r.h/2]);await W(430);await f.evaluate(s=>document.querySelector(s).click(),sel);};
await f.evaluate(()=>{S.agreedToTerms=true;S.theme='dark';S.homeCats=null;S.homeOff=[];S.askk=null;S.aiConfig={enabled:true};save();window.__applyTheme&&window.__applyTheme('dark');window._ttDailyDone=()=>false;_ttDaily=()=>'What small moment from your childhood do you still remember?';_ttStreak=()=>4;
 callCoach=async()=>{await new Promise(r=>setTimeout(r,2300));return `K OPENS: Paper boats with your grandmother. I could picture the two of you out there, and it made me smile. That’s a personal one to share, and I’m glad you did.
✅ WHAT WORKED: You put us right there: "the smell of rain on my grandmother's balcony".
🏗 STRUCTURE: Close to One story, one point. Moment: "my grandmother's balcony" · What happened: "she taught me to fold paper boats" · Point: missing.
🎯 MAIN POINT: Your point came through at the end: "small moments stay with you". Say it out loud next time.
💡 ONE THING: End with one clear line: "That's when I learned small moments last longest."
🌟 SPOTLIGHT: Vivid opening | "the smell of rain on my grandmother's balcony" | You put us in one moment before saying anything else.
SHAPE TAG: One story, one point | close | Moment="the smell of rain on my grandmother's balcony" ; What happened="she taught me to fold paper boats" ; Point=missing`;};
 V.view='hub';render();});
await f.evaluate(()=>{_tblFetch=async(m,qs,body)=>{if(m==='GET')return {status:200,j:{answered:14,cards:[
 {id:'c1',name:'Mei',tag:'Vivid opening',quote:'It was 2 a.m. in a hostel in Hanoi when I finally understood',why:'Dropped us into one moment before saying anything else.',claps:7},
 {id:'c2',name:'Arjun',tag:'Strong close',quote:'So now I save first and spend second. Thanks, Grandma.',why:'Ended on one short line everyone will remember.',claps:5},
 {id:'c3',name:'Sofia',tag:'Humour',quote:'My mum said never cut your own fringe. I have photos.',why:'One light moment that made the point land.',claps:4}]}};return {status:200,j:{}};};});
await p.evaluate(()=>steady());
await p.evaluate(()=>setCover('TUTORIAL 01','Table<br>Topics<sup style="font-size:.26em;font-weight:600;vertical-align:2em;margin-left:.04em">®</sup>,<br><i>every day.</i>','One topic for everyone, every day. Get coached in seconds.','assets/cover-home.png'));await W(400);
await W(300);const START=(Date.now()-T0)/1000;const PS0=await p.evaluate(()=>performance.now());
await W(1700);await p.evaluate(()=>coverOff());await W(450);
await focus('.ak-s-topic','Daily challenge','Same topic for everyone','A new one every day. Answer it in 2 minutes.');await W(1650);
await tap('.ak-s-topic .t1-btn-h');await p.evaluate(()=>unfocus());await W(450);
await focus('[data-action="ttp-start"]','Then','Speak for 1–2 minutes','Tap, and answer out loud.');await W(1050);
await p.evaluate(()=>hideSpot());await W(200);{const r=await rect('[data-action="ttp-start"]');await p.evaluate(([x,y])=>tap(x,y),[r.x+r.w/2,r.y+r.h/2]);}await W(450);
await f.evaluate(()=>{TTP.transcript='word '.repeat(150);TTP.totalWords=150;TTP.elapsed=84;TTP.phase='done';render();window.scrollTo(0,0);ttpAnalyze().then(()=>render());});await W(150);
await p.evaluate(()=>note('Instantly','K coaches you','Notes on what you just said.'));await W(2350);
await p.evaluate(()=>hideSpot());await W(200);
await f.evaluate(()=>tblLoad(true).then(()=>render()));await W(500);
await focus('.kc-row:first-of-type .kc-b, .kc-day + .kc-row .kc-b','Your mentor','K replies like a mentor','Encouragement first, then the coaching.',{max:1.6},'center');await W(1800);
await focus('.kc-hl','Your highlight','K names your strength','The first thing you read is what went well.',{zoom:true},'center');await W(2650);
await focus('.kc-share','Share it','Share your highlight','With everyone who answered the same topic.',{glide:true,keep:true});await W(1800);
await tap('[data-kc="share"]');await p.evaluate(()=>unfocus());await W(550);
await focus('#tb-prev','Private','Only this card is shared','Never your recording. Post with your name, or as Anonymous.',{max:1.4});await W(2200);
await p.evaluate(()=>hideSpot());await W(250);await f.evaluate(()=>document.querySelectorAll('.tb-ov').forEach(e=>e.remove()));await W(500);
await focus('.kc-b:has(.kc-shape)','Your structure','See how you built it','! marks the piece to add next time.',{zoom:true},'center');await W(2400);
await tap('.kc-lnk');await p.evaluate(()=>unfocus());await W(550);
await focus('.tsh-parts','Answer shapes','Learn the shape','Each part explained, with a 30-second example.',{max:1.5},'center');await W(1100);
await tap('.tsh-x');await p.evaluate(()=>unfocus());await W(500);
await focus('.kc-b:has(.kc-say)','Next time','A line to try','Hear what a stronger ending sounds like.',{zoom:true},'center');await W(2300);
await tap('[data-kc="table"]');await p.evaluate(()=>unfocus());await W(550);
await focus('.tb-card','Highlights','Learn from each other','See what worked for others.',{max:1.5});await W(2050);
await focus('.tb-card .tb-try','Borrow it','Try it tomorrow','K will look for that strength in your next answer.',{glide:true});await W(1800);
await p.evaluate(()=>hideSpot());await W(250);
await f.evaluate(()=>{V.view='tt-practice';TTP.phase='setup';TTP.question='';render();window.scrollTo(0,0);});await W(500);
await focus('.tts-card','Any time','Practise any topic','Add a meeting theme. Pick a style: story, opinion, what if.',{max:1.4},'center');await W(2400);
await p.evaluate(()=>hideSpot());await W(250);
await p.evaluate(()=>endcard());await W(3200);
{const MK=await p.evaluate(()=>window.__marks||[]);require('fs').writeFileSync(OUT+'/'+require('path').basename(__filename,'.js')+'-marks.json',JSON.stringify(MK.map(m=>Object.assign({},m,{t:+((m.t-PS0)/1000).toFixed(2)})),null,1));}
const vid=p.video();await p.close();await ctx.close();await b.close();
const raw=await vid.path();
execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-i',raw,'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-movflags','+faststart',OUT+'/01-table-topics.mp4']);
execFileSync('ffmpeg',['-y','-loglevel','error','-ss','1','-i',OUT+'/01-table-topics.mp4','-frames:v','1',OUT+'/01-table-topics-cover.png']);
fs.rmSync(OUT+'/raw-01',{recursive:true,force:true});console.log('Saved '+OUT+'/01-table-topics.mp4');})();
