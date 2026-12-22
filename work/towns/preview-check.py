from playwright.sync_api import sync_playwright
import json,pathlib
root=pathlib.Path('../..')
p=json.loads((root/'.nodeterm/project.json').read_text())
assert len(p['nodes'])==1 and p['nodes'][0]['url']=='http://127.0.0.1:18761/STILLWORLD'
with sync_playwright() as pl:
 b=pl.chromium.launch()
 page=b.new_page(viewport={'width':1244,'height':700})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 r=page.goto(p['nodes'][0]['url'],timeout=60000)
 page.wait_for_function('window.sliceReady',timeout=65000)
 print(r.status,r.headers['x-edition'],page.title(),page.evaluate("sliceState().stage"))
 page.screenshot(path=root/'work/towns/nodeterm-test.jpg')
 assert page.request.get('http://127.0.0.1:18761/AGENTS.md').status==404
 page.keyboard.press('e')
 page.wait_for_function("sliceState().stage!=='title'")
 print(page.evaluate('sliceState().stage'),errors)
 assert not errors
 b.close()
