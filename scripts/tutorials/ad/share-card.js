// Share card for chat groups. Run from the repo root: node scripts/tutorials/ad/share-card.js
// Writes scripts/tutorials/out/tm-companion-share-card.png (1080x1440, rendered at 2x then downscaled).
const {chromium}=require('playwright');const path=require('path');const {execFileSync}=require('child_process');const fs=require('fs');
const OUT=path.join(__dirname,'..','out');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:1080,height:1440},deviceScaleFactor:2});
 await p.goto('file://'+path.join(__dirname,'share-card.html'));await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 const big=OUT+'/share-2x.png';await p.screenshot({path:big});await b.close();
 execFileSync('ffmpeg',['-y','-loglevel','error','-i',big,'-vf','scale=1080:1440:flags=lanczos',OUT+'/tm-companion-share-card.png']);fs.rmSync(big);
 console.log('Saved',OUT+'/tm-companion-share-card.png');})();
