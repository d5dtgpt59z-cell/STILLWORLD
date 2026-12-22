import numpy as np,subprocess as sp,wave
from pathlib import Path
from functools import lru_cache
w=Path('work/knocks');g=Path('outputs/STILLWORLD-First-Light');r=48000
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
def score(name,at,n,db,fade,tail,trim=0):
 put(w/(name+'.wav'),at,trim,n,db,fade=fade,tail=tail)
score('heart1',0,8.44,6,.24,.65)
score('childhood',9.65,7.56,5,.86,.75)
score('venn',18.35,5.65,4,.66,1.3)
score('father',23.27,11.78,4,.7,1.1)
score('flight',34.79,5.02,6,.36,.57)
score('heart2',39.45,5.05,7,.12,.19)
score('venn',45.55,9.4,2.5,1.1,1,8.57)
score('morningAfter',54.85,5.15,6,.66,.57)
def hit(at,vol=0):
 t=np.arange(2*r)/r
 y=.41*np.sin(2*np.pi*(42*t+3.8*(1-np.exp(-t*18))))*np.exp(-3.7*t)
 put(np.stack([y,y],1),at,db=vol,fade=.003)
rng=np.random.default_rng(177)
def wind(at,n,db):
 x=rng.normal(size=(int(n*r),2))
 for j in range(2):x[:,j]=np.convolve(x[:,j],np.hanning(65)/5,'same')
 put(x,at,db=db,fade=n*.75,tail=n*.25)

import ast,json
clips={}
for line in (w/'../linkage/shoot.log').read_text().splitlines():
 name,n,info=line.split(' ',2)
 clips[name]=(int(n),ast.literal_eval(info))
start=0
duration=0
bosses=set()
for end,key,*_ in json.loads((w/'cuts.json').read_text()):
 if str(key).startswith('!'):
  n,m=clips[key[1:]]
  bosses.add(key.split('-')[0])
  duration+=end-start
  contact=start+(end-start)*m['impact']/n
  enemy=m['actor']<0
  fx('lever' if enemy else 'swing',max(0,contact-.28),1,rate=.74 if enemy else 1,pan=-.25 if enemy else .25)
  hit(contact,0 if enemy else -4)
  fx('heavy' if enemy else 'strike',contact,2,rate=.72 if enemy else 1.1,pan=.24 if enemy else -.24)
  if m['key']=='phase':bell(contact,7);fx('break',contact,4,rate=.68)
  elif m['key'] in ['map','recall','borrow','mimic','refract','build','wick','sap']:fx('magic',contact-.15,1,rate=.92)
  elif enemy:wind(contact-.29,.41,-21)
 start=end
print(duration,len(bosses))


# From the shelling to the silent room. The same bell answers in the final scene.
for at in (.06,1.75,6.55,7.25,18.25,37,39.51,43,55.5):
 hit(at,-1);fx('heavy',at,1,rate=.65);wind(max(0,at-.51),.69,-24)
wind(0,3.17,-24);fx('break',.28,4,rate=.54);fx('break',1.83,3,rate=.52)
for j in range(6):fx('stepStone' if j%2 else 'stepStoneB',1.81+j*.2,1,pan=.4-j*.1)
fx('door',3.33,0,rate=.6);fx('magic',5.24,1,rate=.56)
fx('lever',6.72,5,rate=.48);bell(7.25,6);fx('bell',8.26,0,rate=.6)
fx('page',10.17,1,rate=.75);fx('stepWood',11.68,-3);fx('page',13.84,-1)
fx('bell',16.77,4,rate=.67);bell(17.14,3);fx('lever',17.64,3)
fx('break',18.39,4,rate=.53);wind(18.1,3.2,-26);fx('stepStone',20.21,-2)
# Cutlery touches porcelain.
for at,v in [(23.18,.05),(23.38,.038),(32.16,.035),(34.46,.026)]:
 t=np.arange(r)/r
 y=v*sum(np.sin(t*2*np.pi*f)*np.exp(-d*t) for f,d in [(1420,10),(2340,14),(3360,21)])
 put(np.stack([y,y*.8],1),at,fade=.001)
fx('stepWood',26.62,-6);fx('page',31.8,-8,rate=.6)
for j in range(5):fx('lever',35.04+.22*j,0,rate=.7)
wind(35.74,3.1,-21);fx('swing',36.69,3,rate=.52)
fx('break',40.13,2,rate=.66);fx('magic',42.81,2,rate=.71)
a[int(44.5*r):int(45.49*r)]*=np.maximum(0,1-np.arange(int(45.49*r)-int(44.5*r))[:,None]/2000)
t=np.arange(r)/r
y=sum(np.sin(2*np.pi*t*f)*v*np.exp(-k*t) for f,v,k in [(117,.29,21),(315,.21,30),(502,.1,36),(715,.03,5)])
put(np.stack([y,y],1),44.57,fade=.001)
fx('stepWood',44.57,4,rate=.69);fx('page',46.55,-1,rate=.53)
bell(47.56,-6);wind(53.5,2.35,-30);bell(55.51,4)
fx('bell',55.52,2,rate=.73);fx('magic',55.72,-5);fx('lever',59.42,-4,rate=.65)
a*=np.minimum(1,np.arange(len(a))[::-1]/(r*.27))[:,None]
print('peak',np.abs(a).max(),'rms',np.mean(a*a)**.5)
with wave.open(str(w/'mix.wav'),'wb') as f:
 f.setparams((2,2,r,0,'NONE','none'));f.writeframes((np.tanh(a*1.1)*30500).astype('<i2').tobytes())
