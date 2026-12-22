import re,shutil,subprocess,pathlib
w=pathlib.Path(__file__).resolve().parent
s=w.parents[1]/'outputs/STILLWORLD-First-Light'
kit=w/'staging/STILLWORLD-Compact'
html=(s/'index.html').read_text().replace('<script src="assets.js"></script>','<script src="assets.js"></script>\n<script src="compact/world.js"></script>')
(kit/'index.html').write_text(html)
for f in re.findall('<script src="([^"]+)"',html):
 old=w/'backup/source'/f
 if (s/f).exists() and (not old.exists() or (s/f).read_bytes()!=old.read_bytes()):
  print(f,(s/f).stat().st_size-(old.stat().st_size if old.exists() else 0));shutil.copyfile(s/f,kit/f)
subprocess.run(['node',kit/'build.cjs',w/'candidate.html'],check=True)
