// Keyboard practice room. No chapter progress, preferences or saves are read or written.
(async function(){
  'use strict';
  const canvas=document.getElementById('view'),c=canvas.getContext('2d',{alpha:false});
  const loading=document.getElementById('loading'),live=document.getElementById('live');
  const keys=new Set(),sound=BattleSound(),im={};
  const rooms=Object.keys(BellBattle.rules.rooms).filter(id=>{
    if(['trawl','winch','watch','clerk','escort','governor'].includes(id))return ArtFiles.inspector&&ArtFiles.spireArena;
    if(['latch','tidebell','echo','chorus'].includes(id))return ArtFiles.lacewing&&ArtFiles.choirArena;
    return ArtFiles.groveArena||!['grove','warden'].includes(id)
  });
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const {box,frame,words,centered,gold,cream,rule,ruby}=BellPaint(c);
  const aqua='#9ef8ee';
  let fight,index=rooms.indexOf('bridge'),paused=false,last=0;
  let training=false,reading=false;
  const fieldGuide=FieldGuide(c,im,text=>live.textContent=text);
  const growth=TrailGrowth.restore(),book=PartyPage(c,im,()=>fight.refresh());
  const api={
    c,keys,sound,im,mode:'wait',mute:false,reduced:media.matches,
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
  function pause(on){
    if(!on)training=reading=false;
    paused=on;keys.clear();fight.pause(on);
    sound.pause(paused||document.hidden);
    live.textContent=on?'Paused. '+document.getElementById('controls').textContent:fight.goal();
    last=0;
  }
  function guide(){
    box(0,0,960,540,'#09071bb8');
    frame(137,56,686,428);
    rule(293,100,89,true);rule(667,100,89,false);
    centered('Battle practice',480,87,gold,1.55,2);
    centered((index+1)+' / '+rooms.length+'    ·    '+title(),480,130,aqua);
    box(171,166,618,1,'#eeb77477');
    const rows=[
      ['WASD','Select',['[    ]','Change battle']],
      ['E','Confirm',['R','Restart battle']],
      ['X','Cancel target',['T','Timing    '+(api.mode==='wait'?'Wait':'Active')]],
      ['Tab','Switch hero',['M','Sound    '+(api.mute?'Off':'On')]],
      ['1   2   3   4','Use command',['V','Motion    '+(api.reduced?'Reduced':'Full')]],
      ['K','Gear and skills',['5','Team attack']]
    ];
    rows.forEach(([key,label,[key2,label2]],i)=>{
      const y=182+i*30;
      words(key,187,y,gold);words(label,294,y,cream);
      words(key2,514,y,gold);words(label2,585,y,cream)
    });
    box(171,368,618,1,'#eeb77477');
    centered(api.mode==='wait'?'Time stops while you choose a command.':'Enemies can act while you choose a command.',480,388,aqua);
    ruby(229,444,6);ruby(731,444,6);
    centered('H   Resume   ·   B   Field guide    ·   F   Full screen',480,436,gold)
  }
  function draw(){
    fight.draw();
    if(paused){if(reading)fieldGuide.draw();else if(training)book.draw(growth,true);else guide()}
  }
  function frameTick(now){
    const dt=last?Math.min(.065,Math.max(0,(now-last)/1000)):0;
    last=now;
    if(!paused&&!document.hidden){fight.tick(dt);draw()}
    else if(reading&&!document.hidden){fieldGuide.tick(dt,api.reduced);draw()}
    requestAnimationFrame(frameTick)
  }
  function press(code){
    if(reading&&!['KeyF','KeyM','KeyV'].includes(code)){
      if(!fieldGuide.key(code)){
        reading=false;
        if(!fieldGuide.fromHelp()||code==='KeyH')pause(false)
      }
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
      if(!book.key(code,growth))pause(false);return
    }
    if(code==='KeyH'||code==='Escape'||code==='KeyP'){pause(!paused);return}
    if(code==='BracketLeft'||code==='BracketRight'){load(code==='BracketLeft'?-1:1);return}
    if(code==='KeyR'){load(0);return}
    if(code==='KeyM'){sound.mute(api.mute=!api.mute);return}
    if(code==='KeyV'){api.reduced=!api.reduced;return}
    if(code==='KeyT'){api.mode=api.mode==='wait'?'active':'wait';return}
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
      sound.unlock();keys.add(e.code);press(e.code);draw()
    });
    addEventListener('keyup',e=>keys.delete(e.code));
    addEventListener('blur',()=>keys.clear());
    document.addEventListener('visibilitychange',()=>{
      last=0;keys.clear();sound.pause(paused||document.hidden)
    });
    requestAnimationFrame(frameTick);
  }catch(err){
    loading.textContent='Battle practice could not load.';throw err
  }
})();
