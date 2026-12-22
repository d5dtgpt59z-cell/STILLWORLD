import sys,subprocess,json,types,itertools
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,'tests')
from crossing import Crossing
node=subprocess.Popen(['node',str(Path(__file__).with_suffix('.cjs'))],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
class Test(Crossing):
  def update(self,arg):
    node.stdin.write(json.dumps(arg)+'\n');node.stdin.flush();self.s=json.loads(node.stdout.readline())
  def enter(self,room,*xy):
    self.keys=set()
    self.update(['in',self.chapter,room,*xy])
  def input(self,action,key):
    code='Key'+key.upper() if len(key)==1 else key
    if action=='down':self.keys.add(code)
    else:self.keys.discard(code)
  def wait(self,ticks=1,stop=()):
    self.update([ticks,list(self.keys)])
  def check_reply(self,*args):pass
  def tap(self,*args):self.s['tab']=1
  def shot(self,name):pass
  def fight(self,q):
    if not self.opts.alternate:self.go(q)
  def formation(self):pass
  def shop(self,q):self.go(q)
  def use(self,q,*via):
    self.go(*via,q)
    nxt={
      'store':['store'],'dock':['dock'],'bell':['wreck'],'up':['dock',839,414],
      'pier':['quay',1368,352],'paper':['paper'],'stairs':['walk'],'hall':['hall'],
      'arch':['walk',833,259],'return':['city',1407,475],'kitBoat':['kitBoat'],
      'lock':['bridge'],'north':['engine'],'wind':['lane'],'home':['home'],
      'street':['lane',896,424],'tower':['red']
    }
    nxt['out']={5:['quay',533,357],6:['city',326,528],7:['pier',465,648]}[self.chapter]
    if q in nxt:self.enter(*nxt[q])
  def solve(self,q,*args,**kw):self.use(q)
for ch,alt,extras,pace in itertools.product([5,6,7],[False,True],[False,True],[0,160]):
  t=Test(None,types.SimpleNamespace(chapter=ch,alternate=alt,all=extras,paced=pace),None)
  t.enter({5:'quay',6:'city',7:'pier'}[ch])
  try:getattr(t,{5:'quay',6:'city',7:'spire'}[ch])()
  except Exception as err: print('FAIL',ch,alt,extras,pace,str(err)[:175])
node.stdin.close();node.wait()
