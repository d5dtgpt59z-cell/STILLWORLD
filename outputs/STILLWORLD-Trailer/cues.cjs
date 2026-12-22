/* STILLWORLD · The Seventh Minute. Stereo trailer effects at 800 samples per
   frame. Adapted from the chapter's tide/audio.js and combat/sound.js.
   The orchestral master stays separate. Run after score.py. */
'use strict';
const {join}=require('node:path'), {spawnSync}=require('node:child_process');
const {sin,cos,PI,exp,max,min,round}=Math,rate=48000,N=rate*45,turn=PI*2;
const frames=new Float32Array(N*2);
let seed=324647;
const noise=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/2147483648)-1;
function add(frame,len,pan,amp,fn) {
  const start=round(frame*800),l=cos((pan+1)*PI/4)*amp,r=sin((pan+1)*PI/4)*amp;
  const n=min(round(len*rate),N-start);
  for(let i=0;i<n;i++) {
    const y=fn(i/rate,i/n)*min(1,(n-i)/380,i/54);
    frames[(i+start)*2]+=y*l;frames[(i+start)*2+1]+=y*r;
  }
}
// Damped modes from the tide room. Retune the bell's F sharp down to F.
function ring(f,hz,g,d,p=0,a=.003){
  add(f,d,p,g,(t,u)=>sin(turn*hz*t)*min(1,t/a)*exp(-5.8*u))
}
function tide(f,level,pan){
  const modes=[[184.21,.112,9.3,.035],[184.99,.049,8.2,.048],[369.99,.14,7.8,.011],
    [370.54,.057,7.2,.018],[439.9,.036,4,.009],[554.33,.041,5.45,.013],
    [742.26,.079,4.85,.005],[744.04,.027,4.38,.009],[1007.8,.042,2.87,.003],
    [1248.1,.029,2.15,.008],[1505.8,.021,1.79,.003],[1928.8,.011,1.35,.003]];
  for(const [offset,g,p] of [[0,1,pan],[9.12,.29,-.71],[16.98,.23,.64],[31.62,.11,-.39]]){
    for(const [hz,v,d,a] of modes)ring(f+offset,hz*2**(-1/12),v*g*level,d,p,a);
  }
}
function air(f,d,low,high,amp,p,rise=.4){
  const a=1-exp(-turn*high/rate),b=1-exp(-turn*low/rate);
  let s=0,h=0;
  add(f,d,p,amp,(t,u)=>{
    s+=a*(noise()-s);h+=b*(s-h);
    return (s-h)*sin(.5*PI*min(u/rise,(1-u)/(1-rise)))**2
  })
}
function pulse(f,d,g,p=0){
  add(f,d,p,g,(t,u)=>sin(turn*(53*t+2.15*(1-exp(-31*t))))*exp(-6*u));
  air(f-.12,.135,430,4900,g*.76,p,.043);
  ring(f,149,g*.49,d*.58,p,.001);
}
function rush(f,g,p){
  air(f-13,.32,185,1680,g,p,.59);
  air(f-7,.22,1400,6900,g*.3,-p,.45)
}
function glint(f,g,p){
  for(const [offset,a,q] of [[0,1,p],[6.5,.21,-p],[13,.08,p]]){
    for(const [hz,v,d] of [[523.25,.82,1.12],[1047,.41,.63],[1569.4,.19,.71],[2637,.11,.38]])
      ring(f+offset,hz,v*g*a,d,q)
  }
}
// The wind stops where the town disappears. No bell until the rope moves.
air(0,4.96,86,444,.138,-.6,.58);air(0,5.13,117,890,.085,.6,.59);
air(225,1.54,68,339,.27,-.05,.72);
air(598,.22,1100,5600,.057,-.29,.3);air(602,.29,790,2900,.065,.19,.26);
glint(672,.028,.13);
air(831,2.41,360,2370,.045,-.45,.38);
tide(1083,.43,.33);glint(1169,.04,-.38);
// Road, mine, bridge. Each effect is keyed to the first impact frame.
glint(1262,.041,.32);
rush(1334,.27,-.3);pulse(1334,.46,.119,.2);glint(1334,.046,-.21);
ring(1557,131.1,.038,.54,-.44);
for(const [f,g] of [[1686,.126],[1759,.101],[1824,.163]]){
  rush(f,.226,.24);pulse(f,.52,g,f===1824?.22:-.27)
}
air(1900,1.36,50,498,.18,.22,.28);
air(2032,.44,250,1740,.091,-.34,.6);
glint(2064,.073,-.36);pulse(2064,.28,.068,-.36);
glint(2154,.052,.43);air(2134,.47,520,4410,.076,.37,.68);
rush(2244,.29,-.26);pulse(2244,.58,.154,.14);glint(2244,.079,.15);
rush(2279,.38,.24);pulse(2279,.81,.27,-.11);ring(2279,87.3,.149,1.05,-.14);
air(2290,.97,96,1100,.165,-.28,.77);tide(2344,.42,-.05);
air(2344,4.95,115,494,.075,.57,.35);air(2354,4.86,86,577,.069,-.46,.45);
const args=['-v','error','-y','-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-i',join(__dirname,'Score-45.wav'),
  '-filter_complex','[0:a]highpass=f=38,afade=t=out:st=43.5:d=1.5[s];[1:a][s]amix=inputs=2:duration=first:normalize=0,volume=-0.3dB[m]',
  '-map','[m]','-c:a','pcm_s24le','-metadata','artist=Joth','-metadata','title=STILLWORLD · The Seventh Minute (trailer mix)',
  '-metadata','comment=Fantasy Orchestral Theme (CC0) with STILLWORLD sound effects.',join(__dirname,'Mix-45.wav')];
const result=spawnSync('ffmpeg',args,{input:Buffer.from(frames.buffer),stdio:['pipe','inherit','inherit']});
if(result.error)throw result.error;
process.exitCode=result.status;
