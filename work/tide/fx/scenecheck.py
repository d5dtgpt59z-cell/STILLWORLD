from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
src=Path('outputs/STILLWORLD-The-Tide-Room')
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 p=b.new_page(viewport=dict(width=960,height=540))
 p.goto((src/'assets/room.png').resolve().as_uri())
 for f in ('room-fx.js','atmosphere.js'):p.add_script_tag(content=(src/f).read_text())
 p.evaluate('''async()=>{
    const room=document.images[0],sea=new Image();sea.src='sea.png';await sea.decode();
    const c=document.createElement('canvas');
    c.width=960;c.height=540;c.style='position:fixed;top:0;left:0;display:block;z-index:100;';
    let g=c.getContext('2d');g.imageSmoothingEnabled=false;document.body.append(c);
    window.draw=(time,on,ripple=100,reduced=false,fxonly=false)=>{
      const state={time,on,ripple,reduced,x:452,y:408,cam:{px:0,py:0},ticks:4,keyflash:0,flash:0,sinceBell:5,target:'water'};
      g.save();g.scale(960/1672,540/941);g.drawImage(room,0,0);
      if(!fxonly) { TideLight.vista(g,{room,sea},state);TideLight.metal(g,{room,sea},state);}
      TideFx.draw(g,{room,sea},state);if(!fxonly) TideLight.front(g,state);g.restore();
      if(!fxonly) TideLight.finish(g,state);return;
    };
  }''')
 for i,t in enumerate([.19,.94]):
  pth=Path('work/tide/fx')/f'scene-{i}.png'
  p.evaluate(f'draw({t},{i}>0,{t})');p.screenshot(path=pth)
 p.evaluate('draw(.1,true,.9,true,true)');raw=p.screenshot();p.evaluate('draw(40,true,40,true,true)');print('Reduced mode stable',raw==p.screenshot())
 b.close()
