import numpy as np,subprocess as sp,wave
from pathlib import Path
from functools import lru_cache
w=Path('work/sixty');g=Path('outputs/STILLWORLD-First-Light');r=48000
a=np.zeros((r*60,2),float)
@lru_cache(None)
def decode(path):
 return np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(path),'-ac','2','-ar',str(r),'-f','f32le','-']),dtype='<f4').reshape(-1,2).astype(float)
def put(src,at,trim=0,duration=60,db=0,fade=.005,tail=.05,rate=1,pan=0,rev=False):
 x=decode(src) if type(src)!=np.ndarray else src
 y=x[round(trim*r):round((trim+duration*rate)*r)]
 if rev:y=y[::-1]
 if rate!=1:
  ind=np.arange(0,len(y)-1,rate)
  y=np.stack([np.interp(ind,np.arange(len(y)),ch) for ch in y.T],axis=1)
 start=round(r*at);n=min(len(y),len(a)-start)
 t=np.arange(n)/r
 env=np.minimum(np.minimum(t/fade,(n/r-t)/tail),1).clip(0,1)
 a[start:start+n]+=y[:n]*env[:,None]*10**(db/20)*[min(1,1-pan),min(1,1+pan)]
def fx(name,t,db=0,**args):put(g/'audio/effects'/(name+'.mp3'),t,db=db,**args)
def bell(at,db=1):
 t=np.arange(r)/r
 y=sum(amp*np.sin(t*2*np.pi*hz)*np.exp(-t*decay) for hz,amp,decay in [(147,.15,9.6),(294,.075,13),(437,.045,22),(795,.024,39),(1176,.012,77)])
 put(np.stack([y,y],1),at,db=db,fade=.008)
theater=g/'theater/audio'
# All video and dialogue stems excluded. Only instrumental cues and Foley.
put(theater/'promo.mp3',0,0,10.2,-2,fade=.26,tail=1.1)
put(g/'audio/music/title.mp3',9.4,8,9.4,1,fade=.54,tail=.6)
put(g/'audio/music/final.mp3',18.49,24.15,32,3,fade=.045,tail=.36)
put(theater/'promo.mp3',51.54,36.52,8.4,2,fade=.94,tail=.72)
def hit(at,vol=0):
 t=np.arange(2*r)/r
 y=.41*np.sin(2*np.pi*(42*t+3.8*(1-np.exp(-t*18))))*np.exp(-3.7*t)
 put(np.stack([y,y],1),at,db=vol,fade=.003)
rng=np.random.default_rng(177)
def wind(at,n,db):
 x=rng.normal(size=(int(n*r),2))
 for j in range(2):x[:,j]=np.convolve(x[:,j],np.hanning(65)/5,'same')
 put(x,at,db=db,fade=n*.75,tail=n*.25)
fx('page',.58,-5,rate=.59);wind(0,3.2,-28)
for at in (2.5,4.5,7.5,12.5,18.5,26.5,41.4,45,48,50,54.5):
 hit(at);fx('heavy',at,1,rate=.72);wind(at-.55,.72,-23)
fx('break',2.57,3,rate=.48);fx('stepStone',4.65,2);fx('door',5.47,-2)
fx('lever',6.79,3,rate=.58);bell(7.5,6);fx('magic',7.61,2,rate=.55)
fx('bell',9.52,1,rate=.75)
for j in range(6):
 fx('lever',12.51+j*.5,-3,rate=.75 if j%2 else 1,pan=.3*(-1)**j)
for j in range(10):fx('stepStoneB' if j%2 else 'stepStone',15.58+j*.17,-3,pan=-.45+j*.09)
fx('bell',17.51,4,rate=.64);fx('break',18.5,5,rate=.63);wind(18.2,3.5,-26)
for j in range(5):fx('stepStone',22.75+j*.28,2,rate=.55)
fx('stepWater',24.26,5,rate=.7);fx('swing',25.56,3,rate=.63);wind(26.1,3.4,-23)
fx('page',30,3);bell(30.12,3)
for j,name in enumerate(['heavy','page','coin','pickup','lever','magic','stepWater','page']):fx(name,31.5+j*.75,0,pan=.36*(-1)**j)
fx('page',37.6,3,rate=.6);fx('page',39.5,3);fx('swing',40.55,1);bell(41.37,9);fx('break',41.55,4)
for name,t in [('magic',42.2),('strike',43.32),('block',44.32),('swing',44.8),('heavy',45.15),('lever',46),('bell',46.75),('magic',47.5),('heavy',48.15),('break',49.5),('bell',50.02)]:fx(name,t,3,rate=.8)
a[int(50.56*r):int(51.45*r)]*=np.maximum(0,1-np.arange(int(51.45*r)-int(50.56*r))[:,None]/4800)
fx('stepWood',52.01,-3);wind(53.15,1.82,-29);bell(54.52,6);fx('bell',54.5,3,rate=.72);fx('magic',55.1,-4);fx('lever',59.34,-2,rate=.72)
a*=np.minimum(1,np.arange(len(a))[::-1]/(r*.27))[:,None]
print('peak',np.abs(a).max(),'rms',np.mean(a*a)**.5)
with wave.open(str(w/'mix.wav'),'wb') as f:
 f.setparams((2,2,r,0,'NONE','none'));f.writeframes((np.tanh(a*1.1)*30500).astype('<i2').tobytes())
