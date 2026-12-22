from pathlib import Path
import json,hashlib,shutil,os
w=Path('work/bell')
game=Path('outputs/STILLWORLD-First-Light')
notes=game/'notes/checks/bell'
movie=Path('outputs/STILLWORLD-The-Road-Home-60s.mp4')
data=json.loads((w/'export.json').read_text())
v,a,s=data['streams']
assert v['nb_frames']=='1440' and float(v['duration'])==float(a['duration'])==60 and s['codec_name']=='mov_text'
assert int(data['format']['size'])==(w/'master.mp4').stat().st_size
data['sha256']=hashlib.sha256((w/'master.mp4').read_bytes()).hexdigest()
(notes/'trailer.json').write_text(json.dumps(data,indent=2)+'\n')
shutil.copy2(w/'timeline.json',notes/'timeline.json')
shutil.copy2(w/'proof2.jpg',notes/'trailer.jpg')
shutil.copy2(w/'lines.srt',movie.with_suffix('.srt'))
if movie.exists():shutil.copy2(movie,w/'first-pass.mp4')
os.replace(w/'master.mp4',movie)
print(movie,data['sha256'])
p=Path('STILLWORLD-Context.md')
s=p.read_text().replace('**Current build · Visible encounters.**','''**Current build · The Broken Bell and full campaign trailer.** [Play](outputs/STILLWORLD-First-Light.html) · [Watch the 60-second trailer](outputs/STILLWORLD-The-Road-Home-60s.mp4) · [Edit and credits](outputs/STILLWORLD-First-Light/notes/Campaign-Trailer.md). The 580 ms effect in combat/bell-entry.js freezes the outgoing field and the incoming battle. The battle clock waits for the reveal. Reduced motion skips it. [Roads](outputs/STILLWORLD-First-Light/notes/checks/bell/map.json), [sea](outputs/STILLWORLD-First-Light/notes/checks/bell/water.json), [controls and rewards](outputs/STILLWORLD-First-Light/notes/checks/bell/entry.json) and [migration](outputs/STILLWORLD-First-Light/notes/checks/bell/saves.json) passed. The NodeTerm URL served the installed [build](outputs/STILLWORLD-First-Light/notes/checks/bell/delivery.json) on Start and Continue. Player sessions refresh at the title. The trailer has its own filename and leaves the existing teaser and screening room intact.

**Previous build · Visible encounters.**''',1)
p.write_text(s.replace('is a standalone timing study, pending Ryan’s decision.','is the original timing study for the installed effect.'))
p=game/'notes/Release.md'
s=p.read_text().replace('## 18 December · The western roads','''## 18 December · The Broken Bell

[Watch the full campaign trailer](../../STILLWORLD-The-Road-Home-60s.mp4) · [Production notes and credits](Campaign-Trailer.md)

A low bell rings on entering combat. The field separates into gold-edged strips over the battle. The reveal takes 580 ms. Use **X** to skip it or a numbered command to act immediately when ready. Reduced motion opens the battle directly. Practice rounds and retries go straight to combat.

## 18 December · The western roads''',1)
p.write_text(s)
