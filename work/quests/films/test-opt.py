from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True);p=b.new_page();p.goto((root/'studio.html').as_uri()+'#vow4')
 p.evaluate('ready')
 s=Path('theater/projector.js').read_text()
 for label,repl in [
    ('crop',"""if(node.crop){const [x,y,w,h]=node.crop, im=surface(w,h);im.drawImage(node.image,x,y,w,h,0,0,w,h);node.image=im.canvas;delete node.crop}"""),
    ('matrix',"""m"""),
    ('clear',"""c"""),
    ('bitmap',"""b""")
   ]:
    v=s
    if repl=='m': v=s.replace('c.drawImage(img,x,y,w,h,','const tr=c.getTransform();const r=x=>Math.round(x*4096)/4096;c.setTransform(...[tr.a,tr.b,tr.c,tr.d,tr.e,tr.f].map(r));c.drawImage(img,x,y,w,h,')
    elif repl=='c':v=s.replace('expose(out,s,local);','out.reset();out.imageSmoothingEnabled=false;expose(out,s,local);')
    elif repl=='b':v=s.replace('node.image=images[node.src];','node.image=images[node.src];if(node.image){const a=surface(node.image.width,node.image.height);a.drawImage(node.image,0,0);node.image=a.canvas;}')
    else:v=s.replace('if(node.sheet){',repl+'if(node.sheet){')
    try:p.evaluate(v)
    except Exception as e: print(e);continue
    try:
      print(label,p.evaluate("""()=>{ const v=[];
       for(const [i,from,to] of [[1,71,112],[4,3,50],[3,61,69]]){
        const s=Reels['vow'+i],a=StillTheater.create(s,project.im),d=[],res=[];
        const crc=f=>{const c=a.render(f).canvas.getContext('2d'),t=c.getImageData(0,0,640,360).data;
         const words=new Uint32Array(t.buffer);let h=2166136261;
         for(let i=0;i<words.length;i++)h=Math.imul(h^words[i],16777619);return h>>>0};
        for(let f=from;f<to;f++)d[f]=crc(f);
        crc(287);crc(0);for(let f=to-1;f>=from;f--)if(crc(f)!==d[f])res.push(f);
        v.push([i,res])
       } return v;
      }"""),flush=True)
    except Exception as e:print(e)
 b.close()
