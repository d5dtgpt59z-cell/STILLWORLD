from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 pg=b.new_page(viewport={'width':960,'height':1080})
 for i,name in enumerate(['hero','quest','result']):
  files=sorted(d.glob(name+'[0-9].png'))
  path=d/'vis.html';path.write_text('<style>body{margin:0;display:grid;grid-template-columns:auto auto}</style>'+''.join(f'<img width=480 height=270 src="{f.name}">' for f in files))
  pg.goto(path.as_uri());pg.screenshot(path=d/f'vis{i}.png',full_page=True)
 b.close()
