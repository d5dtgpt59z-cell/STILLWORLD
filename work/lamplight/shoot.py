import base64,json,pathlib,sys
from playwright.sync_api import sync_playwright
w=pathlib.Path(__file__).resolve().parent
html=w/'stage.html'
html.write_text((w/'candidate.html').read_text().replace('window.sliceReady=true','window.review=im;window.sliceReady=true'))
def save(name,data):(w/name).write_bytes(base64.b64decode(data))
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page()
 p.on('pageerror',lambda e:print('ERROR',e,flush=True));p.goto(html.as_uri());p.wait_for_function('!!window.sliceReady')
 ids=p.evaluate('Machines.names.slice(0,33)')
 for i,id in enumerate(ids):
  if len(sys.argv)>1 and id not in sys.argv[1:]:continue
  team=[[0,1,2],[0,3,2],[1,4,5],[6,7,0]][i%4 if i>=6 else 0]
  if id=='archive':team=[0,1,2]
  shot=p.evaluate((w/'shoot.js').read_text(),[id,team])
  save('qa/%02d-%s.jpg'%(i,id),shot)
  if id in ['watchLight','ring_glass','ring_pall','ring_veil','starIron','tidePet','vow2','vow6','vow5','clerk','warden']:continue
  count=0
  for j in range(55 if id=='archive' else 10):
   q=p.evaluate('nextAction()');pics=q.pop('pics')
   if not pics:break
   keep=q['actor']<0 or j<3
   if keep:
    name=id+'-'+str(j)
    print(name,len(pics),q,flush=True)
    for k,pic in enumerate(pics):save('%s-%03d.jpg'%(name,k),pic)
   if q['actor']==-1:count+=1
   if count>=1 and id!='archive':break
   if q['phase']==3 and q['actor']==-1:break
