from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
import sys
d=Path(__file__).resolve().parent
path=d.parents[1]/'outputs/STILLWORLD-First-Light/index.html'
import http.server,threading,functools
class Silent(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Silent,directory=str(path.parent)))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as s:
 for browser in sys.argv[1:] or ['chromium']:
    b=getattr(s,browser).launch()
    p=b.new_page(viewport={'width':960,'height':540})
    errors=[]
    p.on('pageerror',lambda ex:errors.append(str(ex)))
    p.add_init_script('window.requestAnimationFrame=()=>1;')
    p.goto(f'http://127.0.0.1:{server.server_port}/index.html')
    p.evaluate("""async()=>{
       const c=document.createElement('canvas');c.width=960;c.height=540;
       const im={};await Promise.all(['bay','works','district','pipField','vennField','residents'].map(async k=>{let pic=im[k]=new Image();pic.src=ArtFiles[k];await pic.decode()}));
       const api={c:c.getContext('2d'),im,keys:new Set(),target:()=>[],label:()=>'',flag:()=>false,zoom:1};
       window.proof=(id,x,y,time,z,reduced=false)=>{
         api.zoom=z;api.reduced=reduced;const sc=SliceTown(api,id,{x,y});sc.tick(time);sc.draw(true);return c.toDataURL()
       }
       window.check=()=>{
         let sc=LivingScene(api,'bay'),prev=null,dmax=0,dmin=1000,hit=0,pip=0;
         for(let i=0;i<6000;i++){
           const a=sc.crowd(i/60,{x:0,y:0}); dmin=Math.min(dmin,Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y));
           if(prev)dmax=Math.max(dmax,...a.map(q=>{let r=prev.find(p=>p.type===q.type);return Math.hypot(q.x-r.x,q.y-r.y)}));
           for(let q of a)if(Math.hypot(q.x-465,q.y-429)<55)pip++;
           if(a[1].x>1225||a[0].x>1225)hit++;
           prev=a
         }
         return {dmin,dmax,hit,pip}
       }
       window.field=()=>{
         api.reduced=false;
         const sc=LivingScene(api,'district');
         const g=api.c;g.drawImage(im.district,0,0,960,540);g.save();g.scale(.574,.574);sc.paint(1.24,0,0,.574);g.restore();return c.toDataURL()
       }
    }""")
    import subprocess
    with subprocess.Popen(['ffmpeg','-loglevel','error','-r','30','-f','image2pipe','-c:v','png','-i','-','-c:v','libx264','-preset','veryfast','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart','-y',str(d/'market.mp4')],stdin=subprocess.PIPE) as proc:
        for i in range(195):
            image=p.evaluate(f'proof("bay",714,550,{i/30},1)')
            proc.stdin.write(base64.b64decode(image.split(',')[1]))
        proc.stdin.close()
    b.close()
