from pathlib import Path
import sys,json
sys.path.insert(0,str(Path.cwd()/'tests'))
from run import CLOCK
from playwright.sync_api import sync_playwright
w=Path(__file__).parent
out=w/'qa'
src=w/'candidate.html'
def check(p,reduced):
 errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('Error',str(e)[:310],flush=True)))
 p.add_init_script(CLOCK)
 p.goto(src.resolve().as_uri());p.wait_for_function("!!window.sliceReady",polling=50)
 def wait(n=3):
  s=p.evaluate('__walkSlice([%d,[],false])[1]'%n)
  assert not errors,errors
  return s
 def tap(k='e'):p.keyboard.press(k);return wait()
 def shot(k):p.screenshot(path=out/(k+('-reduced' if reduced else '')+'.png'),timeout=5000)
 def go(x):
  q=wait()['detail'];d=x-q['x'];key='d' if d>0 else 'a';p.keyboard.down('Shift');p.keyboard.down(key)
  s=wait(round(abs(d)/15.75));p.keyboard.up(key);p.keyboard.up('Shift');print(x,s['detail']['x'],s['goal'],flush=True)
 def act(f=None):
  s=tap()
  if f and not reduced:
   assert s['film']['id']==f,s['mode'];tap('h');assert wait()['mode']=='paused';tap('h');wait(32);shot(f);s=tap('Space') if f=='home_kettle' else wait(270)
  assert s['line'],s['goal'];tap()
 wait(45)
 btn=p.locator('#skipFilm')
 assert not btn.is_visible()
 if not reduced:
  tap('o');wait(15);assert btn.is_visible();tap('x');assert not btn.is_visible()
 tap();s=wait(25);assert s['film']['id']=='severance';wait(20);shot('war');tap('h');assert wait()['mode']=='paused';assert not btn.is_visible();tap('h');assert btn.is_visible()
 if reduced:tap('Space')
 else:
  box=btn.bounding_box();p.mouse.click(box['x']+12,box['y']+12)
 assert wait()['mode']=='childhood' and not btn.is_visible();shot('begin')
 act('home_kettle');go(490);shot('fenn')
 import base64,subprocess
 proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','20','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','17','-movflags','+faststart',str(w/'Larkwell.mp4')],stdin=subprocess.PIPE)
 def frames(n):
  for i in range(n):
   wait(1)
   proc.stdin.write(base64.b64decode(p.evaluate("document.getElementById('view').toDataURL().split(',')[1]")))
 frames(12);p.keyboard.press('e');frames(44);shot('offer');p.keyboard.press('e')
 p.keyboard.down('d');frames(9);p.keyboard.up('d')
 frames(12);p.keyboard.press('e');frames(34);p.keyboard.press('e')
 p.keyboard.down('d');frames(22);p.keyboard.down('Shift');frames(21);p.keyboard.up('d');p.keyboard.up('Shift');frames(16)
 assert wait()['detail']['won']
 p.keyboard.press('e');frames(29)
 p.keyboard.press('e');p.keyboard.down('d');frames(16);p.keyboard.up('d')
 frames(14);p.keyboard.press('e');frames(34);shot('dad')
 proc.stdin.close();assert proc.wait()==0
with sync_playwright() as pw:
 b=pw.chromium.launch();check(b.new_page(viewport={'width':960,'height':540}),False)
