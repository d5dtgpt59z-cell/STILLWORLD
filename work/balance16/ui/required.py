from pathlib import Path
import sys,json
sys.path.insert(0, str(Path.cwd()/'tests'))
from run import Walk,CLOCK,sync_playwright
from handoff import JOURNAL
from types import SimpleNamespace
out=Path('../../work/balance16/ui/required')
out.mkdir(exist_ok=True)
class Required(Walk):
 def check(self, condition, message):
    if not condition:raise AssertionError((message,self.stage,self.mode,self.s.get('goal'),self.d.get('field'),self.d.get('party'),self.d.get('enemies')))
 def battle(self,name):
    self.enter(name)
    self.dialogue()
    self.check(self.mode=='field','Field access')
    self.wait(10)
    self.shot(name+'-before')
    bridge=name=='bridge'
    self.walk('a13 w80' if bridge else 'a33 w53 d33 w14')
    self.wait(20)
    self.check(self.mode=='command' and self.stage==name,'Old shortcut allowed')
    print(name,'mandatory old path',flush=True)
    self.shot(name+'-required')
    if bridge:
       self.tap('t')
       self.tap('Digit1')
       if self.mode=='target':self.tap()
       self.wait(2800,['loss'])
       self.check(self.mode=='loss','Could not lose')
       self.wait(30)
       self.shot(name+'-loss')
       self.tap('t')
       self.tap('q')
       self.check(self.mode=='field' and not self.d['field']['cleared'],'Losing cleared the bridge')
       self.tap('e',20)
       self.check(self.mode=='command','E challenge from field')
       print('No victory on loss. E challenge OK',flush=True)
    else:
       self.page.reload();self.page.wait_for_function('!!window.sliceReady',polling=50)
       self.wait(2)
       self.tap('e',22)
       self.check(self.mode=='field' and not self.d['field']['cleared'],'Lift incorrectly flagged')
       self.tap('e',20)
       self.check(self.mode=='command','E challenge at lift')
       print('E challenge at lift and reload OK',flush=True)
    for step in range(60):
        if self.mode=='win':break
        self.check(self.mode=='command','Ready hero')
        d=self.d
        if not bridge and step<3: cmd=2 if d['actor']==1 else 1
        elif d['intent']=='toll' and d['actor']!=0 and not d['disabled'][2]:cmd=3
        else:cmd=1 if d['disabled'][1] else 2
        self.tap('Digit'+str(cmd))
        if self.mode=='target':
            if not bridge and step<3 and self.d.get('foe')!=1:self.tap('d')
            self.tap()
        self.wait(400,['command','win','loss'])
    self.check(self.mode=='win','Win')
    self.wait(32)
    self.shot(name+'-won')
    self.check(self.s['flags'][name+'Won'],'Victory flag')
    xp=self.s['growth']['xp']
    self.page.reload()
    self.page.wait_for_function('!!window.sliceReady',polling=50)
    self.wait(2)
    self.tap('e',22)
    self.check(self.mode=='field' and self.stage==name and self.d['field']['cleared'],'Victory reload')
    self.check(xp==self.s['growth']['xp'],'Reward repeated')
    self.shot(name+'-clear')
    self.walk('w35' if bridge else 'w28 a25 w11')
    self.battles[name]={'xp':xp,'required':True,'restore':True}
opts=SimpleNamespace(bypass=True,alternate=False,wild=False,paced=None)
with sync_playwright() as pw:
  browser=pw.chromium.launch(args=['--disable-audio-output'])
  page=browser.new_page(viewport={'width':960,'height':540})
  page.on('pageerror',lambda e:print('pageerror',e,flush=True))
  page.add_init_script(CLOCK)
  page.goto((Path.cwd()/'index.html').as_uri());page.wait_for_function('!!window.sliceReady',polling=50)
  g=Required(page,opts,out)
  try:
    g.play()
    print(g.battles)
    (out/'report.json').write_text(json.dumps(g.battles,indent=2))
  except Exception:
    page.screenshot(path=out/'failure.png')
    raise
  finally:browser.close()
