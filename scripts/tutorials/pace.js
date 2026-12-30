// Keeps the picture and the voice together: a caption (or the cover) never leaves before its voice line has finished.
// The length of each line comes from out/voice-lines.json, written by:  python3 voice.py --lines --voice-id <id>
// Lines are counted in order: 0 = the cover, then one per caption (cap, focus or say), the last = the end card.
const fs=require('fs');
const COVER_AT=350,END_AT=450;
const LEAVES=/hideSpot|unfocus|coverOff|pullBack|focusEl|endcard|\bcap\(|note\(|classList\.remove\('on'\)/,NEXT=/coverOff|focusEl|endcard|\bcap\(|note\(/;
module.exports=(p,num,PAUSE=300)=>{
  const lines=JSON.parse(fs.readFileSync(__dirname+'/out/voice-lines.json','utf8'))[num];
  const raw=p.evaluate.bind(p);let t0=null,soft=false;
  const done=async()=>{if(t0==null)return;
    const m=await raw(()=>{const c=window.__marks.filter(x=>x.k==='cap'||x.k==='focus');return {n:c.length,t:c.length?c[c.length-1].t:0,now:performance.now()};});
    const l=lines[m.n];if(!l)throw new Error('no voice line '+m.n+' for tutorial '+num);
    const left=(m.n?m.t:t0+COVER_AT)+l.dur*1000+PAUSE-m.now;if(left>0)await p.waitForTimeout(left);};
  p.evaluate=async(fn,arg)=>{const s=String(fn);if(LEAVES.test(s)&&(!soft||NEXT.test(s))){await done();soft=false;}return raw(fn,arg);};
  return {begin:t=>{t0=t;},done,
    // a line with no caption, said while the screens change
    say:async()=>{await done();soft=true;await raw(()=>{window.__marks.push({t:performance.now(),k:'cap',soft:true});});},
    // how long to hold the end card: its line, then a breath
    end:()=>p.waitForTimeout(END_AT+lines[lines.length-1].dur*1000+900)};
};
