from playwright.sync_api import sync_playwright
from pathlib import Path
import time
with sync_playwright() as w:
 b=w.chromium.launch(args=['--disable-audio-output'])
 p=b.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e:print('ERR',e,flush=True))
 p.goto(Path('../../outputs/STILLWORLD-Battle-Practice.html').resolve().as_uri())
 p.wait_for_timeout(1000)
 def shot(name):
  p.screenshot(path=name+'.png')
 shot('first')
 while True:
  try:line=input('go\n')
  except Exception:break
  for token in line.split():
   if token.startswith('+'):p.wait_for_timeout(int(token[1:]))
   elif token.startswith('!'):shot(token[1:])
   else:p.keyboard.press(token)
