from pathlib import Path
import subprocess,json,hashlib
w=Path(__file__).resolve().parent
dest=w.parents[1]/'outputs/STILLWORLD-First-Light/notes/checks/films'
dest.mkdir(parents=True,exist_ok=True)
names='Lamps Line Letter Sleeve Seven Arms Note Two'.split()
start=0
meta=';FFMETADATA1\ntitle=STILLWORLD · The Return Post\n'
concat=[];check=[]
for i,key in enumerate(names):
 p=w/'renders'/('post'+key)
 data=json.loads(p.with_suffix('.json').read_text())
 assert data['sha256']==hashlib.sha256(p.with_suffix('.mp4').read_bytes()).hexdigest()
 finish=start+data['total']
 meta+=f"[CHAPTER]\nTIMEBASE=1/24\nSTART={start}\nEND={finish}\ntitle={data['title']}\n"
 concat.extend(['-i',str(p.with_suffix('.mp4'))])
 check.append([data['title'],start,finish,len(data['checkedFrames'])])
 (dest/(p.name+'.json')).write_text(json.dumps(data,indent=2))
 start=finish
assert start==2880
(w/'chapters.txt').write_text(meta)
movie=dest/'The-Return-Post.mp4'
graph=''.join(f'[{i}:v][{i}:a]' for i in range(8))+'concat=n=8:v=1:a=1[big][a];[big]scale=960:540:flags=lanczos[v]'
subprocess.run(['ffmpeg','-y','-loglevel','error',*concat,'-i',str(w/'chapters.txt'),'-filter_complex',graph,'-map','[v]','-map','[a]','-map_metadata','8','-map_chapters','8','-r','24','-frames:v','2880','-c:v','libx264','-threads','5','-preset','fast','-crf','18','-c:a','aac','-b:a','160k','-movflags','+faststart',str(movie)],check=True)
data=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,duration,nb_frames','-show_chapters','-of','json',str(movie)]))
print(data['streams'],len(data['chapters']),check)
assert len(data['chapters'])==8 and int(data['streams'][0]['nb_frames'])==2880
subprocess.run(['ffmpeg','-loglevel','error','-i',str(movie),'-f','null','-'],check=True)
