"""Replay the chapter renderers for a new 60 fps cut. Requires FFmpeg & Playwright Chromium."""
import sys,subprocess,json,argparse,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
here=Path(__file__).resolve().parent
game=here.parent/'STILLWORLD-First-Light'
sys.dont_write_bytecode=True
sys.path.insert(0,str(game/'tests'))
from record import serve
def render(out):
    score=here/'Mix-45.wav'
    assert score.is_file()
    cmd=['ffmpeg','-nostdin','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','960x540','-r','60','-i','pipe:0',
        '-i',str(score),'-map','0:v','-map','1:a','-c:a','aac','-b:a','320k','-ar','48000',
        '-vf','scale=1920:1080:in_range=full:out_range=limited:out_color_matrix=bt709:flags=neighbor+accurate_rnd+full_chroma_int,format=yuv420p',
        '-colorspace','bt709','-color_range','tv','-color_trc','bt709','-color_primaries','bt709',
        '-c:v','libx264','-preset','veryfast','-tune','animation','-crf','15','-g','120','-movflags','+faststart',
        '-metadata','title=STILLWORLD · The Seventh Minute','-metadata','artist=Magnusoft',
        '-metadata','comment=Fantasy Orchestral Theme by Joth (CC0). Music edited to length.','-t','45',str(out)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as enc:
        with serve(game/'index.html',enc.stdin) as (origin,ep),sync_playwright() as p:
            browser=p.chromium.launch(args=['--mute-audio'])
            pg=browser.new_page(viewport={'width':960,'height':540})
            errors=[]
            pg.on('pageerror',lambda e:errors.append(str(e)))
            pg.route('**/game.js',lambda r:r.fulfill(content_type='application/javascript',body=''))
            pg.goto(origin+'/index.html')
            meta=pg.evaluate((here/'film.js').read_text(),dict(endpoint=ep))
            assert not errors,errors
            browser.close()
    assert not enc.returncode and meta['frames']==2700
    verify(out,meta)

def verify(out,meta):
    assert meta['frames']==2700
    meta['streams']=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,duration,nb_frames,r_frame_rate,sample_rate,channels',str(out)]))['streams']
    video,audio=meta['streams']
    assert all(float(s['duration'])==45 for s in meta['streams'])
    assert (video['nb_frames'],video['r_frame_rate'],video['width'],video['height'])==('2700','60/1',1920,1080)
    assert (audio['channels'],audio['sample_rate'])==(2,'48000')
    subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(out),'-f','null','-'],check=True)
    meta['sha256']=hashlib.sha256(out.read_bytes()).hexdigest()
    print(json.dumps(meta,indent=2))
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--out',type=Path,default=here.parent/'STILLWORLD-Trailer.mp4')
    render(parser.parse_args().out)
