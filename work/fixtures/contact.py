from pathlib import Path
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':1050,'height':1400})
 p.goto((w/'gallery/index.html').as_uri())
 p.set_content('<style>body{margin:0;background:#080810;display:grid;grid-template-columns:repeat(4,1fr);align-content:start;gap:3px}img{width:100%}</style>'+''.join(f'<img src="map-{i:03d}.png">' for i in range(18,48)))
 p.screenshot(path=w/'qa/compare.jpg',clip={'x':0,'y':0,'width':1050,'height':1200})
