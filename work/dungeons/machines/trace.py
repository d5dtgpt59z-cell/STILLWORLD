from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
root=Path.cwd()
html=(d/'trace.html')
html.write_text('''<!doctype html><meta charset="utf-8"><style>body{margin:0}canvas{display:block;width:1152px;height:768px}</style><canvas width="1536" height="1024"></canvas><script>window.FieldAtlas={};</script><script src="'''+(root/'dungeons/fields13.js').as_uri()+'''"></script>''')
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1152,'height':768})
 p.goto(html.as_uri())
 for ch in [13,14,15]:
  p.evaluate("""async ([url,n])=>{
  const im=new Image();im.src=url;await im.decode();
  const c=document.querySelector('canvas').getContext('2d');c.drawImage(im,0,0);
  const {nodes,paths}=FieldAtlas[n],point=q=>typeof q==='string'?nodes[q]:q;
  c.lineCap='round';c.lineJoin='round';
  for(const [w,...pts]of paths){
   c.strokeStyle='rgba(0,255,220,0.27)';c.lineWidth=w;c.beginPath();for(const p of pts)c.lineTo(...point(p));c.stroke()
   c.strokeStyle='rgba(18,0,48,0.9)';c.lineWidth=4;c.stroke()
  }
  for(const [k,[x,y]] of Object.entries(nodes)){
   if('start exit device chest coins find patrol lever landing'.split(' ').includes(k)){
    c.font='bold 24px Helvetica';c.lineWidth=4;c.fillStyle='white';c.strokeStyle='#000';c.strokeText(k,x-25,y-9);c.fillText(k,x-25,y-9)
   }
   c.fillStyle='red';c.fillRect(x-4,y-4,8,8)
  }
 }""",[(root/f'assets/path{ch}.png').as_uri(),ch])
  p.screenshot(path=d/f'trace{ch}.png')
 b.close()
