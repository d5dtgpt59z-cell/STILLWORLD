import base64,json
from playwright.sync_api import sync_playwright
from pathlib import Path
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 p.on('pageerror',lambda e:print(e))
 (w/'instrument.html').write_bytes((w/'candidate.html').read_bytes().replace(b'return StillTiles.load(im)',b'return StillTiles.load(window.framesArt=im)'))
 p.goto((w/'instrument.html').as_uri())
 p.wait_for_function('window.sliceReady')
 result=p.evaluate("""async()=>{
 const im=window.framesArt;
 const shots=[],films={};
 for(const id of [...PostFilms,'postFold','postPocket','postReply','postTalk']){
 const s=Reels[id], stage=StillTheater.create(s,im);
 let start=0;films[id]=stage.frames;
 for(const q of s.shots){
 let frame=start+Math.floor(q.frames*.6);start+=q.frames;
 const c=stage.render(frame).canvas;shots.push(c.toDataURL('image/jpeg',.93).split(',')[1])
 }
 }
 return {films,shots}
}""")
 print(result['films'])
 for i,s in enumerate(result['shots']):(w/('shot%02d.jpg'%i)).write_bytes(base64.b64decode(s))
 (w/'frames.json').write_text(json.dumps(result['films']))
 b.close()
