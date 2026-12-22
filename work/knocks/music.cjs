global.window=global
require('../../outputs/STILLWORLD-First-Light/audio/motifs.js')
const cp=require('child_process')
const ctx={createBuffer(n,len,sr){
 const a=Array.from({length:n},()=>new Float32Array(len))
 return {len,sr,duration:len/sr,getChannelData:i=>a[i]}
}}
for(const id of ['father','heart1','venn','flight','heart2','morningAfter','childhood']){
 const b=HomeThemes.render(ctx,id),audio=new Float32Array(2*b.len)
 let sum=0
 for(let j=0;j<audio.length;j++){audio[j]=b.getChannelData(j%2)[j>>1];sum+=audio[j]**2}
 console.log(id,b.duration,Math.sqrt(sum/audio.length))
 cp.execFileSync('ffmpeg',['-v','error','-y','-f','f32le','-ar',String(b.sr),'-ac','2','-i','-','-ar','48000',id+'.wav'],{input:Buffer.from(audio.buffer)})
}
