import pathlib,subprocess as sp,json,base64
from playwright.sync_api import sync_playwright
w=pathlib.Path(__file__).resolve().parent
page=w/'preview.html'
page.write_text((w.parents[1]/'outputs/STILLWORLD-First-Light.html').read_text().replace('window.sliceReady=true','window.review=im;window.sliceReady=true'))
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e:print(e,flush=True))
 p.goto(page.as_uri());p.wait_for_function('!!window.sliceReady')
 p.evaluate("""()=>{window.reel=k=>StillTheater.create({...Reels[k],captions:[]},review)}""")
 shots=p.evaluate("""()=>{let a=[];for(let [k,r] of Object.entries(Reels)){let t=0;for(let s of r.shots){a.push([k,t,s.frames,s.id]);t+=s.frames}}return a}""")
 (w/'shots.json').write_text(json.dumps(shots))
 for i in range(0,len(shots),72):
  a=p.evaluate("""([shots,start])=>{const c=document.createElement('canvas');c.width=1120;c.height=1080;let g=c.getContext('2d'),id,f;shots.forEach(([k,t,n],j)=>{if(id!==k){id=k;f=reel(k)}let x=j%6*186,y=Math.floor(j/6)*90;g.drawImage(f.render(t+Math.floor(.5*n)).canvas,x,y,184,89);g.fillStyle='black';g.fillRect(x,y,31,14);g.fillStyle='white';g.font='13px sans-serif';g.fillText(start+j,x,y+12)});return c.toDataURL('image/jpeg',.86).split(',')[1]}""",[shots[i:i+72],i])
  (w/f'{i}.jpg').write_bytes(base64.b64decode(a));print(i)
