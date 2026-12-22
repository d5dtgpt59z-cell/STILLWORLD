// Keyboard practice room. No chapter progress, preferences or saves are read or written.
(async function(){
  'use strict';
  const canvas=document.getElementById('view'),c=canvas.getContext('2d',{alpha:false});
  const loading=document.getElementById('loading'),live=document.getElementById('live');
  const keys=new Set(),sound=BattleSound(),im={};
  const rooms=Object.keys(BellBattle.rules.rooms).filter(id=>{
    if(id==='postmaster'||BellBattle.rules.patrols[id]||BellBattle.rules.champions[id])return false;
    if(['trawl','winch','watch','clerk','escort','governor'].includes(id))return ArtFiles.inspector&&ArtFiles.spireArena;
    if(['latch','tidebell','echo','chorus'].includes(id))return ArtFiles.lacewing&&ArtFiles.choirArena;
    return ArtFiles.groveArena||!['grove','warden'].includes(id)
  });
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  let fight,index=rooms.indexOf('bridge'),paused=false,last=0;
  let training=false,reading=false;
  const fieldGuide=FieldGuide(c,im,text=>live.textContent=text);
  const growth=TrailGrowth.restore(),book=PartyPage(c,im,()=>fight.refresh());
  const api={
    c,keys,sound,im,practice:true,mode:'wait',mute:false,reduced:media.matches,
    bonuses:()=>TrailGrowth.bonuses(growth),reward:id=>TrailGrowth.award(growth,id),
    done:()=>load(1)
  };
  const title=()=>fight.state().names.join(' & ');
  function load(offset){
    fight?.destroy();
    index=(index+offset+rooms.length)%rooms.length;
    fight=SliceEncounter(api,rooms[index],false);
    live.textContent=title()+'. '+fight.goal();
    if(paused)pause(false);
    last=0;
  }
  function score(){
    GameEffects.mute(api.mute);GameEffects.quiet(document.hidden);
    GameScore.mix(sound.score,paused||document.hidden,api.mute,1,sound.revision)
  }
  function pause(on){
    if(paused!==on)PauseChimes.play(on?'open':'resume',api.mute);
    if(!on)training=reading=false;
    paused=on;keys.clear();fight.pause(on);
    sound.pause(paused||document.hidden);
    live.textContent=on?'Paused. '+document.getElementById('controls').textContent:fight.goal();
    last=0;
  }
  function guide(){
    const {paper,mint,gold,ink,gradient,sweep,headline,banner,type,key,keys}=MenuInk(c,im);
    c.drawImage(im.pauseVenn,0,0,960,540);
    gradient(0,0,960,540,[[0,'#08051b73'],[.47,'#090619bb'],[.67,'#090619a0'],[.84,'#09061908'],[1,'#07051500']],true);
    gradient(0,235,960,305,[[0,'#09061800'],[.57,'#090619c6'],[1,'#070515']]);
    sweep(1,-100,78,816,102,-.051);
    headline('Battle practice',45,71,557,62,-.048);
    banner(title(),50,139,29,paper,672);
    sweep(2,725,56,342,56,-.04);
    type((index+1)+'  /  '+rooms.length,903,41,ink,1,137,2);
    const rows=[
      ['WASD','Select','[  ]','Change battle'],
      ['E','Confirm','R','Restart battle'],
      ['X','Cancel target','T','Timing',api.mode==='wait'?'Wait':'Active'],
      ['Tab','Switch hero','M','Sound',api.mute?'Off':'On'],
      ['1 2 3 4','Use command','V','Motion',api.reduced?'Reduced':'Full'],
      ['K','Gear and skills','5','Team attack']
    ];
    rows.forEach(([left,action,right,other,state],i)=>{
      const y=177+i*38;
      key(left,57,y);type(action,165,y+3,paper);
      key(right,396,y);type(other,452,y+3,paper);
      if(state)type(state,671,y+3,gold,1)
    });
    gradient(47,411,865,1,[[0,'#dbb99144'],[.5,'#dbb9919f'],[1,'#dbb99144']],true);
    type(api.mode==='wait'?'Time stops while you choose a command.':'Enemies can act while you choose a command.',480,438,mint,.5,842,2);
    keys([['H','Resume'],['B','Field guide'],['F','Full screen']],475);
    type('Music by Jonathan Shaw   /   www.jshaw.co.uk   /   CC BY 3.0',480,510,paper,.5,860)
  }
  function draw(){
    score();fight.draw();
    if(paused){if(reading)fieldGuide.draw();else if(training)book.draw(growth,true);else guide()}
  }
  function frameTick(now){
    const dt=last?Math.min(.065,Math.max(0,(now-last)/1000)):0;
    last=now;
    if(!paused&&!document.hidden){fight.tick(dt);draw()}
    else if(reading&&!document.hidden){fieldGuide.tick(dt,api.reduced);draw()}
    else if(training&&!document.hidden){book.tick(dt,api.reduced);draw()}
    requestAnimationFrame(frameTick)
  }
  function press(code){
    if(reading&&!['KeyF','KeyM','KeyV'].includes(code)){
      if(!fieldGuide.key(code)){
        reading=false;
        if(!fieldGuide.fromHelp()||code==='KeyH')pause(false)
      }else if(/^Key[WASDEZ]$|^Enter$|^Space$/.test(code))PauseChimes.play(/^Key[WASD]$/.test(code)?'step':'enter',api.mute);
      return
    }
    if(code==='KeyB'&&!training){
      const fromHelp=paused;pause(true);
      reading=fieldGuide.open([...new Set(rooms.flatMap(k=>BellBattle.rules.rooms[k]))],fight.study(),growth.clears,api.reduced,fromHelp);return
    }
    if(code==='KeyK'){
      if(training)pause(false);
      else{training=true;book.open(fight.locked());pause(true)}
      return
    }
    if(training&&code!=='KeyH'&&code!=='KeyP'&&code!=='KeyF'&&code!=='KeyM'){
      if(!book.key(code,growth))pause(false);
      return
    }
    if(code==='KeyH'||code==='Escape'||code==='KeyP'){pause(!paused);return}
    if(code==='BracketLeft'||code==='BracketRight'){GameEffects.play('cursor');load(code==='BracketLeft'?-1:1);return}
    if(code==='KeyR'){GameEffects.play('accept');load(0);return}
    if(code==='KeyM'){sound.mute(api.mute=!api.mute);PauseChimes.play('enter',api.mute);return}
    if(code==='KeyV'){GameEffects.play('accept');api.reduced=!api.reduced;return}
    if(code==='KeyT'){GameEffects.play('accept');api.mode=api.mode==='wait'?'active':'wait';return}
    if(code==='KeyF'){
      const task=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();
      task?.catch(()=>{});return
    }
    if(paused){
      if(['KeyE','Enter','Space','KeyX'].includes(code))pause(false);
      return
    }
    if(code==='KeyQ'){
      const s=fight.state();
      if(s.state==='loss'&&s.ending>=1.08)load(1);
      return
    }
    fight.key(code)
  }
  try{
    await PauseLettering.loaded.catch(()=>{});
    await Promise.all(Object.entries(ArtFiles).map(async ([id,url])=>{
      const img=new Image();img.src=url;await img.decode();im[id]=img;
    }));
    c.imageSmoothingEnabled=false;
    load(0);draw();loading.remove();
    window.practiceState=()=>({...fight.state(),index,paused,mode:api.mode,growth:structuredClone(growth),book:training?book.state():null,guide:reading?fieldGuide.state():null});
    canvas.focus();
    addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||!/^(Key[WASDEXZHTMFPRQVKB]|BracketLeft|BracketRight|Escape|Space|Enter|NumpadEnter|Digit[1-5]|Tab|ShiftLeft|ShiftRight)$/.test(e.code))return;
      e.preventDefault();
      if(e.repeat)return;
      GameScore.unlock();GameEffects.unlock(PauseChimes.unlock());sound.unlock();keys.add(e.code);press(e.code);draw()
    });
    addEventListener('keyup',e=>keys.delete(e.code));
    addEventListener('blur',()=>keys.clear());
    document.addEventListener('visibilitychange',()=>{
      last=0;keys.clear();score();sound.pause(paused||document.hidden)
    });
    requestAnimationFrame(frameTick);
  }catch(err){
    loading.textContent='Battle practice could not load.';throw err
  }
})();
