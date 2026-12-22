from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parent
src=Path('assets').resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True)
 page=b.new_page(viewport={'width':int(sys.argv[2])*264,'height':150})
 rows=['<style>body{margin:0;background:#504863;display:flex;flex-wrap:wrap;color:white;font:13px sans-serif}div{margin:2px;width:260px;text-align:center}img{height:200px;width:260px;display:block;object-fit:contain}</style>']
 for id in sys.argv[3:]:
  path=src/(id if id.endswith(('png','webp')) else id+'.png')
  if not path.exists():print(path);continue
  rows.append('<div><img src="'+path.resolve().as_uri()+'">'+id+'</div>')
 (root/'sheet.html').write_text(''.join(rows));page.goto((root/'sheet.html').as_uri())
 page.evaluate("for (let e of document.images)e.parentNode.insertAdjacentText('beforeend',' '+e.width+' '+e.naturalWidth+'×'+e.naturalHeight)")
 page.screenshot(path=str(root/(sys.argv[1]+'.png')),full_page=True)
 b.close()
