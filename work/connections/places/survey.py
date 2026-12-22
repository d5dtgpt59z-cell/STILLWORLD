from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,sys,json
w=Path(__file__).resolve().parent
mode=sys.argv[1]
folder=w/mode;folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport={'width':960,'height':540})
 p.on('pageerror',lambda e:print('error',e))
 p.goto(Path('index.html').resolve().as_uri())
 p.wait_for_function('!!window.sliceReady',timeout=60000)
 for i in [int(v) for v in sys.argv[2:]] or range(1,17):
  frame=p.evaluate('''async (i)=>{
  let id='path'+i,pic=new Image();pic.src='assets/'+id+'.png';await pic.decode();
  const field=FieldAtlas[i],{name,nodes}=field;
  const m=LocalSurvey.build({flag:()=>i>=8&&i<16},id,{field,name,unit:2},pic.width,pic.height);
  const c=document.createElement('canvas');c.width=960;c.height=540;
  const g=c.getContext('2d'),z=1.42,x=Math.round(Math.min(Math.max(nodes.start[0]*z-480,0),pic.width*z-960)),y=Math.round(Math.min(Math.max(nodes.start[1]*z-305,0),pic.height*z-540));
  g.imageSmoothingEnabled=false;g.drawImage(m,-x,-y,pic.width*z,pic.height*z);
  return {name,nodes,w:pic.width,h:pic.height,water:m.breeze.water,industrial:m.breeze.industrial,img:m.toDataURL('image/png').split(',')[1],entry:c.toDataURL('image/png').split(',')[1]}
  }''',i)
  for k in ['img','entry']:(folder/(k+str(i)+'.png')).write_bytes(base64.b64decode(frame.pop(k)))
  (folder/(str(i)+'.json')).write_text(json.dumps(frame,indent=2))
  print(i,frame['name'],frame['w'],frame['h'],frame['water'],frame['industrial'])
