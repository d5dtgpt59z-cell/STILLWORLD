from pathlib import Path
import numpy as np,soundfile as sf,subprocess as sp,json,re
folder=Path('../../../../outputs/STILLWORLD-First-Light/audio')
F=44100
program=np.zeros(F*21)
gain=dict((name,float(level)) for name,level in re.findall(r'(\w+):([.]\d+)',(folder/'effects.js').read_text()))
marks={}
def event(t,cue):
    path=folder/'effects'/(cue+'.mp3')
    x,s=sf.read(path)
    assert s==F
    i=round(t*F)
    program[i:i+len(x)]+=x*gain[cue.removesuffix('B')]
    marks[t]=cue
event(.07,'pause')
event(.59,'cursor')
event(.73,'cursor')
event(.88,'cursor')
event(1.15,'accept')
event(1.54,'page')
event(1.85,'reject')
event(2.24,'back')
event(2.58,'resume')
for j,surface in enumerate(['Grass','Dirt','Water','Stone','Wood']):
    for k in range(4):event(round(3.15+(4*j+k)*.238,3),'step'+surface+('B' if k%2 else ''))
event(8.03,'door')
event(8.85,'shop')
event(9.64,'coin')
event(10.07,'equip')
event(10.67,'chest')
event(11.23,'pickup')
event(12.09,'lever')
event(12.84,'swing')
event(13.04,'strike')
event(13.67,'block')
event(14.26,'magic')
event(14.79,'heavy')
event(15.49,'heal')
event(16.56,'break')
event(17.09,'defeat')
event(18.33,'bell')
assert sorted(set(marks.values()))==sorted(p.stem for p in (folder/'effects').glob('*.mp3'))
program*=.76/max(abs(program))
sp.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(F),'-ac','1','-i','pipe:0','-map_metadata','-1','-c:a','libmp3lame','-b:a','160k','-metadata','title=STILLWORLD | Effects audition','STILLWORLD-effects-audition.mp3'],input=program.astype('<f4').tobytes(),check=True)
Path('audition-timeline.json').write_text(json.dumps(marks,indent=2)+'\n')
