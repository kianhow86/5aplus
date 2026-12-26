// Ad: "Be the one people listen to" (30 s, 1080x1920, Apple-style).
// Run from the repo root: node scripts/tutorials/ad/b-be-heard.js
// Writes scripts/tutorials/out/ad-be-heard.mp4 (silent, ready for music)
// and two cover stills, ad-be-heard-cover-Dark.png and -Light.png.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const {execFileSync}=require('child_process');
const OUT=path.join(__dirname,'..','out');fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const b=await chromium.launch({args:['--allow-file-access-from-files']});
 const ctx=await b.newContext({viewport:{width:1080,height:1920},recordVideo:{dir:OUT+'/raw-ad',size:{width:1080,height:1920}}});
 const p=await ctx.newPage();const T0=Date.now();
 await p.goto('file://'+path.join(__dirname,'b-be-heard.html'));
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 const START=(Date.now()-T0)/1000;
 await p.evaluate(()=>start());await p.waitForTimeout(31000);
 const vid=p.video();await p.close();await ctx.close();await b.close();
 execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-t','30','-i',await vid.path(),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-r','30','-movflags','+faststart',OUT+'/ad-be-heard.mp4']);
 const b2=await chromium.launch({args:['--allow-file-access-from-files']});
 for(const k of ['Dark','Light']){const pc=await b2.newPage({viewport:{width:1080,height:1920}});await pc.goto('file://'+path.join(__dirname,'b-be-heard.html')+'#cover'+k);await pc.evaluate(()=>document.fonts.ready);await pc.waitForTimeout(1500);await pc.screenshot({path:OUT+'/ad-be-heard-cover-'+k+'.png'});await pc.close();}
 await b2.close();
 fs.rmSync(OUT+'/raw-ad',{recursive:true,force:true});console.log('Saved '+OUT+'/ad-be-heard.mp4');
})();
