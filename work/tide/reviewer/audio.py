from array import array
import subprocess,math,sys
a=subprocess.check_output(['ffmpeg','-v','error','-i','work/tide/'+sys.argv[1]+'/gameplay.mp4','-vn','-ac','1','-ar','48000','-f','f32le','-'])
x=array('f',a); rms=[math.sqrt(sum(y*y for y in x[f:f+800])/800) for f in range(0,len(x),800)]
for lo,hi in [(15.4,17.07),(18.2,19.8),(21.0,21.85),(23.35,24.0),(24.8,25.2)]:
 a,b=round(60*lo),round(60*hi)
 print(lo,hi,[(round(j/60,3),round(float(rms[j]),3)) for j in sorted(range(a,b),key=lambda k:-rms[k])[:5]])
