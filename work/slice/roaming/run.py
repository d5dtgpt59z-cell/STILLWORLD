from pathlib import Path
from playwright.sync_api import sync_playwright
path=Path(__file__).parent.resolve()
def play(br):
 b=br.launch();p=b.new_page(viewport={'width':960,'height':540})
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto((path/'probe.html').as_uri());p.wait_for_function('window.ready')
 key=p.keyboard.press
 def picture(tag):
  if br.name=='chromium':p.screenshot(path=path/(tag+'.png'))
 def tick(n=0,stop=False):
  return p.evaluate('([n,stop])=>tick(n,stop)',[n,stop])
 def begin(id):
  return p.evaluate('id=>begin(id)', id)
 for id in ['parasol','coffin','ray']:
  s=begin(id);assert s['state']=='command';picture(id+'-open')
  acts=0
  for j in range(250):
   if s['state']=='command':key('Digit1')
   if s['state']=='win':break
   if s['actionActor']==-1:
    if .27<s['actionTime']<.33:picture(id+'-'+s['action']+'-prep')
    if .54<s['actionTime']<.58:picture(id+'-'+s['action']+'-act')
    if .64<s['actionTime']<.69:picture(id+'-'+s['action']+'-hit')
   s=tick(1)
  while s['state']!='win':
   if s['state']=='command':key('Digit1')
   s=tick(220,True)
   assert s['state']!='loss'
  tick(35);picture(id+'-win')
  print(br.name,id,'attacks',s['commands'],s['party'],flush=True)
  key('KeyE');s=tick()
  assert s['state']=='exit' and s['saved']==[] and s['done']==[{'won':True}]
  s=begin(id)
  for k in range(20):
   s=tick(400,True)
   if s['state']=='win':break
   assert s['state']=='command'
   key('Digit2' if not s['disabled'][1] else 'Digit1')
  print(br.name,id,'skills',s['commands'],s['party'],flush=True)
  assert s['state']=='win'
  begin(id);key('KeyT');key('Digit1');s=tick(4000);assert s['state']=='loss';picture(id+'-loss')
  key('KeyE');assert tick()['state']=='command';key('Digit1');assert tick(4000)['state']=='loss'
  key('KeyQ');s=tick()
  assert s['state']=='exit' and s['saved']==[] and s['done']==[{'won':False}]
  key('KeyT')
 assert not errors,errors
 b.close()
with sync_playwright() as pw:
 for br in [pw.chromium,pw.webkit,pw.firefox]: play(br)
