from pathlib import Path
p=Path('game.js')
s=p.read_text().replace("const current=()=>combat||scene;","""let film=null;
const current=()=>combat||scene;
function playFilm(id,resume){
 if(media.matches||film)return false;
 moveFocus();
 film={...ChapterCinema(api,id),resume,time:0,ac:null,gain:null};
 live(film.title+'. X to skip.');
 mix();
 if(!transition)rollSound();
 return true
}
function rollSound(){
 const Context=window.AudioContext||window.webkitAudioContext;
 if(!Context||!film||film.ac)return;
 try{
   const a=film.ac=new Context(),bus=film.gain=a.createGain();
   bus.gain.value=mute?0:1;bus.connect(a.destination);
   film.audio=CinemaSound(a,bus,film.id,a.currentTime+.08);
   if(!paused)a.resume().catch(()=>{})
 }catch{if(film.ac)film.ac.close().catch(()=>{});film.ac=null}
}
function endFilm(skip=false,drop=false){
 const shot=film;if(!shot)return;
 film=null;
 if(shot.ac){
   shot.audio?.stop();
   setTimeout(()=>shot.ac.close().catch(()=>{}),100)
 }
 moveFocus();
 if(!drop){mix();shot.resume(skip)}
}""")
s=s.replace("const score=musicFor(),stop=paused||document.hidden||!started;","""const score=musicFor(),stop=paused||document.hidden||!started||!!film;
 if(film?.ac){
   const a=film.ac;
   film.gain.gain.setTargetAtTime(mute?0:1,a.currentTime,.015);
   (paused||document.hidden?a.suspend():a.resume()).catch(()=>{})
 }""")
s=s.replace('function start(to,resume){','function start(to,resume){\n endFilm(true,true);')
s=s.replace("scene=SliceRidge(api)}","scene=SliceRidge(api);playFilm('ridge',()=>scene.afterFilm())}")
s=s.replace("const api={c,im,keys,music", "const api={c,im,keys,playFilm,music")
s=s.replace("function goal(){\n", "function goal(){\n if(film)return film.title+'    ·    X   Skip scene';\n")
s=s.replace("const d=current()?.state?.()||{},q=dialogue?.pages[dialogue.page];","const d=current()?.state?.()||{},q=film?.state()||dialogue?.pages[dialogue.page];")
s=s.replace("mode:paused?'paused':overlay?.kind", "film:film?{id:film.id,time:film.time,duration:film.duration}:null,mode:paused?'paused':film?'cinema':overlay?.kind")
s=s.replace(" if(stage==='title'||stage==='end')titlePage", " if(film)film.draw(film.time,!paused);\n else if(stage==='title'||stage==='end')titlePage")
s=s.replace(" if(overlay){answer(k);return}", " if(film){if(k==='KeyX')endFilm(true);return}\n if(overlay){answer(k);return}")
s=s.replace("else if(transition.swap&&transition.t>=.32)transition=null;", "else if(transition.swap&&transition.t>=.32){transition=null;if(film)rollSound()}")
s=s.replace(" elapsed+=dt;\n if(dialogue)", """ elapsed+=dt;
 if(film){
    film.time+=dt;
    if(film.time+1e-7>=film.duration)endFilm();
    return
 }
 if(dialogue)""")
s=s.replace("if(!paused&&!dialogue&&!transition&&!overlay)keys.add(k);","if(!film&&!paused&&!dialogue&&!transition&&!overlay)keys.add(k);")
p.write_text(s)
p=Path('scenes.js')
s=p.read_text().replace('return {tick,key,draw(){','''return {tick,key,afterFilm(){
   while(s.id!=='stranger')s=RoadStory.step(s,'advance');
   age=0;t=3.1;api.music.cue('return');api.live(RoadStory.pages[s.id].line)
 },draw(){''',1)
s=s.replace("""   count++;age=0;api.fx('detent');
   if(count===2)phase='waiting'""","""   count++;age=0;
   if(count===2){
     phase='waiting';
     if(api.playFilm('wire',skipped=>{
       phase='conversation';age=3;lit=true;
       const close=[api.flag('taken')?'lastTake':'lastSend','last'];
       api.say(skipped?['reply','light',...close]:close,api.done)
     }))return
   }
   api.fx('detent')""")
p.write_text(s)
p=Path('lighthouse.js')
s=p.read_text().replace("     g.mode='ignite';g.start=g.time;g.beat=0;g.strokes=0;A.cue('turn');return","""     if(!g.heard&&api.playFilm?.('tide',skipped=>{
       g.on=true;g.strokes=6;g.dir='W';g.actStart=-10;g.sinceBell=14;
       talk('reply');if(!skipped){g.page=2;showPage()}
       camera(0,true)
     }))return;
     g.mode='ignite';g.start=g.time;g.beat=0;g.strokes=0;A.cue('turn');return""")
p.write_text(s)
