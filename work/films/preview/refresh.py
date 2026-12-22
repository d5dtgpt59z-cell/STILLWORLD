from pathlib import Path
import subprocess,os,time,signal,socket
p=Path('work/towns/preview.py')
s=p.read_text()
assert 'class Game' in s and 'def do_POST' not in s
Path('work/films/preview/old.py').write_text(s)
s=s.replace('    def do_GET(self):',"""    def do_POST(self):
        if self.path!='/ready' or self.headers.get('Host')!=f'{HOST}:{PORT}':
            return self.send_error(404)
        if self.headers.get('X-Edition')==str(GAME.stat().st_mtime_ns) and self.headers.get('X-Story')=='8':
            print('Game ready', self.headers.get('X-Edition'), '8 films', 'Electron' if 'Electron/' in self.headers.get('User-Agent','') else 'web',flush=True)
        self.send_response(204)
        self.end_headers()
    def do_GET(self):""")
i=s.index('            hook=');j=s.index('            self.send_response',i)
s=s[:i]+"""            hook=("""+'''"""<script>(()=>{const v='EDITION';
            const loaded=setInterval(()=>{
                if(!window.sliceReady)return;
                clearInterval(loaded);
                fetch('/ready',{method:'POST',headers:{'X-Edition':v,'X-Story':String(window.PostFilms?.length)}}).catch(()=>{});
            },500);
            async function refresh(){
                try{
                    const atTitle=()=>!document.hidden&&window.sliceState?.().stage==='title'&&!window.sliceState().paused&&!window.sliceState().film;
                    if(!atTitle())return;
                    const r=await fetch(location.href,{method:'HEAD',cache:'no-store'});
                    if(r.ok&&r.headers.get('X-Edition')!==v&&atTitle())location.reload()
                }catch{}
            }
            setInterval(refresh,5000);addEventListener('focus',refresh);
            document.addEventListener('visibilitychange',refresh)
            })()</script>""".replace('EDITION',str(stat.st_mtime_ns))).encode()
''' +s[j:]
compile(s,str(p),'exec')
p.write_text(s)
cmd=subprocess.check_output(['ps','-p','36290','-o','command=']).decode()
assert cmd.strip().endswith('Python work/towns/preview.py')
os.kill(36290,signal.SIGTERM)
time.sleep(.4)
with open('work/films/preview/ready.log','a') as log:
 proc=subprocess.Popen(['python3',str(p)],stdout=log,stderr=log,stdin=subprocess.DEVNULL,start_new_session=True)
 print(proc.pid)
time.sleep(.5)
assert proc.poll() is None
