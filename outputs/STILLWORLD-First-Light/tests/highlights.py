"""Render the battle reel or a shot sheet at specific frames in each move."""
import sys,json,argparse,subprocess
from pathlib import Path
sys.dont_write_bytecode=True
from record import serve
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent.parent
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('dest',type=Path)
ap.add_argument('--scene',type=Path)
ap.add_argument('--which',nargs='+',type=int)
ap.add_argument('--preview',nargs='+',type=int)
ap.add_argument('--large',action='store_true')
opt=ap.parse_args()
dst=opt.dest
dst.parent.mkdir(parents=True,exist_ok=True)
cmd=['ffmpeg','-v','error','-nostdin','-y','-f','rawvideo','-s','960x540','-pix_fmt','rgba','-r','60','-i','pipe:0']
if opt.preview:
    w=len(opt.preview)
    cmd+=['-vf',('' if opt.large else 'scale=384:216,')+f'tile={w}x{len(opt.which or range(17))}','-frames:v','1',str(dst)]
else:
    cmd+=['-vf','scale=1920:1080:in_range=full:out_range=limited:out_color_matrix=bt709:flags=neighbor+accurate_rnd+full_chroma_int,format=yuv420p','-colorspace','bt709','-color_range','tv','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-preset','veryfast','-tune','animation','-crf','15','-g','120',str(dst)]
with subprocess.Popen(cmd,stdin=subprocess.PIPE) as enc,serve(base/'index.html',enc.stdin) as (origin,endpoint),sync_playwright() as pw:
    b=pw.chromium.launch(args=['--mute-audio'])
    pg=b.new_page(viewport={'width':960,'height':540})
    pg.route('**/game.js',lambda r:r.fulfill(body='',content_type='application/javascript'))
    if opt.scene:pg.route('**/combat/scene.js',lambda r:r.fulfill(path=opt.scene.resolve(),content_type='application/javascript'))
    errors=[]
    pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto(origin+'/index.html')
    script=(base/'tests/highlights.js').read_text()
    r=pg.evaluate('('+script+')',{'endpoint':endpoint,'which':opt.which,'preview':opt.preview})
    assert not errors,errors
    print(r['count'],r['rows'])
    dst.with_suffix('.json').write_text(json.dumps(r,indent=2))
    b.close()
assert enc.returncode==0
