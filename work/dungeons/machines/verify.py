import sys, json, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
D=Path(__file__).resolve().parent
root=Path.cwd()
prelude="""<!doctype html><meta charset='utf-8'><style>*{margin:0}canvas{display:block}</style><canvas id='view' width=960 height=540></canvas>"""
sources=['type.js','combat/menu-ink.js','pause/lettering.js','dungeons/mechanisms.js']
(D/'test.html').write_text(prelude+''.join('<script src="'+(root/p).resolve().as_uri()+'"></script>' for p in sources))
js="""async ({dir,reduced})=>{
 await PauseLettering.loaded
 const load=async p=>{const i=new Image();i.src=dir+'/'+p+'.png';await i.decode();return i};
 const im={pauseInk:await load('pauseInk'),pipField:await load('pipField')},c=document.querySelector('canvas').getContext('2d');
 window.select=async chapter=>{
  const plate=await load('deep'+chapter);
  const bg=document.createElement('canvas');bg.width=836;bg.height=470;
  bg.getContext('2d').drawImage(plate,6,5,plate.width/2-14,plate.height/2-10,0,0,836,470)
  window.saved=0;window.wins=0;window.diary={};
  const api={im,c,keys:new Set(),fx(){},live(){},reduced,ok:key=>key==='KeyE'};
  window.restart=()=>{window.dev=DeepMechanism(api,chapter,diary,()=>wins++,()=>saved++,bg);dev.open();dev.draw()};
  window.seq=DeepMechanism.answers[chapter];restart();return seq;
 };
 window.addEventListener('keydown',e=>{dev.key(e.code);dev.tick(.15);dev.draw()});
}"""
results=[]
engines=sys.argv[1:]or['chromium']
with sync_playwright() as pw:
 for engine in engines:
  browser=getattr(pw,engine).launch()
  for reduced in ([False] if len(engines)==1 else [False,True]):
   page=browser.new_page(viewport={'width':960,'height':540})
   err=[];page.on('pageerror',lambda exc:err.append(str(exc)))
   page.goto((D/'test.html').as_uri())
   page.evaluate(js,{'dir':(root/'assets').as_uri(),'reduced':reduced})
   cases=[]
   for ch in range(2,16):
    def shot(stem):
     if engine=='chromium' and not reduced: page.screenshot(path=D/(stem+str(ch)+'.png'))
    seq=page.evaluate('async c=>await select(c)',ch)
    shot('start')
    page.keyboard.press('e')
    assert page.evaluate('dev.state().msg.length>0')
    page.keyboard.press('r')
    for j,k in enumerate(seq[:-1]):
     page.keyboard.press(k.lower())
     if j==1:
      before=page.evaluate('dev.state()')
      page.keyboard.press('x')
      page.evaluate('restart()')
      assert before==page.evaluate('dev.state()')
      page.keyboard.press('q')
      page.keyboard.press(k.lower())
      assert before==page.evaluate('dev.state()')
    assert not err,err
    assert page.evaluate('dev.state().ready'),ch
    shot('solved')
    page.keyboard.press('e')
    assert page.evaluate('!dev.active()&&wins===1')
    cases.append(ch)
   page.close();print(engine,reduced, cases, flush=True)
   results.append(dict(browser=engine,reduced=reduced,cases=cases,errors=err))
  browser.close()
(D/'checks.json').write_text(json.dumps(dict(sha256=hashlib.sha256((root/sources[-1]).read_bytes()).hexdigest(),tests=results),indent=2))
