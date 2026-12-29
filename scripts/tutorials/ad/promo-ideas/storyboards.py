K='../../../../icons/icon-512.png'
CSS='''<!doctype html><meta charset=utf-8><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400..800&family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Caveat:wght@600;700&family=Newsreader:opsz,wght@6..72,400;6..72,500&display=swap" rel=stylesheet>
<style>*{box-sizing:border-box;margin:0}body{background:#DEDEE4;font-family:Inter;padding:34px;width:1660px}
h1{font:800 34px 'Bricolage Grotesque';letter-spacing:-.02em;color:#15151c}p.d{font-size:18px;color:#555;margin:6px 0 24px}
.r{display:flex;gap:24px}.f{width:380px;height:676px;border-radius:22px;overflow:hidden;position:relative;flex:none}.t{font-size:15px;font-weight:650;color:#555;margin-top:12px}
/* A */.A{background:radial-gradient(120% 60% at 80% 0,#3A1F86 0,#130D26 60%);color:#fff;padding:26px 20px;display:flex;flex-direction:column;gap:10px}
.A .hd{display:flex;align-items:center;gap:10px;font-weight:700;font-size:16px;margin-bottom:8px}.A .hd img{width:44px;height:44px;border-radius:50%}.A .hd small{display:block;font-weight:500;color:#B7A9E6;font-size:12px}
.b{max-width:86%;padding:14px 17px;font-size:19px;line-height:1.36;border-radius:22px 22px 22px 6px;background:#2C2150;align-self:flex-start}.me{align-self:flex-end;background:#8B5CFF;border-radius:22px 22px 6px 22px}.g{background:linear-gradient(160deg,#5B4708,#33290E);border:1px solid #8a6d12}.g b{color:#FFD60A}
.dots{display:flex;gap:6px}.dots i{width:10px;height:10px;border-radius:50%;background:#A48BE8}.wv{display:flex;gap:3px;align-items:center;height:30px}.wv i{width:4px;border-radius:2px;background:#fff}
.big{font:800 50px/1.02 'Bricolage Grotesque';letter-spacing:-.03em}
/* B */.B{background:#0C0C12;color:#fff}.top{height:350px;position:relative;background:radial-gradient(80% 90% at 50% 20%,#C98B5E,#5A3440 70%,#2B1B2B);overflow:hidden}.head{position:absolute;left:50%;top:84px;width:118px;height:142px;margin-left:-59px;border-radius:50%;background:#2A1A22}.sh{position:absolute;left:50%;top:214px;width:290px;height:220px;margin-left:-145px;border-radius:120px 120px 0 0;background:#2A1A22}.ph{position:absolute;top:14px;right:14px;font-size:11px;font-weight:700;background:rgba(0,0,0,.4);padding:6px 10px;border-radius:99px}.cc{position:absolute;bottom:18px;left:18px;right:18px;text-align:center;font-weight:800;font-size:23px;line-height:1.2;text-shadow:0 2px 12px #000}.cc em{font-style:normal;color:#FFD60A}
.bot{padding:18px 18px}.bot .k{display:flex;gap:9px;align-items:center;font-size:14px;font-weight:700;color:#C4AEFF;margin-bottom:12px}.bot .k img{width:30px;border-radius:50%}.ck{display:flex;align-items:center;gap:12px;border-radius:15px;padding:13px 14px;margin-bottom:9px;font-size:17px;font-weight:650;background:#17281F;border:1px solid #2F6B49}.ck i{font-style:normal;width:25px;height:25px;border-radius:50%;background:#2E8B57;display:grid;place-items:center;font-size:14px}.ck.o{background:#15151C;border:1px solid #2A2A34;color:#666}.ck.o i{background:#2A2A34}.ck.m{background:none;border:2px dashed #F0B75A;color:#F0B75A}.ck.m i{background:#4a3818}
/* C */.C{padding:30px;display:flex;flex-direction:column;justify-content:center}.C .x{font:800 76px/.96 'Bricolage Grotesque';letter-spacing:-.015em}.C small{font-size:19px;font-weight:650;margin-top:20px;display:block;line-height:1.35}
/* D */.D{background:#FAF6EA;color:#23212B;padding:34px 30px;font:400 32px/44px Newsreader;padding-top:88px;background-image:linear-gradient(transparent 97%,#E6DFCB 97%);background-size:100% 44px}.hl{background:linear-gradient(transparent 38%,#FFE066 38%,#FFE066 88%,transparent 88%)}.pen{font:700 38px/1.05 Caveat;color:#6A3DE8}.D .gh{color:#BDB7A6}.D svg{position:absolute;overflow:visible}
</style>'''
def page(n,title,desc,frames,caps):
    h=CSS+f'<h1>{title}</h1><p class=d>{desc}</p><div class=r>'+''.join(f'<div>{f}<div class=t>{c}</div></div>' for f,c in zip(frames,caps))+'</div>'
    open(n+'.html','w').write(h)
wave='<div class=wv>'+''.join(f'<i style="height:{h}px"></i>' for h in [8,16,24,12,28,18,10,22,30,14,20,9,25,17,11,21,27,13,8,16])+'&nbsp; 1:24</div>'
hd=f'<div class=hd><img src="{K}"><div>K<small>your speaking coach</small></div></div>'
dots='<div class=b><div class=dots><i></i><i style="opacity:.6"></i><i style="opacity:.3"></i></div></div>'
page('A','A · K texts you','No phone, no buttons. The whole screen is one conversation, with a message sound for each bubble. About 20 seconds.',[
 f'<div class="f A" style="justify-content:center"><div class=big>POV: your speaking coach actually texts back</div><div style="height:14px"></div>{dots}</div>',
 f'<div class="f A">{hd}<div class=b>Today’s topic: what small moment from your childhood do you still remember?</div><div class="b me">{wave}</div>{dots}</div>',
 f'<div class="f A">{hd}<div class="b me">{wave}</div><div class=b>Paper boats with your grandmother. I could picture the two of you out there, and it made me smile.</div><div class="b g"><b>★ Your highlight</b><br>“The smell of rain on my grandmother’s balcony”</div></div>',
 f'<div class="f A">{hd}<div class=b>One thing. You never told us what it meant to you.</div><div class=b>Try ending with:<br><b>“That’s when I learned small moments last longest.”</b></div><div class="b me">ok wow. let me go again</div><div style="margin-top:auto;text-align:center;font-weight:700;font-size:17px">TM Companion<br><span style="color:#B7A9E6;font-weight:500;font-size:15px">tmcompanion.netlify.app</span></div></div>'],
 ['0–3 s · the hook','3–8 s · you send your answer','8–14 s · K replies','14–20 s · the fix, and the ending'])
person='<div class=head></div><div class=sh></div><div class=ph>YOUR VIDEO HERE</div>'
def B(cc,l,rows): return f'<div class="f B"><div class=top>{person}<div class=cc>{cc}</div></div><div class=bot><div class=k><img src="{K}">{l}</div>{rows}</div></div>'
ck=lambda t,c='',i='✓':f'<div class="ck {c}"><i>{i}</i>{t}</div>'
page('B','B · Speak on top, K underneath','A real person answers. K’s checklist fills in below as they talk, so viewers wait to see if the last box gets ticked. About 30 seconds.',[
 B('One topic. One minute.<br><em>No prep.</em>','K is listening',ck('The moment','o','')+ck('What happened','o','')+ck('The point','o','')),
 B('“the smell of rain on my <em>grandmother’s balcony</em>…”','K is listening',ck('The moment')+ck('What happened','o','')+ck('The point','o','')),
 B('“…so yeah, that’s it.”','Ah. So close.',ck('The moment')+ck('What happened')+ck('The point: missing','m','!')),
 B('“That’s when I learned <em>small moments last longest.</em>”','Second try',ck('The moment')+ck('What happened')+ck('The point'))],
 ['0–3 s · the hook','3–12 s · boxes tick live','12–18 s · the miss','18–30 s · the second try lands it'])
def C(bg,fg,x,s=''): return f'<div class="f C" style="background:{bg};color:{fg}"><div class=x>{x}</div>{"<small>"+s+"</small>" if s else ""}</div>'
page('C','C · Fast cut','Huge words, one idea per beat, cut to the music. One feature per video. About 12 to 15 seconds.',[
 C('#8B5CFF','#fff','One topic. One minute.','No prep.'),
 C('#FFD60A','#17130a','You said this.','“The smell of rain on my grandmother’s balcony.”'),
 C('#0C0C12','#fff','You<br>forgot<br><span style="color:#FF8A3D">the<br>point.</span>','K noticed.'),
 C('#F4F1EA','#17131f','Now say it again.','TM Companion · tmcompanion.netlify.app')],
 ['0–3 s','3–7 s','7–10 s','10–15 s'])
page('D','D · K’s pen','Your spoken words appear on paper as you talk. Then K’s pen comes in and marks them up by hand. About 25 seconds.',[
 '<div class="f D">It was raining, and the smell of rain on my grandmother’s balcony took me straight <span class=gh>back. I was seven…</span></div>',
 '<div class="f D">It was raining, and <span class=hl>the smell of rain on my grandmother’s balcony</span> took me straight back.<div class=pen style="margin:14px 0 0 60px;transform:rotate(-4deg)">I’m right there with you!</div><svg style="left:36px;top:322px" width=60 height=50><path d="M48 44 C20 40 8 24 12 4 M4 14 L12 3 L22 12" fill=none stroke="#6A3DE8" stroke-width=3 stroke-linecap=round /></svg></div>',
 '<div class="f D">She taught me to fold paper boats, and we raced them in the gutter. <span style="position:relative;white-space:nowrap">So yeah, that’s it.<svg viewBox="0 0 240 60" preserveAspectRatio="none" style="left:-12px;top:-8px;width:calc(100% + 24px);height:56px"><path d="M6 30 C10 4 200 0 232 24 C246 48 60 60 14 48 C-4 40 4 20 40 10" fill=none stroke="#E8543D" stroke-width=3.5 stroke-linecap=round /></svg></span><div class=pen style="margin:40px 0 0 20px;transform:rotate(-3deg);color:#E8543D">wait… what did it mean to you?</div></div>',
 '<div class="f D">She taught me to fold paper boats, and we raced them in the gutter.<div class=pen style="font-size:46px;margin:16px 0 0 6px;transform:rotate(-2deg)">That’s when I learned small moments last longest.</div><svg style="left:34px;top:478px" width=140 height=20><path d="M4 12 C40 4 90 4 130 8" fill=none stroke="#6A3DE8" stroke-width=3 stroke-linecap=round /></svg><div style="position:absolute;bottom:32px;left:30px;font:700 17px/1.4 Inter">TM Companion<br><span style="font-weight:500;color:#777">tmcompanion.netlify.app</span></div></div>'],
 ['0–6 s · your words appear','6–12 s · K finds the good part','12–17 s · K circles the gap','17–25 s · K writes the ending'])
