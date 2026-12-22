# Browser inspection of collision work over the original plate at native scale.
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
a=int(sys.argv[1])
with sync_playwright() as pw:
 b=pw.chromium.launch()
 pg=b.new_page(viewport={'width':2000,'height':1600})
 pg.goto((Path('assets')/f'path{a}.png').resolve().as_uri())
 pg.evaluate("""async()=>{
 let p=document.querySelector('img');await p.decode();
 document.body.innerHTML='';document.body.style='margin:0';const cv=document.createElement('canvas');cv.width=p.naturalWidth;cv.height=p.naturalHeight;document.body.appendChild(cv);const c=cv.getContext('2d');c.drawImage(p,0,0);
 window.FieldAtlas={};window.cv=cv;window.c=c
 }""")
 if 'trace' in sys.argv or 'grid' in sys.argv:
  if 'trace' in sys.argv:pg.add_script_tag(content=Path('dungeons/fields8.js').read_text())
  pg.evaluate("""([n,grid])=>{
 const c=window.c,cv=window.cv;
 if(grid){
   for(let x=0;x<cv.width;x+=50)for(let y=0;y<cv.height;y+=50){
    c.lineWidth=.6;c.strokeStyle='rgba(80,240,200,.8)';c.strokeRect(x,y,50,50)
    if(x%100===0&&y%100===0){c.font='12px sans-serif';c.fillStyle='#0b0106bc';c.fillRect(x,y,66,18);c.fillStyle='white';c.fillText(x+','+y,x+4,y+12)}
   }
 }
 let spec=FieldAtlas[n];if(!spec)return;
 let parts=[];c.lineCap=c.lineJoin='round';
 for(const [width,...path] of spec.paths){
   const p=new Path2D();for(const id of path){let [x,y]=typeof id==='string'?spec.nodes[id]:id;p.lineTo(x,y)}
   parts.push(p);c.lineWidth=width;c.strokeStyle='rgba(5,230,170,.32)';c.stroke(p)
 }
 for(const p of parts){c.lineWidth=1.5;c.strokeStyle='yellow';c.stroke(p)}
 for(const [id,[x,y]] of Object.entries(spec.nodes)){
   c.beginPath();c.arc(x,y,4,0,2*Math.PI);c.fillStyle='red';c.fill();
   c.font='bold 16px sans-serif';c.lineWidth=4;c.strokeStyle='black';c.fillStyle='#fff';
   c.strokeText(id,x+6,y+2);c.fillText(id,x+6,y+2)
 }
 }""",[a,'grid' in sys.argv])
 if len(sys.argv)>5 and sys.argv[2].isnumeric():
   x,y,w,h=map(int,sys.argv[2:6])
   pg.screenshot(path=d/'inspect.png',clip={'x':x,'y':y,'width':w,'height':h})
 else:pg.locator('canvas').screenshot(path=d/'inspect.png')
 b.close()
