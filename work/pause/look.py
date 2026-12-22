import sys
from pathlib import Path
sys.path.insert(0,str(Path('tests').resolve()))
from run import CLOCK, sync_playwright
out=Path('../../work/pause/look')
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--disable-audio-output'])
 p=b.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e: print('ERR',e))
 p.add_init_script(CLOCK)
 p.goto(Path('index.html').resolve().as_uri())
 p.wait_for_function('window.sliceReady',polling=120)
 def wait(n=12):return p.evaluate('n=>window.__walkSlice([n,[],false])[1]',n)
 def act(key,n=12):
    p.keyboard.press(key)
    return wait(n)
 def shot(name):
    p.screenshot(path=out/(name+'.png'))
    print(name)
 wait()
 act('h');shot('title')
 act('h');act('Digit2',17)
 for i in range(40):
    s=wait(2)
    if s['mode']!='dialogue':break
    act('e',2)
 print(s['stage'],s['mode'])
 s=act('h')
 print(s['pause'])
 for i in range(len(s['pause']['items'])):
    curr=wait()['pause']['selected']
    shot(curr)
    if curr in ['controls','settings','notes','map','title']:
        act('e');shot(curr+'-page');act('x')
    act('s')
 act('r',20)
 act('e',78)
 act('h');shot('film')
 b.close()

