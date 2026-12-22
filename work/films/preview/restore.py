import json, datetime, pathlib,os
p=pathlib.Path('.nodeterm/project.json')
s=json.loads(p.read_text())
assert s['name']=='STILLWORLD' and not s['nodes']
s['rev']+=1
s['savedAt']=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='milliseconds').replace('+00:00','Z')
s['nodes']=[dict(id='web-mxt3tqdg-cdc9e1bc',kind='web',position=dict(x=78,y=34),size=dict(width=1244,height=738),title='STILLWORLD',titleAuto=True,color='#6ac4dc',group=None,collapsed=False,url='http://127.0.0.1:18761/STILLWORLD')]
q=pathlib.Path('work/films/preview/game.json')
q.write_text(json.dumps(s,indent=2))
os.replace(q,p)
