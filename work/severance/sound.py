import numpy as np,json,subprocess as sp,base64,pathlib,re
from pathlib import Path
S=Path('../../outputs/STILLWORLD-First-Light')
R=24000
takes=json.load(open('takes.json'))
book=json.load(open('script.json'))
catalog=json.load(open('catalog.json'))
clock=[int(n) for n in re.findall(r"^ take\('[a-z]+',(\d+)",(S/'severance.js').read_text(),re.M)]
starts=np.cumsum([0]+clock[:-1])
book['severance']=[[int(a+12),int(a+n-9),who,t,k,who] for (k,who,t,d),a,n in zip(takes,starts,clock)]
catalog['severance']=[None,None,sum(clock)]
def ff(cmd,data=None):
 return sp.check_output(['ffmpeg','-loglevel','error','-y']+cmd,input=data)
raw=['-f','f32le','-ar',str(R),'-ac','1']
def mp3(pcm):
 return base64.b64encode(ff(raw+['-i','-','-b:a','48k','-f','mp3','-'],pcm.astype('f').tobytes())).decode()
score=np.zeros(sum(clock)*1000);rng=np.random.default_rng(1945)
def hit(start,hz,dur,amp,flavor='bow'):
 j=int(start*R);t=np.arange(min(len(score)-j,int(dur*R)))/R
 phase=2*np.pi*t*hz
 if flavor=='bow':
  wave=sum(np.sin(phase*v+.15*np.sin(t*27))+.32*np.sin(phase*v*2) for v in [.997,1.003])*.45
  env=np.minimum(1,t/.44)*np.minimum(1,(dur-t)/.86)
 elif flavor=='bell':
  wave=sum(np.sin(phase*v)/v for v in [1,2.01,2.97,4.18]);env=np.exp(-4*t/dur)
 elif flavor=='blast':
  wave=np.sin(phase*(1.6-.44*t))+np.convolve(rng.normal(size=len(t)),np.ones(22)/5,'same');env=np.exp(-5*t/dur)
 else:
  wave=np.sin(phase*(1+.23*np.exp(-t*24)));env=np.exp(-5*t/dur)
 score[j:j+len(t)]+=amp*wave*env*np.minimum(t/.012,1)
def hz(n):return 440*2**((n-69)/12)
for i,a in enumerate(starts/24):
 d=clock[i]/24
 if i in [9,10]:continue
 root=[38,34,31,33,38,36,34,31,33,33,33,38,33,38][i]
 for step in [0,7,12,15 if i<11 else 16,26]:hit(a,hz(root+step),d+.7,.029 if step<12 else .012)
 if i<9:
  for j in np.arange(0,d,.72):hit(a+j,hz(root+12),.59,.05,'beat')
 if i in [2,3,6,11,13]:
  for j,n in enumerate([69,73,71,64] if i!=13 else [69,73]):hit(a+.6+j*.78,hz(n),2,.021,'bell')
for i,u in [(0,44),(1,20),(4,9),(8,81)]:hit((starts[i]+u)/24,51,2.2,.12,'blast')
for i in [5,7,11]:
 for j in range(3):hit(starts[i]/24+.46+j*1.37,277 if i!=11 else 440,3,.063,'bell')
for t in np.arange(starts[9]/24,starts[10]/24,1.28):hit(t,65,.66,.11,'beat');hit(t+.22,57,.62,.081,'beat')
score[-R:]*=np.linspace(1,0,R)
assets={'warScore':mp3(score)}
for k,rows in book.items():
 pcm=np.zeros(catalog[k][2]*1000)
 for i,(a,b,who,line,name,actor) in enumerate(rows):
  f=Path('speech/'+name+'.mp3')
  wav=np.frombuffer(ff(['-i',str(f)]+raw+['-']),dtype='f')
  idx=np.flatnonzero(abs(wav)>.008);assert len(idx),name
  wav=wav[max(0,idx[0]-1200):idx[-1]+2000]
  duration=min(b+3,rows[i+1][0]-2 if i+1<len(rows) else len(pcm)//1000-1)-a
  pitch={'Pip':1.115,'Young':1.13,'Girl':1.095,'Noll':1.14,'Sable':1.042,'Morrow':.93,'Archive':.94,'Vesper':1.06}.get(actor,1)
  speed=max(1,len(wav)/(duration*1000-900))
  if speed>1.28:print('fast',name,speed)
  wav=np.frombuffer(ff(raw+['-i','-','-af',f'asetrate={round(R*pitch)},aresample={R},atempo={speed/pitch}']+raw+['-'],wav.tobytes()),dtype='f').copy()[:duration*1000]
  wav*=min(.8/max(abs(wav)),.104/np.sqrt(np.mean(wav*wav)));wav[-480:]*=np.linspace(1,0,480)
  pcm[a*1000:a*1000+len(wav)]+=wav
 assets['dub_'+k]=mp3(pcm)
 if k=='severance':ff(raw+['-i','-','-b:a','128k','qa/opening.mp3'],(pcm+score).astype('f').tobytes())
patch={k:[row[:4] for row in v] for k,v in book.items() if k!='severance'}
(S/'theater/dub.js').write_text('Object.assign(TheaterAudio,'+json.dumps(assets)+');\nwindow.FilmScript='+json.dumps(patch,ensure_ascii=False)+';\n')
print(len(book),sum(map(len,book.values())),len(score)/R)
