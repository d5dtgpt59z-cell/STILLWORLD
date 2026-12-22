// STILLWORLD · Field and traveling encounters run inside the chapter's input,
// sound and rendering loop. Only field victories persist to a checkpoint.
window.SliceEncounter=function(api,id,cleared){
 'use strict';
 cleared=!!cleared;
 const {c,im,sound,keys}=api;
 const paint=BellPaint(c),hud=BellHUD(c,im,paint),bridge=id==='bridge',road=!bridge&&id!=='mine';
 let page='field',paused=false,disposed=false,t=0,trans=0,entry=api.entry;
 let field,world,game,s,selected=0,foe=null,target=null,preferred=0,note='',until=0;
 let used=[],memory=[],fallback=false,interrupted=null;
 const opener=id==='bridge'||id==='grove'||id==='warden';
 const cue=name=>sound.cue(name);
 function info(msg,seconds=1.35){note=msg;until=t+seconds}
 function signal(event,d,state){
    world.emit(event,d,state);
    sound.event(event,d);
    if(event==='ready'){
      foe=target=null;note='';
      const plan=!used[d.i]&&opener?1:memory[d.i];
      fallback=!!game.list()[plan]?.disabled;
      selected=fallback?0:plan;
      // An enemy can act while a player is pointing in Active mode.
      // Restore the cursor only if that exact choice is still legal.
      const pending=interrupted;interrupted=null;
      if(pending&&pending.i===d.i){
         const cmd=game.list()[pending.index];
         if(cmd&&!cmd.disabled&&game.available(pending.index).includes(pending.where)){
           selected=pending.index;fallback=pending.fallback;
           if(cmd.aim==='ally')target=pending.where;else foe=pending.where
         }
      }
    }
    if(event==='begin'){
      if(d.actor===-1&&(foe!==null||target!==null)){
        interrupted={i:state.ready[0],index:selected,where:foe??target,fallback}
      }
      foe=target=null;note=''
    }
    if(event==='end'){
      foe=target=null;
      if(d.result==='win')state.reward=api.reward?.(id)||null
    }
 }
 function enterField(){
   keys.clear();page='field';game=s=world=null;note='';t=trans=0;
   field=FieldScene(c,im,paint,id,cleared,api.zoom);
   sound.reset(true,id)
 }
 function startFight(){
   keys.clear();page='battle';used=[false,false,false];memory=[0,0,0];fallback=false;interrupted=null;
   target=foe=null;preferred=0;selected=opener?1:0;note='';
   world=BellScene(c,im,paint,id,api.chamber);game=BellBattle(api.mode,signal,id,api.bonuses?.());s=game.s;
   sound.reset(false,id);cue('ready')
 }
 function pause(value){
   paused=!!value;keys.clear();note=''
 }
 function destroy(){
   disposed=true;keys.clear()
 }
 const choosing=()=>foe!==null||target!==null;
 function focus(){
   return foe??(s?.enemies[preferred]?.hp?preferred:s?.enemies.find(e=>e.hp)?.i)
 }
 function commit(where){
    const actor=s.actor,index=selected,isFoe=game.list()[index].aim==='enemy';
    if(!game.choose(index,where)){cue('back');return}
    if(isFoe)preferred=where;
    used[actor]=true;
    // A temporarily greyed-out skill is not a change of preference.
    memory[actor]=index===1||fallback&&index===0?1:0;fallback=false;
    target=foe=null
 }
 function command(index){
   if(!game.canAct())return;
   if(choosing()){commit(foe??target);return}
   selected=index;
   const cmd=game.list()[index];
   if(index===4&&(!cmd||cmd.disabled)){
     selected=0;
     info(!cmd?(s.started?'Train between battles':'K   Learn a team attack'):s.team[s.actor].link.uses?'Partner is down':'Team attack spent');return
   }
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
   }else {fallback=false;selected^=dx?1:2}
   cue('move')
 }
 function key(code){
   if(disposed||paused||page!=='battle')return;
   if(entry&&/^(Key[WASDEZX]|Tab|Digit[1-5]|Space|Enter|NumpadEnter)$/.test(code))entry=null;
   const ok=['KeyE','Space','Enter','NumpadEnter','KeyZ'].includes(code);
   if(s.result){
     if(s.ending<1.08)return;
     if(s.result==='loss'){
        if(code==='KeyR'||ok)startFight();
        else if(code==='KeyQ'){if(road)leaveRoad(false);else enterField()}
     }else if(ok){
       if(road)leaveRoad(true);else {cleared=true;enterField();api.save({cleared:true})}
     }
     return
   }
   if(!game.canAct())return;
   const x=+(code==='KeyD')-+(code==='KeyA'),y=+(code==='KeyS')-+(code==='KeyW');
   if(ok)command(selected);
   else if(code==='KeyX'&&choosing()){foe=target=null;if(selected===4)selected=0;cue('back')}
   else if(code==='Tab'&&!choosing()){
     const n=s.ready.length,reverse=keys.has('ShiftLeft')||keys.has('ShiftRight');
     if(n>1)game.cycle(s.ready[(s.ready.indexOf(s.actor)+(reverse?-1:1)+n)%n]);
     else info('One hero ready')
   }else if(x||y)point(x,y);
   else if(/^Digit[1-5]$/.test(code)&&!choosing()){fallback=false;command(+code.at(-1)-1)}
 }
 function leaveRoad(won){
   page='exit';keys.clear();api.done({won})
 }
 function goal(){
   if(road&&page==='exit')return 'Return to the road.';
   if(page==='field'||page==='exit'){
     if(bridge)return cleared?'Cross the bridge to the far bank.':'Cross the bridge. Keep left to slip past the Keeper.';
     return cleared?'Board the lift at the top of the cavern.':'Reach the lift. Pass left of the rock to avoid a fight.'
   }
   if(s?.result==='win')return 'Press E to continue.';
   if(s?.result==='loss')return 'E to retry. Q to return to the field.';
   if(choosing())return 'A or D to select. E to confirm. X to cancel.';
   if(id==='warden')return s.intent.area?'Nightfall strikes everyone. Guard or Split to protect the party.':'Guard Borrowed Time to expose the Lamp Warden.';
   if(id==='grove')return 'Target Veilcap first. Guard Procession to expose Pallbear.';
   if(id==='parasol')return 'Guard or Redirect to keep spores off your time gauge.';
   if(id==='coffin')return 'Guard Procession to expose Pallbear for two hits.';
   if(id==='ray')return s.intent.area?'Refraction hits everyone. Guard to soften the blow.':'Pip can send Red Glare back to the ray.';
   if(bridge)return s?.intent.area?'Guard for Last Toll. A tonic can revive a fallen ally.':'Counter, Survey, then Redirect for a relay.';
   return s?.enemies[1].hp?'Tinwhistle speeds up Slagback. Target it first.':'Guard Hot Coals to expose Slagback.'
 }
 function study(){
   if(page!=='battle')return {id:field?.state().alert||(bridge?'keeper':'whistle'),seen:{}};
   const next=foe??s.action?.foe??s.order.find(j=>s.enemies[j].hp)??0;
   const seen={};
   for(const e of s.enemies){
     const intent=e.intent;
     seen[e.id]={hp:e.hp,phase:e.phase,move:intent.key,
       target:intent.area?'Party':intent.support?'Slagback':s.team[intent.target]?.name}
   }
   return {id:s.enemies[next].id,seen}
 }
 function describe(){
   const a=s?.action;
   const state=paused?'paused':entry?'transition':page!=='battle'?page:s.result||(a?'action':choosing()?'target':game.canAct()?'command':'charging');
   return {id,state,mode:api.mode,field:field?.state()??null,time:t,muted:api.mute,actor:s?.actor??-1,
     command:game?.list()[selected]?.key||'',target,foe,party:s?.team.map(p=>p.hp)||[],enemies:s?.enemies.map(e=>e.hp)||[],
     names:s?.enemies.map(e=>e.name)||[],intent:s?.intent.key||'',action:a?.key||'',actionTime:a?.age||0,
     actionFoe:a?.foe??null,actionActor:a?.actor??null,phase:s?.boss.phase||1,relays:s?.relays||0,
     best:s?.best||0,ending:s?.ending||0,tonics:s?.tonics??4,marks:s?.enemies.map(e=>e.mark)||[],
     ready:s?.ready.slice()||[],enemyTimes:s?.enemies.map(e=>e.time)||[],commands:s?.commands||0,
     counter:s?.team.some(p=>p.counter)||false,redirect:s?.redirect||false,clock:s?.elapsed||0,
     heroes:s?.team.map(p=>p.id),split:s?.split||false,splitTarget:a?.saved??s?.shield??-1,
     reward:s?.reward||null,link:a?.link?.name||null,links:s?.team.map(p=>p.link?.uses||0),
     maxHP:s?.team.map(p=>p.max),entry:entry?.age??null,disabled:game?.list().map(k=>!!k.disabled)||[],reduced:api.reduced}
 }
 function draw(){
   if(disposed)return;
   const motion=!api.reduced;
   c.save();c.imageSmoothingEnabled=false;
   if(page==='battle'||road){
     s.mode=api.mode;
     const f={s,time:t,motion,selected,target,foe,id,mode:s.mode,mute:api.mute,grove:api.grove,
        commands:game.list(undefined,focus()),note:t<until?note:''};
     if(entry)entry.draw(()=>world.scene(f),()=>hud.draw(f));
     else{world.scene(f);hud.draw(f)}
   }else{
     field.draw(t,motion);
     if(page==='transition'){
        const z=Math.min(1,trans/.63);
        if(motion){
          for(let j=0;j<30;j++){
             const w=Math.ceil(960*Math.min(1,Math.max(0,z*1.5-j/60)));
             paint.box(j%2?960-w:0,j*18,w,18,'#0f0a1c')
          }
        }else paint.box(0,0,960,540,'#090716ac')
     }
   }
   c.restore()
 }
 function tick(dt){
   if(paused||disposed||page==='exit')return;
   if(entry){if(entry.tick(dt))entry=null;return}
   t+=dt;
   if(page==='field'){
     const prev=field.state(),result=field.update(dt,keys,!api.reduced,api.zoom),cur=field.state();
     if(cur.alert&&!prev.alert)cue('warning');
     if(Math.floor(cur.stride)>Math.floor(prev.stride))cue('step');
     if(result==='battle'){
       keys.clear();page='transition';trans=0;cue('phase')
     }else if(result==='exit'){
       page='exit';keys.clear();cue('heal');api.done({won:!!cleared})
     }
   }else if(page==='transition'){
     trans+=dt;
     if(trans>=.68)startFight()
   }else if(page==='battle'){
     s.mode=api.mode;
     if(s.freeze<=0)world.update(dt);
     const was=s.ending;
     game.tick(dt);
     if(s.reward?.up&&was<.93&&s.ending>=.93)cue('heal')
   }
 }
 if(road)startFight();else enterField();
 function refresh(){
   if(page==='battle'&&!s.started&&!entry)startFight()
 }
 return {tick,draw,key,state:describe,pause,destroy,goal,refresh,study,locked:()=>!!entry||page==='battle'&&s.started&&!s.result}
};
