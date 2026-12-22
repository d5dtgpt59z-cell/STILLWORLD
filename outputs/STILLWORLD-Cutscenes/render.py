"""Render directly from the same code that runs inside the game."""
import sys,argparse,hashlib,json,tempfile,subprocess,math
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
game=here.parent/'STILLWORLD-First-Light'
sys.dont_write_bytecode=True
sys.path.insert(0,str(game/'tests'))
from record import serve,FRAME_BYTES
names={'ridge':('01-The-Road-Home',15),'tide':('02-Six-Strokes',14),'wire':('03-Another-Minute',18)}
def cmd(*args):
    subprocess.run(['ffmpeg','-v','error','-nostdin','-y',*map(str,args)],check=True)

def render(id,out,preview=False):
    name,d=names[id]
    dst=out/(name+('.png' if preview else '.mp4'))
    out.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        score=Path(td)/'music.f32le'
        audio_size=0 if preview else d*48000*8
        class Sink:
            count=0
            def write(self,data):
                if self.count<audio_size:
                    with score.open('ab') as fp:fp.write(data[:audio_size-self.count])
                    self.count+=len(data)
                else:enc.stdin.write(data)
        video=Path(td)/'movie.mp4'
        source=['ffmpeg','-y','-nostdin','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','960x540','-r','60','-i','pipe:0']
        target=['-vf','scale=320:180,tile=4x'+str(math.ceil(d/4)),'-frames:v','1',str(dst)] if preview else [
          '-vf','scale=1920:1080:in_range=full:out_range=limited:out_color_matrix=bt709:flags=neighbor+accurate_rnd+full_chroma_int,format=yuv420p',
          '-colorspace','bt709','-color_range','tv','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-preset','veryfast','-tune','animation','-crf','15','-g','120',str(video)]
        with subprocess.Popen(source+target,stdin=subprocess.PIPE) as enc:
            with serve(game/'index.html',Sink()) as (origin,ep),sync_playwright() as p:
                browser=p.chromium.launch(args=['--mute-audio'])
                pg=browser.new_page(viewport={'width':960,'height':540})
                errors=[]
                pg.on('pageerror',lambda e:errors.append(str(e)))
                pg.route('**/game.js',lambda r:r.fulfill(content_type='application/javascript',body=''))
                pg.goto(origin+'/index.html')
                meta=pg.evaluate((here/'film.js').read_text(),dict(id=id,endpoint=ep,preview=preview,sound=not preview))
                assert not errors,errors
                browser.close()
        assert enc.returncode==0 and meta['frames']==60*d
        if preview:return
        assert score.stat().st_size==audio_size
        cmd('-i',video,'-f','f32le','-ar','48000','-ac','2','-i',score,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart','-metadata','title=STILLWORLD · '+meta['title'],'-metadata','artist=Magnusoft','-t',d,dst)
        meta['streams']=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,duration,nb_frames,r_frame_rate,sample_rate,channels',dst]))['streams']
        assert all(float(s['duration'])==d for s in meta['streams'])
        assert int(meta['streams'][0]['nb_frames'])==60*d
        cmd('-xerror','-i',dst,'-f','null','-')
        meta['sha256']=hashlib.sha256(dst.read_bytes()).hexdigest()
        dst.with_suffix('.json').write_text(json.dumps(meta,indent=2,ensure_ascii=False)+'\n')
        print(dst,flush=True)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,default=here)
    parser.add_argument('--preview',action='store_true')
    parser.add_argument('--scene',choices=list(names))
    opts=parser.parse_args()
    for scene in ([opts.scene] if opts.scene else names):render(scene,opts.out,opts.preview)
