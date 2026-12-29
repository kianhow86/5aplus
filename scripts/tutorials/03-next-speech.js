// Tutorial 03: Your next speech, ready.
// Records the real app inside stage.html (cover, zoom highlights, end card) and writes out/03-next-speech.mp4.
// Run from the repo root: node scripts/tutorials/03-next-speech.js   (needs Playwright + Chromium and ffmpeg)
// K's review and coaching notes below are sample data, and the recording is simulated, so the video never depends on the live AI.
const {chromium}=require('playwright');const {execFileSync}=require('child_process');const fs=require('fs');
const OUT=__dirname+'/out';fs.mkdirSync(OUT,{recursive:true});
(async()=>{
const b=await chromium.launch({args:['--disable-web-security','--allow-file-access-from-files']});const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir:OUT+'/raw-03',size:{width:1080,height:1920}}});
const T0=Date.now();const p=await ctx.newPage();await p.goto('file://'+__dirname+'/stage.html');await p.waitForTimeout(800);
let f=p.frames().find(x=>x.url().includes('index.html'));
await f.evaluate(()=>{S.agreedToTerms=true;S.persona=S.persona||'practice';save();});await f.goto(f.url());await p.waitForTimeout(1200);f=p.frames().find(x=>x.url().includes('index.html'));
const W=ms=>p.waitForTimeout(ms);
const cap=(k,t)=>p.evaluate(([k,t])=>cap(k,t),[k,t]);
const rect=async(sel,scroll)=>{if(scroll)await f.evaluate(([s,sc])=>{const e=document.querySelector(s);if(!e)return;const box=e.closest('.tsh-sheet');const b=e.getBoundingClientRect();if(box){const bb=box.getBoundingClientRect();box.scrollTo({top:box.scrollTop+b.top-bb.top-(box.clientHeight-b.height)/2,behavior:'smooth'});}else{const H=innerHeight;if(b.top<70||b.bottom>H*.66)window.scrollTo({top:Math.max(0,scrollY+b.top-Math.max(70,(H*.72-b.height)/2)),behavior:'smooth'});}},[sel,scroll]);
 await p.waitForTimeout(250);let prev=null,stable=0;for(let i=0;i<60;i++){const r=await f.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return {x:b.left,y:b.top,w:b.width,h:b.height,sy:scrollY};},sel);
  if(r&&prev&&Math.abs(r.y-prev.y)<0.5&&Math.abs(r.x-prev.x)<0.5&&Math.abs(r.h-prev.h)<0.5){if(++stable>=5)return r;}else stable=0;prev=r;await p.waitForTimeout(90);}return prev;};
const focus=async(sel,k,t,sub,o,scroll)=>{if(o&&o.glide)await p.evaluate(()=>document.getElementById('call').classList.remove('on'));else await p.evaluate(()=>hideSpot());await W(240);if(scroll){await p.evaluate(z=>{pullBack();if(STEADY&&!z)camTo(STEADY);},!!(o&&(o.zoom||o.keep)));await W(420);}const r=await rect(sel,scroll);if(scroll)await W(150);if(!r)throw new Error('no '+sel);const ok=await p.evaluate(([s,k,t,sub,o])=>focusEl(s,k,t,sub,o),[sel,k,t,sub||'',o||{}]);if(!ok)throw new Error('focus failed '+sel);};
const unf=()=>p.evaluate(()=>unfocus());
const tap=async sel=>{await p.evaluate(()=>hideSpot());await W(220);const r=await rect(sel);await p.evaluate(([x,y])=>tap(x,y),[r.x+r.w/2,r.y+r.h/2]);await W(430);await f.evaluate(s=>document.querySelector(s).click(),sel);};
await f.evaluate(()=>{S.agreedToTerms=true;S.theme='dark';S.homeCats=null;S.homeOff=[];S.askk=null;S.aiConfig={enabled:true};S.obDrafts=[];save();window.__applyTheme&&window.__applyTheme('dark');window._ttDailyDone=()=>false;_ttStreak=()=>4;
 callCoach=async(sys,msg,o)=>{await new Promise(r=>setTimeout(r,700));if(o&&o.featureId==='ps-eval')return `🎯 OBJECTIVE ACHIEVEMENT: Yes — you introduced yourself through one clear story, and the club now knows who you are.
✅ WHAT YOU DID WELL: Your opening put us right there: "the smell of rain on my grandmother's balcony". Lovely!
📈 WHERE TO IMPROVE: "Where I am now" told us your job but not a moment. Add one classroom story so we see it.
🗺 AGAINST YOUR OUTLINE: You hit four of five sections. You skipped "Where I'm heading", so the close felt sudden.
💡 ONE PRIORITY: Pause for two seconds before your last line, "Small moments shape who we become."`;
  return 'Example: In Where I am now, add one real classroom moment to show it.';};
 V.view='hub';render();});
const clickSel=s=>f.evaluate(s=>document.querySelector(s).click(),s);
const clickText=(s,t)=>f.evaluate(([s,t])=>[...document.querySelectorAll(s)].find(x=>(x.innerText||'').includes(t)).click(),[s,t]);
const tagText=(s,t,id)=>f.evaluate(([s,t,id])=>{const e=[...document.querySelectorAll(s)].find(x=>(x.innerText||'').includes(t));if(e)e.id=id;return !!e;},[s,t,id]);
await p.evaluate(()=>steady());
await p.evaluate(()=>setCover('TUTORIAL 03 · OUTLINE & SPEECH COACH','Your speech,<br><i>planned and<br>coached.</i>','Outline it,<br>rehearse it,<br>get notes.','assets/cover-outline.png'));await W(400);
const START=(Date.now()-T0)/1000;const PS0=await p.evaluate(()=>performance.now());
await W(2100);await p.evaluate(()=>coverOff());await W(450);
// plan
await focus('.ak-pill[data-ak-go="ob-new"]','Before your speech','Plan it first','Built on your Pathways project.',{max:2});await W(1600);
await tap('.ak-pill[data-ak-go="ob-new"]');await p.evaluate(()=>unfocus());await W(600);
await tap('.ob-tile');await W(500);
await f.fill('.ob-in','Small moments shape who we become');await W(200);
await tap('.ob-cta');await W(500);
await tap('.ob-card');await W(250);await tap('.ob-cta');await p.evaluate(()=>unfocus());await W(600);
await focus('.ob-budget','Every part, timed','See where your minutes go','Before you rehearse a word.',{zoom:true});await W(2300);
await p.evaluate(()=>unfocus());await W(300);
const pts=['The smell of rain on my grandmother’s balcony.','A small town, and a grandmother who taught me patience.','Today I teach design, one small lesson at a time.','I want to help others notice the small moments.','Small moments shape who we become.'];
for(const t of pts){await f.fill('.ob-ta',t);await f.evaluate(()=>{const n=[...document.querySelectorAll('.ob-ghost')].find(x=>x.innerText.includes('Next'));if(n)n.click();});await W(180);}
await clickText('.ob-cta','See my outline');await W(1200);
await focus('.ob-krow','K checks your plan','Opening, examples, close','Fix it before you rehearse.',{max:1.9});await W(1800);
// rehearse
await tap('[data-ob="rehearse"]');await p.evaluate(()=>unfocus());await W(700);
await cap('Then','Rehearse it<br>out loud');await W(1200);
await f.evaluate(()=>{FD.transcript='The smell of rain on my grandmother balcony. '.repeat(60);FD.totalWords=640;PS.elapsed=292;PS.phase='done';PS.totalFillers=3;render();window.scrollTo(0,0);psAnalyzeWithAI();});
await cap('Instantly','K coaches you');await W(1500);
await tagText('.cn-card','OBJECTIVE','obj');
await focus('#obj','Your project','Did you meet it?','A clear yes, partly or no.',{max:1.6});await W(1800);
await tagText('.cn-card','AGAINST YOUR OUTLINE','vso');
await focus('#vso','Against your plan','What you kept, what you skipped',null,{zoom:true},'center');await W(2300);
await focus('.cn-prio','Next rehearsal','One priority','Go again with this focus.',{zoom:true},'center');await W(5100);
await p.evaluate(()=>hideSpot());await W(250);
await p.evaluate(()=>endcard());await W(3500);
{const MK=await p.evaluate(()=>window.__marks||[]);require('fs').writeFileSync(OUT+'/'+require('path').basename(__filename,'.js')+'-marks.json',JSON.stringify(MK.map(m=>Object.assign({},m,{t:+((m.t-PS0)/1000).toFixed(2)})),null,1));}
const vid=p.video();await p.close();await ctx.close();await b.close();
const raw=await vid.path();
execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-i',raw,'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-movflags','+faststart',OUT+'/03-next-speech.mp4']);
execFileSync('ffmpeg',['-y','-loglevel','error','-ss','1','-i',OUT+'/03-next-speech.mp4','-frames:v','1',OUT+'/03-next-speech-cover.png']);
fs.rmSync(OUT+'/raw-03',{recursive:true,force:true});console.log('Saved '+OUT+'/03-next-speech.mp4');})();
