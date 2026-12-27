// Ad: "Be the one people listen to" (30 s, 1920x1080, Apple-style).
// Run from the repo root: node scripts/tutorials/ad/b-be-heard-motion-169.js
// Writes scripts/tutorials/out/ad-be-heard-motion-16x9.mp4 (silent, ready for music)
// Landscape 16:9 motion version: the UI breaks out of the phone. Uses the light cover from b-be-heard.js.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const {execFileSync}=require('child_process');
const OUT=path.join(__dirname,'..','out');fs.mkdirSync(OUT,{recursive:true});
(async()=>{
 const b=await chromium.launch({args:['--allow-file-access-from-files']});
 const ctx=await b.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:OUT+'/raw-ad',size:{width:1920,height:1080}}});
 const p=await ctx.newPage();const T0=Date.now();
 await p.goto('file://'+path.join(__dirname,'b-be-heard-motion-169.html'));
 await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 const START=(Date.now()-T0)/1000;
 await p.evaluate(()=>start());await p.waitForTimeout(31000);
 const vid=p.video();await p.close();await ctx.close();await b.close();
 execFileSync('ffmpeg',['-y','-loglevel','error','-ss',String(START),'-t','30','-i',await vid.path(),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18','-preset','slow','-r','30','-movflags','+faststart',OUT+'/ad-be-heard-motion-16x9.mp4']);
 fs.rmSync(OUT+'/raw-ad',{recursive:true,force:true});console.log('Saved '+OUT+'/ad-be-heard-motion-16x9.mp4');
})();
