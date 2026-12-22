from pathlib import Path
import numpy as np,soundfile as sf,sys,re
def read(p):
 data,f=sf.read(p,always_2d=True)
 x=data.mean(axis=1)
 return x,f
for p in sorted(Path('.').glob('*/Audio/*')):
 if not re.search(sys.argv[1],p.stem):continue
 x,s=read(p)
 a=abs(x)/abs(x).max(); t=a>.02
 x=x[np.argmax(t):len(x)-np.argmax(t[::-1])]
 x=x/np.max(abs(x))
 hz=np.fft.rfftfreq(len(x),1/s)
 spec=abs(np.fft.rfft(x))**2
 dom=hz[np.argmax(spec)]
 vol=20*np.log10(np.mean(x**2)**.5)
 cent=(spec*hz).sum()/spec.sum()
 print('%-24s %3.2fs ± %3.2f pk %4d ctr %4d -%2.1fdB RMS '%(p.stem,len(x)/s,np.argmax(t)/s,dom,cent,-vol)+''.join(' .:-=+*#%&@'[int(min(10,v*11))] for v in map(lambda x:np.max(abs(x))**.6,np.array_split(x,24))))
