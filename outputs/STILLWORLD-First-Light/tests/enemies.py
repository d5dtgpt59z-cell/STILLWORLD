"""Frame-locked comparison of the six opponents in the standalone chapter.

    python3 tests/enemies.py ../old.html review/before.mkv
    python3 tests/enemies.py ../STILLWORLD-First-Light.html review/after.mkv \
        --compare review/before.mkv ../STILLWORLD-Enemy-Animation.mp4

Keep the JSON event log alongside each lossless MKV file. Both camera tracks
use the full height of the stage and run on the same simulated 60 Hz clock.
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path
from urllib.parse import quote

sys.dont_write_bytecode=True
from playwright.sync_api import sync_playwright
import acting
import record

SCRIPT=Path(__file__).with_suffix('.js')


def capture(html,path):
    path.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=path.parent) as folder:
        take=Path(folder)/'stage.mkv'
        cmd=['ffmpeg','-nostdin','-loglevel','error','-f','rawvideo','-pixel_format','rgba',
             '-video_size',f'{acting.W}x{acting.H}','-framerate',str(acting.RATE),'-i','pipe:0',
             '-c:v','libx264rgb','-pix_fmt','rgb24','-preset','veryfast','-qp','0',
             '-g',str(acting.RATE),str(take)]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as mux,record.serve(html,mux.stdin) as (url,endpoint),sync_playwright() as pw:
            browser=pw.chromium.launch(args=['--mute-audio'])
            pg=browser.new_page(viewport={'width':960,'height':540})
            errors=[]
            pg.on('pageerror',lambda exc:errors.append(str(exc)))
            pg.add_init_script('window.requestAnimationFrame=()=>0')
            pg.goto(url+'/'+quote(html.name))
            log=pg.evaluate('('+SCRIPT.read_text()+')',dict(endpoint=endpoint,w=acting.W,h=acting.H,batch=record.BATCH))
            if errors:raise RuntimeError(errors)
            browser.close()
        if mux.returncode:raise RuntimeError('Failed to encode take')
        take.replace(path)
    path.with_suffix('.json').write_text(json.dumps(log,indent=2)+'\n')
    print(path.name,log['count'],'frames',round(log['count']/acting.RATE,3),'seconds',flush=True)
    return log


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
    # Use the same comparison plate and stage width as the hero rehearsal.
    # Include the top 80 rows as well so the Keeper and gears fit in frame.
    acting.H=384
    record.FRAME_BYTES=acting.W*acting.H*4
    log=capture(html,path)
    if opts.compare:
        acting.compare(before,path,dest,log)


if __name__=='__main__':
    main()
