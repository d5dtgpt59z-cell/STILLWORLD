from pathlib import Path
w=Path(__file__).resolve().parent
project=w.parents[2]/'outputs/STILLWORLD-First-Light'
kit=w.parent/'staging/STILLWORLD-Compact'
src=(w.parent/'backup/STILLWORLD-First-Light.html').read_text()
src=src.replace('mix();window.sliceState=hudState;','window.gallery=im;mix();window.sliceState=hudState;')
for f in ['combat/bell-entry.js','combat/scene.js','encounter.js',*Path('files').read_text().split()]:
 old=(w.parent/'backup/source'/f).read_text()
 assert src.count(old)==1, f
 src=src.replace(old,(project/f).read_text())
(w/'preview.html').write_text(src)
