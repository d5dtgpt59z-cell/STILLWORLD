"""After export, compare each encoded shot boundary and midpoint with the screening room.

Use the same Playwright Chromium build as the export. This compares native PNG
hashes first. H.264 uses chroma subsampling and quantization, so compare the
encoded picture separately by its downsampled luma on a scale of 0 to 255.
"""
import argparse
from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess, json, base64, hashlib
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('--films',type=Path,default=Path('../STILLWORLD-Theater'))
cli.add_argument('--viewer',type=Path,default=Path('../STILLWORLD-Theater.html'))
cli.add_argument('--out',type=Path,required=True)
opts=cli.parse_args()
checks=opts.out
checks.mkdir(exist_ok=True,parents=True)
report={}
def decode(src,select="",data=None):
    return subprocess.check_output(['ffmpeg','-v','error','-i',src,'-vf',select+'scale=320:180:flags=area,format=gray','-fps_mode','passthrough','-pix_fmt','gray','-f','rawvideo','pipe:1'],input=data)
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for p in sorted(opts.films.glob('*.json')):
        info=json.loads(p.read_text())
        if 'checkedFrames' not in info:
            continue
        key=info['id']
        movie=p.with_suffix('.mp4')
        assert hashlib.sha256(movie.read_bytes()).hexdigest()==info['sha256']
        page=browser.new_page()
        page.goto(opts.viewer.resolve().as_uri()+'#'+key)
        current=page.evaluate('window.ready')
        assert current['total']==info['total'] and current['fps']==info['fps'] and current['id']==key
        def frame(f):
            return base64.b64decode(page.evaluate("f=>project.seek(f).canvas.toDataURL('image/png').split(',')[1]",f))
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
if not report:raise ValueError('No film reports found')
(checks/'encoded.json').write_text(json.dumps(report,indent=2)+'\n')

