from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys
out=Path(__file__).resolve().parent
sys.path.insert(0,"tests")
sys.dont_write_bytecode=True
from record import serve
with serve(Path("index.html").resolve(),None) as (origin,_), sync_playwright() as pw:
    browser=getattr(pw,sys.argv[1]).launch()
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
    print(sys.argv[1],page.evaluate("""()=>{
      const times=[0,.27,1.70,2.58,3.46,4.34,5.22,6.1,7.2,8.05,10.8,13.95];
      const get=t=>{cc.draw(t);return cx.getImageData(0,0,960,540).data};const pixels=times.map(get);
      const ok=times.map((t,i)=>{let arr=get(t),count=0,max=0; for(let j=0;j<arr.length;j++){if(arr[j]!==pixels[i][j]){count++;max=Math.max(max,Math.abs(arr[j]-pixels[i][j]))}}return [count,max]});
      cc.draw(8.4);const a=cc.state();
      cc.draw(11.4);const b=cc.state();
      return [ok,a,b];
    }"""))
