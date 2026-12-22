import os,sys,json,shutil
from playwright.sync_api import sync_playwright
from pathlib import Path
base=Path(__file__).resolve().parents[2]
actual=base/'outputs/STILLWORLD-Towns'
folder=base/'work/towns/gallery_check'
(folder/'screens').mkdir(parents=True,exist_ok=True)
shutil.copyfile(actual/'index.html',folder/'index.html')
atlas=[row for row in json.loads((base/'work/atlas/places.json').read_text()) if row[-1]=='open']
rooms=['mine','rail','grove','bridge','heart']
counter=0
for k,row in enumerate(atlas):
 for i,era in enumerate(['before','after']):
  name=row[0].lower().replace(' ','-')+'-'+era+'.png'
  link=folder/'screens'/name
  if link.is_symlink():
   link.unlink()
  src=actual/'screens'/name
  if not src.exists():
   src=base/f'work/atlas/room-{rooms[(k+i)%5]}.png'
  else:
   counter+=1
  link.symlink_to(src)
print('Testing with',counter,'real scenes and',20-counter,'stand-in paths')
with sync_playwright() as p:
 b=getattr(p,sys.argv[1] if len(sys.argv)>1 else 'chromium').launch()
 pg=b.new_page(viewport={'width':1440,'height':900})
 errors=[]
 pg.on('pageerror',lambda error:errors.append(str(error)))
 pg.on('requestfailed',lambda req:errors.append('failed '+req.url))
 pg.goto((folder/'index.html').as_uri())
 pg.wait_for_selector('#beforeArt')
 pg.wait_for_function('document.images.length===12 && [...document.images].every(i=>i.naturalWidth>0)')
 print('hash',pg.url, 'first',pg.locator('h1').inner_text())
 def shot(name):
  if len(sys.argv)<3: pg.screenshot(path=str(folder/(name+'.jpg')),quality=78)
 shot('start')
 pg.keyboard.press('Space')
 assert pg.locator('a.native:visible').count()==1
 assert pg.locator('a.native:visible').get_attribute('href')=='screens/cinderwick-after.png'
 pg.keyboard.press('ArrowLeft')
 assert pg.locator('h1').inner_text()=='The Sunwheel'
 pg.keyboard.press('ArrowRight')
 pg.locator('.view[data-mode="pair"]').click()
 pg.wait_for_timeout(130)
 shot('pair')
 assert pg.locator('a.native:visible').count()==2
 pg.locator('button#expand').click()
 shot('expanded')
 pg.keyboard.press('Escape')
 pg.locator('.view[data-mode="slider"]').click()
 at=pg.locator('#position').bounding_box()
 pg.mouse.click(at['x']+at['width']*.3,at['y']+at['height']*.5)
 assert 25<float(pg.locator('#position').input_value())<35,pg.locator('#position').input_value()
 pg.keyboard.press('ArrowRight')
 assert pg.locator('h1').inner_text()=='Lantern Bay'
 pg.locator('.place').nth(4).click()
 shot('slider')
 pg.reload()
 assert pg.locator('h1').inner_text()=='Redpost'
 assert pg.locator('#panel').get_attribute('data-mode')=='slider'
 for k,row in enumerate(atlas):
  pg.locator('.place').nth(k).click()
  pg.wait_for_function('[...document.querySelectorAll(".picture img")].every(i=>i.naturalWidth>0)')
  assert pg.locator('h1').inner_text()==row[0]
  for i,era in enumerate(['before','after']):
   expected='screens/'+row[0].lower().replace(' ','-')+'-'+era+'.png'
   assert pg.locator('a.native').nth(i).get_attribute('href')==expected
   assert pg.locator('.picture img').nth(i).get_attribute('src')==expected
 for width,height in [(1440,900),(1920,1080),(1280,720),(1150,660),(930,630),(860,550),(1920,650),(1240,800),(2560,1440),(1024,768),(1366,768)]:
  pg.set_viewport_size({'width':width,'height':height})
  for num in [1,3,4]:
   pg.keyboard.press(str(num))
   check=pg.evaluate('''()=>{
    const get=s=>document.querySelector(s).getBoundingClientRect(),v=get("#viewer"),p=get("#panel"),t=get(".views"),f=get(".picture.before"),c=get(".caption p"),n=get(".place:last-child span"),l=get("nav")
    return {w:Math.round(f.width),h:Math.round(f.height),vh:Math.round(v.height),ph:Math.round(p.height),issues:[p.bottom>v.bottom+1?"panelOverflow":null,c.bottom>v.bottom+1?"captionOverflow":null,t.right>p.right+1?"toolsOverflow":null,n.right>l.right+1?"railOverflow":null,Math.abs(f.width/f.height-16/9)>.005?"aspect":null].filter(Boolean)}
   }''')
   if num==1 or check['issues']:print(width,height,num,check)
   if width==1150 and num==3:shot('narrow')
 print(errors)
 b.close()
