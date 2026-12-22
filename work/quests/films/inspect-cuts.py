from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True);p=b.new_page()
 p.on('pageerror',lambda e:print('error', e))
 p.goto((root/'studio.html').as_uri()+'#vow4')
 print(p.evaluate('ready'))
 for v in range(8):
  result=p.evaluate("""i=>{
   const s=Reels['vow'+i],a=StillTheater.create(s,project.im),out=document.createElement('canvas');
   out.width=1440;out.height=1080;
   const c=out.getContext('2d');c.imageSmoothingEnabled=true;
   let start=0;
   for(let j=0;j<4;j++){
    const h=s.shots[j];
    [6,Math.floor(h.frames*.4),h.frames-16].forEach((f,k)=>{
     const r=a.render(start+f);
     c.drawImage(r.canvas,k*480,j*270,480,270);
    })
    start+=h.frames
   }
   return out.toDataURL('image/png').split(',')[1]
  }""",v)
  (root/f'f{v}.png').write_bytes(base64.b64decode(result))
 b.close()
