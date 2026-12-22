from pathlib import Path
d=Path(__file__).resolve().parent
def edit(path,pairs):
 p=Path(path)
 s=p.read_text()
 for a,b in pairs:
  assert s.count(a)==1,(path,a,s.count(a))
  s=s.replace(a,b)
 p.write_text(s)
