from pathlib import Path
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parent
ids=['leviathan','briar','diver','conductor','bailiff','sentinel','archive']
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page(viewport={'width':1080,'height':1216})
 p.route('http://localhost/**',lambda r:r.fulfill(path=d/'proof'/r.request.url.split('/')[-1]) if not r.request.url.endswith('/') else r.fulfill(body='<body style="background:#211d43;margin:0">',content_type='text/html'))
 p.goto('http://localhost/')
 for view in ['idle','guide','act','phase2']:
  a=[f'{s}-{view}' for s in ids] if view!='act' else ['leviathan-tug','briar-sap','diver-auger','conductor-express','bailiff-weigh','sentinel-deadbolt','archive-recall']
  a.append('archive-phase3')
  p.evaluate("""async ids=>{document.body.innerHTML='';for(let id of ids){let i=new Image();i.width=540;i.height=304;i.src=id+'.png';await i.decode();document.body.append(i)}}""",a)
  p.screenshot(path=d/f'{view}.png')
 b.close()
