# Builds the landscape 16:9 ad page (b-be-heard-motion-169.html) from the vertical one.
# Run from this folder: python3 make-169.py [source.html] [output.html]
import sys
SRC=sys.argv[1] if len(sys.argv)>1 else 'b-be-heard-motion.html'
DST=sys.argv[2] if len(sys.argv)>2 else 'b-be-heard-motion-169.html'
s=open(SRC).read()
lines=s.split('\n')
gi=next(i for i,l in enumerate(lines) if l.startswith('<div class="glow"'))
glow=lines.pop(gi)
wi=next(i for i,l in enumerate(lines) if l.startswith('<div class="world">'))
lines.insert(wi,'<div id="stage">'+glow)
ki=next(i for i,l in enumerate(lines) if l.startswith('<div class="kin"') or l.startswith('<div class="head chap"'))
end=ki-1
while lines[end].strip()=='':end-=1
lines.insert(end+1,'</div>')
s='\n'.join(lines)
for a,b in [("$('capt').textContent=t;","$('capt').innerHTML=t;"),
 ("'Answer a Table Topic.'","'Answer a<br>Table Topic.'"),("'K finds your highlight.'","'K finds your<br>highlight.'"),
 ("'Ask K anything.'","'Ask K<br>anything.'"),("'Rehearse. Get notes.'","'Rehearse.<br>Get notes.'"),("'Ready for your role.'","'Ready for<br>your role.'"),
 ("'Learn from each other.'","'Learn from<br>each other.'"),("'Plan your next speech.'","'Plan your<br>next speech.'"),
 ("'Practice the real thing.'","'Practice the<br>real thing.'"),("'Make it yours.'","'Make it<br>yours.'"),("'Help someone else grow.'","'Help someone<br>else grow.'"),("'Ask anything. Any time.'","'Ask anything.<br>Any time.'"),
 ("'See what worked for others.'","'See what worked<br>for others.'"),("'Get a plan in seconds.'","'Get a plan<br>in seconds.'"),
 ("'Every minute, mapped.'","'Every minute,<br>mapped.'"),("'K plays the other side.'","'K plays the<br>other side.'"),
 ("'Did you meet the objective?'","'Did you meet<br>the objective?'"),("'Tips, plus the official SOP.'","'Tips, plus the<br>official SOP.'"),
 ("'K plays your mentee.'","'K plays<br>your mentee.'"),("'Answer out loud.'","'Answer<br>out loud.'")]:
  if a.startswith("$("):
    assert a in s,a;s=s.replace(a,b)
  else:
    import re
    s=re.sub(r"(caption\('[^']*',)"+re.escape(a),lambda m:m.group(1)+b,s)
css='''/* ── Landscape 16:9 ── */
html,body{width:1920px;height:1080px}
#stage{position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;transform:translate(938px,-176px) scale(.70)}
#l1,#l2,#chap{top:380px!important}
#l3{top:360px!important}
.cap{left:160px;right:auto;width:760px;top:540px;text-align:left;transform:translateY(-50%);transition:opacity .3s var(--soft)}
.cap.on{transition:opacity .5s var(--soft) .3s}
.cap .k{font-size:34px;font-weight:560;letter-spacing:-.005em;padding-left:4px}
.cap .t{font-size:104px;line-height:1.02;letter-spacing:-.048em;margin-top:18px;white-space:nowrap}
.kin img{width:190px;height:190px}
.kin .r1{margin-top:40px;font-size:112px}
.kin .r2{font-size:58px}
.kin .r3{margin-top:24px;font-size:34px;max-width:none}
.brand{top:130px}
.brand .hw>img{width:128px;height:128px}
.brand b{margin-top:32px;font-size:78px}
.brand .qr{margin-top:40px;width:270px;height:270px}
.brand .url{margin-top:26px}
.dis{bottom:44px}
.recap{gap:2px}
.ri{font-size:62px}
.rmerge img{width:190px;height:190px;left:-95px;top:-95px}
.rmerge .rh{width:900px;height:900px;left:-450px;top:-450px}
#rc{transform:translate(656px,0) scale(.5625)}
'''
s=s.replace('</style>',css+'</style>',1)
assert s.count('<div id="stage">')==1
open(DST,'w').write(s)
print('ok')
