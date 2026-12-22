import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io.wavfile import write
R=48000
t=np.arange(R*6)/R
rng=np.random.default_rng(17)
a=np.zeros((len(t),2))
def mix(v,p=0):
 a[:]+=v[:,None]*np.sqrt([1-p,1+p])
def wind(lo,hi):
 x=sosfilt(butter(3,[lo,hi],fs=R,btype='bandpass',output='sos'),rng.normal(size=t.shape))
 return x/np.std(x)
def swell(m,d):return np.exp(-((t-m)/d)**2)
def note(start,hz,d,amp,p=0,attack=.008):
 x=np.maximum(0,t-start)
 mix(np.sin(np.pi*2*hz*x)*amp*(1-np.exp(-x/attack))*np.exp(-x/d),p)
def bell(start,hz,d,amp,p):
 for k,v in [(1,1),(2.003,.46),(2.72,.27),(4.09,.17),(5.43,.14),(6.8,.07),(8.1,.04)]:
  note(start,hz*k,d/k**.55,v*amp,p)
for p in [-.83,.83]:
 mix(wind(75,440)*(.023+.045*swell(1.21,.36)+.094*swell(4.93,.39)),p)
 mix(wind(1100,4700)*(.01*swell(1.25,.32)+.018*swell(3.5,.25)+.029*swell(4.85,.3)),p)
for f in [87.31,130.81,174.61,207.65,261.63,392]:
 for p in [-.55,.55]:
  mix(.044*np.sin(6.283185*t*(f+p*.73)+.061*np.sin(30*t))* (.43+swell(3.18,.67)+.55*swell(5.25,.33)),p)
for i in range(9):
 k=i/3+.03;note(k,1350 if i%2 else 940,.011,.079,.1);mix(.046*wind(3100,7400)*swell(k,.005))
bell(.21,523.25,.79,.091,-.37)
bell(1.04,392,.94,.086,.37)
bell(2.34,784,.5,.077,.12)
bell(2.48,1046.5,.68,.062,.19)
bell(3.41,174.61,2.56,.32,0)
bell(3.42,350.23,1.68,.073,.21)
for k in (3.4,5.16):
 u=np.maximum(t-k,0)
 mix(.37*np.sin(2*np.pi*(43.65*u+2.03*(1-np.exp(-u*21))))*np.exp(-u*3))
note(5.15,130.81,1.85,.133)
for c in [0,1]:
 h=rng.normal(size=R)*np.exp(-5*np.arange(R)/R)
 a[:,c]+=.003*fftconvolve(a[:,c],h)[:len(t)]
a*=np.clip(t/.11,0,1)[:,None]*np.clip((6-t)/.39,0,1)[:,None]
a=np.tanh(a*1.5)
write('cue.wav',R,(a/np.max(abs(a))*27800).astype(np.int16))
