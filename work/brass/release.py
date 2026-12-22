from pathlib import Path
import hashlib,shutil,json
w=Path(__file__).resolve().parent
o=w.parents[1]/'outputs'
s=o/'STILLWORLD-First-Light'
files=['world/landmarks.js','journey.js','local-survey.js']
d=json.loads((w/'delivery.json').read_text())
for n in ('direct','alternate','depths'):
 r=json.loads((w/f'qa/final/{n}/report.json').read_text())
 assert r['sha256']==d['STILLWORLD-First-Light.html']['sha256']
 assert r['passed'] if n=='depths' else r['tests'][0]['passed'] and r['tests'][0]['ending']
assert 'Gallery passed 110' in (w/'qa/gallery.log').read_text()
for f in files:assert (w/'backup/source'/f).read_bytes()==(s/f).read_bytes()
for f in files:shutil.copyfile(w/'staging/STILLWORLD-Compact'/f,s/f)
exec((w/'install.py').read_text())
dest=o/'STILLWORLD-Field-Atlas'
shutil.copytree(w/'gallery',dest,dirs_exist_ok=True)
shutil.copyfile(w/'STILLWORLD-Field-Objects.zip',o/'STILLWORLD-Field-Objects.zip')
for f in (w/'gallery').glob('*'):
 if f.is_file():assert f.read_bytes()==(dest/f.name).read_bytes()
root=o.parent
for doc in ('Context','Continuity'):
 p=root/f'STILLWORLD-{doc}.md'
 t=p.read_text()
 if doc=='Context':
  start=t.index('**Current local build')
  t=t[:start]+"""**Current local build · Roads and landmarks** · [NodeTerm](http://127.0.0.1:18761/STILLWORLD) · [Compare](outputs/STILLWORLD-Field-Atlas/compare.html) · [Post and mill roads](outputs/STILLWORLD-Field-Atlas/map-046.png) · [Atlas](outputs/STILLWORLD-Field-Atlas/index.html) · [Sheet](outputs/STILLWORLD-Field-Atlas/objects.png) · [96 transparent stamps](outputs/STILLWORLD-Field-Objects.zip)

On the district map Larkwell has four empty foundations with shallow thresholds. The lighthouse overlooks the western shore. A walled pear orchard, telegraph, post lodge, sorting arch, south field and bridge replace the isolated stamps. [Road rendering](outputs/STILLWORLD-First-Light/journey.js) follows the revised arch and water. [Shared art](outputs/STILLWORLD-First-Light/world/landmarks.js) adds foliage clusters, shingled houses, brass fittings and rigging. [Local survey](outputs/STILLWORLD-First-Light/local-survey.js) uses deterministic variants and cached shadow silhouettes. The sheet counts palette and form variants separately. No collision, dialogue or save changes. Human review remains for landmark readability on small displays.

[Road walk](work/brass/qa/walk/report.json) · [Direct](work/brass/qa/final/direct/report.json) and [alternate](work/brass/qa/final/alternate/report.json) accelerated Chromium campaigns with movies skipped · [Underworld](work/brass/qa/final/depths/report.json) · [Distribution](work/brass/delivery.json) · [Server](work/brass/qa/local.json).

"""+t[start:].replace('**Current local build · Shores and stations**','**Previous build · Shores and stations**',1)
 else:
  start=t.index('**19 December')
  t=t[:start]+"""**19 December 2026 · Roads and landmarks**

Four empty house foundations on the post and mill roads now echo the Larkwell description. The ruin stays an inspection point. The sorting arch marks the Redpost route. [Shared scenery](outputs/STILLWORLD-Field-Atlas/index.html) also refreshes the Underworld, ferry and Archive surroundings. The Archive resolution and lamp choice are unchanged. [Trial route](work/brass/qa/final/depths/report.json)

"""+t[start:]
 p.write_text(t)
