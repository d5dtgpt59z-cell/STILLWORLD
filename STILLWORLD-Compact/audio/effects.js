// One-shot foley shared by First Light and Battle Practice.
// The game supplies EffectFiles and calls unlock from a keyboard gesture.
window.GameEffects=(()=>{
 'use strict';
 const levels={
   cursor:.23,accept:.37,back:.31,reject:.32,pause:.38,resume:.34,page:.25,
   shop:.39,coin:.40,equip:.39,pickup:.42,door:.40,chest:.40,lever:.42,bell:.49,
   stepGrass:.17,stepStone:.19,stepWood:.17,stepWater:.15,stepDirt:.18,
   swing:.32,strike:.50,heavy:.57,block:.45,magic:.45,heal:.42,break:.49,defeat:.48
 };
 const delay={cursor:40,page:60,pause:150,resume:150,bell:510,shop:250,door:210,
   reject:120,magic:180,heal:180,defeat:280};
 const decoded=new Map(),last=new Map(),live=new Set();
 let ctx=null,muted=false,hidden=false,epoch=0,stride=0;

 function unlock(shared){
   try{
     if(!ctx||ctx.state==='closed'){
       const AudioContext=window.AudioContext||window.webkitAudioContext;
       ctx=shared||(AudioContext&&new AudioContext());
     }
     if(ctx&&ctx.state!=='running'&&!hidden)ctx.resume().catch(()=>{});
   }catch(_){/* Direct media playback remains available without Web Audio. */}
 }
 function silence(){
   epoch++;
   last.clear();
   for(const stop of live)stop();
   live.clear()
 }
 function mute(on){
   if(on&&!muted)silence();
   muted=!!on
 }
 function quiet(on){
   if(on&&!hidden)silence();
   hidden=!!on
 }

 function remember(stop){
   if(live.size>=8)live.values().next().value();
   live.add(stop)
 }
 // Local file URLs cannot be fetched from file: in some desktop browsers.
 // Use native media there. The packed game decodes each embedded MP3 once.
 function media(url,volume,rate){
   const audio=new Audio(url);
   audio.volume=volume;
   audio.playbackRate=rate;
   const stop=()=>{live.delete(stop);audio.pause()};
   audio.onended=audio.onerror=()=>live.delete(stop);
   remember(stop);
   audio.play().catch(stop)
 }
 function buffer(url){
   if(!decoded.has(url)){
     const load=fetch(url).then(response=>{
       if(!response.ok)throw Error('Unavailable cue');
       return response.arrayBuffer()
     }).then(bytes=>ctx.decodeAudioData(bytes));
     decoded.set(url,load);
     load.catch(()=>decoded.delete(url))
   }
   return decoded.get(url)
 }
 function start(data,volume,rate){
   const source=ctx.createBufferSource(),gain=ctx.createGain();
   source.buffer=data;
   source.playbackRate.value=rate;
   gain.gain.value=volume;
   source.connect(gain);gain.connect(ctx.destination);
   const stop=()=>{
     live.delete(stop);
     gain.gain.setTargetAtTime(0,ctx.currentTime,.003);
     source.stop(ctx.currentTime+.015)
   };
   source.onended=()=>{live.delete(stop);source.disconnect();gain.disconnect()};
   source.start();
   remember(stop)
 }
 function play(cue){
   if(muted||hidden||!Object.hasOwn(levels,cue))return;
   const files=window.EffectFiles;
   if(!files?.[cue])return;
   const now=performance.now(),walk=cue.startsWith('step');
   const group=walk?'steps':cue,interval=walk?105:delay[cue]||65;
   if(now-last.get(group)<interval)return;
   last.set(group,now);
   // Alternate real takes, then repeat on a slightly different pitch.
   const side=walk?stride++%4:0;
   const url=(side%2&&files[cue+'B'])||files[cue];
   const rate=walk?[1,.99,.968,1.019][side]:1;
   const volume=levels[cue],ticket=epoch;
   if(!ctx||new URL(url,location.href).protocol==='file:'){
     media(url,volume,rate);
     return
   }
   const current=()=>ticket===epoch&&last.get(group)===now&&performance.now()-now<350;
   buffer(url).then(data=>{
     if(current())start(data,volume,rate)
   }).catch(()=>{if(current())media(url,volume,rate)})
 }
 // Continuous sound comes from a single filtered bed. A new pan and gain
 // target is enough when the listener moves to a different side of a room.
 let bed=null;
 function ambience(mode,x=0,distance=0,indoors=false){
   if(!ctx||!ctx.createStereoPanner)return;
   const now=ctx.currentTime;
   if(!mode||muted||hidden){if(bed)bed.level.gain.setTargetAtTime(0,now,.035);return}
   if(!bed){
     const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),pcm=noise.getChannelData(0);
     for(let i=0;i<pcm.length;i++)pcm[i]=Math.random()*2-1;
     const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner(),level=ctx.createGain();
     level.gain.value=0;src.buffer=noise;src.loop=true;src.connect(filter).connect(level).connect(pan).connect(ctx.destination);src.start();
     bed={filter,pan,level,next:now+2}
   }
   const {filter,pan,level}=bed,mill=mode==='mill',tide=mode==='water';
   filter.frequency.setTargetAtTime(indoors?240:mill?370:tide?1750:610,now,.24);
   pan.pan.setTargetAtTime(Math.max(-.88,Math.min(.88,x/430)),now,.16);
   level.gain.setTargetAtTime((indoors?.022:tide?.056:.034)*(1+.19*Math.sin(now*1.35))/(1+distance/470),now,.16);
   if(now>bed.next){
     bed.next=now+(mill?1.27:11);
     if(mode==='bell'||mill)for(const f of mill?[64,129]:[523.25,785,1048]){
       const o=ctx.createOscillator(),v=ctx.createGain(),end=now+(mill?.25:2.8);
       o.frequency.value=f;v.gain.value=0;v.gain.linearRampToValueAtTime((indoors?.004:.013)/(1+distance/260),now+.025);
       v.gain.exponentialRampToValueAtTime(.00001,end);o.connect(v).connect(pan);o.start();o.stop(end)
     }
   }
 }
 return {unlock,mute,quiet,play,ambience}
})();
