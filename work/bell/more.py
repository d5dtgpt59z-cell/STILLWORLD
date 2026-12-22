from pathlib import Path
import subprocess as sp,concurrent.futures
p=Path('work/bell')
files=[*sorted(Path("outputs/STILLWORLD-Theater").glob("*.mp4")),*sorted(Path("work/quests/films/cuts").glob("*.mp4")),Path("outputs/STILLWORLD-First-Light/notes/checks/towns/Lantern-Bay.mp4")]
def scan(pair):
 i,f=pair
 t=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(f)]))
 print(i,f.stem,t,flush=True)
 sp.run(['ffmpeg','-loglevel','error','-y','-threads','2','-i',str(f),'-vf',f'fps={8/t},scale=140:78,tile=8x1','-frames:v','1',str(p/f'scan{i}.jpg')])
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(scan,enumerate(files,15)))
(p/'more.txt').write_text('\n'.join(map(str,files)))
