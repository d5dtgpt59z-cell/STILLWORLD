from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
with sync_playwright() as pw:
 for name in sys.argv[1:]:
  browser=getattr(pw,name).launch()
  page=browser.new_page(viewport={'width':640,'height':360})
  page.on('pageerror',lambda e:print('ERROR',e))
  page.goto((here/'STILLWORLD-Theater.html').as_uri());page.evaluate('ready')
  print(name,flush=True)
  print(page.evaluate("""()=>{
   const results={};
   for(const [id,scene] of Object.entries(Reels)){
    const c=StillTheater.create(scene,project.im);
    let pos=0;
    function read(f){return c.render(f).canvas.getContext('2d').getImageData(0,0,640,360).data}
    for(const shot of scene.shots){
     const mid=pos+Math.floor(shot.frames/2);
     const arr=read(mid);c.render(c.frames-1);c.render(0);
     const test=read(mid);
     let diff=0,max=0,x=0,y=0,ix=999,iy=999;
     for(let i=0;i<arr.length;i++)if(arr[i]!==test[i]){
      diff++;max=Math.max(max,Math.abs(arr[i]-test[i]));ix=Math.min(ix,Math.floor(i/4)%640);iy=Math.min(iy,Math.floor(i/2560));x=Math.max(x,Math.floor(i/4)%640);y=Math.max(y,Math.floor(i/2560))
     }
     if(diff)results[id+' '+shot.id]={diff,max,ix,iy,x,y};
     pos+=shot.frames
    }
   }
   return results
  }"""),flush=True)
  browser.close()
