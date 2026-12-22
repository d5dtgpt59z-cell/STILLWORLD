from pathlib import Path
import numpy as np, subprocess,json,os
os.chdir(Path(__file__).parent)
for f in sorted(Path('.').glob('*.mp3')):
 out=f.with_suffix('.loops')
 if out.exists():continue
 r=4000
 a=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(f),'-ar',str(r),'-ac','1','-f','f32le','-']),np.float32).astype('d')
 N=len(a);m=2**int(np.ceil(np.log2(2*N)))
 b=np.fft.rfft(a,m)
 auto=np.fft.irfft(b*b.conj())[:N]
 energy=np.r_[0,np.cumsum(a*a)]
 lens=np.arange(int(.25*N),int(.64*N));v=auto[lens]/np.sqrt(energy[N-lens]*np.maximum(1e-6,energy[N]-energy[lens]))
 idx=lens[np.argmax(v)]
 pos=np.nonzero(abs(a)>.006)[0]
 stats=[f.stem,round(N/r,3),int(idx)/r,round(float(v.max()),3),float(pos[0])/r,round((N-float(pos[-1]))/r,3)]
 print(*stats)
 out.write_text(json.dumps(stats))
