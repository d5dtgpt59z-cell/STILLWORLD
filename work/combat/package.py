from pathlib import Path
import hashlib, shutil, json, zipfile, re, subprocess
work=Path(__file__).resolve().parent
out=work.parents[1]/'outputs'
root=out/'STILLWORLD-Battle-System'
notes=root/'notes'
capture=work/'capture'/'final'
qa=work/'final-qa'
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
r=json.loads((capture/'report.json').read_text())
p=json.loads((qa/'input.json').read_text())
assert len(p['tests'])==3 and all(t['passed'] and not t['errors'] for t in p['tests'])
assert p['sha256']==sha(root.with_suffix('.html'))
assert r['frames']==2034 and not r['errors'] and not r['brokenImages'] and not r['issues']
for n,h in r['sha256'].items():
    assert sha(root/n)==h,n
for name in ['alert','opening','aim','guide','phase','loss','bridge-win','mine-win']:
    shutil.copy2(qa/(name+'.png'),notes)
shutil.copy2(qa/'input.json',notes)
shutil.copy2(capture/'report.json',notes/'capture.json')
for n in ['bridge','mine']:
    shutil.copy2(capture/'review'/(n+'.png'),notes)
shutil.copy2(work/'reviewer/final/boss-toll-1-post.png',notes/'last-toll.png')
shutil.copy2(capture/'08-relay-counter.png',root.with_suffix('.png'))
shutil.copy2(capture/'gameplay.mp4',root.with_suffix('.mp4'))
assert len(list((root/'assets').glob('*.png')))==29
assert not re.search('<script src=|https?://',root.with_suffix('.html').read_text())
for path in root.rglob('*.md'):
    for m in re.finditer(r'\]\(([^)]+)\)',path.read_text()):
        assert (path.parent/m[1]).is_file(),m[1]
assert sha(root.with_suffix('.html'))==sha(work/'check.html')
members=[path for path in sorted(root.rglob('*')) if path.is_file() and not path.name.startswith('.') and '__pycache__' not in str(path)]
members.extend(root.with_suffix(ext) for ext in ('.html','.mp4','.png'))
target=root.with_suffix('.zip')
with zipfile.ZipFile(target,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=4) as z:
    for path in members:
        z.write(path,path.relative_to(out),compress_type=zipfile.ZIP_STORED if path.suffix in ('.png','.mp4') else zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(target) as z:
    assert z.testzip() is None
    for m in z.namelist():
        assert hashlib.sha256(z.read(m)).hexdigest()==sha(out/m)
    print(len(z.namelist()),'members verified')
print('ZIP bytes',target.stat().st_size,'HTML hash',sha(root.with_suffix('.html')))
