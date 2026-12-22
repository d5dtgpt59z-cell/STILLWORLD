from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess, json, base64, hashlib
dest=Path('notes/theater')
dest.mkdir(exist_ok=True,parents=True)
checks=Path('notes/checks/theater')
checks.mkdir(exist_ok=True,parents=True)
samples={'opening':{164:'footsteps',310:'larkwell',496:'recognition',568:'dial',768:'title'}, 'tide':{205:'sable'},'wire':{110:'pip'}}
report={}
def decode(src,select="",data=None):
    return subprocess.check_output(['ffmpeg','-v','error','-i',src,'-vf',select+'scale=320:180:flags=area,format=gray','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','pipe:1'],input=data)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for p in sorted(Path('../STILLWORLD-Theater').glob('*.json')):
        info=json.loads(p.read_text())
        key=info['id']
        movie=p.with_suffix('.mp4')
        assert hashlib.sha256(movie.read_bytes()).hexdigest()==info['sha256']
        page=browser.new_page()
        page.goto(Path('../STILLWORLD-Theater.html').resolve().as_uri()+'#'+key)
        current=page.evaluate('window.ready')
        assert current['total']==info['total']
        def frame(f):
            return base64.b64decode(page.evaluate("f=>project.seek(f).canvas.toDataURL('image/png').split(',')[1]",f))
        for f,name in samples.get(key,{}).items():
            (dest/(name+'.png')).write_bytes(frame(f))
        sel=sorted(map(int,info['checkedFrames']))
        stack=[]
        for f in reversed(sel):
            png=frame(f)
            assert hashlib.sha256(png).hexdigest()==info['checkedFrames'][str(f)],(f,key)
            stack.insert(0,png)
        page.close()
        expected=decode('pipe:0',data=b''.join(stack))
        actual=decode(str(movie),"select='"+'+'.join('eq(n,%d)'%n for n in sel)+"',")
        n=320*180
        assert len(actual)==len(expected)==n*len(sel)
        errors=[round(sum(abs(a-b) for a,b in zip(expected[i:i+n],actual[i:i+n]))/n,4) for i in range(0,len(actual),n)]
        print(key,len(sel),'matches, worst grayscale MAE:',max(errors),flush=True)
        report[key]={'video':info['sha256'],'frames':sel,'sourceHashesMatched':True,'meanAbsoluteGrayErrorAt320x180':errors}
        assert max(errors)<4,key
    browser.close()
(checks/'encoded.json').write_text(json.dumps(report,indent=2)+'\n')

