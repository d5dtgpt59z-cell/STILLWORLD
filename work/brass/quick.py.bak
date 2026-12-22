from pathlib import Path
import base64,json,hashlib
from playwright.sync_api import sync_playwright
w=Path(__file__).resolve().parent
out=w/'gallery'
out.mkdir(exist_ok=True)
html=w/'stage.html'
html.write_text((w/'candidate.html').read_text().replace('window.sliceReady=true','window.review=im;window.sliceReady=true'))
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page()
 p.on('pageerror',lambda e:print('ERROR',e,flush=True));p.goto(html.as_uri());p.wait_for_function('!!window.sliceReady')
 pages=p.evaluate((w/'render.js').read_text())
 saved={};errors=[]
 for i,page in enumerate(pages):
  if i not in [4,6,10,12,13,15,16,21,22,25,26,29,32,33,34,37,38,39,40,42,43,44]:continue
  try:
   width,height,data=p.evaluate('i=>getArt(i)',i)
   buf=base64.b64decode(data);key=hashlib.sha256(buf).hexdigest()
   if key in saved:
    saved[key]['also'].append(page['title']);continue
   file='map-%03d.png'%i
   (out/file).write_bytes(buf)
   saved[key]=dict(**page,file=file,width=width,height=height,also=[])
   print(i,page['title'],width,height,flush=True)
  except Exception as e:
   print('FAILED',i,page,str(e)[:290],flush=True);errors.append(page)
 (w/'quick.json').write_text(json.dumps(list(saved.values()),ensure_ascii=False))
 print('TOTAL',len(pages),len(saved),errors)
