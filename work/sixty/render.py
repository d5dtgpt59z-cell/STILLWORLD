from pathlib import Path
import subprocess as sp,json,base64
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--allow-file-access-from-files']);p=b.new_page()
 p.goto((w/'preview.html').as_uri());p.wait_for_function('!!window.sliceReady')
 p.evaluate((w/'edit.js').read_text(),json.loads((w/'shots.json').read_text()))
 f=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-an','-c:v','libx264','-threads','5','-preset','veryfast','-crf','16','-pix_fmt','yuv420p',str(w/'picture.mp4')],stdin=sp.PIPE)
 for i in range(0,1440,8):
  for j,x in enumerate(p.evaluate("async i=>{let q=[];for(let j=0;j<8;j++)q.push(await makeFrame(i+j));return q}",i)):
   v=base64.b64decode(x);f.stdin.write(v)
   if (i+j)%24==12:(w/('check%02d.jpg'%((i+j)//24))).write_bytes(v)
  if i%120==0:print(i,flush=True)
 f.stdin.close();assert f.wait()==0
