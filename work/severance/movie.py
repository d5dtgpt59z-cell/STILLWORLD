import pathlib,subprocess as sp,json,base64
from playwright.sync_api import sync_playwright
w=pathlib.Path(__file__).resolve().parent
page=w/'preview.html'
page.write_text((w/'candidate.html').read_text().replace('window.sliceReady=true','window.review=im;window.sliceReady=true'))
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e:print(e,flush=True))
 p.goto(page.as_uri());p.wait_for_function('!!window.sliceReady')
 print(p.evaluate('Object.keys(Reels).length'),flush=True)
 p.keyboard.press('e');p.wait_for_function("sliceState().film?.id==='severance'");p.wait_for_timeout(1800);print(p.evaluate('sliceState().film'),flush=True)
 p.keyboard.press('h');p.wait_for_timeout(300)
 n=p.evaluate("()=>{window.filmStage=StillTheater.create(Reels.severance,review);return filmStage.frames}")
 f=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-i',str(w/'qa/opening.mp3'),'-vf','scale=1280:720:flags=neighbor','-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',str(w/'War-of-Severance.mp4')],stdin=sp.PIPE)
 for start in range(0,n,16):
  batch=p.evaluate('''([start,n])=>Array.from({length:n},(_,i)=>filmStage.render(start+i).canvas.toDataURL('image/jpeg',.96).split(',')[1])''',[start,min(16,n-start)])
  for v in batch:f.stdin.write(base64.b64decode(v))
 f.stdin.close();print(n,f.wait())
page.unlink()
