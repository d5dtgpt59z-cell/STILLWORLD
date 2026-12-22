from pathlib import Path
import json,hashlib,shutil,urllib.request
w=Path(__file__).resolve().parent
o=w.parents[1]/'outputs'
d=json.loads((w/'delivery.json').read_text())
for k in ('direct','expanded'):
 data=json.loads((w/f'qa/release-{k}/report.json').read_text());q=data['tests'][0]
 assert data['sha256']==d['STILLWORLD-First-Light.html']['sha256'] and q['passed'] and q['ending'] and q['chapters']==16 and len(q['party'])==8 and q['choices']['locksBroken']
for k in d:
 file=o/k;assert file.read_bytes()==(w/'backup'/k).read_bytes()
for k in reversed(list(d)):
 file=o/k;tmp=o/(k+'.homecoming')
 shutil.copyfile(w/('candidate.html' if k.endswith('html') else k),tmp)
 assert hashlib.sha256(tmp.read_bytes()).hexdigest()==d[k]['sha256']
 tmp.replace(file)
url='http://127.0.0.1:18761/STILLWORLD'
r=urllib.request.urlopen(url);blob=r.read();game=(w/'candidate.html').read_bytes()
assert blob.startswith(game) and len(blob)-len(game)<1200
report={'url':url,'edition':r.headers['X-Edition'],'http':r.status,'gameBytes':len(game),'previewRefreshBytes':len(blob)-len(game),'sha256':hashlib.sha256(game).hexdigest()}
print(report)
(w/'qa/local.json').write_text(json.dumps(report,indent=2))
