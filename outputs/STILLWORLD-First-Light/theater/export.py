"""Render any shot list through the native projector and FFmpeg.
Usage  python3 theater/export.py opening --out ../films
"""
import argparse, base64, hashlib, json, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE=Path(__file__).resolve().parent
NAMES={'opening':'STILLWORLD-Opening','promo':'STILLWORLD-Theatrical-Trailer',
       'ridge':'01-The-Road-Home','tide':'02-Six-Strokes','wire':'03-Another-Minute','delivery':'08-On-the-Other-Side','threshold':'15-The-Seven-Windows','morning':'16-The-Morning-Shift'}
for i, slug in enumerate(['Venn-The-Short-Handle', 'Sable-The-Shore-in-Pencil', 'Pip-One-Stamp-Short',
                          'Morrow-The-Blank-Lamp', 'Orrik-A-Place-at-the-Bench', 'Vesper-The-Missing-Rest',
                          'Noll-Property-of-Nobody', 'Hush-In-My-Own-Hand']):
    NAMES['vow'+str(i)] = 'Traveler-'+str(i+1)+'-'+slug
FF=['ffmpeg','-hide_banner','-nostats','-loglevel','error','-y']

# Use the exact browser mixer and collect interleaved little-endian stereo PCM.
MIX="""async () => {
 const {scene,audio,stage}=project, samples=48000*stage.frames/scene.fps;
 const ac=new OfflineAudioContext(2,samples,48000);
 await StillTheater.mix(ac,ac.destination,scene,audio,{offline:true});
 const pcm=await ac.startRendering(),l=pcm.getChannelData(0),r=pcm.getChannelData(1);
 const bytes=new ArrayBuffer(4*samples),view=new DataView(bytes);let peak=0,sum=0;
 for(let i=0;i<samples;i++)for(const k of [0,1]){
   const v=k?r[i]:l[i];peak=Math.max(peak,Math.abs(v));sum+=v*v;
   view.setInt16(4*i+2*k,Math.round(32767*Math.min(1,Math.max(-1,v))),true)
 }
 window.pcm=new Uint8Array(bytes);
 return {samples,peak,rms:Math.sqrt(sum/(samples*2))};
}"""
CHUNK="""start=>{
 const slice=window.pcm.subarray(start,start+196608);let data='';
 for(let i=0;i<slice.length;i+=16384)data+=String.fromCharCode(...slice.subarray(i,i+16384));
 return btoa(data)
}"""
PICTURE="""f=>project.seek(f).canvas.toDataURL('image/png').split(',')[1]"""

def export(browser,cut,out,screen):
    root=out/NAMES.get(cut,cut)
    page=browser.new_page(viewport={'width':640,'height':360})
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
    page.goto(screen.as_uri()+'#'+cut)
    info=page.evaluate('window.ready')
    n,fps=info['total'],info['fps']
    info.update(page.evaluate("""()=>({title:project.scene.title, shots:project.scene.shots.map(s=>[s.id,s.frames]),
        captions:project.scene.captions||[],tracks:project.scene.audio})"""))
    print(cut,n,'frames',flush=True)
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        audio=Path(tmp)/'mix.raw'
        video=Path(tmp)/'render.mp4'
        mix=info['mix']=page.evaluate(MIX)
        assert .01<mix['peak']<1 and mix['rms']>.001,mix
        with audio.open('wb') as raw:
            for i in range(0,mix['samples']*4,196608):
                raw.write(base64.b64decode(page.evaluate(CHUNK,i)))
        assert audio.stat().st_size==4*mix['samples']
        args=FF+['-f','image2pipe','-framerate',str(fps),'-vcodec','png','-i','pipe:0',
            '-f','s16le','-ar','48000','-ac','2','-i',str(audio),
            '-vf','scale=1920:1080:flags=neighbor:out_color_matrix=bt709,format=yuv420p',
            '-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709',
            '-c:v','libx264','-threads','4','-preset','veryfast','-crf','15','-g',str(fps*2),
            '-c:a','aac','-b:a','256k','-movflags','+faststart','-metadata','title='+info['title'],
            '-metadata','artist=Magnusoft',str(video)]
        probes=set([0,n-1])
        pos=0
        for name,length in info['shots']:
            probes.update([pos,pos+length//2,pos+length-1]);pos+=length
        checks={}
        with subprocess.Popen(args,stdin=subprocess.PIPE) as ff:
            try:
                for f in range(n):
                    picture=base64.b64decode(page.evaluate(PICTURE,f))
                    ff.stdin.write(picture)
                    if f in probes:checks[f]=hashlib.sha256(picture).hexdigest()
                    if f%240==239:print(cut,f+1,flush=True)
            finally:
                ff.stdin.close()
            if ff.wait()!=0:raise RuntimeError('FFmpeg render failed')
        for f,wanted in reversed(list(checks.items())):
            image=base64.b64decode(page.evaluate(PICTURE,f))
            if hashlib.sha256(image).hexdigest()!=wanted:raise ValueError(('Seek mismatch',f))
        info['checkedFrames']=checks
        streams=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries',
            'stream=codec_name,width,height,r_frame_rate,sample_rate,channels,duration,nb_frames',
            '-of','json',str(video)]))['streams']
        v,a=streams
        assert int(v['nb_frames'])==n and v['r_frame_rate']==f'{fps}/1' and (v['width'],v['height'])==(1920,1080)
        assert a['sample_rate']=='48000' and a['channels']==2
        assert all(abs(float(row['duration'])-n/fps)<.01 for row in streams),streams
        assert not errors,errors
        info.update(streams=streams,sha256=hashlib.sha256(video.read_bytes()).hexdigest())
        video.replace(root.with_suffix('.mp4'))
        root.with_suffix('.json').write_text(json.dumps(info,indent=2,ensure_ascii=False)+'\n')
        print('Verified',root,round(mix['peak'],4),'peak',len(checks),'seek checks',flush=True)
    page.close()

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cuts',nargs='+')
    parser.add_argument('--out',type=Path,default=HERE.parents[1]/'STILLWORLD-Theater')
    opts=parser.parse_args()
    opts.out.mkdir(exist_ok=True,parents=True)
    with tempfile.TemporaryDirectory() as folder,sync_playwright() as pw:
        screen=Path(folder)/'studio.html'
        subprocess.run(['node',str(HERE/'build.cjs'),str(screen)],check=True)
        browser=pw.chromium.launch()
        for key in opts.cuts:
            if not key.replace('-','').replace('_','').isalnum():parser.error('Invalid film name')
            export(browser,key,opts.out,screen)
        browser.close()
