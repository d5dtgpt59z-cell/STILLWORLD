from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
sys.path.insert(0,'tests')
from practice import CLOCK,RUN
d=Path('../../work/next')
with sync_playwright() as w:
 b=w.chromium.launch(args=['--disable-audio-output'])
 pg=b.new_page(viewport={'width':960,'height':540})
 pg.on('pageerror',lambda err:print('ERROR',err,flush=True))
 pg.add_init_script('('+CLOCK+')()')
 pg.goto((d/'practice-candidate.html').resolve().as_uri())
 pg.wait_for_function('!!window.practiceState',polling=30)
 def shot(n):pg.screenshot(path=d/(n+'.png'))
 def key(ks):
    for k in ks: pg.keyboard.press(k if k!='t' else 'Tab')
 def wait(n=1):pg.evaluate('stepPractice('+str(n)+')')
 def state():return pg.evaluate('practiceState()')
 def next_turn():
    pg.evaluate("""()=>{for(let i=0;i<400;i++){if(['command','win','loss'].includes(practiceState().state))break;stepPractice()}}""")
 key('k');shot('panel');key('wed');shot('gear');key('esde');shot('north'); key('tetek');shot('ready')
 for j in range(3):
    print(j,state()['actor'],state()['links'],flush=True)
    key('5');wait(8);shot('duo'+str(j));wait(5);shot('impact'+str(j));next_turn()
 for j in range(36):
    if state()['state']=='win':break
    key('2' if not state()['disabled'][1] else '1');next_turn()
 wait(16);shot('cheering');wait(26);shot('win');print(state()['reward'])
 key('k');shot('after');b.close()
