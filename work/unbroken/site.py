from pathlib import Path
import shutil,zipfile,hashlib,json
src=Path('../tides/public')
out=Path('web/stillworld')
assets=out/'stillworld'
assets.mkdir(parents=True,exist_ok=True)
page=(src/'index.html').read_text()
assert 'data-clip="light"' in page
page=page.replace('crossing.js','first-flight.js').replace('</head>','<style>'+Path('intro.css').read_text()+'</style></head>')
page=page.replace('class="btn" data-clip="light"','class="btn" id="startFilm"').replace('Watch trailer</button></div>','Watch intro</button></div>\n<button class="moreFilm" data-clip="light">Watch trailer</button>')
assert 'Watch intro' in page
page=page.replace('<dialog id="viewer">','''<dialog id="premiere" aria-label="StillWorld cinematic introduction"><video id="flight" playsinline preload="none" tabindex="0" aria-label="A winged letter flies from a clockwork tunnel across the harbor to the bell tower. Press Space to pause or Escape to close."></video><button id="resumeFilm" aria-label="Resume"><svg><use href="#play"/></svg></button><button id="leaveFilm" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M5 5L19 19M5 19L19 5" stroke="currentColor" stroke-width="2"/></svg></button></dialog>
<dialog id="viewer">''')
(out/'index.html').write_text(page)
js=(src/'stillworld/crossing.js').read_text().replace("asset=n=>'stillworld/'+n+'.webp'", "asset=n=>'stillworld/'+n+'.webp'+(n==='Venn'?'?portrait=2':'')").replace(";$('video').play()", ";$('#media video').play()")
(assets/'first-flight.js').write_text(js+'\n'+Path('intro.js').read_text())
shutil.copyfile('../tides/venn/Venn.webp',assets/'Venn.webp')
shutil.copyfile('first-flight.mp4',assets/'first-flight.mp4')
hashes={}
with zipfile.ZipFile('firstflight06.zip','w',zipfile.ZIP_STORED) as z:
 for a in sorted(out.rglob('*')):
  if a.is_file():
   a.chmod(0o644)
   key=a.relative_to('web').as_posix()
   z.write(a,key)
   hashes[key]=hashlib.sha256(a.read_bytes()).hexdigest()
Path('hashes.json').write_text(json.dumps(hashes,indent=2))
