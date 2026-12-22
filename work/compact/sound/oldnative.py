import json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
with sync_playwright() as pw:
    with pw.webkit.launch(executable_path=str(Path.home()/'Library/Caches/ms-playwright/webkit-2272/pw_run.sh')) as b:
        p=b.new_page()
        p.goto((root/'test.html').as_uri())
        p.evaluate("()=>{window.a=new Audio(ScoreFiles.title.src);a.muted=true;document.querySelector('button').onclick=()=>a.play()}")
        p.click('button')
        p.wait_for_function("a.currentTime > .1",timeout=5500)
        print(p.evaluate("()=>[a.currentTime,a.duration,a.error?.code]"))
