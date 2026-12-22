from pathlib import Path
import subprocess as sp,base64
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page()
 p.goto((w/'stage.html').as_uri());p.wait_for_function('!!window.sliceReady')
 p.evaluate("""()=>{
 const el=document.createElement('canvas');el.width=1350;el.height=768;
 const c=el.getContext('2d');
 const ids=[...Machines.names,null];
 window.frame=f=>{
  const offset=Math.floor(f/96)*6,k=f%96,t=k/24;
  c.fillStyle='#100f20';c.fillRect(0,0,1350,768);
  for(let j=0;j<6;j++){
   const i=offset+j,id=ids[i];c.save();c.translate(j%3*450,Math.floor(j/3)*384);
   c.beginPath();c.rect(1,1,448,382);c.clip();c.fillStyle='#211930';c.fillRect(0,0,450,384);
   if(id){
    c.translate(-2,15);c.scale(.82,.9);
    const time=t%2,phase=Math.max(1,i-31);
    Machines.battle(c,review,i>=32?'archive':id,{phase},{actor:-1,foe:0,age:time,impact:1.22},t+.001,time>1.78?time-1.78:-1,-1,true);
   }else{
    c.fillStyle='#ffd789';c.textAlign='center';c.font='bold 43px Georgia';c.fillText('STILLWORLD',225,178);
    c.font='23px Georgia';c.fillText('THE IRON HOST',225,218)
   }
   c.restore()
  }
  return el.toDataURL('image/jpeg',.94).split(',')[1]
 }
 }""")
 f=sp.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','24','-i','-','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',str(w.parents[1]/'outputs/STILLWORLD-Machine-Rigs.mp4')],stdin=sp.PIPE)
 for i in range(0,576,6):
  for j,s in enumerate(p.evaluate('i=>Array.from({length:6},(_,j)=>frame(i+j))',i)):
   v=base64.b64decode(s);f.stdin.write(v)
   if (i+j)%96==22:(w/f'qa/pose{(i+j)//96}.jpg').write_bytes(v)
 f.stdin.close();assert f.wait()==0
