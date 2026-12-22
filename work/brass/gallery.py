from pathlib import Path
import json,collections
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
out=w/'gallery'
p=json.loads((w/'pages.json').read_text())
p.sort(key=lambda a:(a['n'],['World','Routes','Locations','Depths','Battles','Trials'].index(a['group'])))
print(collections.Counter(i['group'] for i in p),flush=True)
(out/'index.html').write_text((w/'template.html').read_text().replace('MAP_DATA',json.dumps(p,ensure_ascii=False)))
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page(viewport={'width':1350,'height':820});errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto((out/'index.html').as_uri())
 assert page.locator('article').count()==len(p)
 page.locator('article button').first.click()
 for i in range(len(p)):
  page.locator('aside img').evaluate('el=>el.decode()')
  assert page.locator('aside img').evaluate('el=>el.naturalWidth')==p[i]['width']
  page.keyboard.press('ArrowRight')
 page.keyboard.press('Escape')
 page.get_by_text('Depths',exact=True).first.click()
 assert page.locator('article').count()==6
 page.locator('input').fill('letter')
 assert page.locator('article').count()==1 and not errors
 page.goto('about:blank')
 page.goto((out/'index.html').as_uri())
 page.evaluate("""()=>{document.querySelector('nav').remove();const main=document.querySelector('main'),items=[...document.querySelectorAll('article')];main.innerHTML='';const section=document.createElement('section');main.append(section);for(let id of [46,3,4,9,14,24,34,38,44,45,53,87]){let tile=items.find(el=>el.querySelector('img').src.endsWith('-'+String(id).padStart(3,'0')+'.png'));section.append(tile);tile.querySelector('img').loading='eager'}document.querySelector('p').textContent='12 selections   ·   110 backgrounds   ·   16 chapters';document.querySelector('p+p').remove()}""")
 page.add_style_tag(content='section{grid-template-columns:repeat(3,1fr)} header{padding-top:16px} h1{font-size:46px} h3{font-size:18px} article div{padding:6px 12px} main{padding-bottom:14px}')
 page.evaluate('()=>Promise.all([...document.images].filter(el=>el.src).map(el=>el.decode()))')
 page.screenshot(path=out/'preview.jpg',full_page=True,quality=94)
 b.close()
 print('Gallery passed',len(p),flush=True)
