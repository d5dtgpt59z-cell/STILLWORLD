from pathlib import Path
import subprocess as sp,json
out=Path('../../outputs')
source=dict(A='Trailer',B='Theater/STILLWORLD-Theatrical-Trailer',C='The-Road-Home-60s',D='The-Machine-Never-Stopped',E='Iron-Host-60s',F='Keep-Them-Safe-60s',G='Leave-That-One-60s')
# Out time, source, in time, optional trim to clear supers
cuts=[
(3.75,'F',0),(5.75,'F',7.5),(6.75,'F',9.5,1),(9,'F',11.25),
(11.5,'D',9.75),(14,'D',12.75),
(19,'G',11.75),(19.75,'G',16.75,1),(21,'D',18.75),(22.5,'B',10.25),(25,'C',13),
(36.25,'G',23.75),
(37.25,'A',14.25),(38.25,'D',22.75),(39,'D',37.75),(39.75,'D',39.5),
(40.5,'D',25.5),(41.5,'E',26.25),(42.5,'E',22.625),(44,'G',39.625),(45,'G',41.25),
(60,'G',45)]
def render():
 records=[];at=0
 enc=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','yuv420p','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-threads','5','-preset','veryfast','-crf','16','-an','picture.mp4'],stdin=sp.PIPE)
 for end,k,start,*trim in cuts:
  n=round(end*24)-at
  path=out/('STILLWORLD-'+source[k]+'.mp4')
  filt='fps=24'
  if k in 'ABC' or trim:filt+=',crop=1920:816:0:132,pad=1920:1080:0:132:color=0x040310'
  cmd=['ffmpeg','-v','error','-threads','3','-ss',str(start),'-i',str(path),'-an','-vf',filt,'-frames:v',str(n),'-pix_fmt','yuv420p','-f','rawvideo','-']
  dec=sp.Popen(cmd,stdout=sp.PIPE)
  for i in range(n):
   frame=dec.stdout.read(3110400)
   if len(frame)!=3110400:raise ValueError((k,start,n,i))
   enc.stdin.write(frame)
  assert dec.wait()==0
  records.append(dict(start=at/24,end=end,source=path.name,source_in=start,frames=n))
  at+=n;print(at,k,flush=True)
 enc.stdin.close();assert enc.wait()==0 and at==1440
 Path('timeline.json').write_text(json.dumps(records,indent=2))
if __name__=='__main__':render()
