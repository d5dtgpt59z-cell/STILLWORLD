from pathlib import Path
from playwright.sync_api import sync_playwright
import runpy,sys
root=Path(__file__).resolve().parent
export=runpy.run_path("theater/export.py")['export']
out=root/'cuts'
out.mkdir(exist_ok=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(headless=True)
 for i in sys.argv[1:]:
  export(browser,'vow'+i,out,root/'studio.html')
 browser.close()
