from playwright.sync_api import sync_playwright
from pathlib import Path
import base64
with sync_playwright() as pw:
 b=pw.chromium.launch()
 pg=b.new_page(viewport=dict(width=768,height=576))
 pg.set_content('<body style="margin:0;background:#648058"><canvas width=192 height=144 style="width:768px;image-rendering:pixelated"></canvas>')
 pg.add_script_tag(path='world/travelers.js')
 data=pg.evaluate("""()=>{const a=document.querySelector('canvas'),c=a.getContext('2d'),s=SurveySprites();
 for(let i=0;i<8;i++)for(let j=0;j<3;j++)c.drawImage(s(i<4?'venn':'pip','SEWN'[i%4],j),24*i,24*j);
 for(let i=0;i<3;i++)for(let j=0;j<6;j++)c.drawImage(s(['parasol','coffin','ray'][i],'S',j%3,j>2),24*j,72+i*24);
 return a.toDataURL()}""")
 Path('../../work/sprites/sprites.png').write_bytes(base64.b64decode(data.split(',')[1]))
 pg.screenshot(path='../../work/sprites/sheet.png')
