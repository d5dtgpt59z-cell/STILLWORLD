"""Extract posters and verify frame counts and movement before copying to the local site."""
from pathlib import Path
import shutil,subprocess,json,hashlib
out=Path(__file__).resolve().parents[3]/'outputs/stillworld/connected'
report=json.loads(Path('report.json').read_text())
for name,poster in [('rillport','6.95'),('sea','0.5'),('ray','0.1')]:
    clip=Path(name+'.mp4')
    jpg=Path(name+'.jpg')
    payload=clip.read_bytes()
    assert payload.index(b'moov')<payload.index(b'mdat')
    stats=report['clips'][name]
    assert hashlib.sha256(payload).hexdigest()==stats['sha256']
    records=subprocess.check_output(['ffmpeg','-xerror','-loglevel','error','-i',str(clip),'-f','framemd5','pipe:1'],text=True)
    hashes=[r.split(',')[-1].strip() for r in records.splitlines() if not r.startswith('#')]
    assert len(set(hashes))>0.9*len(hashes) and len(hashes)==int(stats['stream']['nb_frames'])
    subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',poster,'-i',str(clip),'-frames:v','1','-q:v','2',str(jpg)],check=True)
    for src in [clip,jpg]:shutil.copyfile(src,out/src.name)
    print(name,len(set(hashes)),len(hashes),jpg.stat().st_size)
    stats.update(faststart=True,posterTime=float(poster),distinctFrames=len(set(hashes)))
Path('report.json').write_text(json.dumps(report,indent=2))
