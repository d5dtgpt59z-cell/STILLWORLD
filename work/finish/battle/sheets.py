from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':1024,'height':512})
 p.route('http://localhost/**',lambda r:r.fulfill(path=d/r.request.url.split('/')[-1]) if not r.request.url.endswith('/') else r.fulfill(body='<body style="background:#421d43;margin:0">',content_type='text/html'))
 p.goto('http://localhost/')
 for n,pair in enumerate([['leviathan','briar'],['diver','conductor'],['bailiff','sentinel'],['archive']]):
  a=[s for s in pair if (d/(s+'.png')).exists()]
  p.evaluate("""async ids=>{document.body.innerHTML='';for(let id of ids){let i=new Image();i.width=512;i.height=512;i.src=id+'.png';await i.decode();document.body.append(i)}}""",a)
  p.screenshot(path=d/f'pair{n}.png',clip={"x":0,"y":0,"width":512*len(a),"height":512})
 b.close()
