from pathlib import Path
import hashlib,shutil,json
w=Path(__file__).resolve().parent
o=w.parents[1]/'outputs'
s=o/'STILLWORLD-First-Light'
files=['world/landmarks.js','world/land.js','local-survey.js']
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
  t=t[:start]+"""**Current local build · Shores and stations** · [NodeTerm](http://127.0.0.1:18761/STILLWORLD) · [Compare](outputs/STILLWORLD-Field-Atlas/compare.html) · [Atlas](outputs/STILLWORLD-Field-Atlas/index.html) · [Object sheet](outputs/STILLWORLD-Field-Atlas/objects.png) · [Transparent PNGs](outputs/STILLWORLD-Field-Objects.zip)

Room-specific fixtures replace generic tables in the tiled campaign locations. The [local renderer](outputs/STILLWORLD-First-Light/local-survey.js) uses [landmarks](outputs/STILLWORLD-First-Light/world/landmarks.js) and [district coordinates](outputs/STILLWORLD-First-Light/world/land.js) from the overworld. Coastal views have a far shore, retaining walls, gangways, regional roofs, pilings and moored boats. They are authored local scenes. Skyline buildings and pier trim are scenery. Playable footprints and story exits stay unchanged.

[39 local bearings](work/fixtures/qa/bearings.json) · [Saltmead walk](work/fixtures/qa/salt/report.json) · [Direct](work/fixtures/qa/final/direct/report.json) and [alternate](work/fixtures/qa/final/alternate/report.json) accelerated campaign runs with films skipped · [Decks and trials](work/fixtures/qa/final/depths/report.json) · [Package hashes](work/fixtures/delivery.json) · [Server](work/fixtures/qa/local.json). Remaining review covers visual density around bosses and how clearly the shore art communicates navigable exits.

"""+t[start:].replace('**Current local build · Field Atlas**','**Previous build · Field Atlas**',1)
 else:
  start=t.index('**19 December')
  t=t[:start]+"""**19 December 2026 · Shores and stations**

The gear train resolves to the Spindle and the mail platform to Larkwell. The household gate resolves to the Archive. The ferry stairs and the Clock Library route use the ferry approach, with the Archive in view. The seven windows use the Archive location. The Drowned Line retains the siding. Region assignments share world landmark data. [Map comparison](outputs/STILLWORLD-Field-Atlas/compare.html) · [Location checks](work/fixtures/qa/bearings.json). Puzzles, combat rules, signal-fire choice and ending are unchanged.

"""+t[start:]
 p.write_text(t)
