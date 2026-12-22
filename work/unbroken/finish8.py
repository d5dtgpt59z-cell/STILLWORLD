from pathlib import Path
import shutil,zipfile,json
out=Path('../../outputs')
for f in json.load(open('hashes8.json')):
 k=Path(f).relative_to('stillworld')
 shutil.copyfile(Path('web8')/f,out/k)
with zipfile.ZipFile(out/'STILLWORLD-site-07.zip') as a, zipfile.ZipFile(out/'STILLWORLD-site-08.zip','w',zipfile.ZIP_STORED) as z:
 for name in a.namelist():
  if 'harbor-flight.' not in name and not (Path('web8')/name).is_file():z.writestr(a.getinfo(name),a.read(name))
 for name in json.load(open('hashes8.json')):z.write(Path('web8')/name,name)
with zipfile.ZipFile(out/'STILLWORLD-site-08.zip') as z:assert z.testzip()==None
with zipfile.ZipFile(out/'STILLWORLD-First-Flight-Cast-source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for f in 'THREE-LICENSE.txt market.js detail.js engraving.js launch.js clock.js harbor.js tower.js shot.js sky.js three.min.js stage.html render.sh cast.sh render.py score/new.wav score/new.py score/requirements.txt web8/stillworld/stillworld/cast-flight.js intro.css'.split():z.write(f)
 z.writestr('README.txt','First Flight | 35 s | 1050 frames at 30 fps. Serve stage.html locally. Call frame(seconds) in the browser to scrub the single camera path. For standalone rendering, run render.py frames with Python Playwright and Chrome, creating a frames folder first. The supplied cast.sh uses castframes instead of frames. Mux score/new.wav as in cast.sh. The project shell wrappers and their output paths assume the original workspace.')
