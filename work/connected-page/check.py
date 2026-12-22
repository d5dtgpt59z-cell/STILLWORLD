from pathlib import Path
import json,sys,time,re
from playwright.sync_api import sync_playwright
live='public' in sys.argv
url='https://builtbymagnus.com/stillworld/' if live else 'http://127.0.0.1:18769/stillworld/'
out=Path('qa')/('public' if live else 'render')
out.mkdir(exist_ok=True)
errors=[]
report={}
def check(flag,reason):
 if not flag: raise AssertionError(reason)
def visit(browser,w,h):
 p=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('response',lambda r:errors.append(str(r.status)+' '+r.url) if r.status>=400 and (not live or 'builtbymagnus.com' in r.url) else None)
 p.goto(url,wait_until='domcontentloaded',timeout=60000)
 p.evaluate('''async()=>{document.querySelectorAll('img').forEach(i=>i.loading="eager");await document.fonts.ready;await Promise.all(Array.from(document.images,i=>i.decode()));}''')
 p.wait_for_timeout(330)
 return p
def shot(p,name):
 p.screenshot(path=out/(name+'.jpg'),quality=93,full_page=True)
def dimensions(p):
 return p.evaluate('''()=>Object.fromEntries(['.prologue','.premise','.premise h2','.premise p','.actions','blockquote','#gameplay','.screen','#travelers','#remark','#door','footer'].map(s=>{let el=document.querySelector(s),r=el.getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height,el.scrollWidth].map(Math.round)]}))''')
def playback(p,selector):
 p.wait_for_function('selector=>{const v=document.querySelector(selector);return v && !v.paused && v.currentTime>0.075}',arg=selector,timeout=18000)
def test(p,name):
 print('testing',name)
 mobile=p.viewport_size['width']<701
 if mobile:
  p.click('#menu');p.click('#links a[href="#story"]')
  check(not p.is_visible('#links'),'mobile menu')
  p.evaluate('window.scrollTo({top:0,behavior:"instant"})')
 check(p.is_visible('#watch'),'trailer button')
 p.click('#sound')
 playback(p,'#music')
 p.click('#watch')
 playback(p,'#cinema video')
 check(p.eval_on_selector('#music','a=>a.paused'),'sound overlap')
 p.keyboard.press('Escape')
 p.wait_for_selector('#cinema',state='hidden')
 playback(p,'#music')
 p.click('#sound')
 p.click('#wire')
 playback(p,'#tap')
 p.wait_for_function("document.querySelector('#reply').textContent.length>0")
 p.click('#roll')
 playback(p,'#picture video:not([hidden])')
 for k in range(3):
  if k: p.wait_for_function('i=>document.querySelectorAll(".stops button")[i].getAttribute("aria-pressed")==="true"',arg=k,timeout=20000)
  playback(p,'#picture video:not([hidden])')
  check(p.eval_on_selector('#picture video:not([hidden])','v=>v.videoWidth===960 && v.videoHeight===540'),'video resolution')
  if k==0:
   p.click('#roll')
   check(p.eval_on_selector('#picture video:not([hidden])','a=>a.paused'),'gameplay pause')
   p.click('#picture')
  if k==2: p.screenshot(path=out/(name+'-ray.jpg'),quality=91)
  p.eval_on_selector('#picture video:not([hidden])','v=>v.currentTime=v.duration-.45')
 p.wait_for_selector('#roll.ended')
 for k in [1,0,2]:
  p.locator('.stops button').nth(k).click()
  playback(p,'#picture video:not([hidden])')
  check('rillport sea ray'.split()[k]+'.mp4' in p.eval_on_selector('#picture video:not([hidden])','v=>v.src'),'segment')
 p.click('#picture')
 quotes=[]
 for k in [4,0,7,6,5,2,1,3]:
  p.locator('.names button').nth(k).click()
  quotes.append(p.inner_text('#remark'))
 check(len(set(quotes))==8,'party quotes')
 p.click('#knocker')
 p.wait_for_timeout(85)
 check(p.eval_on_selector('#knocker span','el=>el.getAnimations().length')==1,'mail flap')
 p.click('#imprint')
 p.click('#motion')
 check(p.eval_on_selector('html','el=>el.classList.contains("quiet")'),'reduced motion')
 p.keyboard.press('Escape')
 if mobile:
  p.click('#copy')
  p.wait_for_function("document.querySelector('#copy-status').textContent.length>0",timeout=6000)
 else:
  check(p.eval_on_selector('.desktop.plate','a=>a.href').endswith('/stillworld/STILLWORLD-First-Light.html'),'play link')
  check(p.eval_on_selector('[download]','a=>a.href').endswith('/stillworld/STILLWORLD-First-Light.zip'),'download')
 report[name+'-interactions']='passed'
 print(name,'OK',flush=True)
with sync_playwright() as d:
 for engine in ['chromium','webkit']:
  b=getattr(d,engine).launch()
  if engine=='chromium':
   for w,h in [(1450,980),(390,844),(1280,720),(725,900),(320,690),(701,800),(768,1024),(1440,900)]:
    p=visit(b,w,h)
    print(w,dimensions(p)['.actions'],dimensions(p)['blockquote'],flush=True)
    report[w]=dimensions(p)
    shot(p,str(w))
    if w in [1450,390,1280]: p.screenshot(path=out/(str(w)+'-top.jpg'),quality=93)
    check(p.evaluate('document.documentElement.scrollWidth<=innerWidth'),'overflow')
    p.close()
  if 'quick' not in sys.argv:
   w,h=(1366,850) if engine=='chromium' else (390,844)
   p=visit(b,w,h)
   test(p,engine)
   p.close()
  b.close()
report['errors']=errors
print(errors)
(out/'report.json').write_text(json.dumps(report,indent=2))
check(not errors,'browser errors')
