from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,subprocess as sp
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page();errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto("http://127.0.0.1:18761/STILLWORLD")
 p.wait_for_function("!!window.sliceReady")
 p.evaluate("""async()=>{let im={};await LoadHomeArt(im);
 const sheet=document.createElement('canvas');sheet.width=1280;sheet.height=720;const c=sheet.getContext('2d');
 window.capture=f=>{
 let g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,'#11132a');g.addColorStop(1,'#30182c');c.fillStyle=g;c.fillRect(0,0,1280,720)
 c.fillStyle='#ffdb91';c.textAlign='center';c.font='bold 28px Georgia';c.fillText('S T I L L W O R L D     /     T H E   T O W N S',640,49);
 let i=0;
 for(const [key,rows] of Object.entries({keepers:[0,1,2,3],merchants:[0,1,2,3],landing:[0,1],linnet:[0],residents:[0,1,3,4]})){
 for(const row of rows){
 let x=146+i%5*247,y=256+Math.floor(i/5)*213;
 c.fillStyle='#090715bb';c.beginPath();c.ellipse(x,y,56,8,0,0,Math.PI*2);c.fill();
 TownCast.update(f/24,false,f>65&&f<142);TownCast.follow({x,y});
 TownCast.draw(c,im,key,row,x-66,y-186,132,198,x,y);i++
 }}
 return sheet.toDataURL('image/jpeg',.95).split(',')[1]
 }
 }""")
 f=sp.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(w/'Towns.mp4')],stdin=sp.PIPE)
 for i in range(168):
  pic=base64.b64decode(p.evaluate('capture(%d)'%i));f.stdin.write(pic)
  if i==99:(w/'qa/cast.jpg').write_bytes(pic)
 f.stdin.close();assert f.wait()==0 and not errors
