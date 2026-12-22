from pathlib import Path
import json,shutil
w=Path(__file__).resolve().parent
out=w/'gallery'
old=w.parents[1]/'outputs/STILLWORLD-Field-Atlas'
(out/'original').mkdir(exist_ok=True)
maps=[]
first=['046','003','009','024','034','044','025','037','032','040','038','042','033']
for item in json.loads((w/'pages.json').read_text()):
 name=item['file']
 if (old/name).read_bytes()==(out/name).read_bytes():continue
 shutil.copyfile(old/name,out/'original'/name)
 maps.append(dict(title=str(item['n'])+'   ·   '+item['title'],file=name))
maps.sort(key=lambda a:first.index(a['file'][4:7]) if a['file'][4:7] in first else 100)
(out/'compare.html').write_text((w/'compare.html').read_text().replace('COMPARE_DATA',json.dumps(maps,ensure_ascii=False)))
print(len(maps),'changed', [q['file'] for q in maps])
