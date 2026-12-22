from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
src=Path('outputs/STILLWORLD-The-Tide-Room')
with sync_playwright() as pw:
 for engine in (pw.chromium,pw.webkit,pw.firefox):
  b=engine.launch(headless=True)
  p=b.new_page(viewport=dict(width=1400,height=920))
  p.on("pageerror",lambda e: print(engine.name,e))
  p.goto((src/'assets/room.png').resolve().as_uri())
  p.add_script_tag(content=(src/'room-fx.js').read_text())
  p.evaluate('''()=>{
    const room=document.images[0];
    const c=document.createElement('canvas');
    c.width=1672;c.height=941;c.style='position:fixed;top:0;left:0;display:block;z-index:100;';
    let g=c.getContext('2d');g.imageSmoothingEnabled=false;document.body.append(c);
    window.draw=(time,on,ripple=100,reduced=false)=>{
      g.drawImage(room,0,0);
      g.save();TideFx.draw(g,{room},{time,on,ripple,reduced,x:452,y:408});g.restore();
    };
    window.detail=(x,y,w,h,r)=>{const o=document.createElement('canvas');o.width=w*r;o.height=h*r;
      let cg=o.getContext('2d');cg.imageSmoothingEnabled=false;cg.drawImage(c,x,y,w,h,0,0,w*r,h*r);return o.toDataURL().split(',')[1]};
  }''')
  if engine==pw.chromium:
   for i,t in enumerate([.19,.94,1.87,2.18]):
    p.evaluate(f'draw({t},{i}>0,{t})')
    for name,s in [('hearth',[40,217,266,280,2]),('pool',[1120,360,552,340,1.6]),('plants',[1290,0,180,198,2]),('full',[0,0,1672,941,.62])]:
     if i>0 and name in ['plants','full'] and i!=2:continue
     try: (Path('work/tide/fx')/f'check-{name}{i}.png').write_bytes(base64.b64decode(p.evaluate('s=>detail(...s)',s)))
     except Exception as e:
      x,y,w,h,_=s;p.screenshot(clip=dict(x=x,y=y,width=w,height=h),path=f'work/tide/fx/check-{name}{i}.png')
  print(engine.name,p.evaluate('''()=>{let t=performance.now();for(let i=0;i<120;i++)draw(i/60,true,i/60);return (performance.now()-t)/120}'''))
  b.close()
