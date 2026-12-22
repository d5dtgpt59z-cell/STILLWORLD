from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
n,x,y,w,h=[int(t) for t in sys.argv[1:]]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':1536,'height':1024},device_scale_factor=2)
 p.goto((Path.cwd()/'assets'/('path%d.png'%n)).as_uri())
 p.screenshot(path=Path(__file__).resolve().parent/'detail.png',clip={'x':x,'y':y,'width':w,'height':h})
 b.close()
