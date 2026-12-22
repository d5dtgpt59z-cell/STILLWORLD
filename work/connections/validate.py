from pathlib import Path
import json,hashlib
p=Path('qa')
files=json.loads(Path('delivery.json').read_text())
sha=files['STILLWORLD-First-Light.html']['sha256']
assert hashlib.sha256(Path('release.html').read_bytes()).hexdigest()==sha
rows={}
def register(name,data,sub='report'):
 d=json.loads((p/name/(sub+'.json')).read_text())
 assert d['sha256']==sha and not d.get('errors'),name
 t=d['tests'][0] if 'tests' in d else d
 assert not t.get('errors') and (t.get('passed') if sub=='report' else True),name
 for k,v in data.items():
  actual=len(t[k]) if isinstance(t[k],(list,dict)) else t[k]
  assert actual==v,(k,v,actual)
 rows[name]={k:len(t[k]) if isinstance(t[k],(list,dict)) else t[k] for k in (*data,'battles','reloads','charts','resumed') if k in t}
for key in ['direct','alternate']:
 register('release/'+key,dict(chapters=16,ending=True,quests=8,party=8))
for key in ['personal','other']:register('release/'+key,dict(quests=8,ending=True))
register('release/depths',dict(route=32))
register('walking',dict(traversals=600))
register('travel',dict(route=20))
register('gatesLive',dict(gates=2))
for k in ['cast','breakfast','pages']:register(k,{})
register('towns',dict(visits=127,doors=508,gates=4),'links')
register('live',dict(visits=72,doors=18,gates=6,paid=10),'links')
register('visits',dict(visits=10,doors=40),'links')
for file in Path('changes.txt').read_text().splitlines():
 a=Path('staging/STILLWORLD-Compact')/file
 b=Path('../../outputs/STILLWORLD-First-Light')/file
 assert a.read_bytes()==b.read_bytes()==(Path('proof/STILLWORLD-Compact')/file).read_bytes(),file
d=json.load(open('arenas/all.json'));assert not d['issues'] and len(d['reports'])==60
print(rows)
(p/'verified.json').write_text(json.dumps({'sha256':sha,'results':rows},indent=2))
