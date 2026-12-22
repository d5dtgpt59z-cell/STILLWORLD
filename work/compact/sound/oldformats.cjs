const fs=require('fs'); 
const types={mp3:'mpeg',m4a:'mp4',webm:'webm',ogg:'ogg'};
const tracks=Object.fromEntries(Object.entries(types).map(([ext,type])=>[ext,{src:'data:audio/'+type+';base64,'+fs.readFileSync('test.'+ext).toString('base64')}]));
require('./old.cjs')(async p=>{
  console.log(await p.evaluate(async tracks=>{
    const result={};for(const [id,{src}] of Object.entries(tracks)){try{
      const ac=new OfflineAudioContext(2,3200,32000);
      const clip=await ac.decodeAudioData(await(await fetch(src)).arrayBuffer());
      result[id]=[clip.duration,clip.numberOfChannels]
    }catch(e){result[id]=String(e)}}
    return result;
  },tracks));
});
