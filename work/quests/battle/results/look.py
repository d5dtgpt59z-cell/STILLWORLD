from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch(args=['--disable-audio-output'])
 pg=b.new_page(viewport={'width':960,'height':540})
 errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
 pg.add_init_script('let next,t=0;window.requestAnimationFrame=f=>{next=f;return 1};window.stepPractice=(n=1)=>{while(n--)next(t+=60)}')
 pg.goto((d/'mini.html').as_uri())
 pg.wait_for_function("!!window.practiceState",polling=50)
 for name in ['initial','sable','test']:
  pg.screenshot(path=d/f'{name}.png')
  pg.keyboard.press('1')
  pg.evaluate("""()=>{for(let i=0;i<320;i++){stepPractice();if(practiceState().state==='command')break}}""")
 assert not errors,errors;b.close()
