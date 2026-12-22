from lantern import *
from types import SimpleNamespace
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':960,'height':540})
 p.add_init_script(CLOCK)
 p.goto(Path('index.html').resolve().as_uri())
 p.wait_for_function("window.sliceReady",polling=60)
 t=Lantern(p, SimpleNamespace(paced=False,alternate=False),None)
 def snap():
    print(t.mode,t.stage,t.d.get('room'),t.d.get('x'),t.d.get('y'),(t.s.get('line') or '')[:20],t.s.get('book'),t.d.get('command'))
 t.wait(3)
 t.tap('Digit2',18);snap();t.dialogue();snap()
 t.press('h','r');t.wait(18)
 t.tap('Digit7',18);snap();t.dialogue();snap()
 t.use('kitBoat',(813,697)); t.use('kit');snap(); t.tap('x');snap()
 t.use('supper'); t.use('out',(835,675)); t.use('horn',(828,544)); t.use('lock');snap()
 t.go((822,664),'voyageWild8');snap(); t.tap('b');snap(); t.press('b','e');snap()
 print(t.d)
 t.press('t','Digit1');snap()
 if t.mode=='target':t.tap()
 snap()
 t.wait(4);print(t.d)
 b.close()
