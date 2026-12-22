from pathlib import Path
import subprocess as sp,concurrent.futures,json,os
w=Path('work/bell');g=Path('outputs/STILLWORLD-First-Light')
files=(w/'files.txt').read_text().splitlines()+(w/'more.txt').read_text().splitlines()+[str(w/'take.mp4')]
shots=[]
def cut(end,source,start,style='film',speed=1):
 first=shots[-1]['end'] if shots else 0
 shots.append(dict(id=len(shots),begin=first,end=round(end*24),file=files[source],offset=start,style=style,rate=speed))
# The letter and the empty streets.
cut(3,0,.12,'top')
cut(4.5,4,5.6)
cut(6,0,4.1,'top')
cut(8,21,3.7)
cut(10.75,21,8.25,'film',1.85)
cut(12.75,0,716/24,'top')
cut(15.5,21,22.7,'card')
cut(17.25,17,166/24,'top')
cut(18.5,24,3.6)
cut(20.5,17,9.4,'top')
# Cross the islands.
cut(22,1,5.1,'game')
cut(23.25,31,1.6,'game')
cut(24.75,12,10.4,'game',1.2)
cut(26.25,1,12.4,'game')
cut(29.5,32,0,'play')
cut(30.5,10,7.48,'hit')
cut(31.5,10,11.18,'hit')
cut(32.5,10,14.12,'hit')
# The return post and the people who take it on.
cut(33.5,7,4.8)
cut(35.5,7,5.86,'cast')
cut(36.25,23,5.4)
cut(37,24,7.1)
cut(37.75,25,3.6)
cut(38.5,26,6.5)
cut(39.25,27,7.15)
cut(40,28,4.1)
cut(40.75,29,4.15)
cut(41.5,30,4.3)
# The split, the ruined coast, then the Seven Windows.
cut(43,8,10.57, 'film',1.65)
cut(45.25,1,23.7,'game',1.2)
cut(46.25,19,.95)
cut(47,10,19.25,'hit')
cut(47.5,10,23.71,'hit')
cut(48.25,19,5.3)
cut(49.5,19,8.55,'reveal')
cut(50.79,17,328/24,'top')
cut(53.83,17,359/24,'top')
cut(60,21,28.55,'title')
(w/'timeline.json').write_text(json.dumps(shots,indent=2))
folder=w/'master';folder.mkdir(exist_ok=True)
def make(q):
 i=q['id'];src=q['file'];n=q['end']-q['begin'];style=q['style'];speed=q['rate']
 path=folder/('%02d.mp4'%i)
 if i not in [*range(10,18),28,31,32]:
  return
 if path.exists() and path.stat().st_size>10000:return
 vf=[f'setpts=(PTS-STARTPTS)/{speed}','fps=24','setsar=1']
 if i in range(10,18):
  scale='scale=1920:1080:flags='
  if i==14:vf+=[scale+'neighbor:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709']
  else:vf+=[scale+'lanczos']
 elif i in [31,32]:vf+=['crop=iw*.67:ih*.506:iw*.13:ih*.193','scale=1920:816:flags=lanczos']
 else:vf+=['scale=1920:1080:flags=lanczos','crop=1920:816:0:132']
 if style in ['card','cast']:vf+=['eq=brightness=-0.13:saturation=0.7','colorchannelmixer=rr=0.39:gg=0.38:bb=0.56']
 if i==0:vf+=['fade=in:0:10']
 if style in ['card','reveal']:vf+=['fade=out:'+str(n-6)+':6']
 if style=='title':vf+=['fade=out:'+str(n-17)+':16']
 vf+=['setsar=1','tpad=stop_mode=clone:stop_duration=1','format=yuv420p']
 cmd=['ffmpeg','-v','error','-nostdin','-y','-threads','2','-ss',str(q['offset']),'-t',str(n/24*speed+.18),'-i',src,'-colorspace','bt709','-color_range','tv','-an','-vf',','.join(vf),'-frames:v',str(n),'-c:v','libx264','-threads','3','-preset','veryfast','-crf','14',str(path)]
 sp.run(cmd,check=True)
 actual=int(sp.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=nb_frames','-of','csv=p=0',str(path)]).decode().strip().strip(','))
 assert actual==n,(i,actual,n)
 print(i,actual,flush=True)
with concurrent.futures.ThreadPoolExecutor(3) as pool:list(pool.map(make,shots))

for name,ids in [('prologue',range(10)),('journey',range(10,18)),('home',range(18,38))]:
 lines=[]
 for i in ids:
  path='master' if i in [*range(10,18),28,31,32] else 'cut'
  lines.append(f"file '{path}/{i:02}.mp4'")
 (w/(name+'.txt')).write_text('\n'.join(lines)+'\n')
 sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(w/(name+'.txt')),'-c','copy',str(w/(name+'.mp4'))],check=True)
