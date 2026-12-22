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
 print(p.evaluate("""()=>{let lines=[];for(let n=2;n<=16;n++){
 const places=n===2?GrovePlaces:(n===3?SoundingLine:n===4?LongRest:Crossings[n]).rooms;
 for(const [id,q] of Object.entries(places)){if(!q.mobs?.length&&!q.boss&&!(n===2&&['grove','hall','vault'].includes(id)))continue;
 lines.push(id+' '+(Array.isArray(q.stops)?q.stops:Object.entries(q.stops||{}).map(([k,v])=>[k,...v])).map(a=>a[0]+'='+a[6]).join(' | ')+(q.trial?' trial':''))
 }}return lines.join('\\n')}"""))
