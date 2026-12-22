import numpy as np
x=np.fromfile('full.pcm','i2')/32768.
def tone(t, secs=.45):
 y=x[int(12000*t):int(12000*(t+secs))]
 s=np.abs(np.fft.rfft(y*np.hanning(len(y)),n=24000))[:5200]**2
 bins=np.round(np.log2(np.maximum(np.arange(len(s)),1)/880)*12+69).astype(int)
 spec=np.bincount(bins.clip(0),weights=s)
 spec[:26]=0
 def name(m):return ['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'][m%12]+str(m//12-1)
 bass=' '.join(name(n) for n in np.argsort(-spec[:49])[:2] if spec[n]>.022*spec.max())
 body=' '.join(name(n) for n in np.argsort(-spec)[:6] if spec[n]>.13*spec.max())
 return f'{10*np.log10(1e-12+np.mean(y*y)):3.0f} {bass:7} {body:20}'
if __name__=='__main__':
 for n in range(97):
  t=.365+n*240/124
  print(f'{n:2} {t:6.2f}',tone(t+.05,.92),tone(t+1,.92))
