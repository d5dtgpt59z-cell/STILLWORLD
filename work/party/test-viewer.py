from pathlib import Path
import struct, sys
from playwright.sync_api import sync_playwright
source=Path(sys.argv[1]) if len(sys.argv)>1 else Path('STILLWORLD-Cast.html')
with sync_playwright() as p:
 for engine,w,h in [(p.chromium,1440,900),(p.webkit,1280,720),(p.firefox,1920,1080)]:
  browser=engine.launch()
  page=browser.new_page(viewport={'width':w,'height':h},offline=engine.name=='chromium')
  errors=[]
  page.on("pageerror",lambda e:errors.append(str(e)))
  page.on('request',lambda req: errors.append(req.url[:60]) if req.url.startswith('http') else None)
  page.route('http*://**',lambda route:route.abort())
  page.goto(source.resolve().as_uri())
  page.set_default_timeout(4000)
  page.wait_for_selector('body[data-ready=true]')
  def click(s):page.locator(s).click()
  def key(s):page.keyboard.press(s)
  def pose():return page.locator('#mainCel canvas').get_attribute('data-cel')
  def assertBounds():
   x=page.evaluate('''()=>[...document.querySelectorAll('footer button, .tile, nav button, #identity, .celCaption, #swatches, #bio, #thumbs')].filter(b=>{const r=b.getBoundingClientRect();return r.width && (r.left < -1||r.right>innerWidth+1 ||r.top<0||r.bottom>innerHeight+1 ||(b.closest('#inspect') && r.bottom>document.querySelector('footer').getBoundingClientRect().top))}).map(b=>b.innerText)''')
   assert not x,x
  assert page.locator('#gallery button').count()==8
  assertBounds()
  click('#playbar button:nth-child(4)')
  assert page.locator('.tile canvas[data-cel=fear]').count()==8
  click('#gallery button:nth-child(4)')
  assert pose()=='fear'
  click('#thumbs button:nth-child(2)')
  assert pose()=='joy'
  click('#swatches button:last-child')
  assert len(page.locator('#color').inner_text())==7
  for sel,dim in [('#save',(320,320)),('#sheet',(960,640))]:
   with page.expect_download() as dl:click(sel)
   d=dl.value
   assert d.failure()==None
   data=d.path().read_bytes()
   assert struct.unpack('>II',data[16:24])==dim
   if sel=='#sheet':assert data==Path('source/actors/pip/portrait.png').read_bytes()
   d.delete()
  click('#actual')
  assert page.locator('#mainCel canvas').evaluate('x=>x.style.width')=='320px'
  click('#actual')
  for tab,count in enumerate([6,3,12,8]):
   click('nav button:nth-child(%d)'%(tab+1))
   if tab>=2:key('Space')
   for i in range(1,9):
    key(str(i));assertBounds()
    assert page.locator('#thumbs button').count()==count
    assert page.locator('#swatches button').count()==16
    assert page.evaluate('''()=>[...document.querySelectorAll('#thumbs canvas')].every(c=>{const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return data.includes(255)})''')
    page.evaluate("()=>[...document.querySelectorAll('#thumbs button')].forEach((b,i)=>{b.click();if(b.querySelector('canvas').dataset.cel!==document.querySelector('#mainCel canvas').dataset.cel)throw Error('Frame mismatch')})")
   if tab==2:
    key('a')
    page.wait_for_selector('#mainCel canvas[data-cel=west-step-b]')
    key('Space')
    f=pose();page.wait_for_timeout(250);assert f==pose()
   if tab==3:
    for clip,cel in [('skill','signature'),('guard','guard'),('hit','recoil'),('fall','down'),('win','victory')]:
     click('[data-clip='+clip+']')
     page.wait_for_selector('#mainCel canvas[data-cel='+cel+']')
     key('Space')
     assert pose()==cel
   key('Escape')
   assert page.locator('.tile').count()==8;assertBounds()
   key('3')
  key('Escape');key('ArrowRight')
  assert page.locator('#gallery canvas[data-cel=neutral]').count()==8
  key('1');key('ArrowLeft');assert pose()=='surprise'
  key('ArrowUp');assert page.locator('#identity canvas').get_attribute('aria-label')=='Hush'
  click('#logo');assert page.locator('.tile').first.is_visible()
  assert not errors,errors
  print(engine.name,w,h,'PASS',flush=True)
  browser.close()
