// A muted brass escapement for the menu. Give it its own output so a page
// turn can never resume the frozen score, speech or an enemy's attack.
window.PauseChimes=(()=>{
 'use strict';
 const phrases={
   open:[[0,440,.12,.051],[.047,659.255,.18,.036],[.109,830.61,.33,.028]],
   step:[[0,1396.91,.032,.02],[.007,880,.065,.024]],
   enter:[[0,554.37,.105,.039],[.039,880,.22,.032]],
   back:[[0,659.255,.089,.026],[.033,440,.12,.032]],
   resume:[[0,659.255,.1,.034],[.058,440,.24,.024]]
 };
 // Also used to mix captured command sequences at exact frame times.
 function strike(ac,bus,key,start){
   for(const [delay,hz,length,volume] of phrases[key]){
     for(const [ratio,level,scale] of [[1,1,1],[2.007,.28,.47],[3.13,.14,.2]]){
       const at=start+delay,end=at+length*scale;
       const hammer=ac.createOscillator(),amp=ac.createGain();
       hammer.frequency.value=hz*ratio;
       amp.gain.setValueAtTime(0,at);
       amp.gain.linearRampToValueAtTime(volume*level,at+.002);
       amp.gain.exponentialRampToValueAtTime(.00002,end);
       hammer.connect(amp);amp.connect(bus);
       hammer.start(at);hammer.stop(end+.002)
     }
   }
 }
 let ac,bus;
 function unlock(){
   if(ac)return ac;
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   try{
     ac=new Audio();bus=ac.createGain();bus.connect(ac.destination);return ac
   }catch{ return null }
 }
 function play(key,mute){
   if(mute||document.hidden){
     if(bus)bus.gain.setTargetAtTime(0,ac.currentTime,.004);
     return
   }
   if(!key)return;
   if(!unlock())return;
   if(key==='open'||key==='resume')window.GameEffects?.play(key==='open'?'pause':'resume');
   try{
     if(ac.state==='suspended')ac.resume().catch(()=>{});
     bus.gain.setValueAtTime(1,ac.currentTime);strike(ac,bus,key,ac.currentTime+.004)
   }catch{ /* The menu is fully usable on a silent system. */ }
 }
 return {play,strike,unlock}
})();

