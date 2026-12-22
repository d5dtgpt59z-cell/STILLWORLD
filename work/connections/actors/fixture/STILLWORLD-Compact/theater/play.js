// The chapter host owns pause, input, accessibility and the audio context.
// Only the native film surface is visible during uninterrupted playback.
window.ChapterCinema=function(api,id){
 const src=Reels[id],scene=api.reduced?{...src,shots:src.shots.map(s=>({...s,offset:Math.floor(s.frames*.55),rate:0,transition:null}))}:src;
 const stage=StillTheater.create(scene,api.im);
 let last=null,spoken='';
 const canvas=stage.canvas;
 canvas.className='theater';canvas.setAttribute('aria-hidden','true');
 api.c.canvas.parentNode.append(canvas);
 function draw(seconds,clean){
   const frame=Math.min(stage.frames-1,Math.floor(seconds*scene.fps+1e-7));
   if(!last||frame!==last.frame)last=stage.render(frame);
   if(spoken!==last.line){
     spoken=last.line;
     if(spoken)api.live(last.speaker+'. '+spoken)
   }
   canvas.hidden=!clean;
   if(!clean)api.c.drawImage(canvas,0,0,960,540)
 }
 return {id,draw,duration:stage.frames/scene.fps,title:scene.title,
    state:()=>({line:last?.line||'',speaker:last?.speaker||''}),
    surface:canvas,release(){canvas.remove()}}
};
window.ChapterMix=function(ac,destination,id,position){
 const sources={...TheaterAudio,['voice-'+id]:FilmVoices[id]};
 return StillTheater.mix(ac,destination,Reels[id],sources,{position})
};
