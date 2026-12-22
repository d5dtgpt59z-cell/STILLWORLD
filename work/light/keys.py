from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page()
 p.goto(Path('../STILLWORLD-Theater.html').resolve().as_uri())
 p.evaluate('window.ready')
 p.keyboard.press('l')
 p.wait_for_function("window.project?.scene?.title==='A Place Kept'")
 print(p.evaluate('window.ready'))
 b.close()
