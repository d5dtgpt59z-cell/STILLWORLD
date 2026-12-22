import json,sys,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 p.on('pageerror',lambda e:print('ERR',e))
 p.goto((w/'Theater.html').as_uri()+'#lift_rail')
 print(p.evaluate('window.ready'))
 info=p.evaluate("""()=>{
 const c=document.createElement('canvas');c.width=960;c.height=1215;const ctx=c.getContext('2d'),res={};
 for(const [i,k] of Object.keys(LiftLines).entries()){
 const sc=Reels['lift_'+k],t=StillTheater.create(sc,project.im);let a=0;
 res[k]=[t.frames,Math.max(...sc.captions.flatMap(x=>x[3].split('\\n').map(l=>RidgeType.width(l))))];
 for(const [j,s] of sc.shots.entries()){
 const f=a+Math.floor(s.frames/2);a+=s.frames;const r=t.render(f);
 if(j<4)ctx.drawImage(r.canvas,240*j,135*i,240,135);
 }
 }
 return [res,c.toDataURL('image/jpeg',.91).split(',')[1]]}""")
 print(info[0])
 (w/'shots.jpg').write_bytes(base64.b64decode(info[1]))
