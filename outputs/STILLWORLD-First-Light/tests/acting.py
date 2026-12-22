"""Record and compare native-speed character animations from standalone builds.

    python3 tests/acting.py ../old.html review/before.mkv
    python3 tests/acting.py ../STILLWORLD-First-Light.html review/after.mkv \
        --compare review/before.mkv ../STILLWORLD-Battle-Animation.mp4

The MKV is a lossless native-resolution stage crop. The finished comparison
enlarges both takes 2x on the pixel grid and scores one shared action log.
"""
import argparse
import base64
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import quote

sys.dont_write_bytecode=True
from playwright.sync_api import sync_playwright
import record
from compare import GAME,LEFT,TOP,RATE,probe

HERE=Path(__file__).resolve().parent
W,H=512,304
RIGHT=LEFT+2*W+52


def surround(path):
    # The close-up needs headroom for the compass and the raised victory
    # poses. Draw a taller version of the game's comparison plate.
    with sync_playwright() as pw:
        b=pw.chromium.launch()
        pg=b.new_page(offline=True)
        for script in ('type.js','combat/paint.js'):
            pg.add_script_tag(path=str(GAME/script))
        png=pg.evaluate("""([w,h,left,right,top])=>{
          const plate=document.createElement('canvas');
          const W=plate.width=right+w+left,H=plate.height=top+h+46;
          const c=plate.getContext('2d');
          const {box,grad,rhomb,star,ruby,rule,centered,frame,ink,brass,gold}=BellPaint(c);
          box(0,0,W,H,grad(0,H,['#111125','#21223f','#121528','#0b0b1c']));
          for(const [x,title] of [[left,'BEFORE'],[right,'AFTER']]){
            const cx=x+w/2;
            const glow=c.createRadialGradient(cx,72,0,cx,72,w/2);
            glow.addColorStop(0,'#52528691');glow.addColorStop(1,'#44456900');
            box(x,0,w,240,glow);
            for(const side of [-1,1]){
              const end=cx+side*(RidgeType.width(title,3)+29);
              rule(end+side*13,39,196,side>0);
              rhomb(end,39,6,ink);rhomb(end,39,5,brass);
              rhomb(end,39,4,'#462e36');star(end,39,4,gold);
              for(const [dx,y,r] of [[181,25,1],[204,52,2],[294,37,1],[337,46,4],
                                     [361,27,1],[424,53,2],[468,32,1]]){
                star(cx+dx*side,y,r,r>2?'#c68f5d':'#8e7a77')
              }
            }
            centered(title,cx,25,grad(25,28,['#fff8df','#ffecba','#e9ad60']),2,3);
            frame(x-14,top-14,w+28,h+28);
            box(x-3,top-3,w+6,h+6,'#070714');box(x-1,top-1,w+2,h+2,'#855a44')
          }
          const x=W/2,y=top+h/2;
          for(const side of [-1,1]){
            for(let j=0;j<76;j++)box(x,y+side*(j+18),1,1,'rgba(224,168,93,'+(.72*(1-j/76))+')');
            rhomb(x,y+side*18,2,brass);rhomb(x,y+side*11,1,gold)
          }
          ruby(x,y,7);
          return plate.toDataURL().split(',')[1]
        }""",[2*W,2*H,LEFT,RIGHT,TOP])
        path.write_bytes(base64.b64decode(png))
        b.close()


def capture(html,path):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        take=Path(folder)/'stage.mkv'
        cmd=['ffmpeg','-nostdin','-loglevel','error','-f','rawvideo','-pixel_format','rgba',
             '-video_size',f'{W}x{H}','-framerate',str(RATE),'-i','pipe:0',
             '-c:v','libx264rgb','-pix_fmt','rgb24','-preset','veryfast','-qp','0',
             '-g',str(RATE),str(take)]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as mux,record.serve(html,mux.stdin) as (url,endpoint),sync_playwright() as pw:
            browser=pw.chromium.launch(args=['--mute-audio'])
            pg=browser.new_page(viewport={'width':960,'height':540})
            errors=[]
            pg.on('pageerror',lambda exc:errors.append(str(exc)))
            pg.add_init_script('window.requestAnimationFrame=()=>0')
            pg.goto(url+'/'+quote(html.name))
            script=(HERE/'acting.js').read_text()
            log=pg.evaluate('('+script+')',dict(endpoint=endpoint,w=W,h=H,batch=record.BATCH))
            if errors:raise RuntimeError(errors)
            browser.close()
        if mux.returncode:raise RuntimeError('Failed to encode take')
        take.replace(path)
    path.with_suffix('.json').write_text(json.dumps(log,indent=2)+'\n')
    print(path.name,log['count'],'frames',round(log['count']/RATE,3),'seconds',flush=True)
    return log


def compare(before,after,dest,log):
    if log!=json.loads(before.with_suffix('.json').read_text()):
        raise ValueError('Action traces differ between takes')
    dest.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as folder:
        plate=Path(folder)/'plate.png'
        silent=Path(folder)/'pair.mp4'
        surround(plate)
        scale=(f'scale={2*W}:{2*H}:flags=neighbor+accurate_rnd+full_chroma_int:'
               'in_range=full:out_range=limited:out_color_matrix=bt709,'
               'format=yuv420p,setsar=1,settb=1/60,setpts=N')
        graph=(f'[0:v]{scale}[left];[1:v]{scale}[right];'
               '[2:v]scale=in_range=full:out_range=limited:out_color_matrix=bt709,'
               'format=yuv420p,loop=loop=-1:size=1:start=0,settb=1/60,setpts=N[bg];'
               f'[bg][left]overlay=x={LEFT}:y={TOP}:shortest=1[base];'
               f'[base][right]overlay=x={RIGHT}:y={TOP}:shortest=1,setsar=1[out]')
        subprocess.run(['ffmpeg','-v','error','-nostdin','-i',str(before),'-i',str(after),
                        '-framerate',str(RATE),'-i',str(plate),'-filter_complex',graph,
                        '-map','[out]','-c:v','libx264','-preset','veryfast','-crf','15',
                        '-tune','animation','-pix_fmt','yuv420p','-color_range','tv',
                        '-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
                        '-g','120',str(silent)],check=True)
        stream=probe(silent)['video']
        if int(stream['nb_frames'])!=log['count']:
            raise RuntimeError(f"Frame count mismatch, found {stream['nb_frames']} frames")
        silent.with_suffix('.json').write_text(json.dumps(log))
        subprocess.run([sys.executable,str(HERE/'highlight_sound.py'),str(silent),str(dest)],check=True)


def main():
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('html',type=Path)
    args.add_argument('take',type=Path)
    args.add_argument('--compare',type=Path,nargs=2,metavar=('BEFORE','OUTPUT'))
    opts=args.parse_args()
    html=opts.html.resolve()
    path=opts.take.resolve()
    if not html.is_file() or path.suffix!='.mkv':
        args.error('Expected a standalone chapter HTML and a .mkv destination')
    if opts.compare:
        before,dest=map(Path.resolve,opts.compare)
        if before==path or not before.is_file() or dest.suffix!='.mp4':
            args.error('Expected an earlier .mkv take and a separate .mp4 destination')
    record.FRAME_BYTES=W*H*4
    log=capture(html,path)
    if opts.compare:
        compare(before,path,dest,log)


if __name__=='__main__':
    main()
