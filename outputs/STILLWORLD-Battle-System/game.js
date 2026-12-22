// Keyboard-only desktop encounter controller. The two fields are independent
// encounter studies. Switching them never reads or writes story progress.
(async function(){
 'use strict';
 const $=s=>document.querySelector(s),stage=$('main'),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false});
 const im={},sound=BattleSound(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const paint=BellPaint(c),hud=BellHUD(c,im,paint);
 const keys=new Set(),directions=['KeyW','KeyA','KeyS','KeyD'];
 const inputs=new Set([...directions,'ShiftLeft','ShiftRight','KeyE','KeyX','Enter','Space','KeyZ','Tab',
    'KeyM','KeyQ','KeyP','KeyH','KeyT','KeyR','Escape','KeyF','Digit1','Digit2','Digit3','Digit4']);
 const rooms={bridge:'Bell Bridge',mine:'The Copper Lift'};
 let id='bridge',page='field',mode='wait',paused=false,mute=false,t=0,last=null,prevLive='';
 let field,world,game,s,selected=0,foe=null,target=null,preferred=0,note='',until=0,trans=0;
 let cleared={bridge:false,mine:false},used=[false,false,false],memory=[0,0,0];
 function fit(){
    const k=Math.min(innerWidth/960,innerHeight/540);
    stage.style.width=Math.floor(960*k)+'px';stage.style.height=Math.floor(540*k)+'px';
 }
 fit();addEventListener('resize',fit);c.imageSmoothingEnabled=false;
 try{
   await Promise.all(Object.entries(Illustrations).map(async ([key,url])=>{
     const pic=new Image();pic.src=url;await pic.decode();im[key]=pic;
   }));
 }catch(error){$('#loading').textContent='Artwork unavailable. Open the complete battle file.';console.error(error);return}
 function cue(k){sound.cue(k)}
 function info(msg,seconds=1.35){note=msg;until=t+seconds}
 function signal(event,d,state){
    world.emit(event,d,state);
    switch(event){
      case 'ready':{
        foe=target=null;note='';
        const plan=!used[d.i]&&id==='bridge'?1:memory[d.i];
        selected=game.list()[plan]?.disabled?0:plan;cue('ready');break
      }
      case 'begin':
        foe=target=null;note='';
        if(d.actor>=0)cue('choose');
        if(d.key==='attack')cue('attack');
        if(d.key==='map')cue('map');
        if(d.key==='redirect')cue('mail');
        break;
      case 'warning':cue('warning');break;
      case 'phase':sound.phase(2);cue('phase');break;
      case 'impact':
        if(d.actor===-1)cue(['toll','shift','shriek'].includes(d.key)?d.key:'heavy');
        else if(d.key==='counter'||d.key==='guard')cue('guard');
        else if(d.key==='tonic')cue('heal');
        break;
      case 'block':cue('counter');break;
      case 'response':cue(d.returnType==='mail'?'mail':'counter');break;
      case 'damage':
        if(d.target===-1)cue(d.down||d.marked?'crack':'hit');
        else if(d.down)cue('down');
        break;
      case 'end':sound.end(d.result);foe=target=null;break;
    }
 }
 function unpause(){
   paused=false;keys.clear();last=null;note='';sound.pause(document.hidden)
 }
 function enterField(where=id){
   id=where;page='field';game=s=world=null;trans=0;t=0;
   field=FieldScene(c,im,paint,id,cleared[id]);unpause();sound.reset(true,id);
 }
 function startFight(){
   page='battle';used=[false,false,false];memory=[0,0,0];
   target=foe=null;preferred=0;selected=id==='bridge'?1:0;
   world=BellScene(c,im,paint);game=BellBattle(mode,signal,id);s=game.s;
   unpause();sound.reset(false,id);cue('ready');
 }
 function transfer(){
   page='transition';keys.clear();trans=0;cue('phase');
 }
 function pause(value){
    paused=value;last=null;keys.clear();note='';sound.pause(value||document.hidden);
    if(!paused)cue('back')
 }
 function timing(){
    mode=mode==='wait'?'active':'wait';if(s)s.mode=mode;cue('choose');
    info(mode==='wait'?'Wait at commands':'Active during commands')
 }
 function full(){
    try{
      const fn=document.fullscreenElement||document.webkitFullscreenElement?
        (document.exitFullscreen||document.webkitExitFullscreen).call(document):
        (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
      fn?.catch(()=>info('Fullscreen unavailable'));
    }catch{info('Fullscreen unavailable')}
 }
 const choosing=()=>foe!==null||target!==null;
 function focus(){
   return foe??(s?.enemies[preferred]?.hp?preferred:s?.enemies.find(e=>e.hp)?.i)
 }
 function commit(where){
    const actor=s.actor,index=selected,isFoe=game.list()[index].aim==='enemy';
    if(!game.choose(index,where)){cue('back');return}
    if(isFoe)preferred=where;
    used[actor]=true;memory[actor]=index===1?1:0;
    target=foe=null
 }
 function command(index){
   if(!game.canAct())return;
   if(choosing()){commit(foe??target);return}
   selected=index;
   const cmd=game.list()[index];
   if(cmd.disabled){cue('back');return}
   const options=game.available(index);
   if(cmd.aim==='ally'){
     target=options.sort((a,b)=>s.team[a].hp/s.team[a].max-s.team[b].hp/s.team[b].max)[0];cue('move')
   }else if(cmd.aim==='enemy'&&options.length>1){
     foe=options.includes(preferred)?preferred:options[0];cue('move')
   }else commit(options[0])
 }
 function point(dx,dy){
   if(choosing()){
     const options=game.available(selected),pos=options.indexOf(foe??target);
     const next=options[(pos+dx+dy+options.length)%options.length];
     if(target!==null)target=next;else foe=next;
   }else selected^=dx?1:2;
   cue('move')
 }
 function key(e){
   const code=e.code;
   if(e.metaKey||e.ctrlKey||e.altKey||!inputs.has(code))return;
   e.preventDefault();if(e.repeat)return;
   const ok=['KeyE','Space','Enter','KeyZ'].includes(code),back=['KeyX','Escape'].includes(code);
   const guide=code==='KeyH'||code==='KeyP',retry=code==='KeyR',switchRoom=code==='KeyQ';
   if(code==='KeyM'){
      mute=!mute;sound.mute(mute);sound.unlock();info(mute?'Sound off':'Sound on')
   }else if(code==='KeyF')full();
   else {
     sound.unlock();
     if(code==='KeyT')timing();
     else if(paused){
       if(guide||back)pause(false);
       else if(page==='field'&&ok)startFight();
       else if(switchRoom)enterField(page==='field'?(id==='bridge'?'mine':'bridge'):id);
       else if(retry){if(page==='battle')startFight();else {cleared[id]=false;enterField()}}
     }else if(page==='transition')return;
     else if(page==='exit'){
       if(ok||switchRoom)enterField(id==='bridge'?'mine':'bridge');
       else if(retry||back){cleared[id]=false;enterField()}
     }else if(s?.result){
       if(s.ending<1.08)return;
       if(retry||ok&&s.result==='loss')startFight();
       else if(ok||switchRoom||back){cleared[id]=s.result==='win';enterField()}
     }else if(guide)pause(true);
     else if(page==='field'){
       if(back)pause(true);
       else if(switchRoom)enterField(id==='bridge'?'mine':'bridge');
       else if(directions.includes(code)||code.startsWith('Shift'))keys.add(code)
     }else if(back){
        if(choosing()){foe=target=null;cue('back')}else pause(true)
     }else if(game.canAct()){
       const x=+(code==='KeyD')-+(code==='KeyA'),y=+(code==='KeyS')-+(code==='KeyW');
       if(ok)command(selected);
       else if(code==='Tab'&&!choosing()){
          const n=s.ready.length;
          if(n>1)game.cycle(s.ready[(s.ready.indexOf(s.actor)+(e.shiftKey?-1:1)+n)%n]);
          else info('One hero ready')
       }else if(x||y)point(x,y);
       else if(/^Digit[1-4]$/.test(code)&&!choosing())command(+code.at(-1)-1);
     }
   }
   draw()
 }
 function describe(){
   const a=s?.action;
   const state=paused?'paused':page!=='battle'?page:s.result||(a?'action':choosing()?'target':game.canAct()?'command':'charging');
   return {id,state,mode,field:field.state(),time:t,muted:mute,actor:s?.actor??-1,
     command:game?.list()[selected]?.key||'',target,foe,party:s?.team.map(p=>p.hp)||[],enemies:s?.enemies.map(e=>e.hp)||[],
     names:s?.enemies.map(e=>e.name)||[],intent:s?.intent.key||'',action:a?.key||'',actionTime:a?.age||0,
     actionFoe:a?.foe??null,actionActor:a?.actor??null,phase:s?.boss.phase||1,relays:s?.relays||0,
     best:s?.best||0,ending:s?.ending||0,tonics:s?.tonics??4,marks:s?.enemies.map(e=>e.mark)||[],
     ready:s?.ready.slice()||[],enemyTimes:s?.enemies.map(e=>e.time)||[],commands:s?.commands||0,
     counter:s?.team[0].counter||false,redirect:s?.redirect||false,clock:s?.elapsed||0,
     disabled:game?.list().map(k=>!!k.disabled)||[],reduced:reduced.matches}
 }
 function report(f){
   const state=describe(),actor=s?.team[s?.actor]?.name||'';
   const msg=paused?'Paused. '+$('#controls').textContent:
     page==='field'?rooms[id]+'. '+(state.field.alert?'Enemy alert. Back away or make contact.':state.field.cleared?'Clear.':'WASD to move. H for help.'):
     page==='exit'?'Route clear. E to change area.':page==='transition'?'Entering battle.':
     s.result?(s.result==='win'?'Victory. E to return to field.':'Party fallen. E to retry.'):
     s.action?s.action.title:choosing()?(foe!==null?s.enemies[foe].name:s.team[target].name)+'. E confirms. X to go back.':
     actor?actor+'. '+f.commands[selected].name+'. '+f.commands[selected].info.replace(/\n/g,' ')+
       ' Incoming '+s.intent.name+' for '+(s.intent.area?'everyone':s.intent.support?'Slagback':s.team[s.intent.target].name):'Charging.';
   if(prevLive!==msg){$('#live').textContent=msg;prevLive=msg}
   const fields={state:state.state,actor,mode,command:state.command,phase:String(state.phase),hp:state.enemies.join(','),room:id};
   for(const [k,v] of Object.entries(fields))if(stage.dataset[k]!==v)stage.dataset[k]=v
 }
 function draw(){
    const motion=!reduced.matches;
    const f={s,time:t,motion,paused,selected,target,foe,id,mode,field:page==='field',mute,
       commands:game?.list(undefined,focus())||[],note:t<until?note:''};
    if(page==='battle'){world.scene(f);hud.draw(f)}
    else {
      field.draw(t,motion);
      const {box,centered,frame,gold,cream}=paint;
      if(page==='transition'){
        const z=Math.min(1,trans/.63);
        if(motion){
          for(let j=0;j<30;j++){
            const w=Math.ceil(960*Math.min(1,Math.max(0,z*1.5-j/60)));
            box(j%2?960-w:0,j*18,w,18,'#0f0a1c')
          }
        }else box(0,0,960,540,'#090716ac')
      }else if(page==='exit'){
        box(0,0,960,540,'#0b061994');frame(217,166,526,198);
        centered(cleared[id]?'Route clear':'Passed without a fight',480,196,gold,1.44);
        centered(rooms[id],480,242,cream,1,2);
        centered('E   '+rooms[id==='bridge'?'mine':'bridge']+'        R   Replay this area',480,306,gold)
      }else if(paused)hud.guide(f);
      else if(f.note){frame(355,28,250,47);centered(f.note,480,44,cream)}
    }
    report(f)
 }
 function frame(now){
   requestAnimationFrame(frame);
   const dt=last===null?0:Math.max(0,Math.min(.1,(now-last)/1000));last=now;
   if(document.hidden||paused)return;
   if(page==='field'){
      const prev=field.state(),result=field.update(dt,keys,!reduced.matches),cur=field.state();
      if(cur.alert&&!prev.alert)cue('warning');
      if(Math.floor(cur.stride)>Math.floor(prev.stride))cue('step');
      if(result==='battle')transfer();
      if(result==='exit'){page='exit';keys.clear();cue('heal')}
   }else if(page==='transition'){
      trans+=dt;
      if(trans>=.68)startFight()
   }else if(page==='battle'){
      if(s.freeze<=0)world.update(dt);
      game.tick(dt)
   }
   t+=dt;draw()
 }
 document.addEventListener('keydown',key);
 document.addEventListener('keyup',ev=>keys.delete(ev.code));
 document.addEventListener('fullscreenchange',fit);
 addEventListener('blur',()=>{keys.clear();last=null});
 document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&page==='battle'&&s.started&&!s.result)pause(true);
    keys.clear();sound.pause(paused||document.hidden);last=null;draw()
 });
 enterField();draw();$('#loading').remove();window.combatState=describe;window.combatReady=true;
 requestAnimationFrame(frame);
})();
