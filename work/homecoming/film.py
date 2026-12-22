from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,json
w=Path(__file__).parent
out=w/'qa'
src=w/'candidate.html'
test=w/'inspect.html'
test.write_text(src.read_text().replace('window.sliceReady=true','window.gallery=im;window.sliceReady=true'))
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 p.on('pageerror',lambda e:print(str(e)[:230]))
 p.goto(test.resolve().as_uri());p.wait_for_function("!!window.sliceReady")
 print(p.evaluate('Object.keys(Reels).filter(k=>k.startsWith("home_"))'))
 def save(k,data):(out/(k+'.png')).write_bytes(base64.b64decode(data.split(',')[1]))
 save('residents',p.evaluate('''()=>{const i=gallery.residents,c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);return c.toDataURL()}'''))
 for k in p.evaluate('Object.keys(Reels).filter(k=>k.startsWith("home_"))'):
  pics=p.evaluate('''k=>{const reel=Reels[k],s=StillTheater.create(reel,gallery),pics=[];let at=0;for(let shot of reel.shots){for(let t of [0,Math.floor(shot.frames*.55),shot.frames-1]){s.render(at+t);if(t>0&&t<shot.frames-1)pics.push(s.canvas.toDataURL())}at+=shot.frames}return pics}''',k)
  for i,pic in enumerate(pics):save(k+str(i),pic)
  print(k,len(pics),flush=True)
test.unlink()
