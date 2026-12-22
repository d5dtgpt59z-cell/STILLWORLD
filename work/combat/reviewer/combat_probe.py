from pathlib import Path
import json,base64,sys
from playwright.sync_api import sync_playwright
scratch=Path(__file__).parent.resolve()
source=Path('outputs/STILLWORLD-Battle-System.html').resolve()
prefix=sys.argv[1] if len(sys.argv)>1 else 'one'
out=scratch/prefix
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 p=browser.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e:print('Error',e))
 p.add_init_script('''let queue=[],nextT=0;window.requestAnimationFrame=fn=>queue.push(fn);window.reviewStep=frames=>{for(let i=0;i<frames;i++){let f=queue;queue=[];for(let x of f)x(nextT);nextT+=1000/60};return window.combatState()};''')
 def step(n=1): return p.evaluate('n=>window.reviewStep(n)',n)
 def start():
  p.goto(source.as_uri());p.wait_for_function('window.combatReady === true',polling=30,timeout=3000);step(2)
 snames=set()
 def snap(name):
  s=step(0)
  if name not in snames:
   snames.add(name)
   print(name,round(s['time'],2),s['state'],s['party'],s['enemies'],s['intent'],s['action'],s['actor'],s['command'],s['foe'],round(s['field']['x']),round(s['field']['y']))
   (out/(name+'.png')).write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL().split(',')[1]")))
 def move(keys,n):
  for k in keys.split(): p.keyboard.down(k)
  q=step(n)
  for k in keys.split(): p.keyboard.up(k)
  return q
 def tap(k='KeyE',n=1): p.keyboard.press(k);return step(n)
 def play(prefix,skills=True,bat=True):
  s=step(0)
  for j in range(1400):
   s=step(6)
   if s['state']=='command':
    i=s['actor'];c=s['commands'];d=s['disabled']
    snap(f'{prefix}-hero{i}-{s["intent"]}-{s["phase"]}')
    if s['party'].count(0):snap(prefix+'-down')
    choose=1
    if skills:
     if min(s['party'])<60 and not d[3]: choose=4
     elif i==1 and not d[1]:choose=2
     elif i==0 and s['id']=='mine' and s['enemies'][1]==0 and not d[2]: choose=3
     elif i!=0 and s['intent']=='toll' and not d[2]:choose=3
     elif s['id']=='bridge' and i!=1 and not d[1]:choose=2
    s=tap('Digit'+str(choose),0)
    if s['state']=='target':
     if s['foe']==0 and bat:s=tap('KeyD',0)
     snap(prefix+'-target-'+str(choose))
     s=tap('KeyE',0)
    if s['state']!='action': print('FAILED CHOICE',s);return
   elif s['state']=='action':
    k=s['action'];t=s['actionTime'];i=s['actionActor']
    if .17<t<.28: snap(prefix+'-'+k+str(i)+'-wind')
    if .49<t<.63: snap(prefix+'-'+k+str(i)+'-hit')
    if .67<t<.8: snap(prefix+'-'+k+str(i)+'-post')
    if 1.11<t<1.25: snap(prefix+'-'+k+str(i)+'-late')
   elif s['state'] in ('win','loss'):
    snap(prefix+'-resolved');step(90);snap(prefix+'-'+s['state']);return
   elif s['state']=='charging':snap(prefix+'-charge-'+s['intent'])
  print('TIMED OUT',s)
 start()
 for a,b in [(470,242),(785,390),(871,288),(563,262)]:
  p.mouse.click(a,b);s=step(10)
  assert (s['field']['x'],s['field']['y'],s['state'])==(475,461,'field')
 for k in ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp']:
  s=move(k,15)
  assert (s['field']['x'],s['field']['y'],s['state'])==(475,461,'field')
 print('Mouse clicks and arrows inert')
 tap('KeyH');snap('guide');tap('KeyH')
 move('KeyW',66);snap('bridge-alert')
 move('KeyW',46);snap('bridge-contact')
 step(45);snap('bridge-battle')
 p.mouse.click(332,410);s=step(44);assert s['state']=='command' and s['commands']==0
 tap('KeyH');snap('guide-battle');tap('KeyH')
 play('boss')
 tap();snap('bridge-cleared')
 move('KeyW',125);snap('bridge-next')
 start();tap('KeyQ');snap('mine-field')
 move('KeyD',85);move('KeyW',29);snap('mine-alert')
 move('KeyW',31);step(65);snap('mine-menu')
 tap('KeyH');snap('mine-guide');tap('KeyH')
 play('mine')
 tap();snap('mine-clear')
 start();tap('KeyH');tap();play('mistake',False)
 start();tap('KeyQ');tap('KeyH');tap();play('mistake2',False,False)
 start();tap('KeyH');tap();tap('KeyT');tap('Digit1');step(95);snap('active')
 step(330);snap('active-phase');step(57);snap('active-group');tap('Tab');snap('active-tab')
 step(4300);snap('active-loss')
 start();move('KeyA',39);move('KeyW',250);snap('escape-bridge')
 start();tap('KeyQ');move('KeyA',73);move('KeyW',165);move('KeyD',73);snap('rock');move('KeyW',45);snap('escape-mine')
 browser.close()
