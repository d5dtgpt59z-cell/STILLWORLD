from pathlib import Path
import sys,shutil
sys.path.insert(0,str(Path.cwd()/'tests'))
from run import CLOCK
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
src=w/'compatibility.html'
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for ch in (1,8,15,16):
  p=b.new_page()
  p.add_init_script(CLOCK)
  def load(path):
   shutil.copyfile(path,src)
   p.goto(src.as_uri());p.wait_for_function('!!window.sliceReady',polling=50)
   return wait(45)
  def wait(t=3):return p.evaluate('__walkSlice([%d,[],false])[1]'%t)
  def tap(k='e'):p.keyboard.press(k);return wait()
  load(w/'backup/STILLWORLD-First-Light.html')
  if ch>1:
   tap('c')
   if ch>8:tap('d')
   for i in range((ch-1)%8):tap('s')
  tap();s=wait(28)
  if ch==1:tap('x');s=wait(8)
  print('Old',s['stage'],s['mode'],s['slot'],flush=True)
  new=load(w/'candidate.html')
  assert new['titleMenu']['selected']=='Continue',new['titleMenu']
  tap();n=wait(25)
  print('New',n['stage'],n['mode'],n['slot'],flush=True)
  for a in ['stage','growth','slot','flags']:assert n[a]==s[a],a
  assert n['mode']!='childhood'
  p.close()
src.unlink()
