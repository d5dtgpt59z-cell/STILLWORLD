from pathlib import Path
def edit(file,*repls):
 p=Path(file)
 s=p.read_text()
 for a,b in repls:
    assert a in s,(file,a)
    s=s.replace(a,b,1)
 p.write_text(s)
edit('index.html',('<script src="assets.js"></script>',"""<script src="assets.js"></script>
<script src="audio/bank.js"></script>
<script src="audio/effects.js"></script>
<script src="audio/score.js"></script>"""))
edit('build.cjs',("const html=read('index.html')","fs.writeFileSync(path.join(root,'audio/bank.js'),require('./audio/pack.cjs')());\nconst html=read('index.html')"))
edit('build-battles.cjs',(".filter(name=>name==='pause/lettering.js'",".filter(name=>name.startsWith('audio/')||name==='pause/lettering.js'"),("let code=read(name);","let code=name==='audio/bank.js'?require('./audio/pack.cjs')(true):read(name);"))
edit('combat/sound.js',("let field=!offline,mine=false,cursor=0;","""let field=!offline,mine=false,cursor=0,roomId='bridge',revision=0;
  const orchestral=()=>!offline&&window.GameScore?.available;"""),
("if(!ac||paused||finale)return;","if(!ac||paused||finale||orchestral())return;"),
("if(finale)ending(finale==='win');","if(finale&&!orchestral())ending(finale==='win');"),
("reset(onField=false,id='bridge'){field=onField;", """get score(){return GameScore.battle(roomId,field,finale)},
    get revision(){return revision},
    reset(onField=false,id='bridge'){roomId=id;revision++;field=onField;"""))
edit('ridge/sound.js',("    cue(name) {","    get current(){return state},\n    cue(name) {"))
edit('grove/chapter.js',("return {begin,goal,notes,draw", "return {get room(){return book.room},begin,goal,notes,draw"))
edit('voyage/chapter.js',("return {begin:()=>place", "return {get room(){return b.room},begin:()=>place"))
edit('pause/sound.js',(" function play(key,mute){",""" function unlock(){
   if(ac)return ac;
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   try{
     ac=new Audio();bus=ac.createGain();bus.connect(ac.destination);return ac
   }catch{ return null }
 }
 function play(key,mute){"""),
("""   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   try{
     if(!ac){ac=new Audio();bus=ac.createGain();bus.connect(ac.destination)}""","""   if(!unlock())return;
   if(key==='open'||key==='resume')window.GameEffects?.play(key==='open'?'pause':'resume');
   try{"""),
("return {play,strike}","return {play,strike,unlock}"))
edit('game.js',('function mix(){',"""// Sync against location and battle state, never against a timer or input guess.
let localPaused=null;
function score(){
 if(!started)return;
 const mode=musicFor(),atb=mode==='atb';
 const id=atb?sound.score:GameScore.place(stage,scene?.room,scene?.interior?.(),music.current);
 const shop=id==='store'&&tab===3;
 const stop=document.hidden||!!film||paused&&!shop;
 GameScore.mix(id,stop,mute,dialogue?.63:shop?.78:1,atb?sound.revision:0);
 const silent=stop||mode!=='road'||!!(id&&GameScore.available);
 if(localPaused!==silent){localPaused=silent;music.pause(silent)}
}
function surface(){
 const room=scene?.room;
 if(['salt','wreck','works3'].includes(room))return 'water';
 if(['square','grove','lane'].includes(room)||stage==='ridge')return 'grass';
 if(isRoad(stage))return 'dirt';
 if(scene?.interior?.()||['quay','rill','pier','harbor','red','home'].includes(room)||['bay','post'].includes(stage))return 'wood';
 return 'stone'
}
function mix(){"""),
("const score=musicFor(),stop=","const mode=musicFor(),stop="),
("music.pause(stop||score!=='road');fx.pause(stop||score==='atb');sound.pause(stop||score!=='atb')","""GameEffects.mute(mute);GameEffects.quiet(document.hidden);
  if(mute||document.hidden)PauseChimes.play('',true);
  score();fx.pause(stop||mode==='atb');sound.pause(stop||mode!=='atb')"""),
("started=true;music.start();fx.start();sound.unlock();mix()", """started=true;
 GameScore.unlock();GameEffects.unlock(PauseChimes.unlock());
 music.start();fx.start();sound.unlock();mix()"""),
("teamBook.open(false,mode);pause(true,3)","teamBook.open(false,mode);pause(true,3);if(mode==='shop'||mode==='harbor')GameEffects.play('shop')"),
("stage==='bay'||stage==='post'?'wood':'stone'","surface()"),
("   else PauseChimes.play(ok(k)?'enter':k==='KeyX'||k==='Escape'?'back':'step',mute);\n",""),
("   if(!fieldGuide.key(k))leavePage();","   if(!fieldGuide.key(k))leavePage();\n   else if(direction(k)||ok(k))PauseChimes.play(ok(k)?'enter':'step',mute);"),
(" if(stage==='title'){\n   if(k==='KeyX'", """ if(stage==='title'){
   if(memory&&direction(k))GameEffects.play('cursor');
   if(ok(k)||k==='KeyO'||/^Digit[2-7]$/.test(k))GameEffects.play('accept');
   if(k==='KeyX'&&prelude)GameEffects.play('back');
   if(k==='KeyX'"""),
(" press(k);draw()"," press(k);score();draw()"),
("if(!document.hidden){tick(dt);draw()}","if(!document.hidden){tick(dt);score();draw()}"))
edit('combat/practice.js',
 ("  function pause(on){","""  function score(){
    GameEffects.mute(api.mute);GameEffects.quiet(document.hidden);
    GameScore.mix(sound.score,paused||document.hidden,api.mute,1,sound.revision)
  }
  function pause(on){
    if(paused!==on)PauseChimes.play(on?'open':'resume',api.mute);"""),
 ("  function draw(){\n    fight.draw();","  function draw(){\n    score();fight.draw();"),
 ("      else PauseChimes.play(['KeyE','Enter','Space','KeyZ','NumpadEnter'].includes(code)?'enter':code==='KeyX'||code==='Escape'?'back':'step',api.mute);\n",""),
 ("      sound.unlock();keys.add","      GameScore.unlock();GameEffects.unlock(PauseChimes.unlock());sound.unlock();keys.add"),
 ("last=0;keys.clear();sound.pause(paused||document.hidden)","last=0;keys.clear();score();sound.pause(paused||document.hidden)"),
 ("        if(!fieldGuide.fromHelp()||code==='KeyH')pause(false)\n      }","""        if(!fieldGuide.fromHelp()||code==='KeyH')pause(false)
      }else if(/^Key[WASDEZ]$|^Enter$|^Space$/.test(code))PauseChimes.play(/^Key[WASD]$/.test(code)?'step':'enter',api.mute);"""))

