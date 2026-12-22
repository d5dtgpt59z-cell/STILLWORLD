from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
sys.path.insert(0,'tests')
from practice import CLOCK
d=Path('../../work/guide')
with sync_playwright() as w:
 b=w.chromium.launch(args=['--disable-audio-output'])
 pg=b.new_page(viewport={'width':960,'height':540})
 pg.on('pageerror',lambda err:print('ERR',err,flush=True))
 pg.add_init_script('('+CLOCK+')()')
 pg.goto((d/'practice-new.html').resolve().as_uri())
 pg.wait_for_function('!!window.practiceState',polling=30)
 def shot(n):pg.screenshot(path=d/(n+'.png'))
 def key(ks):
    for k in ks:pg.keyboard.press(k if k!='t' else 'Tab')
 def wait(n=1):pg.evaluate('stepPractice('+str(n)+')')
 def state():return pg.evaluate('practiceState()')
 def next_turn():pg.evaluate("""()=>{for(let i=0;i<400;i++){stepPractice();if(['command','win','loss'].includes(practiceState().state))break}}""")
 wait(4);shot('first');key('b')
 for i in range(6):
    first=state()['guide']['move']
    for j in range(3):
       wait(13);v=state()['guide'];print(v,flush=True)
       shot(v['move']);key('s')
       if state()['guide']['move']==first:break
    key('d')
 key('b')
 for i in range(3):
    key('e');next_turn();shot('decision'+str(i))
 key(']');shot('mine');key('e');shot('target');key('d');shot('tin');key('h');shot('help')
 key('h]');shot('veilcap')
 key(']');shot('pallbear')
 key(']');shot('glass')
 b.close()
