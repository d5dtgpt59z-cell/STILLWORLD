// The chapters own their story cues. This player handles the orchestral
// recordings, including one-time openings and a measured repeat for each.
window.GameScore=(()=>{
 'use strict';
 const towns={title:'title',coast:'road',east:'road',north:'road',bay:'bay',post:'post',works:'works',register:'letter',wire:'letter',end:'end'};
 const rooms={
   bough:{square:'bough',counter:'store',inn:'homecoming',office:'bough',grove:'bridge',hall:'bridge',vault:'vault'},
   sound:{rill:'rill',harbor:'bay',supplies:'store',loft:'homecoming',salt:'salt',works3:'salt'},
   cantor:{abbey:'abbey',music:'store',cloister:'abbey',choir:'salt',sky:'sky',lens:'sky'},
   quay:{store:'store',dock:'works',wreck:'vault'},
   city:{paper:'store',hall:'hall'},
   soundings:{pilgrim:'rill',kitBoat:'store',saltmead:'salt'},
   branches:{boughAfter:'bough',counter:'store',lanterns:'abbey',crossing:'vault'},
   depths:{beacon:'bay',supplies:'store',loft:'homecoming',pressure:'engine'},
   station:{coach:'letter',siding:'bridge',cab:'works'},
   sender:{docket:'hall',canal:'rill',ivoShop:'store',scales:'spire'},
   doorway:{survey:'sky',lock:'salt',threshold:'hall'},
   minutes:{bellwalk:'spire',measure:'engine',lastStep:'letter',fitting:'store',blue:'homecoming'},
   morning:{laneDawn:'bay',inside:'homecoming',hill:'sky'},
   round:{cutting:'bridge',lane:'letter',home:'homecoming',platform:'vault'},
   spire:{home:'homecoming',lane:'letter',red:'bay',pier:'spire',kitBoat:'store',bridge:'spire',engine:'engine'}
 };
 function place(stage,room,inside,cue){
   if(/^path\d+$/.test(room))return FieldPassages[Number(room.slice(4))][4];
   if(stage==='ridge'||stage==='tide')return '';
   if((stage==='bay'||stage==='post')&&inside)return 'store';
   if(stage==='copper')return ['cwFoundry','cwCast','cwValve'].includes(room)?'engine':room==='cwSeam'?'vault':'mine';
   if(stage==='works'&&inside)return 'homecoming';
   if(rooms[stage]){
     if(cue==='listen'||cue==='still')return '';
     if(cue==='end')return 'end';
     return rooms[stage][room]||''
   }
   return towns[stage]||''
 }
 function battle(id,field,finale){
   if(finale)return finale==='win'?'win':'loss';
   if(field)return id==='mine'?'mine':'bridge';
   if(['winch','clerk','governor','postmaster','leviathan','briar','diver','conductor','bailiff','sentinel','archive'].includes(id))return 'final';
   return ['bridge','mine','stoker','warden','tidebell','chorus'].includes(id)?'boss':'fight'
 }
 const cache=new Map(),positions=new Map();
 const attacks=new Set(['fight','boss','final','win','loss','heart1','heart2','heart3']);
 let ctx,master,active=null,requested='',tag='',paused=false,quiet=false,duck=1,sequence=0,failed=false;
 function unlock(){
   if(ctx||failed)return;
   try{
     const Context=window.AudioContext||window.webkitAudioContext;
     if(!Context)return;
     ctx=new Context({sampleRate:32000});
     if(ctx.startRendering){ctx=null;return}
     master=ctx.createGain();master.connect(ctx.destination);
     ctx.resume().catch(()=>{})
   }catch{failed=true;ctx=null}
 }
 function decode(id){
   if(cache.has(id)){
     const item=cache.get(id);cache.delete(id);cache.set(id,item);return item
   }
   const pending=window.HomeThemes?.has(id)
     ?Promise.resolve(HomeThemes.render(ctx,id))
     :fetch(ScoreFiles[id].src).then(r=>r.arrayBuffer()).then(bytes=>ctx.decodeAudioData(bytes));
   cache.set(id,pending);
   if(cache.size>2)cache.delete(cache.keys().next().value);
   return pending
 }
 function position(){
   if(!active)return 0;
   const {source,at,offset}=active,elapsed=offset+Math.max(0,ctx.currentTime-at);
   return elapsed<source.loopEnd?elapsed:source.loopStart+(elapsed-source.loopStart)%(source.loopEnd-source.loopStart)
 }
 function fade(seconds){
   if(!active)return;
   const {id,source,volume}=active,t=ctx.currentTime;
   if(!attacks.has(id))positions.set(id,position());
   volume.gain.cancelScheduledValues(t);
   volume.gain.setTargetAtTime(0,t,seconds/5);
   source.stop(t+seconds+.01);active=null
 }
 // The conductor’s three-note call, answered in four voices. Schedule
 // the prelude on the score clock so pause, mute and crossfade stay shared.
 function lastTrain(bus,at){
   function voice(note,beat,length,amp,timbre,pan){
     const begin=at+beat*.72,end=begin+length*.72;
     const o=ctx.createOscillator(),v=ctx.createGain(),stereo=ctx.createStereoPanner();
     const bell=timbre==='bell';
     stereo.pan.value=pan;o.type=bell?'sine':timbre;
     o.frequency.value=440*2**((note-69)/12);
     const env=v.gain;env.setValueAtTime(.00001,begin);
     env.linearRampToValueAtTime(amp,begin+(bell?.008:.21));
     env.exponentialRampToValueAtTime(.00001,end);
     o.connect(v);v.connect(stereo);stereo.connect(bus);o.start(begin);o.stop(end);
     o.onended=()=>{o.disconnect();v.disconnect();stereo.disconnect()}
   }
   const chords=[[38,57,62,65],[34,53,58,62],[41,57,60,65],[36,55,60,64],[31,55,58,62],[38,53,57,62],[33,52,57,61],[38,54,57,62]];
   const call=[69,74,77,76,72,69,67,72,76,74,72,67,70,74,79,77,74,69,73,76,81,78,74,69];
   chords.forEach(([bass,...triad],i)=>{
     voice(bass,i*3,5,.12,'triangle',0);
     triad.forEach((n,j)=>{
       voice(n,i*3+.04*j,5,.052,'triangle',j*.5-.5);
       voice(n+12,i*3+j,1.65,.038,'bell',.45-j*.45)
     });
     if(i%2===0)voice(bass+24,i*3,4,.071,'sine',-.23)
   });
   call.forEach((n,i)=>voice(n,i,i===22?3:1.64,.078,'sine',.14));
   return 19.4
 }
 async function start(id,token,resume){
   try{
     const track=ScoreFiles[id],buffer=await decode(id);
     if(token!==sequence)return;
     const source=ctx.createBufferSource(),volume=ctx.createGain(),t=ctx.currentTime;
     source.buffer=buffer;source.loop=true;
     source.loopStart=track?.start||0;source.loopEnd=Math.min(track?.end||buffer.duration,buffer.duration);
     const offset=resume?(positions.get(id)||0):0;
     volume.gain.value=0;
     volume.gain.setTargetAtTime(1,t,attacks.has(id)?.018:.13);
     source.connect(volume);volume.connect(master);
     source.onended=()=>{source.disconnect();volume.disconnect()};
     const prelude=id==='end'&&!resume&&typeof ctx.createStereoPanner==='function'?lastTrain(volume,t):0;
     source.start(t+prelude,offset);active={id,source,volume,offset,at:t+prelude}
   }catch(error){
     if(token!==sequence)return;
     failed=true;console.warn('Music playback unavailable for '+id,error)
   }
 }
 function mix(id,stop,mute,level=1,revision=0){
   if(!ctx||failed)return;
   if(stop!==paused){
     paused=stop;
     (stop?ctx.suspend():ctx.resume()).catch(()=>{})
   }
   if(quiet!==mute||level!==duck||!tag){
     quiet=mute;duck=level;
     master.gain.setTargetAtTime(mute?0:.51*level,ctx.currentTime,mute?.004:.065)
   }
   if(stop)return;
   const next=id+'-'+revision;
   if(tag===next)return;
   const resume=attacks.has(requested)||requested==='store'||requested==='road';
   fade(!id ? .055 : attacks.has(id) ? .18 : .65);
   requested=id;tag=next;sequence++;
   if(id&&id!=='hushAfter')start(id,sequence,resume&&!attacks.has(id))
 }
 function state(){
   return {requested,playing:active?.id||'',position:position(),cached:[...cache.keys()],paused,muted:quiet,level:duck,failed}
 }
 function accent(kind,wind,delay){
   if(ctx&&master&&!paused&&!quiet)window.HomeThemes?.[kind](ctx,master,wind,delay)
 }
 return {unlock,mix,place,battle,state,kettle:()=>accent('kettle'),knock:delay=>accent('wood',false,delay),wind:()=>accent('wood',true),
   get available(){return !!ctx&&!failed}}
})();
