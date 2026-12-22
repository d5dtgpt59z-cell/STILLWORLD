const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
require('./pw.cjs')(async(p,name)=>{
 const errors=[];
 p.on('console',m=>{if(m.type()==='warning'||m.type()==='error')errors.push(m.text())})
 p.on('request',r=>{if(r.url().startsWith('http'))errors.push(r.url())});
 p.on('pageerror',e=>errors.push(String(e)));
 await p.goto('file://'+path.resolve('test.html'));
 await p.click('#unlock');
 await p.waitForFunction("GameScore.state().playing==='title' && level()",null,{timeout:6000});
 await p.evaluate(()=>GameScore.mix('title',false,true));
 await p.waitForTimeout(300);
 assert.equal(await p.evaluate(()=>level()),false);
 await p.evaluate(()=>GameScore.mix('fight',false,false));
 await p.waitForFunction("GameScore.state().playing==='fight' && level()",null,{timeout:6000});
 await p.evaluate(()=>GameScore.mix('fight',true,false));
 assert.equal(await p.evaluate(()=>GameScore.state().paused),true);
 await p.evaluate(()=>GameScore.mix('title',false,false));
 await p.waitForFunction("GameScore.state().playing==='title' && level()",null,{timeout:6000});
 const live=await p.evaluate(()=>GameScore.state()); console.log('game score',live);
 assert(!live.failed && live.position>0);
 await p.evaluate(()=>GameScore.mix('',false,false));
 await p.waitForTimeout(300);
 await p.evaluate(()=>GameEffects.play('bell'));
 await p.waitForFunction('level()',null,{timeout:2000});
 await p.evaluate(()=>GameEffects.mute(true));
 const htmlAudio=await p.evaluate(async()=>{
   const audio=new Audio(ScoreFiles.title.src); audio.muted=true;
   return await new Promise((resolve,reject)=>{
     const watchdog=setTimeout(()=>reject(new Error('audio load timeout')),5000);
     audio.onloadedmetadata=()=>{clearTimeout(watchdog);resolve(audio.duration)};
     audio.onerror=()=>{clearTimeout(watchdog);reject(new Error('media code '+audio.error.code))};
     audio.load();
   });
 }).catch(e=>String(e));
 console.log('native audio duration',htmlAudio);
 const ids=await p.evaluate(()=>Object.keys(ScoreFiles));
 const tracks=[];
 for(const id of ids){
  const t=await p.evaluate(async id=>{
   const {src,start,end}=ScoreFiles[id],ac=new OfflineAudioContext(2,3200,32000);
   const clip=await ac.decodeAudioData(await(await fetch(src)).arrayBuffer());
   const source=ac.createBufferSource();
   source.buffer=clip;source.loop=true;source.loopStart=start;source.loopEnd=end;
   source.connect(ac.destination);source.start(0,end-.05);
   const audio=await ac.startRendering(),result=[];
   for(let i=0;i<2;i++){
    const x=audio.getChannelData(i);
    const peak=x.reduce((p,s)=>Math.max(p,Math.abs(s)),0);
    const avg=x.reduce((p,s,j)=>j?p+Math.abs(s-x[j-1]):p,0)/x.length;
    result.push({peak,seam:Math.abs(x[1600]-x[1599]),avg});
   }
   return {id,start,end,duration:clip.duration,channels:clip.numberOfChannels,result}
  },id);
  tracks.push(t); 
  if(t.channels!==2||t.duration<=t.end||!t.result.every(x=>x.peak>.000001&&x.peak<1&&x.seam<.175)) errors.push(t);
 }
 console.log('decoded loops',tracks.length, 'max seam',Math.max(...tracks.flatMap(x=>x.result.map(x=>x.seam))));
 const rest=await p.evaluate(async()=>{
  const result={};
  for(const [group,bank] of Object.entries({TheaterAudio,FilmVoices,EffectFiles})){
   result[group]={};
   for(const [id,src] of Object.entries(bank)){
    const ac=new OfflineAudioContext(2,4800,48000);
    const raw=Uint8Array.from(atob(src.split(',').pop()),x=>x.charCodeAt(0));
    const clip=await ac.decodeAudioData(raw.buffer);
    const peak=clip.getChannelData(0).reduce((a,v)=>Math.max(Math.abs(v),a),0);
    result[group][id]={channels:clip.numberOfChannels,duration:clip.duration,peak};
   }
  }
  const ac=new OfflineAudioContext(2,48000*4,48000),scene={fps:30,audio:[{src:'morning'},{src:'voice',voice:true}],shots:[{frames:120}]};
  const nodes=await StillTheater.mix(ac,ac.destination,scene,{morning:TheaterAudio.morning,voice:FilmVoices.ridge},{offline:true});
  const data=await ac.startRendering();
  result.theaterMix={voiced:nodes.voiced,peak:data.getChannelData(0).reduce((a,v)=>Math.max(Math.abs(v),a),0)};
  return result;
 });
 for(const [group,count] of Object.entries({TheaterAudio:15,FilmVoices:3,EffectFiles:33})){
  assert.equal(Object.keys(rest[group]).length,count);
  for(const [id,item] of Object.entries(rest[group])){
   assert(item.peak>0&&item.duration>0,JSON.stringify({group,id,item}));
   if(group==='TheaterAudio')assert(item.channels===2&&Math.abs(item.duration-Math.round(item.duration))<.001);
   if(group==='FilmVoices')assert(item.channels===1&&Math.abs(item.duration-({tide:14.04,wire:18.024,ridge:15.024}[id]))<.001);
  }
 }
 console.log('effects',Object.keys(rest.EffectFiles).length,'film stems',Object.keys(rest.TheaterAudio).length,'voices',Object.keys(rest.FilmVoices).length,rest.theaterMix);
 assert(rest.theaterMix.voiced&&rest.theaterMix.peak>.0001);
 fs.writeFileSync(name+'.json',JSON.stringify({live,htmlAudio,tracks,...rest,errors},null,2));
 assert.deepEqual(errors,[]);
});
