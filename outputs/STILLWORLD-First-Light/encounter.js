// STILLWORLD · Field and traveling encounters run inside the chapter's input,
// sound and rendering loop. Only field victories persist to a checkpoint.
window.SliceEncounter=function(api,id,cleared){
 'use strict';
 cleared=!!cleared;
 const {c,im,sound,keys}=api;
 const site=BellScene.location?.(id,api.chamber,api.voyage,api.battleTravel,api.copper);
 const paint=BellPaint(c),hud=BellHUD(c,im,paint),bridge=id==='bridge',road=!bridge&&id!=='mine';
 let page='field',paused=false,disposed=false,t=0,entry=null;
 let field,world,game,s,selected=0,foe=null,target=null,preferred=0,note='',until=0;
 let used=[],memory=[],fallback=false,interrupted=null;
 let calling=false,choice=0,aim=0;
 const picker=()=>calling&&!s.action&&!s.result;
 function summonState(){
   if(!s?.pet)return null;
   return {open:picker(),index:choice,ids:s.pets.map(p=>p.id),used:s.pet.used,choice:s.pets[choice].id,
     blocked:game.summonBlock(choice),foe:aim}
 }
 const guardian=BellBattle.rules.champions[id];
 const defendFirst=guardian?.hero===6||guardian?.hero===7;
 const opener=!!guardian||!!BellBattle.rules.patrols[id]||['winch','clerk','escort','governor','postmaster'].includes(id)||id==='bridge'||id==='grove'||id==='warden'||id==='chorus'||id==='tidebell';
 const cue=name=>sound.cue(name);
 function info(msg,seconds=1.35){note=msg;until=t+seconds}
 function signal(event,d,state){
    world.emit(event,d,state);
    sound.event(event,d);
    if(event==='ready'){
      foe=target=null;note='';
      const plan=!used[d.i]&&(opener||state.team.length===1&&id==='parasol')?1:memory[d.i];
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
   keys.clear();page='field';game=s=world=null;note='';t=0;
   field=FieldScene(c,im,paint,id,cleared,api.zoom);
   sound.reset(true,id)
 }
 function startFight(){
   keys.clear();page='battle';used=[false,false,false];memory=[0,0,0];fallback=false;interrupted=null;
   target=foe=null;preferred=0;selected=defendFirst?2:opener?1:0;note='';
   const bonuses=api.bonuses?.();
   world=BellScene(c,im,paint,id,api.chamber,api.voyage,bonuses?.fieldSize,site);
   sound.reset(false,id);
   game=BellBattle(api.mode,signal,id,bonuses);s=game.s;
   calling=false;choice=Math.max(0,s.pets.findIndex(p=>p.id===s.pet?.id));aim=0;
   if(s.team.length===1&&id==='parasol')selected=1;
   if(selected===1&&game.list()[1].disabled){selected=0;fallback=true}
   if(!entry)cue('ready')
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
    // Team attacks are a momentary shortcut. Return to the underlying
    // voyage command rather than forgetting a preferred skill.
    const resume=index===4&&(id==='chorus'||id==='tidebell');
    memory[actor]=defendFirst&&!used[actor]&&actor===0&&index===2?1:resume?(used[actor]?memory[actor]:1):index===1||fallback&&index===0?1:0;
    used[actor]=true;fallback=false;
    target=foe=null
 }
 function command(index){
   if(!game.canAct())return;
   if(choosing()){commit(foe??target);return}
   selected=index;
   const cmd=game.list()[index];
   if(index===4&&(!cmd||cmd.disabled)){
     selected=0;
     info(!cmd?(s.team.length===1?'Traveling alone.':s.started?'Train between battles':'K   Learn a team attack'):s.team[s.actor].link.uses?'Partner is down':'Team attack spent');return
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
 function challenge(){
   // A field snapshot only exists in a rendered encounter.
   entry=api.c?BrokenBell.create(api,site?.accent):null;startFight()
 }
 function key(code){
   if(disposed||paused)return;
   const ok=['KeyE','Space','Enter','NumpadEnter','KeyZ'].includes(code);
   if(page==='field'&&ok&&!cleared){challenge();return}
   if(page!=='battle')return;
   if(entry){
     if(/^Digit[1-6]$/.test(code))entry=null;
     else {if(ok||code==='KeyX')entry=null;return}
   }
   if(s.result){
     if(s.ending<1.08)return;
     if(s.result==='loss'){
        if(code==='KeyR'||ok)startFight();
        else if(code==='KeyQ'){if(road)leaveRoad(false);else enterField()}
     }else if(ok){
       if(road||api.practice)leaveRoad(true);else {cleared=true;enterField();api.save({cleared:true})}
     }
     return
   }
   const x=+(code==='KeyD')-+(code==='KeyA'),y=+(code==='KeyS')-+(code==='KeyW');
   // A free summon is also available between turns, so a lone traveler's
   // charging gauge can be hastened. Active mode may interrupt the picker.
   if(code==='Digit7'&&!picker()&&!choosing()){
     if(game.ultimate())cue('ready');else info('Take a turn first. One ultimate per traveler.');
     return
   }
   if(picker()){
     if(code==='KeyX'||code==='Digit6'){calling=false;cue('back')}
     else if(x){choice=(choice+x+s.pets.length)%s.pets.length;cue('move')}
     else if(y&&s.pets[choice].trick==='pounce'){
       const options=s.enemies.filter(e=>e.hp).map(e=>e.i);
       aim=options[(options.indexOf(aim)+y+options.length)%options.length];cue('move')
     }else if(ok){
       if(game.summon(choice,aim))calling=false;else cue('back')
     }
     return
   }
   if(code==='Digit6'&&!s.action&&!choosing()&&(s.pet||api.voyage===8)){
     if(!s.pet||s.pet.used){info(s.pet?'Already summoned.':'No companions here.');cue('back');return}
     calling=true;choice=s.pets.findIndex(p=>p.id===s.pet.id);aim=focus();cue('choose');return
   }
   if(!game.canAct())return;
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
     if(bridge)return cleared?'Cross the bridge to the far bank.':'Defeat the Bell Keeper to cross. Press E to fight.';
     return cleared?'Board the lift at the top of the cavern.':'Defeat Slagback and Tinwhistle to board the lift. Press E to fight.'
   }
   if(s?.result==='win')return api.practice?'E for the next battle. R to fight again.':'Press E to continue.';
   if(s?.result==='loss'&&api.practice)return 'E to retry. Q for the next battle.';
   if(s?.result==='loss')return road?'E to retry. Q to return to the field.':'E to retry. Q to regroup before fighting again.';
   if(picker())return 'A or D to choose. E to summon once per battle. X to cancel.';
   if(choosing())return 'A or D to select. E to confirm. X to cancel.';
   if(s.intent?.backfire)return 'The hatch is jammed. Backdraft will hit the Stoker. Keep attacking.';
   if(s.quest)return s.quest.tip;
   if(BellBattle.rules.patrols[id]){
     const alive=s.enemies.filter(e=>e.hp);
     if(alive.length===2)return 'Defeat either foe to expose its partner for two hits.';
     const last=alive[0];
     if(last?.mark)return last.name+' is exposed. Hits remaining   '+last.mark;
     return 'Watch the forecast. Guard against '+(last?.intent?.name||'the next attack')+'.'
   }
   if(id==='archive'&&s.boss.phase===2)return 'Guard Recall, then hit exposed conduits to slow the engine.';
   if(id==='archive'&&s.boss.phase===3)return 'Guard or return Stay to ward the party against All Clear.';
   if(guardian)return s.intent.key==='recall'?'Guard or turn back Recall to expose the clock for three hits.':
     s.intent.area?'Guard '+s.intent.name+'. It hits every traveler.':guardian.tip;
   if(id==='trawl')return s.enemies[1].hp?'Stop Tinwhistle before it speeds up the ray.':'Guard Refraction. Redirect Red Glare.';
   if(id==='winch')return 'Guard Tidal Charge to expose Breakwater. Refit can mend an injured ally.';
   if(id==='watch')return 'Take out Latchwing first. Guard Procession to expose Pallbear.';
   if(id==='clerk'||id==='escort')return s.enemies[1]?.hp?'Take out Latchwing to slow the Clerk.':'Guard Ticket Punch to expose the Clerk. Mimic copies its power.';
   if(id==='postmaster')return s.intent.area?'Dead Letters hits both travelers. Guard to soften the blow.':'Redirect Postmark to break the seal. The next two hits deal 50% more damage.';
   if(id==='governor')return 'Guard Stop Work to expose the Warden and prevent gauge loss. Watch its speed at half HP.';
   if(id==='latch')return 'Guard Needle Dive or send it back with Redirect.';
   if(id==='tidebell')return s.enemies[1].hp?'Stop Latchwing to slow the ray. A or D changes targets.':'Guard Refraction. Redirect returns Red Glare.';
   if(id==='echo')return 'Stop Tinwhistle first. Both creatures speed each other up.';
   if(id==='chorus')return s.enemies[1].hp?'Focus on Latchwing first. Attune delays both foes.':'Guard Refrain to protect the party’s time gauges.';
   if(id==='warden')return s.intent.area?'Nightfall strikes everyone. Guard or Split to protect the party.':'Guard Borrowed Time to expose the Lamp Warden.';
   if(id==='grove')return 'Target Veilcap first. Guard Procession to expose Pallbear.';
   if(id==='parasol')return 'Guard or Redirect to keep spores off your time gauge.';
   if(id==='coffin')return 'Guard Procession to expose Pallbear for two hits.';
   if(id==='ray')return s.intent.area?'Refraction hits everyone. Guard to soften the blow.':'Use Redirect to send Red Glare back to the ray.';
   if(bridge)return s?.intent.area?'Guard for Last Toll. A tonic can revive a fallen ally.':'Counter, Survey, then Redirect for a relay.';
   return s?.enemies[1].hp?'Tinwhistle speeds up Slagback. Target it first.':'Guard Hot Coals to expose Slagback.'
 }
 function study(){
   if(page!=='battle')return {id:field?.state().alert||(bridge?'keeper':'whistle'),seen:{}};
   const next=picker()&&s.pets[choice].trick==='pounce'?aim:foe??s.action?.foe??s.order.find(j=>s.enemies[j].hp)??0;
   const seen={};
   for(const e of s.enemies){
     const intent=e.intent;
     seen[e.id]={hp:e.hp,max:e.max,phase:e.phase,move:intent.key,
       target:intent.backfire?'Stoker':intent.area?'Party':intent.support?s.enemies[intent.ally].name:s.team[intent.target]?.name}
   }
   return {id:s.enemies[next].id,seen}
 }
 function describe(){
   const a=s?.action;
   const state=paused?'paused':entry?'transition':page!=='battle'?page:s.result||(a?'action':picker()?'summon':choosing()?'target':game.canAct()?'command':'charging');
   return {id,state,terrain:site?.place,mode:api.mode,field:field?.state()??null,time:t,muted:api.mute,actor:s?.actor??-1,
     command:game?.list()[selected]?.key||'',commandName:game?.list()[selected]?.name||'',
     signatures:s?.team.map(p=>p.signature?.name||null),actionName:a?.title||'',quest:s?.quest?.name||null,target,foe,party:s?.team.map(p=>p.hp)||[],enemies:s?.enemies.map(e=>e.hp)||[],
     backfire:!!s?.intent?.backfire,names:s?.enemies.map(e=>e.name)||[],intent:s?.intent.key||'',ultimate:!!a?.ultimate,action:a?.key||'',actionTime:a?.age||0,
     actionFoe:a?.foe??null,actionActor:a?.actor??null,phase:s?.boss.phase||1,relays:s?.relays||0,
     best:s?.best||0,ending:s?.ending||0,tonics:s?.tonics??4,marks:s?.enemies.map(e=>e.mark)||[],
     ready:s?.ready.slice()||[],enemyTimes:s?.enemies.map(e=>e.time)||[],commands:s?.commands||0,
     counter:s?.team.some(p=>p.counter)||false,redirect:s?.redirect||false,clock:s?.elapsed||0,
     heroes:s?.team.map(p=>p.id),summon:summonState(),wards:s?.team.map(p=>p.ward||0),times:s?.team.map(p=>p.time),pet:s?.pet?{...s.pet}:null,bolts:s?.bolts||0,boltFoe:a?.bolt??null,split:s?.split||false,splitTarget:a?.saved??s?.shield??-1,
     reward:s?.reward||null,link:a?.link?.name||null,links:s?.team.map(p=>p.link?.uses||0),
     maxHP:s?.team.map(p=>p.max),entry:entry?.age??null,disabled:game?.list().map(k=>!!k.disabled)||[],reduced:api.reduced}
 }
 function draw(){
   if(disposed)return;
   const motion=!api.reduced;
   c.save();c.imageSmoothingEnabled=false;
   if(page==='battle'||road){
     s.mode=api.mode;
     const mark=picker()&&s.pets[choice].trick==='pounce'&&s.enemies.length>1;
     const f={s,time:t,motion,selected,target,foe:mark?aim:foe,id,mode:s.mode,mute:api.mute,grove:api.grove,copper:!!api.copper,practice:!!api.practice,
        summon:picker()?summonState():null,commands:game.list(undefined,focus()),note:t<until?note:''};
     if(entry)entry.draw(()=>world.scene(f),()=>hud.draw(f));
     else{
       if(s.result!=='win'||motion&&s.ending<.63)world.scene(f);
       hud.draw(f);
       if(!s.result&&!s.action&&!picker()&&s.team[s.actor]?.charged&&!s.team[s.actor].spent){
         TideUI.panel(c,712,346,230,31,false);
         TideUI.keys(c,[['7','Ultimate']],350,827,211,TideUI.colors.gold)
       }
     }
   }else{
     field.draw(t,motion);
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
     if(result==='battle'||result==='exit'&&!cleared){
       challenge()
     }else if(result==='exit'){
       page='exit';keys.clear();cue('heal');api.done({won:true})
     }
   }else if(page==='battle'){
     s.mode=api.mode;
     if(s.freeze<=0)world.update(dt);
     const was=s.ending;
     if(!picker()||s.mode==='active')game.tick(dt);
     if(s.reward?.up&&was<.93&&s.ending>=.93)cue('heal')
   }
 }
 if(api.practice)startFight();else if(road)challenge();else enterField();
 function refresh(){
   if(page==='battle'&&!s.started&&!entry&&!calling)startFight()
 }
 function chart(){
   const here=field?.state();
   if(!here||page!=='field')return null;
   return {plan:{name:bridge?'Bell Bridge':'Copper Lift',art:id+'Field'},hero:here,
     points:here.enemies.map(e=>({...e,label:e.name,slot:e.key}))}
 }
 return {get chart(){return page==='field'&&field?chart:null},tick,draw,key,state:describe,pause,destroy,goal,refresh,study,locked:()=>!!entry||page==='battle'&&s.started&&!s.result}
};
