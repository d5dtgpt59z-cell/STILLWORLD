import sys, pathlib
sys.dont_write_bytecode=True
sys.path.insert(0,str(pathlib.Path.cwd()))
from trailer import *
out=here.parents[1]/'work/slice'
with (out/'preview.rgba').open("wb") as pipe,serve(game/'index.html',pipe) as (origin,ep),sync_playwright() as p:
    browser=p.chromium.launch(args=['--mute-audio'])
    pg=browser.new_page(viewport={'width':960,'height':540})
    pg.on('pageerror',lambda e:print(str(e)))
    pg.route('**/game.js',lambda r:r.fulfill(content_type='application/javascript',body=''))
    pg.goto(origin+'/index.html')
    meta=pg.evaluate((here/'film.js').read_text(),dict(endpoint=ep,preview=list(range(30,2700,60))))
    print(meta)
    browser.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-s','960x540','-pix_fmt','rgba','-i',str(out/'preview.rgba'),'-vf','scale=320:180,tile=5x9','-frames:v','1',str(out/'contact.png')],check=True)
