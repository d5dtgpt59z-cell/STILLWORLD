import numpy as np,subprocess as sp,wave
from pathlib import Path
from functools import lru_cache
w=Path('work/homefire');g=Path('outputs/STILLWORLD-First-Light');r=48000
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
put(w/'music.wav',0,db=3.85,fade=.1,tail=.48)
def hit(at,vol=0):
 t=np.arange(2*r)/r
 y=.41*np.sin(2*np.pi*(42*t+3.8*(1-np.exp(-t*18))))*np.exp(-3.7*t)
 put(np.stack([y,y],1),at,db=vol,fade=.003)
rng=np.random.default_rng(177)
def wind(at,n,db):
 x=rng.normal(size=(int(n*r),2))
 for j in range(2):x[:,j]=np.convolve(x[:,j],np.hanning(65)/5,'same')
 put(x,at,db=db,fade=n*.75,tail=n*.25)


for at in (.05,1.76,3.75,6.02,6.75,11.5,19.75,22.5,36.25,40.5,42.95,55.5):
 hit(at,-1);fx('heavy',at,0,rate=.71);wind(max(0,at-.49),.68,-23)
for at in (.28,1.87,19.83,43.02):fx('break',at,3,rate=.62)
fx('lever',4.65,3,rate=.6);fx('lever',6,3,rate=.7);bell(6.78,5);fx('bell',9,2,rate=.6)
for j in range(5):fx('lever',11.62+j*.43,-3,rate=.7+.2*(j%2))
fx('page',14.3,-3);fx('stepWood',16,-3);fx('bell',19,2,rate=.58);wind(19.65,2.8,-25)
for at,v in [(25.4,.055),(25.58,.038),(33.87,.032)]:
 t=np.arange(r)/r
 y=v*sum(np.sin(t*2*np.pi*f)*np.exp(-d*t) for f,d in [(1420,10),(2340,14),(3360,21)])
 put(np.stack([y,y*.8],1),at,fade=.001)
wind(34.65,1.83,-24)
for j in range(5):fx('stepStoneB' if j%2 else 'stepStone',36.26+.2*j,0)
for j in range(4):fx('lever',37.25+.22*j,1,rate=.71)
fx('page',38.34,4);fx('page',39.08,4,rate=.6);wind(39.52,1.95,-21)
fx('swing',41.6,3);fx('heavy',41.95,3,rate=.75);fx('lever',42.55,3);fx('swing',44.16,2);fx('strike',44.45,4);hit(44.48)
a[int(45*r):int(45.98*r)]*=np.maximum(0,1-np.arange(int(45.98*r)-int(45*r))[:,None]/2000)
t=np.arange(r)/r
y=sum(np.sin(2*np.pi*t*f)*v*np.exp(-k*t) for f,v,k in [(117,.29,21),(315,.21,30),(502,.1,36),(715,.03,5)])
put(np.stack([y,y],1),45.09,fade=.001)
fx('stepWood',45.09,4,rate=.69);fx('page',46.55,-1,rate=.53)
bell(47.56,-6);wind(53.5,2.35,-30);bell(55.51,4)
fx('bell',55.52,2,rate=.73);fx('magic',55.72,-5);fx('lever',59.42,-4,rate=.65)
a*=np.minimum(1,np.arange(len(a))[::-1]/(r*.27))[:,None]
print('peak',np.abs(a).max(),'rms',np.mean(a*a)**.5)
with wave.open(str(w/'mix.wav'),'wb') as f:
 f.setparams((2,2,r,0,'NONE','none'));f.writeframes((np.tanh(a*1.1)*30500).astype('<i2').tobytes())
