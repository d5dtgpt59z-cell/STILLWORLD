from pathlib import Path
import shutil,zipfile,json
out=Path('../../outputs')
for f in json.load(open('hashes.json')):
 k=Path(f).relative_to('stillworld')
 shutil.copyfile(Path('web')/f,out/k)
with zipfile.ZipFile(out/'STILLWORLD-site-05.zip') as a, zipfile.ZipFile(out/'STILLWORLD-site-06.zip','w',zipfile.ZIP_STORED) as z:
 for name in a.namelist():
  if not (Path('web')/name).is_file():z.writestr(a.getinfo(name),a.read(name))
 for name in json.load(open('hashes.json')):z.write(Path('web')/name,name)
with zipfile.ZipFile(out/'STILLWORLD-site-06.zip') as z:assert z.testzip()==None
with zipfile.ZipFile(out/'STILLWORLD-First-Flight-source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in 'clock.js harbor.js tower.js shot.js sky.js three.min.js stage.html render.sh encode.sh render.py score/mix.wav score/compose.py score/requirements.txt intro.js intro.css'.split():z.write(f)
 z.writestr('README.txt','First Flight | 26 s | 780 frames at 30 fps. Serve stage.html locally. Call frame(seconds) in the browser to scrub the single camera path. For standalone rendering, run render.py frames with Python Playwright and Chrome, creating a frames folder first. Mux score/mix.wav as in encode.sh. The project shell wrappers and their output paths assume the original workspace.')
