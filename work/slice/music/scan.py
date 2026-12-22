import numpy as np
x=np.fromfile('full.pcm','i2')/32768.
def pulse(a,b,lo,hi):
 y=x[12000*a:12000*b]
 data=np.lib.stride_tricks.sliding_window_view(y,1200)[::60]
 amp=abs(np.fft.rfft(data*np.hanning(1200),axis=1))
 g=amp[:,lo//10:hi//10]**.5
 onset=np.diff(g,axis=0).clip(0).sum(axis=1)
 strengths=np.correlate(onset-onset.mean(),onset-onset.mean(),'full')[len(onset)-1:][:1000]
 strengths/=strengths[0]
 beats=[]
 for i in np.argsort(-strengths)[:]:
  if i<23 or any(abs(i-j)<3 for j in beats):continue
  beats.append(i)
  if len(beats)>12:break
 print(lo,hi,'periods',[(round(float(i)/200,3),round(float(strengths[i]),2)) for i in beats[:8]])
 peaks=[]
 for i in np.argsort(-onset):
  if any(abs(i-j)<37 for j in peaks):continue
  peaks.append(i)
  if len(peaks)>=(b-a)*1.05:break
 print(' '.join(f"{a+.05+i/200:.3f}" for i in sorted(peaks)))
for a,b in ((0,33),(33,64),(64,96),(96,128),(128,157),(157,191)):
 pulse(a,b,1000,6000);pulse(a,b,30,115)
