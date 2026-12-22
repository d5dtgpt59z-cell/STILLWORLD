from pathlib import Path
import subprocess as sp, collections
import numpy as np, scipy.signal as sig, soundfile as sf, pyloudnorm as loud, json
out=Path('../../../../outputs/STILLWORLD-First-Light/audio/effects')
out.mkdir(parents=True,exist_ok=True)
sources={p.stem:p for p in Path('.').glob('*/Audio/*')}
F=44100
def n(sec):return int(round(F*sec))
def fade(x,a=.001,r=.025):
    i=min(len(x)//3,n(a))
    j=min(len(x)//3,n(r))
    if i:x[:i]*=np.sin(np.linspace(0,np.pi*.5,i))**2
    if j:x[-j:]*=np.cos(np.linspace(0,np.pi*.5,j))**2
    return x
def clip(name,delay=0,db=0,pitch=1,lo=65,hi=11400,dur=None,offset=0,reverse=False,attack=.0007,release=.02):
    p=sources[name]
    x,fs=sf.read(p,always_2d=True)
    x=x.mean(axis=1)
    x-=np.mean(x)
    start=max(0,np.argmax(abs(x)>np.max(abs(x))*.014)-int(.002*fs))
    stop=min(len(x),len(x)-np.argmax(abs(x[::-1])>np.max(abs(x))*.006)+int(fs*.045))
    x=x[start:stop]
    if reverse:x=x[::-1]
    x=x[round(fs*offset):]
    x=sig.resample(x,round(len(x)*F/fs/pitch))
    if dur:x=x[:n(dur)]
    x=sig.sosfilt(sig.butter(2,[lo,hi],btype='bandpass',fs=F,output='sos'),x)
    x=fade(x,attack,release)
    peak=np.max(abs(x))
    assert peak>1e-6,p
    x=x/peak
    # Unify foley energy while letting the first transient stay crisp.
    x=np.tanh(x*1.45)
    scale=np.sqrt(np.mean(np.sort(x*x)[-min(len(x),n(.055)):]))
    return name,delay, 10**(db/20)*x/scale
def chime(note,delay=0,db=0,dur=.37):
    return clip('impactBell_heavy_000',delay,db,note/379,lo=110,hi=6500,dur=dur,release=.12)
def glass(note,delay=0,db=0):
    return clip('impactGlass_light_003',delay,db,note/980,hi=6700)
def wood(note,delay=0,db=0):
    return clip('impactWood_light_001',delay,db,note/284,hi=5400)
def body(name,db,pitch=1):return clip(name,0,db,pitch,lo=55,hi=3800)
def crunch(name,delay,db,rate,dur):return clip(name,delay,db,rate,lo=250,hi=6300,dur=dur,release=.06)
records={}
def mix(name,*layers,room=0):
    end=max(n(delay)+len(x) for _,delay,x in layers)
    x=np.zeros(end)
    for _,delay,z in layers:x[n(delay):n(delay)+len(z)]+=z
    if room:
        # Sparse early reflections and an exponentially decaying chamber.
        rng=np.random.default_rng(2417)
        t=np.arange(n(room))/F
        noise=rng.normal(size=len(t))*np.exp(-6*t/room)
        noise[:n(.024)]=0
        noise=sig.sosfilt(sig.butter(2,[260,4600],fs=F,btype='bandpass',output='sos'),noise)
        noise=noise/np.linalg.norm(noise)*.29
        noise[0]=1
        x=sig.fftconvolve(x,noise)
    last=len(x)-np.argmax(abs(x[::-1])>np.max(abs(x))*.0014)
    x=fade(x[:last+n(.015)],.0006,.02)
    meter=loud.Meter(F,block_size=.06)
    l=meter.integrated_loudness(np.pad(x,(0,max(0,n(.08)-len(x)))))
    x=x*10**((-18-l)/20)
    # Soften transient overs and reserve headroom for MP3 interpolation.
    x=.72*np.tanh(x/.72)
    mp3=out/(name+'.mp3')
    sp.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(F),'-ac','1','-i','pipe:0','-map_metadata','-1','-c:a','libmp3lame','-b:a','112k','-id3v2_version','0',str(mp3)],input=x.astype('<f4').tobytes(),check=True)
    result,s=sf.read(mp3)
    assert s==F and result.ndim==1 and len(result)>n(.02),name
    levels=meter.integrated_loudness(np.pad(result,(0,max(0,n(.08)-len(result)))))
    peak=20*np.log10(np.max(abs(sig.resample_poly(result,4,1))))
    files=list(dict.fromkeys(str(sources[part]) for part,_,_ in layers))
    records[name]=dict(bytes=mp3.stat().st_size,duration=round(len(result)/F,3),lufs=round(float(levels),2),truePeak=round(float(peak),2),source=files)
    print(f'{name:12s} {len(result)/F:4.2f}s {levels:5.1f}LU {peak:4.1f}dB',flush=True)
# Low carved wood anchors the UI. Pickups, healing and the distant time bell carry D and A.
mix('cursor',wood(369),clip('select_002',0,-5,.92,hi=4600))
mix('accept',wood(294),glass(587,.006,-4),glass(880,.057,-5),room=.19)
mix('back',wood(330),wood(220,.052,-3),clip('back_004',0,-9,.90))
mix('reject',wood(294),clip('bong_001',.01,-2,1.05),clip('bong_001',.084,-2,.87))
mix('pause',clip('bookOpen',0,0,1.03),chime(587,.018,-6,.23),glass(880,.092,-9),room=.30)
mix('resume',clip('bookClose',0,0,1.08),glass(587,.005,-8),wood(294,.05,-6),room=.15)
mix('page',clip('bookFlip3',0,0,1.19,lo=245,hi=7600),wood(311,.005,-5))
mix('shop',chime(659),chime(880,.118,-4),clip('metalLatch',0,-10,.85),room=.44)
mix('coin',clip('handleCoins2',hi=9000,pitch=.93),glass(1175,.091,-6),room=.18)
mix('equip',clip('drawKnife3',0,0,.83,lo=220),clip('beltHandle1',.02,-2,.69,hi=7500),wood(247,.13,-3))
mix('pickup',glass(587),glass(740,.064,-1),chime(1175,.135,-3),room=.35)
mix('door',clip('doorOpen_1',0,0,1.1,lo=100,hi=6300,dur=.69,release=.095),wood(191,.055,-6),room=.32)
mix('chest',clip('metalLatch',0,0,.8,hi=8200),clip('creak2',.042,-8,1.20,lo=165,hi=3600,dur=.35,release=.12),clip('bookOpen',.026,-5,.79),room=.33)
mix('lever',clip('metalClick',0,-4,.88,offset=.05,hi=7000),clip('impactPlank_medium_001',.045,0,.96),wood(196,.205,-3),room=.24)
mix('bell',clip('impactBell_heavy_001',0,0,146.83/239,lo=48),chime(293.66,.006,-4,1.2),chime(440,.018,-10,.81),room=1.38)
for index,letter in enumerate(['','B']):
    alt=index==1
    step='footstep09' if alt else 'footstep01'
    variant='003' if alt else '001'
    mix('stepGrass'+letter,body('footstep_grass_'+variant,0,.90),crunch('footstep_snow_'+variant,.007,-10,1.05,.14),crunch('cloth3' if alt else 'cloth1',0,-10,1.18,.12))
    mix('stepStone'+letter,body('footstep_concrete_'+variant,0,.90),clip(step,.01,-6,1.22,lo=200,hi=5700))
    mix('stepWood'+letter,body('footstep_wood_'+variant,0,.85),clip('impactPlank_medium_'+variant,.004,-7,1.31,hi=5200),wood(241 if alt else 266,.013,-10))
    mix('stepWater'+letter,body(step,-3),crunch('splash2_0' if alt else 'splash1_0',0,0,1.42 if alt else 1.55,.234))
    mix('stepDirt'+letter,body('footstep03' if alt else 'footstep05',0,1.03),crunch('footstep_snow_'+variant,0,-5,1.11,.13))
mix('swing',clip('knifeSlice',0,0,1.24,lo=280,hi=8200),clip('cloth1',0,-2,1.44,dur=.24,release=.07))
mix('strike',clip('impactPunch_medium_003',0,0,1.04,lo=58),clip('impactWood_medium_001',0,-4,1.11),clip('impactGlass_heavy_001',.007,-7,1.03),room=.23)
mix('heavy',clip('impactPunch_heavy_001',0,0,.87,lo=47),clip('impactMining_003',.005,-3,1),clip('impactPlate_medium_001',.008,-8,1),room=.53)
mix('block',clip('impactMetal_medium_003',.005,-2,.75),clip('impactPlank_medium_001',0,0,1.21),clip('impactPlate_light_001',.008,-6,1),room=.31)
mix('magic',clip('knifeSlice2',0,-6,.71,lo=380,hi=7100,dur=.29,reverse=True,release=.09),clip('impactBell_heavy_001',0,-5,1.16,reverse=True,offset=.97,dur=.28,release=.02),chime(587,.134,-2,.52),glass(1175,.173,-7),room=.76)
mix('heal',glass(587),chime(880,.077,-3),chime(1175,.16,-4),clip('splash2_0',0,-11,.77,lo=420,hi=5500,dur=.43,release=.13),room=.82)
mix('break',clip('impactMining_001',0,0,.88),clip('impactGlass_heavy_003',.006,-2,1),clip('impactGlass_medium_001',.035,-5,.85),glass(1318,.084,-7),glass(880,.131,-8),room=.47)
mix('defeat',clip('impactSoft_heavy_001',0,0,.84,lo=39),clip('impactMining_003',0,-4,.65,lo=45),clip('cloth3',0,-5,.72),chime(221,.035,-9,.8),room=.94)
Path('mix.json').write_text(json.dumps(records,indent=2)+'\n')
