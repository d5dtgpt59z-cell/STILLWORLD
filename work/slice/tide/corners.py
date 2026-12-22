from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(__file__).resolve().parent
doc=folder/'index.html'
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':960,'height':540});errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(doc.as_uri());p.wait_for_function('window.m',timeout=3500)
 def trial(path):
  return p.evaluate("""path=>{
    api.zoom=2;reset({},false);let maxdelta=0,prior;
    function check(){
     m.tick(1/60);
     const s=m.state();const [x,y,w,h]=s.actorRect;
     if(x<0||x+w>960||y<0||y+h>540)throw Error('actor outside '+s.actorRect);
     if(prior)maxdelta=Math.max(maxdelta,Math.hypot(x-prior[0],y-prior[1]));prior=s.actorRect;
    }
    for(const [key,len] of path){
     api.keys.add('Key'+key); m.key('Key'+key);
     for(let i=0;i<len;i++)check();
     api.keys.delete('Key'+key)
    }
    for(let i=0;i<90;i++)check();
    m.draw();
    return {...m.state(),maxdelta}
   }""",path)
 for id,path in {
    'stairs':[('S',70)], 'fire':[('W',52),('A',278)],'chart':[('W',61),('A',86)],
    'well':[('D',291),('W',20)],'bell':[('D',159),('W',74)],'sable':[('D',70),('W',36)]
   }.items():
   r=trial(path);print(id,r['near'],r['x'],r['y'],r['maxdelta'],r['actorRect'])
   p.screenshot(path=folder/('z2-'+id+'-edge.png'))
   q=p.evaluate("""()=>{
    const r=[];
    for(let z of [0,1,2]){
     api.zoom=z;let mx=0,prior=m.state().actorRect;
     for(let i=0;i<200;i++){
      m.tick(1/60); const p=m.state().actorRect;
      if(p[0]<0||p[0]+p[2]>960||p[1]<0||p[1]+p[3]>540) throw Error('actor out of range');
      mx=Math.max(mx,Math.hypot(p[0]-prior[0],p[1]-prior[1]));prior=p;
     }
     r.push([m.state().cam.z,mx])
    }
    return r
   }""")
   print(q)
 assert not errors,errors
 b.close()
