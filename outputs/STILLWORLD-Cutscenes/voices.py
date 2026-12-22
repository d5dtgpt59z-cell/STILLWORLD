"""Time and level the recorded dialogue, then embed it for offline playback.
No account access, synthesis requests, or keys are needed to rebuild the audio.
"""
import array, base64, json, math, re, subprocess
from pathlib import Path
here=Path(__file__).resolve().parent
game=here.parent/'STILLWORLD-First-Light'
sr=48000
ff=['ffmpeg','-hide_banner','-nostats','-loglevel','error']
raw=['-f','f32le','-ac','1','-ar',str(sr)]
# Entry, latest finish, head/tail trims and optional pause removal. Times in seconds.
parts={
 'ridge':[(.48,3.88,0,3.36), (4.04,7.75,.176,4.97,1.45,1.87),(11.56,13.84,.12,1.76)],
 'tide':[(7.93,10.83,.119,3.92,1.415,1.565),(10.88,13.86,.03,4.32,1.25,2.00)],
 'wire':[(4.24,5.2,0,.92),(5.51,6.77,.03,1.25),(6.95,8.59,0,1.52),
         (9.49,12.40,.116,4.08,1.786,1.95),(12.46,13.76,.045,1.6,.937,.992),
         (13.82,14.83,0,.89),(14.98,17.84,0,3.52,.68,1.16)]}
def convert(buf,filters):
    return subprocess.check_output(ff+raw+['-i','pipe:0','-af',filters]+raw+['pipe:1'],input=buf)
def normalize(buf):
    args=['ffmpeg','-hide_banner','-nostats']+raw+['-i','pipe:0','-af','ebur128=peak=true','-f','null','-']
    s=subprocess.run(args,input=buf,stderr=subprocess.PIPE,check=True).stderr.decode().split('Summary:')[-1]
    rms,peak=(float(re.search(s1+r':\s*([-0-9.]+)',s).group(1)) for s1 in ['I','Peak'])
    return min(-19.8-rms,-4.4-peak)
def line(scene,i,t):
    b,e,head,tail,*rest=t
    buf=subprocess.check_output(ff+['-i',str(here/'takes'/(scene+str(i)+'.mp3'))]+raw+['pipe:1'])
    part=lambda a,z:buf[4*round(a*sr):4*round(z*sr)]
    buf=part(head,rest[0])+part(rest[1],tail) if rest else part(head,tail)
    # A small upward pitch shift and a short, quiet metallic reflection give Pip a brass shell.
    if scene=='wire' and i in (0,5):
        buf=convert(buf,'asetrate=52800,aresample=48000,atempo=0.962,aecho=0.95:0.96:21|37:0.115|0.066')
    elif scene=='tide' and i==0 or scene=='wire' and i in (2,3):
        buf=convert(buf,'asetrate=49440,aresample=48000')
    speed=max(1,len(buf)/4/sr/(e-b-.02))
    if speed>1.005:buf=convert(buf,'atempo=%.7f'%speed)
    d=len(buf)/4/sr
    assert d<=e-b+.034,(scene,i,d)
    buf=convert(buf,'highpass=f=76,afade=t=in:d=0.007,afade=t=out:st=%.6f:d=0.024,acompressor=threshold=0.14:ratio=2:attack=5:release=120'%(d-.024))
    g=normalize(buf)
    print('%s %d  %.2f to %.2f  tempo %.3f  trim %.2f dB'%(scene,i,b,b+d,speed,g))
    return array.array('f',convert(buf,'volume=%.3fdB'%g))
def build():
    data={}
    for scene,dur in [('ridge',15),('tide',14),('wire',18)]:
        y=array.array('f',[0])*round(sr*dur)
        for i,t in enumerate(parts[scene]):
            x=line(scene,i,t)
            start=round(t[0]*sr)
            y[start:start+len(x)]=x
        assert len(y)==sr*dur
        encoded=subprocess.check_output(ff+raw+['-i','pipe:0','-b:a','128k','-f','mp3','pipe:1'],input=y.tobytes())
        data[scene]=base64.b64encode(encoded).decode()
    (game/'cinema/voices.js').write_text('window.FilmVoices='+json.dumps(data)+';\n')
if __name__=='__main__':build()
