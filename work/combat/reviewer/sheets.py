from PIL import Image,ImageDraw
from pathlib import Path
import subprocess,os,json,sys
os.chdir(Path(__file__).parent)
src=Path('../capture/'+sys.argv[1])
a=json.loads((src/'report.json').read_text())
def sheet(name,start,step,nx,ny,l,t,w,h,scale=1):
 out=Image.new('RGB',(nx*w*scale,ny*(h*scale+15)))
 d=ImageDraw.Draw(out)
 p=subprocess.Popen(['ffmpeg','-v','error','-ss',str(start),'-i',str(src/'gameplay.mp4'),'-vf',f'select=not(mod(n\\,{step}))','-vsync','0','-frames:v',str(nx*ny),'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
 for i in range(nx*ny):
  data=p.stdout.read(960*540*3)
  if not data: break
  im=Image.frombytes('RGB',(960,540),data)
  x=(i%nx)*w*scale;y=(i//nx)*(h*scale+15)
  out.paste(im.crop((l,t,l+w,t+h)).resize((w*scale,h*scale),Image.Resampling.NEAREST),(x,y+15))
  d.text((x,y),f'{start+i*step/60:.3f}',fill='white')
 p.wait()
 out.save(src.name+'-'+name+'.png')

sheet('punch',11.25,4,3,7,83,83,567,295)
sheet('rush',15.2,3,3,6,217,152,466,222)
sheet('slip',16.32,5,3,4,245,51,442,427)
sheet('bat',21.9,4,3,5,30,99,590,270)
sheet('pip',28.56,3,4,5,755,208,205,182,2)
sheet('coals',32.12,4,3,5,141,169,537,215)
