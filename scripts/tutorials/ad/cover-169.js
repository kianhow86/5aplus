// YouTube thumbnail (16:9). Run from the repo root: node scripts/tutorials/ad/cover-169.js
// Writes scripts/tutorials/out/ad-youtube-cover-light.jpg and -dark.jpg at 1280x720.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const {execFileSync}=require('child_process');
const OUT=path.join(__dirname,'..','out');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
 for(const m of ['light','dark']){const p=await b.newPage({viewport:{width:1920,height:1080}});
  await p.goto('file://'+path.join(__dirname,'cover-169.html')+(m==='dark'?'#dark':''));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
  const png=OUT+'/ad-youtube-cover-'+m+'.png';await p.screenshot({path:png});await p.close();
  execFileSync('ffmpeg',['-y','-loglevel','error','-i',png,'-vf','scale=1280:720:flags=lanczos','-q:v','2',png.replace('.png','.jpg')]);fs.rmSync(png);}
 await b.close();console.log('Saved YouTube covers');})();
