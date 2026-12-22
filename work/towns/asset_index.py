from pathlib import Path
import json,hashlib,struct,zipfile
wk=Path(__file__).resolve().parents[1]
out=wk.parent/'outputs'
root=out/'STILLWORLD-Towns'
atlas=json.loads((wk/'atlas/places.json').read_text())
locations=[]
seen=set()
for place,point,point2,note,change,status in atlas:
 if status!='open': continue
 assert point and point2
 key=place.lower().replace(" ","-")
 rec={'id':key,'name':place,'atlasStatus':status}
 for era,copy in [('before',note),('after',change)]:
  name=key+'-'+era
  png='screens/'+name+'.png'
  prompt='source/'+name+'.txt'
  data=(root/png).read_bytes()
  assert (root/prompt).stat().st_size>500
  assert data[:8]==bytes.fromhex('89504e470d0a1a0a') and data[-8:]==bytes.fromhex('49454e44ae426082')
  w,h=struct.unpack('>II',data[16:24])
  rec[era]={'png':png,'width':w,'height':h,'atlasNote':copy,'prompt':prompt,'sha256':hashlib.sha256(data).hexdigest()}
  if era=='after':rec[era]['reference']=rec['before']['png']
  assert rec[era]['sha256'] not in seen
  seen.add(rec[era]['sha256'])
 locations.append(rec)
assert len(locations)==10 and len(seen)==20
assert len(list((root/'screens').glob('*.png')))==len(list((root/'source').glob('*.txt')))==20
manifest={'title':'STILLWORLD · Surviving places','purpose':'Desktop field backgrounds for sprite placement','art':'ImageGen','eras':{'before':'The Living World','after':'World of Destruction'},'locations':locations}
(root/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(len(locations),'pairs and',len(seen),'distinct PNGs')
for archive in sorted(out.glob('*.zip')):
 with zipfile.ZipFile(archive) as z: assert z.testzip() is None, archive
 print(archive.name,'OK')
