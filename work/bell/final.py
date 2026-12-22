import subprocess as sp
from pathlib import Path
w=Path('work/bell')
movie=w/'master.mp4'
cmd=['ffmpeg','-nostdin','-y','-loglevel','error','-filter_complex_threads','4']
for x in ['prologue','journey','home']:cmd+=['-threads','3','-i',str(w/(x+'.mp4'))]
graph=[]
for i in range(3):graph.append(f'[{i}:v]setpts=PTS-STARTPTS,setsar=1,pad=1920:1080:0:132:color=black[v{i}]' if i!=1 else '[1:v]setpts=PTS-STARTPTS,setsar=1[v1]')
graph+=['[v0][v1][v2]concat=n=3:v=1:a=0,fps=24[base0]']
for i,(name,start,end,y) in enumerate([('gone',306,372,330),('eight',804,852,330),('subtitle',1320,1428,546)]):
 n=end-start
 cmd+=['-loop','1','-framerate','24','-t',str(n/24),'-i',str(w/(name+'.png'))]
 graph.append(f'[{i+3}:v]format=rgba,fade=in:s=0:n=6:alpha=1,fade=out:s={n-7}:n=6:alpha=1,setpts=PTS-STARTPTS+{start}/24/TB[g{i}]')
 graph.append(f'[base{i}][g{i}]overlay=0:{y}:eof_action=pass:enable=between(t\\,{start}/24\\,{end}/24)[base{i+1}]')
cmd+=['-i',str(w/'mix.wav'),'-i',str(w/'lines.srt'),'-filter_complex',';'.join(graph),'-map','[base3]','-map','6:a','-map','7:s','-c:s','mov_text','-metadata:s:s:0','language=eng','-disposition:s:0','0','-metadata','title=STILLWORLD • The Road Home','-metadata','artist=Magnusoft','-metadata','comment=Campaign trailer. Includes an edited excerpt of Showdown of Misdeeds by Jonathan Shaw, https://opengameart.org/content/showdown-of-misdeeds-rpg-orchestral-essentials-boss-music under CC BY 3.0 https://creativecommons.org/licenses/by/3.0/. Additional music from the STILLWORLD theater score.','-c:v','libx264','-threads','7','-preset','fast','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-b:a','256k','-af','loudnorm=I=-15:TP=-1.5:LRA=10:linear=false,aresample=48000,volume=-1dB','-t','60','-movflags','+faststart',str(movie)]
sp.run(cmd,check=True)
