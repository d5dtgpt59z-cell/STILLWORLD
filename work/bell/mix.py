import numpy as np,subprocess as sp,wave
from pathlib import Path
from functools import lru_cache
w=Path('work/bell');g=Path('outputs/STILLWORLD-First-Light');r=48000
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
def voice(k,t,offset,dur):
 src=decode(w/(k+'.mp3'));y=src[round(r*offset):round(r*(offset+dur))]
 gain=-16-10*np.log10(np.mean(y*y));print(k,offset,'gain',round(gain,1))
 put(y,t,db=gain,tail=.045)
 for dt,vol,side in [(.092,-17,.5),(.166,-20,-.6),(.31,-26,.45)]:put(y,t+dt,db=gain+vol,pan=side)
def bell(at,db=1):
 t=np.arange(r)/r
 y=sum(amp*np.sin(t*2*np.pi*hz)*np.exp(-t*decay) for hz,amp,decay in [(147,.15,9.6),(294,.075,13),(437,.045,22),(795,.024,39),(1176,.012,77)])
 put(np.stack([y,y],1),at,db=db,fade=.008)
theater=g/'theater/audio'
put(theater/'promo.mp3',0,0,10.85,-2,tail=.54)
put(theater/'promo.mp3',12.18,14.19,8.8,-2,fade=.34,tail=.73)
put(g/'audio/music/final.mp3',20.38,24.15,29.23,4,fade=.12,tail=.27)
put(theater/'promo.mp3',51.68,36.52,8.32,1.7,fade=.7,tail=.62)
voice('ridge',4.52,10/24,3.62)
voice('ridge',10.75,275/24,2.06)
voice('wire',15.5,166/24,1.74)
voice('wire',17.72,9.48,2.86)
voice('wire',49.5,328/24,4.34)
fx('page',2.95,1);fx('bell',4.48,1,rate=.73)
fx('magic',7.36,-3,rate=.74);fx('break',9.43,-1,rate=.62)
bell(12.75,5);fx('page',17.22,-1);fx('pickup',18.75,-6)
fx('swing',20.23,1);fx('heavy',20.5,0,rate=.68)
for j in range(5):fx('stepStone',20.55+j*.275,-2,rate=.58,pan=.35-.16*j)
fx('door',22,-4);fx('stepWater',24.74,5,rate=.8);fx('swing',26.07,0)
bell(26.25+35/24,8);fx('swing',27.8,3);fx('strike',28.9,3)
for j,(t,k) in enumerate([(29.63,'magic'),(30.7,'heavy'),(31.72,'strike'),(32.51,'page'),(33.45,'page'),(34.37,'magic')]):fx(k,t,2,pan=(-1)**j*.32)
for j,k in enumerate(['heavy','page','coin','pickup','lever','magic','stepWater','page']):fx(k,35.5+.75*j,-2,pan=(-1)**j*.32)
fx('break',41.6,3,rate=.76);fx('swing',42.84,3,rate=.65)
fx('heavy',45.25,3,rate=.65);fx('swing',46.14,4);fx('strike',46.51,2);fx('block',46.96,3)
fx('magic',47.5,3,rate=.8);fx('heavy',48.28,4,rate=.52)
fx('bell',53.78,0,rate=.74);bell(54.04,3)
a*=np.minimum(1,np.arange(len(a))[::-1]/(r*.27))[:,None]
print('peak',np.abs(a).max(),'rms',np.mean(a*a)**.5)
with wave.open(str(w/'mix.wav'),'wb') as f:
 f.setparams((2,2,r,0,'NONE','none'));f.writeframes((np.tanh(a*1.1)*30500).astype('<i2').tobytes())
