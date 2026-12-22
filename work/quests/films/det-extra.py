from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True);p=b.new_page()
 p.goto((root/'studio.html').as_uri()+'#vow4')
 print(p.evaluate('ready'))
 print(p.evaluate("""()=>{
   const s=Reels.vow4,h=s.shots[0],res=[];
   for(let k=0;k<4;k++){
    const l=h.layers[3];
    const a=StillTheater.create({...s,shots:[{...h,layers:h.layers.slice(0,4).map(x=>x===l?{...l,x:l.x+4*k}:x)},...s.shots.slice(1)]},project.im);
    const probe=()=>{const c=a.render(36).canvas.getContext('2d');return [...c.getImageData(327,104,1,1).data]};
    const values=[probe(),probe()];for(let q=0;q<3;q++){a.render(0);values.push(probe());a.render(287);values.push(probe());}
    res.push(values)
   }
   return res
 }"""));b.close()
