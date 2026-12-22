from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys
out=Path(__file__).resolve().parent
sys.path.insert(0,"tests")
sys.dont_write_bytecode=True
from record import serve
with serve(Path("index.html").resolve(),None) as (origin,_), sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(viewport={'width':960,'height':540})
    page.on('pageerror',lambda e:print(str(e)))
    page.goto(origin+"/assets.js")
    page.evaluate("document.body.innerHTML='<canvas width=960 height=540></canvas>'")
    for src in ['assets.js','type.js','dialogue.js','tide/room-fx.js','tide/atmosphere.js','cinema/view.js','cinema/tide.js']:
        page.evaluate('() => {\n'+Path(src).read_text()+'\n}')
    page.evaluate("""async ()=>{
      const im={}, c=document.querySelector('canvas').getContext('2d');
      await Promise.all(Object.entries(ArtFiles).map(async ([k,src])=>{
       if(!['room','sea','vennField','sableField','vennP','sableP','road_survey'].includes(k))return;
       const pic=new Image();pic.src=src;await pic.decode();im[k]=pic;
      }));
      window.cc=ChapterCinema({c,im,reduced:false},'tide');window.cx=c;
      window.f=t=>{cc.draw(t);return cx.canvas.toDataURL().split(',')[1]}
    }""")
    for t in (sys.argv[1:] or ['.18','.34','.65','1.44','1.75','2.95','3.57','4.6','5.52','6.18','7.27','8.16','9.67','11.13','12.5']):
        data=page.evaluate('t=>f(t)',float(t))
        (out/(t+'.png')).write_bytes(base64.b64decode(data))
    print(page.evaluate("""()=>{let t=performance.now();for(let i=0;i<840;i++){cc.draw(i/60);if(i%12===0)cx.getImageData(0,0,1,1)}return (performance.now()-t)/1000}"""))
