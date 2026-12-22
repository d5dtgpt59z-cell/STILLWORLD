from pathlib import Path
import sys, json, importlib.util
from types import SimpleNamespace
from playwright.sync_api import sync_playwright
root=Path('outputs/STILLWORLD-First-Light').resolve()
save=Path('work/slice/review').resolve()
sys.dont_write_bytecode=True
spec=importlib.util.spec_from_file_location('chapter',root/'tests'/'run.py')
run=importlib.util.module_from_spec(spec);spec.loader.exec_module(run)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page(viewport={'width':1440,'height':900})
 page.add_init_script(run.CLOCK)
 err=[]
 page.on('pageerror', lambda e:err.append(str(e)))
 def load():
  page.goto((root/'index.html').as_uri())
  page.wait_for_function('!!window.sliceReady',polling=25)
  w=run.Walk(page,SimpleNamespace(alternate=True,bypass=True,wild=False),save)
  w.wait(4)
  return w
 w=load();w.shot('title');w.tap('j');w.shot('title-notes');w.tap('h');w.tap('e',15)
 assert w.stage=='ridge'
 for _ in range(60):
  if w.d.get('id')=='end':
   w.wait(40);w.shot('ridge-sign')
  if w.d.get('id')=='map': w.shot('ridge-map')
  if w.stage!='ridge' or w.s['transition']: break
  w.tap()
 w.road('coast')
 w.enter('bay');w.wait(62);w.shot('arrival')
 w.dialogue();w.walk('w49 a44')
 w.tap('e',44);w.shot('pip-full')
 w.dialogue()
 w.tap('j');w.shot('notes')
 w.tap('h');w.tap('Equal',10);w.shot('pip-close');w.tap('h');w.tap('r',15)
 assert w.stage=='title'
 w=load();w.shot('continue')
 w.tap('s');w.tap('e',4);w.shot('new');w.tap();w.tap('w');w.tap('e',20)
 print('Restored',w.stage,w.mode,w.s['flags'],w.d['near'],w.s['zoom'])
 assert w.stage=='bay' and w.mode=='town' and w.s['flags']['pip'] and w.s['zoom']==2
 w.tap('Minus',12);w.shot('restored')
 w.walk('d60 w10 d104');w.use('ferry')
 w.walk('a59 s27');w.use('boats')
 w.walk('w27 a63 s9 a46');w.use('pip')
 w.walk('a29');w.use('lighthouse')
 w.enter('tide');w.walk('w21');w.use('book');w.tap('a',5);w.tap('h');w.shot('paused-choosing')
 w.tap('h');w.tap('x');w.tap('e');print('Reopened dial',w.mode,w.d['ticks'])
 for _ in range(7): w.tap('a')
 w.tap('e',55);print('After 7',w.mode,w.d['ticks'])
 if w.mode=='dial':w.tap('d');w.tap('e',40)
 w.shot('dial-solved')
 w=load();w.tap('e',25);print('Tide restored',w.stage,w.mode,w.d['solved'],w.d['near'])
 w.shot('tide-restored')
 assert not err,err
