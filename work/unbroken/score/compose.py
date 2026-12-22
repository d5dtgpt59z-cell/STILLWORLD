"""The Bell's Invitation • 26 seconds, F major, 120 bpm."""
import numpy as np
from scipy import signal as s
from scipy.io import wavfile
R=24000
rng=np.random.default_rng(9841)
rnd=rng.uniform
pi=np.pi
sin=np.sin
def clock(d):return np.arange(int(d*R))/R
def hz(n):return 440*2**((n-69)/12)
def noise(t,l,h):
    y=s.sosfilt(s.butter(2,[l,h],'bandpass',fs=R,output='sos'),rng.normal(size=len(t)))
    return y/(np.std(y)+1e-10)
def env(t,a,d,r):
    return np.minimum(t/a,1)**1.15*np.exp(-np.maximum(t-d,0)*5/r)
audio=np.zeros((26*R,2))
wet=audio.copy()
def put(start,y,p=0,w=.35):
    i=round(start*R)
    j=min(len(audio),i+len(y))
    if j<=max(0,i):return
    pan=(np.asarray(p)*.94+1)*pi/4
    snd=np.column_stack((y*np.cos(pan),y*sin(pan)))[max(-i,0):j-i]
    audio[max(0,i):j]+=snd
    wet[max(0,i):j]+=w*snd
def pluck(st,n,v,p=0,bright=1):
    f=hz(n)
    t=clock(3.7)
    y=0
    for h,a in [(1,1),(2,.52),(3,.21),(4,.11),(5,.05),(6.025,.075),(9.11,.035)]:
        if f*h>10500:break
        y+=a*bright**min(h-1,3)*np.exp(-t*(1.5+.85*h))*sin(2*pi*f*h*(1+.00016*h*h)*t+.4)
    y+=.12*noise(t,770,5500)*np.exp(-140*t)
    put(st,v*y*np.minimum(t/.003,1),p,.65)
def section(st,n,d,v,p,kind='bow'):
    f=hz(n)
    short=kind=='run'
    horn=kind=='horn'
    count=3 if short else 5
    r=.23 if short else .68
    t=clock(d+r)
    attack=.038 if short else min(d*.58,.148 if horn else .265)
    for k in range(count):
        det=rnd(-.006,.006) if k else 0
        x=2*pi*f*((1+det)*t+.000123*sin(2*pi*rnd(4.5,5.6)*t+rnd(0,6))+.00046*sin(2*pi*rnd(.45,.9)*t+rnd(0,6))+.00019*np.exp(-t*14))+rnd(0,6)
        if horn:
            y=np.tanh(1.55*sin(x)+.67*sin(2*x+.4)+.31*sin(3*x+.8)+.28*sin(4*x+1.1)+.16*sin(5*x))
        else:
            q=x/(2*pi)
            y=2*(q-np.floor(q+.5))
            y=s.sosfilt(s.butter(2,min(5100,1290+f*2.2) if not short else 2800,fs=R,output='sos'),y)
            y+=.16*sin(x)+.1*sin(2*x+pi)
        y*=env(t,attack,d,r)*(.88+.12*sin(t*5+rnd(0,6)))
        if short:y*=np.exp(-4*t)
        else:y*=.69+.31*sin(np.minimum(t/d,1)*pi*.88)
        put(st+rnd(-.012,.026),v*y/count**.5,np.clip(p+rnd(-.29,.29),-.95,.95),.41)
def drum(st,v,p=0,f=48):
    t=clock(2)
    y=sin(2*pi*(f*t+1.4*(1-np.exp(-36*t))))*np.exp(-3.45*t)
    y+=.54*sin(2*pi*f*1.523*t)*np.exp(-6*t)+.23*noise(t,115,430)*np.exp(-10*t)+.19*noise(t,650,3100)*np.exp(-45*t)
    put(st,v*y*np.minimum(1,t/.0017),p,.33)
def sweep(st,d,v,l,h,a=.75,p=0,travel=0):
    t=clock(d)
    u=t/d
    y=noise(t,l,h)*np.interp(u,[0,a,1],[0,1,0])**1.8
    put(st,v*y,p+travel*(2*u-1),.27)
def tick(st,v,p,gear=1):
    t=clock(.23)
    y=noise(t,1700,9000)*np.exp(-320*t)+.75*noise(t,380,1030)*np.exp(-104*t)
    for f,a in [(1310,.85),(3178,.5),(5075,.3)]:
        y+=a*sin(2*pi*f*gear*t)*np.exp(-t*53)
    put(st,v*y,p,.34)
def bell(st,n,v):
    t=clock(7)
    for m,a,f in [(.5,.62,.48),(1,1,.51),(1.193,.45,.65),(1.502,.45,.65),(2,.66,.63),(2.51,.29,.81),(3,.26,.93),(4.12,.16,1.21),(5.39,.22,1.52),(6.8,.21,2.4),(8.5,.17,2.83),(10.2,.12,3.5),(18,.12,6)]:
        for sign in [-1,1]:
            y=sin(2*pi*(hz(n)*m+sign*.25*m**.58)*t)*np.exp(-t*f)*np.minimum(t/.006,1)
            put(st,v*y*a*.6,sign*.38,.83)
    put(st,.44*v*noise(t,360,3800)*np.exp(-44*t),0,.58)
# Escapement, paired clicks and increasingly dense gearing
for i in range(14):
    st=.079+i*.5
    tick(st,.116 if i%2==0 else .089,(-1)**i*.36,.83+i%2*.33)
    tick(st+.033,.038,.12,1.37)
for st in np.arange(0,1,.018):
    tick(4+2.94*(1-(1-st)**1.7),.024+.029*st,.77*sin(st*12),.54+st*.9)
for i in [.1,1.62,3.7,4.42,5.07,5.67,6.18,6.57]:
    sweep(i,.45,.034,113,590,.27,0,.6)
    drum(i+.122,.095,0,83)
sweep(0,6.96,.051,38,106,.89)
sweep(3.55,3.65,.065,250,1950,.885,0,.8)
sweep(5,3,.044,4100,10800,.64)
# Music box
for i,n in [(0,69),(1.5,72),(2,76),(3,77),(4,69),(5.5,72),(6,74),(7,65),(8,67),(9,70),(10,74),(11,77),(12,79),(12.5,82),(13,84)]:
    pluck(.25+.5*i,n,.105 if i<8 else .088,.43*sin(i),.89)
for st,ch in [(0,[38,45,53,60]),(3,[34,41,53,57]),(5,[36,43,52,58])]:
    for j,n in enumerate(ch):section(st,n,2.79 if st==0 else 1.93,.088+j*.009,.23*j-.3)
# F C/E Dm Bb Gm Csus Bb C F
for bar,ch in enumerate([[29,41,48,57,60,65,69],[28,40,48,55,60,64,67],[26,38,45,53,57,62,65],[34,41,46,53,57,62,65],[31,43,50,58,62,65,70],[36,43,48,55,60,65,67],[34,41,46,53,58,62,65],[36,43,48,55,60,64,67],[29,41,48,53,60,65,69]]):
    st=7+bar*2
    v=[1,.88,.84,.98,1.04,1,.8,1.02,1.18][bar]
    for j,n in enumerate(ch):
        section(st-.093,n,1.66 if bar==8 else 1.93,v*[.21,.18,.139,.128,.122,.124,.103][j],[0,.32,-.37,.52,-.61,.29,-.32][j])
        if j in [1,3] and bar in [0,4,6,7,8]:section(st,n,1.37,.104,.22,'horn')
    if bar!=6:
        drum(st,.43*v)
        if bar<8:
            drum(st+.755,.195,.18,65)
            drum(st+1.5,.25,-.22,56)
    for k,j in enumerate([2,4,5,4,3,4,6,5]):
        if bar==8 and k>=4:break
        if bar==6 and k<4:continue
        section(st+.25*k,ch[j],.154,.187*v,(-1)**k*.44,'run')
        pluck(st+.25*k,ch[j]+12,.053*v,.56*sin(k),.81)
    for k in [0,1,1.5]:
        if bar in [6,8]:break
        section(st+k,ch[1],.27,.208*v,.23,'run')
for beat,n,d in [(0,69,1.5),(1.5,72,.5),(2,77,2),(4,76,1.5),(5.5,72,.5),(6,67,1),(7,64,1),(8,65,1.5),(9.5,69,.5),(10,74,2),(12,72,2),(14,70,1),(15,69,1),(16,67,1),(17,70,1),(18,74,1),(19,77,1),(20,79,1.5),(21.5,77,.5),(22,76,1.5),(25,74,1),(26,77,2),(28,79,1.5),(29.5,77,.5),(30,76,1),(31,72,1),(32,77,3)]:
    st=7+.5*beat
    section(st-.062,n,.5*d,.222,-.27)
    section(st-.042,n-12,.5*d,.197,.18,'horn')
    pluck(st,n,.074,-.3)
# Wind, sea spray, flapping envelopes 
for p in [-.69,.69]:
    sweep(6.91,6.7,.036,100,1610,.51,p)
    sweep(6.93,3.46,.035,3500,9800,.065,p)
    sweep(14,5,.041,145,1020,.84,p)
    sweep(19,4.62,.033,1700,7900,.7,p)
for st in [1.08,3.37,7.53,9.1,10.07,11.61,13.22,14.78,16.4,17.8,19.45,19.83,20.13,20.67,21.35,22.16]:
    sign=rng.choice([-1,1])
    sweep(st-.14,.61,.043,460,2100,.41,0,sign*.87)
    for j in range(5):
        sweep(st+j*.069,.089,.032*rnd(.4,1.2),1300,7150,.28,sign*(j-2)*.38)
for st in [9.2,10.37,11.12,12.55]:
    sweep(st,1.21,.037,1380,6590,.145,0,.85)
for j in range(11):
    drum(17+j*.155,.094+.012*j,(-1)**j*.25,63+j*2.5)
bell(19,41,.427)
drum(19,.51,0,38)
sweep(18.91,2.41,.082,51,266,.065)
sweep(21.36,2.5,.068,185,990,.59)
sweep(22.98,2.75,.031,4300,9600,.036)
for j,n in enumerate([65,69,72,77,81,84]):
    pluck(23+j*.105,n,.092,.56*sin(j))
# Stereo chamber, early reflections and diffuse tail
t=clock(3.5)
for c in range(2):
    ir=noise(t,185,6650)*np.exp(-t*2.6)*np.clip((t-.034)/.082,0,1)
    ir/=np.linalg.norm(ir)
    for delay in [.03,.051,.076,.12]:
        ir[int((delay+rnd(-.006,.006))*R)]+=.31
    audio[:,c]+=s.fftconvolve(wet[:,c]*.76+wet[:,1-c]*.41,ir)[:len(audio)]
audio=s.sosfilt(s.butter(2,30,'highpass',fs=R,output='sos'),audio,axis=0)
audio*=np.interp(clock(26),[0,.022,24.32,25.24,25.98],[0,1,1,.57,0])[:,None]
print('raw',np.round(np.std(audio.reshape((26,-1)),axis=1),3),flush=True)
audio=.70795*.896*np.tanh(1.21*audio)
audio=s.resample_poly(audio,2,1,axis=0)
print('peak, rms',np.max(abs(audio)),np.std(audio))
wavfile.write('mix.wav',48000,np.int16(np.clip(audio,-1,1)*32767))
