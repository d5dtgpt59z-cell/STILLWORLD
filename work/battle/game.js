(async function(){
 'use strict';
 const $=s=>document.querySelector(s),stage=$('main'),canvas=$('canvas'),c=canvas.getContext('2d',{alpha:false});
 const im={},sound=BattleSound(),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function fit(){
  const k=Math.min(innerWidth/960,innerHeight/540);
  stage.style.width=Math.floor(960*k)+'px';stage.style.height=Math.floor(540*k)+'px';
 }
 fit();addEventListener('resize',fit);
 c.imageSmoothingEnabled=false;
 try{
   await Promise.all(Object.entries(Illustrations).map(async ([key,url])=>{
     const pic=new Image();pic.src=url;await pic.decode();im[key]=pic;
   }));
 }catch(error){$('#loading').textContent='Artwork unavailable. Open the complete battle file.';console.error(error);return}
 const paint=BellPaint(c),hud=BellHUD(c,im,paint);
 let world,game,s,hits=[],clock=0,last=0,paused=false,choice=0,hover='',selected=1,target=null;
 let audio=false,mute=false,note='',until=0,prevLive='',lastPointer=null;
 function unlock(){audio=true;sound.unlock()}
 function cue(k){if(audio)sound.cue(k)}
 function info(txt,t=1.25){note=txt;until=clock+t}
 function signal(event,d,state){
   world.emit(event,d,state);
   switch(event){
    case 'ready':
     target=null;selected=0;hover='';cue('ready');break;
    case 'begin':
     target=null;hover='';note='';
     if(d.actor>=0)cue('choose');
     if(d.key==='attack')cue('attack');
     if(d.key==='map')cue('map');
     if(d.key==='redirect')cue('mail');
     break;
    case 'warning':cue('warning');break;
    case 'phase':sound.phase(2);cue('phase');break;
    case 'impact':
     if(d.actor<0)cue(d.key==='toll'?'toll':'heavy');
     else if(d.key==='counter'||d.key==='guard')cue('guard');
     else if(d.key==='tonic')cue('heal');
     break;
    case 'block':cue('counter');break;
    case 'response':cue(d.returnType==='mail'?'mail':'counter');break;
    case 'damage':
     if(d.down)cue('down');
     else if(d.target===-1)cue(d.marked?'crack':'hit');
     break;
    case 'end':
      cue('crack');sound.end(d.result);target=null;choice=0;hover='';break;
   }
 }
 function reset(mode,first=false){
    paused=false;target=null;selected=1;hover='';choice=0;last=0;clock=0;until=0;note='';lastPointer=null;
    world=BellScene(c,im,paint);game=BellBattle(mode,signal);s=game.s;
    if(!first){sound.pause(false);sound.reset()}
    draw();
 }
 function report(f){
    const seat=s.actor>=0?s.team[s.actor].name:'';
    const page=paused?'paused':s.result|| (s.action?'action':target!==null?'target':s.actor>=0?'command':'charging');
    stage.dataset.state=page;stage.dataset.actor=seat;stage.dataset.mode=s.mode;
    stage.dataset.command=s.actor>=0?f.commands[selected].key:'';
    stage.dataset.phase=s.boss.phase;stage.dataset.hp=s.boss.hp;
    let msg;
    if(paused)msg='Paused. '+['Resume','Switch mode','Restart'][choice]+'. '+$('#controls').textContent;
    else if(s.result)msg=(s.result==='win'?'Victory. ':'Party fallen. ')+(choice?'Switch mode and retry.':'Retry.');
    else if(s.action)msg=s.action.title;
    else if(target!==null)msg='Tonic for '+s.team[target].name+', '+s.team[target].hp+' HP. Enter to confirm.';
    else if(s.actor>=0){
      const cmd=f.commands[selected];
      msg=seat+' ready. '+cmd.name+'. '+cmd.info.replace(/\n/g,' ')+' '+s.intent.name+' against '+(s.intent.area?'the party':s.team[s.intent.target].name)+'.';
    }else msg='Charging. '+s.team.map(p=>p.name+' '+p.hp).join(', ')+'.';
    if(prevLive!==msg){$('#live').textContent=msg;prevLive=msg}
 }
 function draw(){
   const f={s,time:clock,motion:!reduced.matches,paused,selected,target,choice,hover,audio,mute,
             commands:game.list(),note:clock<until?note:''};
   world.scene(f);hits=hud.draw(f);report(f);
   const h=lastPointer?hitAt(lastPointer):null;
   canvas.style.cursor=h?'pointer':'default';
   canvas.setAttribute('aria-label',h?.label||'The Bell Keeper. Battle commands.');
 }
 function pause(value){
    if(s.result)return;
    paused=value;last=0;choice=0;hover='';note='';sound.pause(value||document.hidden);
    if(!paused)cue('back');
 }
 function setMode(){
   s.mode=s.mode==='wait'?'active':'wait';cue('choose');
   info(s.mode==='wait'?'Wait  ·  Time stops at commands':'Active  ·  Time keeps moving',1.85);
 }
 function toggleAudio(){
   if(!audio){mute=false;unlock()}else mute=!mute;
   sound.mute(mute);info(mute?'Sound off':'Sound on');
 }
 function fullscreen(){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
   else if(document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>info('Full screen unavailable'));
   else info('Use browser full screen');
 }
 function setMove(i){
   if(selected!==i){selected=i;cue('move')}
 }
 function setTarget(i){if(i!==target){target=i;cue('move')}}
 function command(i){
   if(!game.canAct())return;
   selected=i;
   const cmd=game.list()[i];
   if(cmd.disabled){cue('back');return}
   if(cmd.key==='tonic'){
     const hurt=s.team.filter(p=>p.hp<p.max).sort((a,b)=>a.hp/a.max-b.hp/b.max);
     setTarget(hurt[0].i);return;
   }
   game.choose(i);
 }
 function confirm(){
   if(target!==null){if(!game.choose(3,target))cue('back')}
   else command(selected);
 }
 function back(){if(target!==null){target=null;cue('back')}else pause(true)}
 function chooseOverlay(){
   if(paused){if(choice===0)pause(false);else if(choice===1)setMode();else reset(s.mode);return}
   if(s.result&&s.ending>=1.08)reset(choice?(s.mode==='wait'?'active':'wait'):s.mode);
 }
 function key(e){
   if(e.metaKey||e.ctrlKey||e.altKey||e.repeat)return;
   const k=e.key.toLowerCase();
   const dx=k==='arrowright'||k==='d'?1:k==='arrowleft'||k==='a'?-1:0;
   const dy=k==='arrowdown'||k==='s'?1:k==='arrowup'||k==='w'?-1:0;
   const enter=k==='enter'||k===' '||k==='z';
   const cancel=k==='escape'||k==='backspace'||k==='x';
   if(!(dx||dy||enter||cancel||['1','2','3','4','tab','p','t','f','m','?','/','r'].includes(k)))return;
   e.preventDefault();hover='';lastPointer=null;
   if(k==='m'){toggleAudio();draw();return}
   if(k==='f'){fullscreen();return}
   unlock();
   if(s.result||paused){
      if(enter)chooseOverlay();
      else if(k==='r'&&(paused||s.ending>=1.08))reset(s.mode);
      else if(paused&&(cancel||k==='p'||k==='?'||k==='/'))pause(false);
      else if(paused&&k==='t')setMode();
      else if(dx||dy||k==='tab'){
        const count=paused?3:2;
        choice=(choice+(dx||dy||(e.shiftKey?-1:1))+count)%count;cue('move');
      }
   }else if(k==='t')setMode();
   else if(k==='p'||k==='?'||k==='/')pause(true);
   else if(cancel)back();
   else if(game.canAct()){
      if(enter)confirm();
      else if(k==='tab'&&target===null){
        if(s.ready.length>1)game.cycle(s.ready[(s.ready.indexOf(s.actor)+(e.shiftKey?-1:1)+s.ready.length)%s.ready.length]);
        else info('One hero ready');
      }else if(dx||dy){
         if(target!==null)setTarget((target+dx+dy+3)%3);
         else setMove(selected^(dx?1:2));
      }else if(/^[1-4]$/.test(k)){
         if(target===null)command(+k-1);
         else if(k!=='4')setTarget(+k-1);
      }
   }
   draw();
 }
 function point(e){
  const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*540/r.height];
 }
 function hitAt([x,y]){
   return hits.find(h=>x>=h.x&&x<h.x+h.w&&y>=h.y&&y<h.y+h.h);
 }
 function pick(h,clicked){
    const key=h?.key||'';hover=key;
    if(!key)return;
    if(paused||s.result){
       const i=(paused?['resume','timing','retry']:['again','other']).indexOf(key);
       if(i>=0){if(choice!==i)cue('move');choice=i;if(clicked)chooseOverlay()}
       return;
    }
    if(key.startsWith('cmd')){setMove(+key.slice(-1));if(clicked)command(selected);return}
    if(key.startsWith('party')){
       const i=+key.slice(-1);
       if(target!==null){setTarget(i);if(clicked)confirm()}
       else if(clicked&&s.actor!==i)game.cycle(i);
       return;
    }
    if(!clicked)return;
    if(key==='pause')pause(true);
    if(key==='mode')setMode();
    if(key==='confirm')confirm();
    if(key==='cancel')back();
    if(key==='full')fullscreen();
 }
 canvas.addEventListener('pointermove',e=>{
    lastPointer=point(e);const h=hitAt(lastPointer);
    if(hover!==(h?.key||'')){pick(h,false);draw()}
 });
 canvas.addEventListener('pointerleave',()=>{hover='';lastPointer=null});
 canvas.addEventListener('click',e=>{
    lastPointer=point(e);const h=hitAt(lastPointer);
    if(h?.key==='sound')toggleAudio();else{unlock();pick(h,true)}
    draw();
 });
 canvas.addEventListener('contextmenu',e=>{e.preventDefault();if(!s.result){if(paused)pause(false);else back();draw()}});
 document.addEventListener('keydown',key);
 document.addEventListener('fullscreenchange',fit);
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&s.started&&!s.result)pause(true);
   sound.pause(paused||document.hidden);last=0;draw();
 });
 function frame(now){
   requestAnimationFrame(frame);
   if(document.hidden||paused){last=now;return}
   if(last&&now-last<1000/65)return;
   const dt=last?Math.min(.1,(now-last)/1000):0;
   last=now;clock+=dt;world.update(dt);game.tick(dt);draw();
 }
 reset('wait',true);$('#loading').remove();requestAnimationFrame(frame);
})();
