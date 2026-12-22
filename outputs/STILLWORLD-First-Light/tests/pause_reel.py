"""Capture a keyboard tour of the pause menu. Run against the packed game.
The frame step and offline render keep the menu keys and their own sounds in sync.
"""
import argparse,base64,json,subprocess,tempfile
from types import SimpleNamespace
from pathlib import Path
from lantern import Lantern, HTML, CLOCK, sync_playwright

FPS=30
CUES={0:'h',52:'s',94:'s',118:'s',140:'e',182:'x',205:'s',
      225:'e',252:'s',272:'s',290:'d',316:'x',330:'s',346:'s',363:'s'}
TOTAL=408

AUDIO="""async seconds=>{
 const ac=new OfflineAudioContext(2,seconds*48000,48000);
 for(const [at,key] of window.strokes)PauseChimes.strike(ac,ac.destination,key,at);
 const buf=await ac.startRendering();
 const L=buf.getChannelData(0),R=buf.getChannelData(1);
 const samples=new Int16Array(L.length*2);
 let peak=0;
 for(let i=0;i<L.length;i++){
   samples[i*2]=Math.round(L[i]*32767);samples[i*2+1]=Math.round(R[i]*32767);
   peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))
 }
 window.samples=new Uint8Array(samples.buffer);
 return [window.strokes,peak,samples.byteLength]
}"""
CHUNK="""start=>{
 let s='',a=window.samples.subarray(start,start+196608);
 for(let i=0;i<a.length;i+=16384)s+=String.fromCharCode(...a.subarray(i,i+16384));
 return btoa(s)
}"""

def capture(p,html,root):
    opts=SimpleNamespace(html=html,alternate=False,paced=False)
    p.add_init_script(CLOCK.replace('++frame*50','(window.present=(window.present||0)+(window.interval||50))'))
    p.goto(html.resolve().as_uri(),timeout=90000)
    p.wait_for_function('window.sliceReady',polling=60,timeout=90000)
    walk=Lantern(p,opts,None)
    walk.wait(3)
    walk.tap('Digit2')
    walk.enter('bough')
    walk.dialogue()
    walk.wait(16)
    assert walk.mode=='walk'
    p.evaluate('''()=>{
      window.interval=1000/30;window.strokes=[];
      PauseChimes.play=(key,muted)=>{if(!muted)strokes.push([window.exposure/30,key])}
    }''')
    video=root/'picture.mp4'
    ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS),'-i','pipe:0',
        '-vf','scale=1920:1080:flags=neighbor,format=yuv420p','-c:v','libx264','-preset','fast','-crf','15',str(video)],stdin=subprocess.PIPE)
    try:
        for f in range(TOTAL):
            if f in CUES:
                p.evaluate('n=>window.exposure=n',f)
                p.keyboard.press(CUES[f])
                state=p.evaluate('sliceState().pause')
                assert state
                print(f,state['selected'],state['page'],flush=True)
            data=p.evaluate("""()=>{
              __walkSlice([1,[],false]);
              return document.getElementById('view').toDataURL('image/png').split(',')[1]
            }""")
            ff.stdin.write(base64.b64decode(data))
    finally:
        ff.stdin.close()
        code=ff.wait()
    assert code==0 and state['page']=='home' and state['selected']=='resume'
    events,peak,size=p.evaluate(AUDIO,TOTAL/FPS)
    assert len(events)==len(CUES) and .001<peak<1,(events,peak)
    with (root/'audio.pcm').open('wb') as file:
        for start in range(0,size,196608):file.write(base64.b64decode(p.evaluate(CHUNK,start)))
    print('Menu cues',len(events),'peak',round(peak,4))

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--html',type=Path,default=HTML)
    cli.add_argument('--out',type=Path,required=True)
    opts=cli.parse_args()
    with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
        root=Path(temp)
        browser=pw.chromium.launch(args=['--disable-audio-output'])
        page=browser.new_page(viewport={'width':960,'height':540})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        capture(page,opts.html,root)
        browser.close()
        assert not errors,errors
        movie=root/'menu.mp4'
        subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(root/'picture.mp4'),'-f','s16le',
                        '-ar','48000','-ac','2','-i',str(root/'audio.pcm'),'-c:v','copy','-c:a','aac',
                        '-b:a','224k','-movflags','+faststart',str(movie)],check=True)
        v,a=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-of','json',str(movie)]))['streams']
        assert int(v['nb_frames'])==TOTAL and all(abs(float(q['duration'])-TOTAL/FPS)<.01 for q in [v,a])
        opts.out.parent.mkdir(exist_ok=True,parents=True)
        movie.replace(opts.out)

