from pathlib import Path
from playwright.sync_api import sync_playwright
import json,base64
w=Path(__file__).resolve().parent
with sync_playwright() as pl:
 b=pl.chromium.launch(); p=b.new_page(viewport={'width':960,'height':540})
 p.add_init_script('window.requestAnimationFrame=()=>0')
 p.goto((w/"preview.html").resolve().as_uri())
 p.wait_for_function('!!window.sliceReady',polling=80)
 print(p.evaluate('''async ()=>{let im=window.gallery;
 
 return Object.entries(im).filter(([k,v])=>v.width>=510&&v.width>v.height*1.2).map(([k,v])=>k+" "+v.width+"x"+v.height).join("\\n")}'''))
 data=p.evaluate('''()=>{let keys=Object.keys(gallery).filter(k=>/arena|meadow|mist|sea|mount|lift-|snow|shore|tree|forest|river|field|spire|dawn|twili|summit|bay|harbor|room|engine|rail|lark|wood|bridge|grove|road|cliff|hill|cloud|shaft|hold|floor|dock|smith|yard|storm|dusk|tower|copper|ship|deck|vault|meridian/i.test(k)&&gallery[k].width>=510&&gallery[k].width>gallery[k].height*1.2),a=document.createElement("canvas");a.width=960;a.height=124*Math.ceil(keys.length/6);let c=a.getContext("2d");c.fillStyle="#111";c.fillRect(0,0,960,a.height);c.fillStyle="#fff";c.font="12px sans-serif";keys.forEach((k,i)=>{let x=160*(i%6),y=124*Math.floor(i/6);c.drawImage(gallery[k],x,y,159,99);c.fillText(k,x,y+116)});return a.toDataURL("image/jpeg",.87).split(",")[1]}''')
 (w/'art.jpg').write_bytes(base64.b64decode(data)); b.close()
