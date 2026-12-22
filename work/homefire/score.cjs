const fs=require('fs'),cp=require('child_process')
global.window=global
const events=[],beat=60/144
const chords={D:[38,57,62,66],M:[38,57,62,65],B:[35,54,59,62],G:[31,55,59,62],A:[33,52,57,61],F:[30,53,57,60],C:[36,55,60,64],E:[40,55,59,64]}
const bars='M M F C M A B G A D G A M F A D B G D E A B G A D G B A G D E A B D G D'.split(' ')
const add=(t,n,len,v,ins,pan=0)=>events.push([t*beat,n,len*beat,v,ins,pan])
for(let i=0;i<36;i++){
 const t=4*i,[root,...notes]=chords[bars[i]]
 const march=i<5||i===11||i===12||i===13||i>=21&&i<=26, lift=i>=21&&i<=26
 if(i===27||i===33)continue
 const soft=i>=15&&i<21||i>=28&&i<33
 const amp=soft?.54:march?1.18:.87
 add(t,root,3.7,.145*amp,'bass')
 notes.forEach((n,j)=>add(t+.035*j,n,3.72,.068*amp,'strings',j*.53-.54))
 if(march){
  for(const k of [0,1.5,2,3.5])add(t+k,root+(k===2?7:0),.64,.134,'bass')
  for(const k of [0,2,...(lift?[2.75,3.5]:[3.5])])add(t+k,34,1.18,.26,'drum')
 }
 for(let k=0;k<8;k++){
  let n=notes[[0,1,2,1,0,2,1,2][k]]
  if(march)add(t+.5*k,n-12,.48,.135,'strings',-.36)
  if(march||k%2===0)add(t+.5*k+.03,n+(k===7?12:0),1.3,.066*amp,'harp',.42)
  if(lift)add(t+.5*k+.25,n+12,.36,.048,'harp',-.52)
 }
}
// The first two notes of the kitchen whistle return in the horns at takeoff.
const tune=[[57,62,65],[64,62],[69,65,60],[67,64],[65,62],[61],[59,62],[67,66],[64,61],[69,73,71],[67,66],[64,61],[65,69,74],[72,69],[68,69],[69,73],[71,66],[67,71],[69,66],[64,67],[64,61],[69,73,71],[67,71,74],[76,73],[78,76,74],[79,78,74],[78,74,71],[],[67,71],[69,66],[64,67],[64,61],[66,71],[],[79,78,76],[74]]
tune.forEach((ns,i)=>ns.forEach((n,j)=>{
 const pos=[0,2,3],l=j+1<ns.length?pos[j+1]-pos[j]:4-pos[j]
 const big=i<5||i>=11&&i<15||i>=21&&i<=26||i>=34
 add(i*4+pos[j],n,l*.94,big?.19:.115,big?'horn':i<15?'pipe':'reed',-.12)
 if(big)add(i*4+pos[j]+.04,n-12,l*.92,.107,'horn',.36)
 if(i>=21&&i<=26)add(i*4+pos[j],n,l*.9,.075,'strings',-.26)
}))
for(const [t,n] of [[133.2,69],[134,73],[135,76]])add(t,n,3,.15,'glass')
const code=fs.readFileSync('../../outputs/STILLWORLD-First-Light/audio/motifs.js','utf8').replace('const {events,seconds}=sheet(id);','const {events,seconds}=window.arrangement;')
global.arrangement={events,seconds:60}
eval(code)
const ctx={createBuffer(n,len,sr){const a=[new Float32Array(len),new Float32Array(len)];return {len,sr,getChannelData:i=>a[i]}}}
const b=HomeThemes.render(ctx,'father',true),audio=new Float32Array(2*b.len)
for(let i=0;i<audio.length;i++)audio[i]=b.getChannelData(i%2)[i>>1]
cp.execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(b.sr),'-ac','2','-i','-','-ar','48000','-c:a','pcm_f32le','music.wav'],{input:Buffer.from(audio.buffer)})
