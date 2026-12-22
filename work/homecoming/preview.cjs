global.window=global;
require('../../outputs/STILLWORLD-First-Light/audio/motifs.js');
const ctx={createBuffer(n,len,sr){
 const channels=Array.from({length:n},()=>new Float32Array(len));
 return {duration:len/sr,getChannelData:i=>channels[i]};
}};
let t=0;
for(const id of HomeThemes.ids){
 const duration=id==='morningAfter'?20.43:7;
 const b=HomeThemes.render(ctx,id,true,duration);
 const l=b.getChannelData(0),r=b.getChannelData(1),pcm=new Float32Array(2*l.length);
 for(let i=0;i<l.length;i++){pcm[i*2]=l[i];pcm[i*2+1]=r[i]}
 console.error(Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),id);
 process.stdout.write(Buffer.from(pcm.buffer));t+=duration;
}
