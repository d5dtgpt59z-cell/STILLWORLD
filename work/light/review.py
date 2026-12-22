from pathlib import Path
import json,subprocess,hashlib,os
w=Path(__file__).resolve().parent
out=w.parents[1]/'outputs'
docs=out/'STILLWORLD-First-Light/notes/checks/lifts'
docs.mkdir(parents=True,exist_ok=True)
ids='galley supper sky field rail city ruins vault camp'.split()
frames=0;summary={}
meta=';FFMETADATA1\ntitle=STILLWORLD · The Postal Lifts\nartist=Magnusoft\n'
args=['ffmpeg','-y','-nostdin','-loglevel','error']
for k in ids:
 name='lift_'+k
 path=w/'movies'/name
 video=path.with_suffix('.mp4')
 info=json.loads(path.with_suffix('.json').read_text())
 assert info['sha256']==hashlib.sha256(video.read_bytes()).hexdigest() and info['fps']==24
 args+=['-threads','2','-i',str(video)]
 end=frames+info['total']
 summary[k]={i:info[i] for i in ['title','total','mix','shots','captions']}
 meta+=f"[CHAPTER]\nTIMEBASE=1/24\nSTART={frames}\nEND={end}\ntitle={info['title']}\n"
 frames=end
(w/'chapters.txt').write_text(meta)
graph=''.join(f'[{i}:v][{i}:a]' for i in range(9))+'concat=n=9:v=1:a=1[big][a];[big]scale=1280:720:flags=neighbor[v]'
video=w/'Review.mp4'
subprocess.run(args+['-i',str(w/'chapters.txt'),'-filter_complex',graph,'-map','[v]','-map','[a]','-map_metadata','9','-map_chapters','9','-r','24','-frames:v',str(frames),'-c:v','libx264','-threads','6','-preset','veryfast','-crf','20','-c:a','aac','-b:a','160k','-movflags','+faststart',str(video)],check=True)
subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(video),'-f','null','-'],check=True)
d=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,duration,nb_frames','-show_chapters','-of','json',str(video)]))
print(frames,d['streams'],len(d['chapters']))
assert len(d['chapters'])==9 and int(d['streams'][0]['nb_frames'])==frames and abs(float(d['streams'][1]['duration'])-frames/24)<.15
(docs/'edit.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2))
os.replace(video,out/'STILLWORLD-The-Postal-Lifts.mp4')
