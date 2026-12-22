from pathlib import Path
d=Path('../../work/finish/battle')
def edit(path,mods):
 p=Path(path);s=p.read_text()
 for a,b in mods:
   assert s.count(a)==1,(path,a,s.count(a))
   s=s.replace(a,b)
 p.write_text(s)
