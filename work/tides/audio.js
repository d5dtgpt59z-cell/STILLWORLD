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
