from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pp:
 b=pp.chromium.launch(args=['--disable-audio-output'])
 page=b.new_page()
 page.add_script_tag(path='ridge/sound.js')
 print(page.evaluate("""async()=>{
 const ctx=new OfflineAudioContext(2,12*48000,48000);
 let time=0,tick,paused=0,resumed=0;
 const api=new Proxy(ctx,{get(c,k){
    if(k==='currentTime')return time;
    if(k==='resume')return ()=>{resumed++;return Promise.resolve()};
    if(k==='suspend')return ()=>{paused++;return Promise.resolve()};
    const value=c[k];return typeof value==='function'?value.bind(c):value;
 }})
 window.AudioContext=function(){return api};
 window.setInterval=fn=>{tick=fn};window.clearInterval=()=>{tick=null};
 const sound=StillSound();sound.start();
 for(let n=0;n<120;n++){
   time=n/10;
   if(n===10)sound.cue('bough');
   if(n===30)sound.mute(true);
   if(n===40)sound.mute(false);
   if(n===50){sound.pause(true);if(tick)throw Error('pause');sound.pause(false);if(!tick)throw Error('resume')}
   if(n===55)sound.cue('grove');
   if(n===70)sound.cue('still');
   if(n===80)sound.cue('grove');
   if(n===95)sound.cue('bough');
   if(tick)tick()
 }
 const result=await ctx.startRendering();
 const x=result.getChannelData(0);
 const peak=(a,b)=>x.subarray(a*48000,b*48000).reduce((p,v)=>Math.max(p,Math.abs(v)),0);
 if(peak(3.5,4)>.001||peak(7.5,8)>.001||peak(4.25,5)<.02||peak(10,11)<.02||paused!==1||resumed!==2)throw Error('cue transition');
 return {muted:peak(3.5,4),still:peak(7.5,8),resumed:peak(4.25,5),grove:peak(6,7),bough:peak(10,11)}
 }"""))
