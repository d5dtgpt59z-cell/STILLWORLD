from pathlib import Path
import hashlib,shutil,json
w=Path(__file__).resolve().parent
o=w.parents[1]/'outputs'
s=o/'STILLWORLD-First-Light'
files=['world/landmarks.js','world/survey.js','local-survey.js']
d=json.loads((w/'delivery.json').read_text())
for n in ('direct','alternate','depths'):
 r=json.loads((w/f'qa/final/{n}/report.json').read_text())
 assert r['sha256']==d['STILLWORLD-First-Light.html']['sha256']
 assert r['passed'] if n=='depths' else r['tests'][0]['passed'] and r['tests'][0]['ending']
assert 'Gallery passed 110' in (w/'qa/gallery.log').read_text()
for f in files:assert (w/'backup/source'/f).read_bytes()==(s/f).read_bytes()
for f in files:shutil.copyfile(w/'staging/STILLWORLD-Compact'/f,s/f)
exec((w/'install.py').read_text())
root=o.parent
p=root/'STILLWORLD-Context.md'
t=p.read_text()
start=t.index('**Current local build')
p.write_text(t[:start]+"""**Current local build · Field Atlas** · [Play](outputs/STILLWORLD-First-Light.html) · [NodeTerm](http://127.0.0.1:18761/STILLWORLD) · [Browse all 110 views](outputs/STILLWORLD-Field-Atlas/index.html) · [Preview](outputs/STILLWORLD-Field-Atlas/preview.jpg)

The shared [world stamps](outputs/STILLWORLD-First-Light/world/survey.js), [settlements](outputs/STILLWORLD-First-Light/world/landmarks.js) and [local backgrounds](outputs/STILLWORLD-First-Light/local-survey.js) add terrain detail, timber grain, paving, metal panels, lit arches, shoreline reflections, skyline layers and woven patterns. Static details are baked once into cached backgrounds. The original painted story scenes and saves stay intact. Two era checks compared [terrain, rock, material and road grids](work/inlay/qa/world-check.json). The [gallery](work/inlay/qa/gallery.log) covers 111 renders including one shared floor. Actors and live battle effects are omitted from background previews. Battle entries show representative stages, since the same encounter can use different surroundings on the road. Gallery PNGs stay outside the 49.04 MiB game ZIP.

[Direct](work/inlay/qa/final/direct/report.json) and [alternate](work/inlay/qa/final/alternate/report.json) accelerated Chromium runs finished 16 chapters with films skipped. [Underworld](work/inlay/qa/final/depths/report.json) · [Package hashes](work/inlay/delivery.json) · [Server verification](work/inlay/qa/local.json). Check readability and density at normal play speed on the target display.

"""+t[start:].replace('**Current local build · Lamplight**','**Previous build · Lamplight**',1))
p=root/'STILLWORLD-Continuity.md'
t=p.read_text();a=t.index('**19 December')
p.write_text(t[:a]+"""**19 December 2026 · Field Atlas**

The new tiled detail reaches the Meridian Vault, Empty Foundry, Salt Cathedral, Hollow Mile, optional passages, ferry stairs, Seven Windows and encounter floors. [Browse backgrounds](outputs/STILLWORLD-Field-Atlas/index.html) or see the [deck and trial run](work/inlay/qa/final/depths/report.json). The preserved room plates, signal fire choices, encounter rules and Archive ending remain unchanged.

"""+t[a:])
