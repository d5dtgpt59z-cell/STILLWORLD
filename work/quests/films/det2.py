from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True);p=b.new_page()
 p.on('pageerror',lambda e:print('error', e));p.goto((root/'studio.html').as_uri()+'#vow4')
 print(p.evaluate('ready'))
 print(p.evaluate("""()=>{
  const checks=[];
  const test=(s,f,last,name)=>{
    const a=StillTheater.create(s,project.im),frames=a.frames;let ref;
    const seek=f=>{
      const c=a.render(f).canvas,dd=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
      if(!ref){ref=dd;return}
      let count=0,delta=0,first,countval;
      for(let i=0;i<dd.length;i++){
        if(dd[i]!==ref[i]){count++;delta=Math.max(delta,Math.abs(dd[i]-ref[i]));if(!first) {first=i;countval=[ref[i],dd[i]]}}
      }
      return [count,delta,(first/4|0)%640,first/2560|0,countval]
    };
    seek(f);a.render(last);a.render(0);const changes=seek(f);
    if(changes[0])checks.push([name,...changes]);
  };
  for(let i=0;i<8;i++){
    const s=Reels['vow'+i];let f=0;
    for(const h of s.shots){
     for(const probe of [f,f+(h.frames>>1),f+h.frames-1])test(s,probe,287,h.id+" "+probe);f+=h.frames;
    }
  }
  const s=Reels.vow4,h=s.shots[0];
  for(let k=1;k<=h.layers.length;k++){
    test({...s,shots:[{...h,layers:h.layers.slice(0,k)},...s.shots.slice(1)]},36,287,'until '+k+' '+h.layers[k-1].id)
  }
  return checks
 }"""));b.close()
