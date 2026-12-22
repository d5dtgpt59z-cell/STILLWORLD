exec(open('../../work/eight/battle/wire.py').read().split("rewrite('combat/battle.js'")[0])
rewrite('encounter.js',[],[
 (' const opener=',""" let calling=false,choice=0,aim=0;
 const picker=()=>calling&&!s.action&&!s.result;
 function summonState(){
   if(!s?.pet)return null;
   return {open:picker(),index:choice,ids:s.pets.map(p=>p.id),used:s.pet.used,choice:s.pets[choice].id,
     blocked:game.summonBlock(choice),foe:aim}
 }
 const opener="""),
 ("const plan=!used[d.i]&&opener?1:", "const plan=!used[d.i]&&(opener||state.team.length===1&&id==='parasol')?1:"),
 ("   if(s.team.length===1&&id==='parasol')selected=1;", """   calling=false;choice=Math.max(0,s.pets.findIndex(p=>p.id===s.pet?.id));aim=0;
   if(s.team.length===1&&id==='parasol')selected=1;"""),
 ("Tab|Digit[1-5]|Space","Tab|Digit[1-6]|Space"),
 ("""   if(!game.canAct())return;
   const x=+(code==='KeyD')-+(code==='KeyA'),y=+(code==='KeyS')-+(code==='KeyW');""","""   const x=+(code==='KeyD')-+(code==='KeyA'),y=+(code==='KeyS')-+(code==='KeyW');
   // A free summon is also available between turns, so a lone traveler's
   // charging gauge can be hastened. Active mode may interrupt the picker.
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
   if(code==='Digit6'&&!s.action&&!choosing()){
     if(!s.pet||s.pet.used){info(s.pet?'Already summoned.':'No companions here.');cue('back');return}
     calling=true;choice=s.pets.findIndex(p=>p.id===s.pet.id);aim=focus();cue('choose');return
   }
   if(!game.canAct())return;"""),
 ("   if(choosing())return 'A or D", "   if(picker())return 'A or D to choose. E to summon once per battle. X to cancel.';\n   if(choosing())return 'A or D"),
 ("a?'action':choosing()?", "a?'action':picker()?'summon':choosing()?"),
 ("heroes:s?.team.map(p=>p.id),pet:", "heroes:s?.team.map(p=>p.id),summon:summonState(),wards:s?.team.map(p=>p.ward||0),times:s?.team.map(p=>p.time),pet:"),
 ("commands:game.list(undefined,focus()),note:", "summon:picker()?summonState():null,commands:game.list(undefined,focus()),note:"),
 ("     game.tick(dt);", "     if(!picker()||s.mode==='active')game.tick(dt);"),
 ("page==='battle'&&!s.started&&!entry)startFight()", "page==='battle'&&!s.started&&!entry&&!calling)startFight()")
])
