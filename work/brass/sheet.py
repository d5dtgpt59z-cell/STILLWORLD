from pathlib import Path
from playwright.sync_api import sync_playwright
import base64,re
w=Path(__file__).resolve().parent
names=list(dict.fromkeys(re.findall(r'=(\w+(?:\.\w+)?)',(w/'mapping.js').read_text())))
names=[x for x in names if x not in ['Object.fromEntries','skip','plan','tree.green','gate','hall','spire','lightTower.blue','beacon','beacon.gold','gear','chime','mill','stall','shelf']]
names[names.index('board')]='board.blue'
names+=['tree.green','tree.green-1','tree.green-2','tree.gold','tree.copper','tree.snow','fir.snow','fir.green','pear.green','hall.red','hall.blue-1','hall.slate-2','hall.copper-3','hall.snow','hall.green-2','sorting.red','gear.copper','spire.green','gate.blue','mill.copper','lightTower.blue','stall.blue','chime.gold','beacon.gold','shelf.red','skiff.blue','skiff.red','skiff.teal','boots.red','crate.gold','bed.violet','table.blue']
with sync_playwright() as pw:
 b=pw.chromium.launch();p=b.new_page()
 p.add_script_tag(path=str(w/'staging/STILLWORLD-Compact/world/landmarks.js'))
 data=p.evaluate("""names=>{
 const el=document.createElement('canvas'),mark=WorldMarks(false);el.width=1120;el.height=90+Math.ceil(names.length/8)*135;
 const c=el.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#10101d';c.fillRect(0,0,el.width,el.height);
 c.font='bold 31px Georgia';c.fillStyle='#ffd59b';c.fillText('STILLWORLD    /    Field objects',28,49);
 names.forEach((name,i)=>{
  const [id,tone='gold']=name.split('.'),x=i%8*140,y=75+Math.floor(i/8)*135;
  let art=mark('local-'+id+'-'+tone);
  c.fillStyle='#1e1d32';c.fillRect(x+4,y,132,127);c.drawImage(art,x+22,y,96,96);
  c.fillStyle='#ffe3b0';c.textAlign='center';c.font='15px Georgia';c.fillText(name.replace('.', ' · ').replace(/-(\\d)/,' $1'),x+70,y+116)
 });return el.toDataURL().split(',')[1]}""",names)
 (w/'gallery/objects.png').write_bytes(base64.b64decode(data))
 print(len(names),names)
 import zipfile,hashlib,json
 with zipfile.ZipFile(w/'STILLWORLD-Field-Objects.zip','w',zipfile.ZIP_DEFLATED) as z:
  z.write(w/'gallery/objects.png','contact-sheet.png')
  for name in names:
   img=p.evaluate("""name=>{const [shape,tone='gold']=name.split('.');const el=WorldMarks(false)('local-'+shape+'-'+tone);const bits=el.getContext('2d').getImageData(0,0,48,48).data.filter((v,i)=>i%4===3&&v>0);if(bits.length<40||bits.length===48*48)throw Error(name);return el.toDataURL().split(',')[1]}""",name)
   z.writestr('sprites/'+name.replace('.','-')+'.png',base64.b64decode(img))
 with zipfile.ZipFile(w/'STILLWORLD-Field-Objects.zip') as z:
  assert z.testzip()==None and len(z.namelist())==len(names)+1
  print('PASS',len(names),'objects',len({hashlib.sha256(z.read(k)).digest() for k in z.namelist() if 'sprites/' in k}),'distinct')
 b.close()
