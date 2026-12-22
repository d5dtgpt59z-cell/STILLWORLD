import sys, pathlib
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page(viewport={'width':1536,'height':1024})
 for i in sys.argv[1:]:
  page.goto((root/('trace'+i+'.html')).as_uri())
  page.screenshot(path=root/('trace'+i+'.jpg'),quality=87)
 b.close()
