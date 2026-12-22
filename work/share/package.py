from pathlib import Path
import zipfile,json,hashlib
out=Path('../../outputs')
src=out/'index.html'
img='stillworld/party-share-01.jpg'
url='https://builtbymagnus.com/stillworld/'
title='STILLWORLD — The Road Home'
desc='The town vanished. The mail didn’t. Deliver seven letters and bring your friends home in a 16-chapter pixel art RPG.'
alt='The eight travelers of STILLWORLD race past a falling bell tower under a blazing eclipse.'
meta={'og:type':'website','og:url':url,'og:site_name':'Magnusoft','og:title':title,'og:description':desc,'og:image':url+img,'og:image:secure_url':url+img,'og:image:type':'image/jpeg','og:image:width':'1200','og:image:height':'630','og:image:alt':alt,'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':desc,'twitter:image':url+img,'twitter:image:alt':alt}
tags='<link rel="canonical" href="'+url+'">\n'+''.join('<meta '+('property' if k.startswith('og:') else 'name')+'="'+k+'" content="'+v+'">\n' for k,v in meta.items())
s=src.read_text()
assert 'og:image' not in s
Path('before.html').write_text(s)
src.write_text(s.replace('<link rel="preload"',tags+'<link rel="preload"',1))
changed=['stillworld/'+img,'stillworld/index.html']
with zipfile.ZipFile('STILLWORLD-share-04.zip','w',zipfile.ZIP_DEFLATED) as z:
 for k in changed:z.write(out/k.split('/',1)[1],k)
with zipfile.ZipFile('STILLWORLD-share-04.zip') as z,zipfile.ZipFile(out/'STILLWORLD-site-03.zip') as old,zipfile.ZipFile(out/'STILLWORLD-site-04.zip','w',zipfile.ZIP_DEFLATED,compresslevel=4) as new:
 assert z.namelist()==changed and z.testzip()==None and old.read('stillworld/index.html')==s.encode()
 for k in old.namelist():
  if k not in changed:new.writestr(k,old.read(k))
 for k in changed:new.writestr(k,z.read(k))
m=Path('../contact/live-manifest.json')
d=json.loads(m.read_text())
for f in [img,'index.html']:d[f]=hashlib.sha256((out/f).read_bytes()).hexdigest()
m.write_text(json.dumps(d))
