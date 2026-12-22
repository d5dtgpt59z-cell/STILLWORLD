import numpy as np,subprocess as sp,wave
from pathlib import Path
from functools import lru_cache
w=Path('work/warcut');g=Path('outputs/STILLWORLD-First-Light');r=48000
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
put(g/'audio/music/boss.mp3',0,68,11.28,1,fade=.09,tail=.58)
put(theater/'promo.mp3',12.8,8.5,9.8,0,fade=1.15,tail=.6)
put(g/'audio/music/final.mp3',22.5,57.5,17.77,2.3,fade=.07,tail=.33)
put(g/'audio/music/boss.mp3',44.50,101.2,9,2.5,fade=.04,tail=.22)
put(theater/'promo.mp3',54.79,39.68,5.2,1.7,fade=.65,tail=.52)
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
for line in (w/'../iron/shoot.log').read_text().splitlines():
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

# Siege, firing line, lift cable, the command and its echo.
for at in (.08,1.5,2.54,6,8.75,10,18,19,22.5,33,38.25,44.5,50.5,55.5):
 hit(at);fx('heavy',at,2,rate=.7);wind(max(0,at-.53),.68,-22)
for j,at in enumerate((.4,1.62,2.57,3.56,9.74,19.13,20,33.02,50.51,53.24)):
 fx('break',at,3,rate=.5+j%3*.12,pan=.29*(-1)**j)
wind(.03,4.9,-25);wind(4.8,5.28,-23)
for j in range(7):fx('stepStoneB' if j%2 else 'stepStone',2.55+j*.16,-1,pan=.37-j*.1)
fx('door',3.8,3,rate=.65);fx('magic',5.88,1,rate=.56)
for j in range(9):fx('lever',6+j*.41,-3,rate=.78 if j%2 else 1,pan=.25*(-1)**j)
fx('lever',9.49,6,rate=.56);bell(10,6);bell(11.26,4);fx('bell',11.25,4,rate=.49)
fx('stepWater',13.66,-3);fx('lever',15,1);fx('page',16,-1,rate=.68)
bell(17.26,4);fx('bell',17.3,3);fx('break',19.06,2,rate=.6)
wind(19,2.2,-21);fx('stepStone',20.5,2);fx('stepStoneB',21.15,1)
fx('swing',22.28,4,rate=.67);fx('page',27,4);fx('pickup',28,1);fx('page',29,2);fx('page',30,4,rate=.55)
fx('lever',31,3);wind(31,3.18,-20);fx('swing',32,3,rate=.56)
for j in range(7):fx('lever',37.5+j*.22,-2,rate=.68,pan=-.4+j*.1)
# One knock, then two. A damped wood body and copper wire resonate together.
wind(40.28,4.1,-39)
for at in (41.02,42.96,43.36):
 t=np.arange(r)/r
 y=sum(np.sin(2*np.pi*t*f)*v*np.exp(-k*t) for f,v,k in [(117,.28,21),(315,.23,30),(502,.11,36),(715,.03,5)])
 put(np.stack([y,y],1),at,fade=.001)
 fx('stepWood',at,5,rate=.72);fx('lever',at,-6,rate=.66)
wind(43.6,1.1,-23);fx('swing',44.22,5)
bell(50.5,4);fx('break',52.66,4,rate=.54)
a[int(53.5*r):int(54.7*r)]*=np.maximum(0,1-np.arange(int(54.7*r)-int(53.5*r))[:,None]/4300)
fx('page',53.85,-2,rate=.63);bell(55.5,6);fx('bell',55.5,4,rate=.75);fx('magic',55.58,-4)
fx('lever',59.24,-3,rate=.68)
a*=np.minimum(1,np.arange(len(a))[::-1]/(r*.27))[:,None]
print('peak',np.abs(a).max(),'rms',np.mean(a*a)**.5)
with wave.open(str(w/'mix.wav'),'wb') as f:
 f.setparams((2,2,r,0,'NONE','none'));f.writeframes((np.tanh(a*1.1)*30500).astype('<i2').tobytes())
