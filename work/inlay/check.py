from pathlib import Path
import base64,sys,json
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for i,kit in enumerate([w/'backup/source',w/'staging/STILLWORLD-Compact']):
  p=b.new_page()
  for name in ['world/landmarks.js','world/relief.js','world/survey.js','world/land.js','local-survey.js']:
   f=kit/name
   p.add_script_tag(path=str(f if f.exists() else w/'staging/STILLWORLD-Compact'/name))
  p.evaluate("""()=>{window.snap=(pic,x=0,y=0)=>{let el=document.createElement('canvas');el.width=480;el.height=270;el.getContext('2d').drawImage(pic,x,y,960,540,0,0,480,270);return el.toDataURL().split(',')[1]}}""")
  def save(name,s): (w/'qa'/('%s%d.png'%(name,i))).write_bytes(base64.b64decode(s))
  out=[]
  for broken in [False,True]:
   info=p.evaluate("""b=>{let u=TideWorld.make({},b);return [snap(u.pic,1100,760),...['ground','material','road','rock'].map(k=>u[k].reduce((a,b)=>Math.imul(a^b,16777619),7))]}""",broken)
   save('world'+str(broken),info[0]);out.append(info[1:])
  if not i:ref=out
  else:assert ref==out
  for key in ['ferry','forge','grove','snow','city','interior','arena-bridge','arena-vault','arena-snow','arena-grove']:
   save(key,p.evaluate("""id=>snap(LocalSurvey.build({},id,{unit:2,bounds:id.startsWith('arena')?[[0,147],[960,147],[960,434],[0,434]]:[[0,250],[290,250],[322,153],[710,153],[720,256],[960,256],[960,400],[520,400],[432,540],[310,540],[310,380],[0,380]]},960,540,id))""",key))
  p.close()
 (w/'qa/world-check.json').write_text(json.dumps(out))
