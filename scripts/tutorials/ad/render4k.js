// Frame-by-frame 4K renderer for the ad pages.
// node scripts/tutorials/ad/render4k.js <page.html> <cssWidth> <cssHeight> <seconds> <out.mp4>
// The page's clock (timers, requestAnimationFrame, CSS animations and transitions) is frozen
// and stepped exactly 1/30 s per frame, then each frame is captured at 2x pixel density.
const {chromium}=require('playwright');const path=require('path');const fs=require('fs');const {spawn}=require('child_process');
const [,,page,W,H,SECS,OUTF]=process.argv;const FPS=30,DPR=+(process.env.DPR||2);
const clock=`(()=>{let now=0,id=1;const q=[],dead=new Set();let raf=[];
 performance.now=()=>now;const D0=1700000000000;Date.now=()=>D0+now;
 window.setTimeout=(fn,ms,...a)=>{const i=id++;q.push({i,t:now+Math.max(0,+ms||0),fn,a});return i;};
 window.setInterval=(fn,ms,...a)=>{const i=id++;ms=Math.max(1,+ms||1);const rep=()=>{if(dead.has(i))return;fn(...a);if(!dead.has(i))q.push({i,t:now+ms,fn:rep,a:[]});};q.push({i,t:now+ms,fn:rep,a:[]});return i;};
 window.clearTimeout=window.clearInterval=i=>{dead.add(i);for(let k=q.length-1;k>=0;k--)if(q[k].i===i)q.splice(k,1);};
 window.requestAnimationFrame=fn=>{const i=id++;raf.push({i,fn});return i;};
 window.cancelAnimationFrame=i=>{raf=raf.filter(r=>r.i!==i);};
 const seen=new WeakMap();
 window.__step=dt=>{const target=now+dt;
  for(;;){q.sort((a,b)=>a.t-b.t||a.i-b.i);if(!q.length||q[0].t>target)break;const x=q.shift();now=Math.max(now,x.t);if(!dead.has(x.i)||x.fn.name==='rep')try{x.fn(...x.a);}catch(e){console.error(e);}}
  now=target;const r=raf;raf=[];r.forEach(o=>{try{o.fn(now);}catch(e){}});
  document.getAnimations().forEach(a=>{if(!seen.has(a)){seen.set(a,now);a.pause();}a.currentTime=now-seen.get(a);});};
})();`;
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});
 const ctx=await b.newContext({viewport:{width:+W,height:+H},deviceScaleFactor:DPR});
 await ctx.addInitScript(clock);
 const p=await ctx.newPage();
 await p.goto('file://'+path.resolve(page));await p.evaluate(()=>document.fonts.ready);
 await p.waitForFunction(()=>[...document.images].every(i=>i.complete));
 const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','slow','-crf','14','-pix_fmt','yuv420p','-profile:v','high','-movflags','+faststart',path.resolve(OUTF)]);
 await p.evaluate(()=>start());
 const N=Math.round(+SECS*FPS);const t0=Date.now();
 for(let f=0;f<N;f++){
  await p.evaluate(dt=>__step(dt),f?1000/FPS:0);
  const buf=await p.screenshot({type:'jpeg',quality:95});
  if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
  if(f%150===0)console.log('frame',f,'/',N,((Date.now()-t0)/1000).toFixed(0)+'s');
 }
 ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('Saved',OUTF);
})();
