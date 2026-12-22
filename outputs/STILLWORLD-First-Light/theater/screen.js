// Keyboard screening room shared by the director and the film exporter.
window.ready=(async()=>{
 const im={},audio={...TheaterAudio};
 for(const [k,v] of Object.entries(FilmVoices))audio['voice-'+k]=v;
 await Promise.all(Object.entries(TheaterArt).map(async([k,path])=>{
   const img=im[k]=new Image();img.src=path.startsWith('data:')?path:'../'+path;await img.decode()
 }));
 const id=location.hash.slice(1)||'opening',scene=Reels[id];
 if(!scene)throw Error('No such film '+id);
 const stage=StillTheater.create(scene,im);
 document.body.append(stage.canvas);
 const films=['opening','ridge','tide','wire','promo','delivery','threshold','morning'];
 const actors=['Venn','Sable','Pip','Morrow','Orrik','Vesper','Noll','Hush'];
 const quest=id.startsWith('vow'),actor=actors[Number(id.slice(3))];
 const credit=document.querySelector('#credit');
 credit.textContent=(quest?actor+'   ·   ':'')+scene.title+'     /     E   Play     A D   Step     R   Rewind     1–8   Films     Shift  Travelers   Alt  Story   L  Lifts';
 credit.style.cssText='top:auto;bottom:5%;color:#ffebc0;letter-spacing:1px;font:clamp(9px,1.03vw,18px) Georgia;white-space:pre;text-shadow:0 2px 3px #000;';
 const fps=scene.fps,total=stage.frames;
 let frame=0,track,ac,run=false,token=0;
 function seek(f){frame=Math.max(0,Math.min(total-1,f));return stage.render(frame)}
 function stop(){token++;track?.stop();run=false;track=null}
 function loop(){
   if(!run)return;
   const f=Math.floor((ac.currentTime-track.anchor)*fps);if(f>=total){seek(total-1);stop();credit.hidden=false;return}
   if(f>=0&&frame!==f)seek(f);
   requestAnimationFrame(loop)
 }
 async function play(){
    const own=++token;
    if(frame===total-1||frame===0)seek(0);
    ac=ac||new AudioContext();await ac.resume();
    const mix=await StillTheater.mix(ac,ac.destination,scene,audio,{position:()=>frame/fps});
    if(token!==own)return mix.stop();
    track=mix;run=true;loop()
 }
 addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey)return;
   if(e.code==='KeyL'){stop();const ids=Object.keys(LiftLines).map(k=>'lift_'+k);location.hash=ids[(ids.indexOf(id)+1)%ids.length];location.reload();return}
   if(/^Digit[1-8]$/.test(e.code)){
     const k=Number(e.code.at(-1))-1;
     stop();location.hash=e.altKey?PostFilms[k]:e.shiftKey?'vow'+k:films[k];location.reload();return
   }
   credit.hidden=true;
   if(['KeyE','Enter','Space'].includes(e.code)){if(!e.repeat)run?stop():play();return}
   if(['KeyA','KeyD','KeyR'].includes(e.code)){stop();seek(e.code==='KeyR'?0:frame+(e.code==='KeyD'?1:-1))}
 });
 seek(0);
 const poster={postLamps:59,postLine:135,postLetter:341,postSleeve:170,postSeven:174,postArms:92,postNote:51,postTwo:346,opening:318,ridge:768,tide:22,wire:106,promo:1004,delivery:243,threshold:233,morning:263,
   vow0:147,vow1:178,vow2:99,vow3:170,vow4:171,vow5:253,vow6:105,vow7:108}[id];
 if(poster!=null)stage.render(poster);else if(id.startsWith('lift_'))stage.render(26);
 window.project={stage,scene,seek,audio,im,stop};
 return {id,total,fps}
})();
