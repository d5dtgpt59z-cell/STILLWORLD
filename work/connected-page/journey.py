from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root='https://builtbymagnus.com/'
info={}
with sync_playwright() as d:
 for name,width,height in [('chromium',1440,900),('webkit',390,844)]:
  b=getattr(d,name).launch()
  p=b.new_page(viewport={'width':width,'height':height})
  p.goto(root,wait_until='domcontentloaded',timeout=55000)
  a=p.locator('.site-header nav a[href="/stillworld/"]')
  a.wait_for(state='visible')
  p.evaluate('document.fonts.ready')
  p.screenshot(path=f'qa/public/home-{name}.jpg',quality=92)
  info[name]={'nav':p.locator('.site-header nav').inner_text().splitlines(),'target':a.get_attribute('href')}
  a.click()
  p.wait_for_url(root+'stillworld/',wait_until='domcontentloaded',timeout=45000)
  p.locator('#watch').wait_for()
  p.evaluate('document.fonts.ready')
  info[name].update(url=p.url,headline=p.locator('.premise h2').inner_text().replace('\n',' '),share=p.locator('meta[property="og:image"]').get_attribute('content'))
  p.evaluate("""async()=>{await document.fonts.ready; const plate=new Image();plate.src='stillworld/connected/trim.webp';await Promise.all([document.querySelector('.coast img').decode(),plate.decode()])}""")
  p.screenshot(path=f'qa/public/from-home-{name}.jpg',quality=94)
  print(info[name],flush=True)
  assert p.locator('meta[name="twitter:image"]').get_attribute('content')==info[name]['share']
  assert p.evaluate("""async src=>{const i=new Image();i.src=src;await i.decode();return i.naturalWidth===1200&&i.naturalHeight===630}""",info[name]['share'])
  b.close()
Path('qa/public/homepage.json').write_text(json.dumps(info,indent=2))
