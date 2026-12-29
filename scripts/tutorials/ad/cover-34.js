// WeChat Channels cover (3:4). Run from the repo root: node scripts/tutorials/ad/cover-34.js
// Writes scripts/tutorials/out/ad-wechat-cover-light.jpg and -dark.jpg at 1080x1440.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const {execFileSync}=require('child_process');
const OUT=path.join(__dirname,'..','out');fs.mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
 for(const m of ['light','dark']){const p=await b.newPage({viewport:{width:1080,height:1440}});
  await p.goto('file://'+path.join(__dirname,'cover-34.html')+(m==='dark'?'#dark':''));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
  const png=OUT+'/ad-wechat-cover-'+m+'.png';await p.screenshot({path:png});await p.close();
  execFileSync('ffmpeg',['-y','-loglevel','error','-i',png,'-vf','scale=1080:1440:flags=lanczos','-q:v','2',png.replace('.png','.jpg')]);fs.rmSync(png);}
 await b.close();console.log('Saved WeChat covers');})();
