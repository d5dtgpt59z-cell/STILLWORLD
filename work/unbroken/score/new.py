"""The Bell's Invitation • 35 seconds, F major, 120 bpm."""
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
audio=np.zeros((35*R,2))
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
# New harbor suite. Original music is spliced back in after the secondary dominant.
def whistle(st,n,d,v,p):
    t=clock(d+.11)
    x=2*pi*hz(n)*(t+.00038*np.exp(-60*t)+.000134*sin(2*pi*5.7*t)*np.minimum(1,3*t))
    tone=sin(x)+.27*sin(2*x+.32)+.144*sin(3*x+.52)+.043*sin(4*x+.34)
    air=noise(t,1750,5200)*(.046+.08*np.exp(-t*18))
    put(st,v*(tone+air)*env(t,.046,d,.11)*(.96+.04*sin(37*t)),p,.55)
# D minor, A minor, Bb, F, D7, into the old G minor rise
for b,ch in enumerate([[26,38,45,53,57,62,65],[33,40,45,52,57,60,64],[34,41,46,53,58,62,65],[29,41,48,53,57,60,65],[26,38,45,54,57,60,62]]):
    st=15+b*2
    v=[.85,.75,.89,.93,1][b]
    for j,n in enumerate(ch):
        section(st-.085,n,.90 if b==4 else 1.88,v*[.21,.172,.135,.123,.12,.126,.108][j],[0,.32,-.37,.52,-.61,.29,-.32][j])
    drum(st,.36*v)
    for i,j in enumerate([2,5,4,6,3,5,6,4]):
        if b==4 and i>3:break
        section(st+.25*i,ch[j],.156,.182*v,(-1)**i*.44,'run')
        pluck(st+.25*i,ch[j]+12,.051*v,.52*sin(i),.8)
        if i in [0,3,4,6]:
            section(st+.25*i,ch[1 if i!=4 else 2],.194,.22*v,.23,'run')
            if i in [3,6]:drum(st+.25*i,.169,.24,65)
        if i%2:
            sweep(st+.25*i-.02,.15,.018,4800,10500,.12,.35)
            for j in [3,4,5]:pluck(st+.25*i+.008*j,ch[j],.055,-.48,.95)
for beat,n,d in [(0,69,.75),(.75,72,.25),(1,74,.75),(2,77,.5),(2.5,76,.5),(3,74,1),
                 (4,72,1.5),(5.5,69,.5),(6,64,.5),(6.5,67,.5),(7,69,1),
                 (8,70,.75),(8.75,72,.25),(9,74,1),(10,77,.75),(10.75,79,.25),(11,81,1),
                 (12,79,.5),(12.5,77,.5),(13,72,1),(14,69,.5),(14.5,72,.5),(15,77,1),
                 (16,76,.5),(16.5,74,.5),(17,72,.5),(17.5,66,.5)]:
    st=15+beat*.5
    whistle(st,n,.47*d,.117 if beat<8 else .139,-.24)
    section(st-.052,n-12,d*.45,.149,.24,'horn')
    section(st-.048,n,d*.45,.14,-.35)
    pluck(st,n,.044,.42,.83)
# Distant cries cross the sea on opposite sides
def gull(st,length,p,f):
    t=clock(length)
    u=t/length
    contour=np.interp(u,[0,.082,.19,.44,.61,.87,1],[.59,.89,1,1.035,.94,.71,.5])
    x=2*pi*np.cumsum(f*contour*(1+.016*sin(109*t)+.006*sin(192*t)))/R
    y=sin(x)+.42*sin(2*x+.55)+.25*sin(3*x)+.075*noise(t,1500,4800)
    put(st,.056*y*np.interp(u,[0,.16,.58,1],[0,1,.69,0]),p*(1-.5*u),.81)
for call in [(9.27,.69,-.86,922),(10.04,.43,-.65,982),(13.58,.55,.89,816),(14.21,.37,.72,868),(18.21,.76,-.91,897),(21.94,.46,.74,990),(22.5,.55,.83,902)]:
    gull(*call)
# Walkers and carts, scattered utensils, canvas awnings
for st,p,step,num in [(9.65,-.68,.365,9),(10.39,.69,.47,10),(12.37,-.5,.24,10),(18.84,.59,.36,11),(20.2,-.69,.45,8)]:
    for i in range(num):
        now=st+step*i+rnd(-.021,.021)
        pan=p*(1-1.27*i/num)
        amp=.134*(.38+.62*sin(pi*i/num))
        t=clock(.23)
        foot=noise(t,148,600)*np.exp(-37*t)+.53*sin(2*pi*rnd(112,152)*t)*np.exp(-21*t)
        put(now,amp*foot*np.minimum(t/.003,1),pan,.18)
        sweep(now+.046,.126,.3*amp,640,3690,.11,pan)
        tick(now+.062,amp*.32,pan,.47)
for st in [10.1,11.66,12.8,13.76,19.24,19.85,21.66,22.09]:
    p=rng.choice([-.73,.73])
    sweep(st,.66,.032,310,2410,.37,p)
    for i in range(4):
        now=st+i*.058+rnd(0,.041)
        tick(now,.049,p,rnd(.69,1.26))
        if i==2:pluck(now,rng.choice([77,81,84,89]),.043,p,1.12)
for st in [9.59,18.74]:
    for p in [-.72,.72]:
        t=clock(5.7)
        bed=noise(t,220,1360)*(.5+.5*sin(6.7*t+p)*sin(11.37*t))
        put(st,.047*bed*sin(pi*t/5.7)**.73,p,.23)
    for k in range(27):
        sweep(st+rnd(0,4.8),rnd(.17,.65),rnd(.018,.049),rnd(130,530),rnd(810,2600),.23,rnd(-.94,.94))
# Side-wheel paddleboat passes from left to right
for i in range(15):
    st=14.91+i*.295+.0032*i*i
    pan=np.tanh((st-17.2)*.87)*.86
    v=.19*np.exp(-((st-17.22)/1.51)**2)
    sweep(st,.287,v*.41,185,1280,.23,pan)
    sweep(st+.055,.238,v*.29,1000,4890,.18,pan)
    drum(st,v,pan,74-1.44*i)
    tick(st+.118,v*.29,pan,.33)
    sweep(st+.156,.186,v*.45,61,247,.12,pan)
for p in [-.74,.74]:
    sweep(14.56,5.11,.051,98,940,.5,p)
    sweep(16.69,3.73,.034,1810,7250,.43,p)
for st in [15.43,15.88,18.66]:
    bell(st,69,.072)
for st,d in [(16.21,.35),(16.7,1.03)]:
    t=clock(d+.24)
    pan=.79*np.tanh((st+t-17.25)*1.87)
    for n in [57,64]:
        x=2*pi*hz(n)*np.cumsum(1-.023*pan-.036*np.exp(-t*19))/R
        y=sin(x)+.34*sin(2*x)+.18*sin(3*x)+.12*noise(t,330,2540)
        put(st,.088*y*env(t,.11,d,.24),pan,.67)
for st in [15.1,18.12,20.34,22.48,23.53]:
    sweep(st-.16,.56,.045,450,2510,.44,0,.85)
    for j in range(4):sweep(st+j*.078,.082,.029,1250,7040,.21,.39*j-.62)
sweep(22.69,2.35,.039,165,1620,.62,0,.73)
# Stereo chamber, early reflections and diffuse tail
t=clock(3.5)
for c in range(2):
    ir=noise(t,185,6650)*np.exp(-t*2.6)*np.clip((t-.034)/.082,0,1)
    ir/=np.linalg.norm(ir)
    for delay in [.03,.051,.076,.12]:
        ir[int((delay+rnd(-.006,.006))*R)]+=.31
    audio[:,c]+=s.fftconvolve(wet[:,c]*.76+wet[:,1-c]*.41,ir)[:len(audio)]
audio=s.sosfilt(s.butter(2,30,'highpass',fs=R,output='sos'),audio,axis=0)
audio=.70795*.896*np.tanh(1.21*audio)
audio=s.resample_poly(audio,2,1,axis=0)
rate,orig=wavfile.read('mix.wav')
assert rate==48000
old=orig/32767.
t=np.arange(len(audio))/rate
audio*=np.interp(t,[9,9.125,14.97,15.12,23.916,24.55,25.2],[0,1,1,1,1,.49,0])[:,None]
audio[:15*rate]+=old[:15*rate]*np.interp(t[:15*rate],[9,9.22,14.74,15],[1,.94,.94,0])[:,None]
audio[23*rate:]+=old[14*rate:]*np.interp(t[23*rate:],[23.735,23.991],[0,1])[:,None]
print('peak',np.max(abs(audio)),'rms',np.std(audio))
print('one second levels',np.round(np.std(audio.reshape((35,-1)),axis=1),3))
out=np.int16(np.round(np.clip(audio,-1,1)*32767))
assert np.array_equal(out[:rate*9],orig[:rate*9])
assert np.array_equal(out[26*rate:],orig[17*rate:])
wavfile.write('new.wav',rate,out)
