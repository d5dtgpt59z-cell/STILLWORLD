"""Local STILLWORLD preview. Exposes only the current single-file game."""
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
import os, shutil
GAME=Path(__file__).resolve().parents[2]/'outputs'/'STILLWORLD-First-Light.html'
HOST,PORT='127.0.0.1',18761
class Game(BaseHTTPRequestHandler):
    def do_POST(self):
        if self.path!='/ready' or self.headers.get('Host')!=f'{HOST}:{PORT}':
            return self.send_error(404)
        if self.headers.get('X-Edition')==str(GAME.stat().st_mtime_ns) and self.headers.get('X-Story')=='8':
            print('Game ready', self.headers.get('X-Edition'), '8 films', 'Electron' if 'Electron/' in self.headers.get('User-Agent','') else 'web',flush=True)
        self.send_response(204)
        self.end_headers()
    def do_GET(self):
        if self.headers.get('Host')!=f'{HOST}:{PORT}' or self.path not in ('/', '/STILLWORLD'):
            return self.send_error(404)
        with GAME.open('rb') as file:
            stat=os.fstat(file.fileno())
            # The standalone game stays untouched. Refresh only while sitting at the title.
            hook=("""<script>(()=>{const v='EDITION';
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
            self.send_response(200)
            self.send_header('Content-Type','text/html; charset=utf-8')
            self.send_header('Content-Length',str(stat.st_size+len(hook)))
            self.send_header('X-Edition',str(stat.st_mtime_ns))
            self.send_header('Cache-Control','no-store')
            self.end_headers()
            if self.command=='GET':
                try:
                    shutil.copyfileobj(file,self.wfile)
                    self.wfile.write(hook)
                except (BrokenPipeError, ConnectionResetError): pass
    do_HEAD=do_GET
    def log_message(self,*args):pass
if __name__=='__main__':
    ThreadingHTTPServer((HOST, PORT),Game).serve_forever()
