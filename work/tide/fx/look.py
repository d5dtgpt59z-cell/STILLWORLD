from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 p=b.new_page(viewport=dict(width=1450,height=800))
 p.goto(Path('work/tide/study2.png').resolve().as_uri())
 for name,s in [('hearth',[63,280,230,200,4]),('pool',[1300,365,372,312,2.5]),('plants',[140,175,130,140,4]),('vines',[1290,0,180,198,4])]:
  p.evaluate('''([x,y,w,h,r])=>{
    let c=document.querySelector('canvas')||document.createElement('canvas');
    c.width=w*r;c.height=h*r;c.style='position:fixed;top:0;left:0;display:block;z-index:100;';
    let g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(document.images[0],x,y,w,h,0,0,w*r,h*r);document.body.append(c);
  }''',s)
  p.locator('canvas').screenshot(path=f'work/tide/fx/{name}.png')
