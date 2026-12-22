from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path('../../work/ii').resolve()
with sync_playwright() as p:
 b=p.chromium.launch()
 q=b.new_page(viewport={'width':960,'height':540})
 q.on('pageerror',lambda exc:print(exc))
 q.goto(Path('assets/underbough.png').resolve().as_uri())
 q.evaluate("""()=>{document.body.innerHTML='<canvas width="960" height="540"></canvas>';document.body.style='margin:0;display:block;background:#070612;'}""")
 for script in ['type.js','combat/icons.js','combat/paint.js','combat/growth.js','combat/battle.js','combat/party.js']:
  q.add_script_tag(path=script)
 q.evaluate("""async()=>{window.c=document.querySelector('canvas').getContext('2d');c.imageSmoothingEnabled=false;
 window.im={};await Promise.all(['venn0','sable0','pip0','morrow0','underbough','meadow','tansyShop'].map(async k=>{let a=im[k]=new Image();a.src=k+'.png';await a.decode()}));
 window.G=TrailGrowth;window.p=G.restore();window.changed=0;window.book=PartyPage(c,im,()=>changed++);
 window.k=(...keys)=>{for(const key of keys){let code=key.length>1?key:isNaN(+key)?'Key'+key:'Digit'+key;book.key(code,p)}};window.draw=()=>{c.drawImage(im.underbough,0,0,960,540);book.draw(p)}
 }""")
 def shot(name,s):
  q.evaluate('()=>{'+s+';draw()}')
  q.screenshot(path=d/('kits-'+name+'.png'))
 shot('early','book.open(false)')
 shot('shop',"G.beginChapter(p);G.recruit(p);G.grant(p,'lostPost');book.open(false,'shop')")
 shot('confirm',"k('S','E')")
 shot('result',"k('E')")
 shot('flask',"k('S','S','S','S','S','E','E')")
 shot('sell',"k('D')")
 shot('gear',"book.open(false);k('2')")
 shot('gearList',"k('E')")
 shot('lineup',"k('3')")
 shot('swapped',"k('E')")
 shot('train',"k('1','D','E')")
 shot('shopMorrow',"book.open(false,'shop');k('Tab','Tab','Tab','S','S','S','S')")
 print(q.evaluate('()=>[p,changed]'))
 b.close()
