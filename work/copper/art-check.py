from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch()
 page=b.new_page()
 page.goto(Path('index.html').resolve().as_uri())
 page.wait_for_function("!!window.sliceReady")
 page.evaluate("""async()=>{
 const cv=document.createElement('canvas');cv.width=960;cv.height=540;window.cv=cv;const c=cv.getContext('2d'),im={};
 for(const id of ['copperUpper','copperLower','copperDeep','vennField','sableField','pipField']){
  const pic=new Image();pic.src=ArtFiles[id];await pic.decode();im[id]=pic
 }
 const {art,rooms}=CopperPlans(im)
 const view=CopperView({c,im},{},{},rooms,art,CopperProps())
 window.check=a=>{view.render({action:{kind:'cart',at:2.175,duration:4.35,direction:a,to:a>0?'cwSpan':'cwSort'}});document.body.replaceChildren(cv)}
 }""")
 import base64
 for n in [1,-1]:
  page.evaluate('n=>check(n)',n)
  page.locator('canvas').screenshot(path=Path(__file__).with_name('car'+str(n)+'.png'))
 b.close()
