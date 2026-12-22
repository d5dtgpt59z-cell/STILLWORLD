from PIL import Image,ImageDraw
from pathlib import Path
import subprocess,os,json,sys
os.chdir(Path(__file__).parent)
src=Path('../'+sys.argv[1] if len(sys.argv)>1 else '../movie1')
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
sheet('pull',20.95,2,8,3,639,193,110,168,2)
sheet('bell',21.2,4,6,2,580,0,177,325)
sheet('run',18.15,5,4,5,395,260,340,120)
sheet('south',38.9,5,6,2,623,222,131,194,2)
sheet('well',39.91,5,4,5,638,260,290,155)
sheet('sea',22.0,40,2,3,205,0,440,266)
sheet('text',26.9,100,2,4,0,370,960,170)
if src.name=='movie2':
 sheet('eyes-sable',4.52,2,6,2,780,330,86,48,3)
 sheet('eyes-venn',35.11,2,6,2,125,330,90,48,3)
 sheet('well-reach',42.20,3,4,4,705,185,235,220)
 sheet('well-hold',42.4,33,4,3,688,145,272,255)
 sheet('clock',15.53,8,5,3,356,0,232,243)
 sheet('near',18.3,3,5,5,462,203,176,170)
 sheet('pass',18.95,2,5,4,527,266,170,104,2)
 sheet('front',38.94,3,5,4,630,223,109,196,2)
 sheet('end',48.1,9,3,3,565,77,395,400)
