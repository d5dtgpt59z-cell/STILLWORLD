from pathlib import Path
from playwright.sync_api import sync_playwright
build = Path('../outputs/STILLWORLD.html').resolve()
out=Path(__file__).resolve().parent/'captures'
out.mkdir(exist_ok=True)
with sync_playwright() as p:
 for engine in [p.firefox]:
  b=engine.launch(headless=True)
  err=[]; requests=[]
  try:
   g=b.new_page(viewport={'width':1440,'height':900},offline=(engine.name!='webkit'))
   g.on('pageerror',lambda ex:err.append(str(ex)))
   g.on('request',lambda req:requests.append(req.url[:40]) if req.url.startswith(('http:','https:')) else None)
   g.add_init_script("""const WebAudio=window.AudioContext;
   if(WebAudio)window.AudioContext=function(){window.testAudio=new WebAudio();return window.testAudio};""")
   g.on('console',lambda msg:print(msg.type,msg.text[:170]))
   g.goto(build.as_uri())
   g.evaluate("""() => { document.addEventListener('fullscreenerror', e=>console.log('error')); document.addEventListener('fullscreenchange',e=>console.log('changed '+performance.now()));}""")
   g.set_default_timeout(4500)
   g.wait_for_selector('[data-scene]')
   def shot(key):
    if engine.name=='chromium':g.screenshot(path=out/(key+'.png'))
   def scene(key):
    actual=g.locator('main').get_attribute('data-scene')
    assert actual==key,(key,actual)
   def key(k,state):
    g.keyboard.press(k); scene(state)
   def click(x,y,state):
    r=g.locator('canvas').bounding_box()
    g.mouse.click(r['x']+x*r['width']/768,r['y']+y*r['height']/432)
    scene(state)
   scene('ridge')
   assert g.locator('#issue').count()==0
   g.wait_for_timeout(150)
   shot('opening')
   key('/','ridge')
   assert g.locator('main').get_attribute('data-controls')=='open'
   shot('controls')
   key('Escape','ridge')
   key('h','ridge')
   assert 'hidden' in g.locator('#live').text_content()
   key('h','ridge')
   key('m','ridge')
   assert g.locator('#sound').get_attribute('aria-label')=='Unmute'
   key('m','ridge')
   g.wait_for_function("window.testAudio && testAudio.state==='running'")
   g.bring_to_front();print("hasFocus",g.evaluate("document.hasFocus()"))
   if g.evaluate("document.fullscreenEnabled"):
    key('f','ridge');g.wait_for_timeout(650)
    isFull=g.evaluate('!!document.fullscreenElement')
    print('  full screen',engine.name, isFull)
    if not isFull:
     print(g.evaluate("document.querySelector('#expand').hidden"))
     g.wait_for_timeout(1400)
     key('f','ridge')
     g.wait_for_timeout(650)
     print('second try',g.evaluate('!!document.fullscreenElement'))
     if g.evaluate('!!document.fullscreenElement'):key('f','ridge')
    if isFull:
     key('f','ridge');g.wait_for_timeout(200);assert not g.evaluate('!!document.fullscreenElement')
   key('Enter','race')
   key('Backspace','ridge')
   click(555,319,'race')
   key('Space','listen')
   key('Enter','gone')
   key('e','stranger')
   key('ArrowRight','reply')
   key('Enter','sable')
   key('Space','paper')
   key('Enter','map')
   key('ArrowRight','map')
   assert 'The bridge' in g.locator('#live').text_content()
   key('Enter','bridge'); shot('bridge')
   key('Space','map')
   click(445,170,'clock'); shot('clock')
   click(612,370,'map')
   click(498,398,'map'); assert 'The bridge' in g.locator('#live').text_content()
   click(272,398,'map'); assert 'The blue door' in g.locator('#live').text_content()
   click(570,293,'home');key('Enter','watch')
   key('Enter','ink');key('Enter','ink')
   key('Enter','impossible');key('Enter','last');key('Enter','name');key('Enter','end')
   key('Enter','ridge')
   for w,h in [(1024,768),(1920,1080),(1440,900),(2560,1080),(960,540)]:
    g.set_viewport_size({'width':w,'height':h})
    g.wait_for_timeout(90)
    r=g.locator('#view').bounding_box()
    assert abs(r['width']/r['height']-16/9)<.004 and r['x']>=-.5 and r['y']>=-.5 and r['width']<=w and r['height']<=h, (w,h,r)
    assert g.evaluate("document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight")
   g.emulate_media(reduced_motion='reduce')
   for name in 'race listen gone stranger reply sable paper map'.split():
    key('Enter',name)
   click(289,239,'bridge');click(270,251,'map')
   key('Enter','home');key('Enter','watch');key('Enter','ink');key('Enter','impossible')
   key('r','ridge')
   assert not err and not requests,(err,requests)
   print(engine.name,'OK · offline, both input paths, controls, audio, map, replay, reset, reduced motion and 5 desktop sizes')
  except Exception as ex:
   print(engine.name,err,requests)
   raise
  finally: b.close()
