"""Record the shipping desktop game with real keyboard events and the game's own QA clock.
Run with zsh go.sh. A fresh, empty Playwright profile is automatically discarded on exit.
The QA server passes unmodified 960×540 RGBA canvas pixels directly to the encoder."""
from pathlib import Path
import subprocess, hashlib, json, types
from contextlib import contextmanager
import record as rec
from overland import Overland, CLOCK, sync_playwright
root=Path(__file__).resolve().parents[3]
player=root/'outputs/STILLWORLD-First-Light.html'
target=root/'outputs/stillworld/connected'
options=types.SimpleNamespace(html=player,paced=None,alternate=False,bypass=True)
CLOCK = CLOCK.replace('  let id=0', '''
  let step=50,t=0,live=false;
  const buffer=[];
  async function flush(){
    if(!buffer.length)return;
    const r=await fetch(ENDPOINT,{method:'POST',body:new Blob(buffer)});
    if(!r.ok)throw Error('Bad frame transfer');
    buffer.length=0;
  }
  window.__roll=async capture=>{await flush();live=capture;step=capture?1000/30:50};
  let id=0''').replace('++frame*50','(t+=step)').replace('window.__walkSlice=','window.__walkSlice=async ').replace('      n++;','''
      if(live){
        const ctx=document.getElementById('view').getContext('2d');
        if(ctx.canvas.width!==960||ctx.canvas.height!==540)throw Error('Screen size changed');
        buffer.push(ctx.getImageData(0,0,960,540).data);
        if(buffer.length===6)await flush();
      }
      n++;''')
class Pipe:
    def write(self,raw):self.encoder.stdin.write(raw)
class Driver(Overland):
    def __init__(self,page,base,pipe):
        super().__init__(page,options,None)
        self.base=base;self.pipe=pipe
        self.log={'player_sha256':hashlib.sha256(player.read_bytes()).hexdigest(),'clips':{}}
    def title(self):
        self.page.goto(self.base+'/'+player.name,timeout=90000)
        self.page.wait_for_function('!!window.sliceReady', polling=50, timeout=90000)
        self.wait(4);self.enter('title')
    def summary(self):
        d=self.travel if self.mode=='travel' else self.d
        print(self.time,self.stage,self.mode,self.s.get('encounter'), {k:d.get(k) for k in ('x','y','heading','near','actor','enemies','party','action','commands','mode') if k in d})
    @contextmanager
    def record(self,name):
        print('Recording',name)
        movie=Path(name+'.mp4')
        command=['ffmpeg','-y','-hide_banner','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','960x540','-r','30','-i','pipe:0','-an','-vf',
               'scale=in_range=full:out_range=limited:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p',
               '-colorspace','bt709','-color_range','tv','-color_primaries','bt709','-color_trc','bt709',
               '-c:v','libx264','-crf',('22' if name=='sea' else '20'),'-preset','slow','-g','60','-movflags','+faststart',str(movie)]
        with subprocess.Popen(command,stdin=subprocess.PIPE) as enc:
            self.pipe.encoder=enc
            self.page.evaluate('__roll(true)')
            start=self.time
            yield
            self.page.evaluate('__roll(false)')
        assert enc.returncode==0
        shot=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,pix_fmt,width,height,duration,r_frame_rate,nb_frames','-of','json',str(movie)]))['streams']
        assert len(shot)==1 and int(shot[0]['nb_frames'])==self.time-start
        self.log['clips'][name]=dict(stream=shot[0],bytes=movie.stat().st_size,sha256=hashlib.sha256(movie.read_bytes()).hexdigest())
        print('Recorded',name,self.log['clips'][name])
    def go(self):
        self.depart(3,'sound')
        self.tap('e',15)
        with self.record('rillport'):
            self.wait(7)
            self.hold('w',67);self.summary()
            self.hold('d',108);self.summary()
            self.hold('w',16)
            self.hold('d',5)
            self.wait(17);self.summary()
            assert self.d['near']=='packet'
        self.tap('x',4)
        self.tap('b')
        self.hold('w',12);self.hold('d',7)
        with self.record('sea'):
            self.hold('d',15);self.summary()
            self.input('down','w')
            self.wait(114,['command','loss']);self.summary()
            self.input('up','w')
            self.hold('d',9);self.summary()
            self.input('down','w')
            self.wait(85,['command','loss']);self.summary()
            self.input('up','w')
            assert self.s['encounter']=='ray' and self.mode=='command'
        with self.record('ray'):
            for i in range(3):
                self.wait(15 if i==0 else 8)
                self.tap('Digit2' if not self.d['disabled'][1] else 'Digit1')
                self.summary()
                if self.mode=='target':self.wait(5);self.tap()
                self.wait(130,['win','command','loss']);self.summary()
            assert self.mode=='win'
        self.log.update(route=self.route,reward=self.d.get('reward'))
        Path('report.json').write_text(json.dumps(self.log,indent=2))
pipe=Pipe()
if __name__=='__main__':
    errors=[]
    with rec.serve(player,pipe) as (base,endpoint), sync_playwright() as pw:
        b=pw.chromium.launch(args=['--disable-audio-output'])
        page=b.new_page(viewport={'width':960,'height':540})
        page.add_init_script(CLOCK.replace('ENDPOINT',json.dumps(endpoint)))
        page.on('pageerror',lambda error:errors.append(str(error)))
        d=Driver(page,base,pipe)
        try:
            d.go()
            assert not errors, errors
        finally:b.close()
