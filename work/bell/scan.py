from pathlib import Path
import subprocess as sp,concurrent.futures
p=Path('work/bell')
files=[*Path('outputs/STILLWORLD-First-Light/notes/checks/overland').glob('*.mp4'),*sorted(Path('work/films/renders').glob('*.mp4')),Path('work/vfx/current.mp4'),Path('work/eight/film/08-On-the-Other-Side.mp4'),Path('work/dungeons/footage/Grove-walk.mp4'),Path('work/quests/films/cuts/Traveler-2-Sable-The-Shore-in-Pencil.mp4'),Path('work/slice/cine/music-only/02-Six-Strokes.mp4')]
def scan(pair):
 i,f=pair
 t=float(sp.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(f)]))
 print(i,f.stem,t,flush=True)
 sp.run(['ffmpeg','-loglevel','error','-y','-threads','2','-i',str(f),'-vf',f'fps={8/t},scale=140:78,tile=8x1','-frames:v','1',str(p/f'scan{i}.jpg')])
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(scan,enumerate(files)))
(p/'files.txt').write_text('\n'.join(map(str,files)))
