"""Apply an updated cutscene mix to existing exports without changing a frame."""
from render import *
import shutil

def apply_mix(id):
    name,d=names[id]
    dst=here/(name+'.mp4')
    with tempfile.TemporaryDirectory() as td:
        score=Path(td)/'music.f32le'
        temp=Path(td)/'final.mp4'
        video=dst
        with score.open('wb') as pipe,serve(game/'index.html',pipe) as (origin,ep),sync_playwright() as p:
            browser=p.chromium.launch(args=['--mute-audio'])
            pg=browser.new_page(viewport={'width':960,'height':540})
            pg.route('**/game.js',lambda r:r.fulfill(content_type='application/javascript',body=''))
            pg.goto(origin+'/index.html')
            pg.evaluate((here/'film.js').read_text(),dict(id=id,endpoint=ep,audioOnly=True,sound=True))
            browser.close()
        assert score.stat().st_size>=d*48000*8
        cmd('-i',video,'-f','f32le','-ar','48000','-ac','2','-i',score,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','320k','-movflags','+faststart','-metadata','title=STILLWORLD · '+name[3:].replace('-',' '),'-metadata','artist=Magnusoft','-t',d,temp)
        info=json.loads(subprocess.check_output(['ffprobe','-v','error','-of','json','-show_entries','stream=codec_name,width,height,duration,nb_frames,r_frame_rate,sample_rate,channels',temp]))['streams']
        meta=json.loads(dst.with_suffix('.json').read_text())
        assert info==meta['streams'],info
        cmd('-xerror','-i',temp,'-f','null','-')
        meta['sha256']=hashlib.sha256(temp.read_bytes()).hexdigest()
        shutil.copyfile(temp,dst)
        dst.with_suffix('.json').write_text(json.dumps(meta,indent=2,ensure_ascii=False)+'\n')
        print(dst,flush=True)
if __name__=='__main__':
    for s in names:apply_mix(s)
