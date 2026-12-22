/* STILLWORLD • ATB rules. No drawing, audio, browser clock, random rolls or input.
   Actor numbers are the hero slot, -1 for an enemy and -2 for the phase break.
   When a target is an enemy, foe is its slot and target is -1 on the damage event. */
(function(root){
'use strict';
const HZ=120, TONIC=105;
const party=[
  ['Venn',230,5.65,58,1,'counter','Counter','Rush'],
  ['Sable',175,6.10,43,.82,'map','Survey','North Star'],
  ['Pip',152,4.90,36,.47,'redirect','Redirect','Express']
];
const moves={
  fist:['Stone Fist',64,3.75],crush:['Hammerfall',92,4.55],toll:['Last Toll',38,4.35],
  coals:['Hot Coals',72,5.2],shift:['Shift Change',0,4.25],shriek:['Shriek',33,4.85],
  curtain:['Curtain Call',47,3.55],march:['Procession',82,4.25],
  refract:['Refraction',32,3.45],glare:['Red Glare',56,3.25]
};
const foes={
  keeper:{name:'Bell Keeper',hp:1340,initial:.06,pattern:[
    ['fist',0],['crush',1],['toll',-1],['fist',2],['crush',0],['toll',-1],
    ['crush',2],['fist',1],['toll',-1],['crush',0],['crush',1],['toll',-1]]},
  parasol:{name:'Veilcap',hp:298,initial:.09,pattern:[['curtain',0],['curtain',1],['curtain',2]]},
  coffin:{name:'Pallbear',hp:358,initial:.08,pattern:[['march',0],['march',2],['march',1]]},
  ray:{name:'Glass Ray',hp:309,initial:.17,pattern:[['refract',-1],['glare',1],['glare',2]]},
  slag:{name:'Slagback',hp:490,initial:.03,pattern:[['coals',0]]},
  whistle:{name:'Tinwhistle',hp:135,initial:.29,pattern:[['shift',-1],['shriek',1],['shift',-1],['shriek',2]]}
};
const rooms={bridge:['keeper'],mine:['slag','whistle'],parasol:['parasol'],coffin:['coffin'],ray:['ray']};
const lengths={attack:.9,counter:.78,map:1.05,redirect:.91,guard:.66,tonic:.96};
const boosted=(base,mark)=>Math.round(base*(mark?1.5:1));
const living=p=>p.hp>0;
const remaining=e=>living(e)?(1-e.time)*e.intent.delay:Infinity;
function create(mode='wait',notify=()=>{},id='bridge',bonuses=[]){
 if(!Object.hasOwn(rooms,id)||!['wait','active'].includes(mode))throw Error('Invalid encounter or timing');
 const team=party.map(([name,max,speed,strength,time,skill,label,title],i)=>({
    i,name,id:name.toLowerCase(),hp:max,max,speed,strength,time,skill,label,title,guard:false,counter:false}));
 for(const p of team){
   const b=bonuses[p.i]||{};
   p.hp=p.max+=b.hp||0;p.strength+=b.power||0;p.speed/=1+(b.haste||0)/100;
   p.guardStart=(36+(b.guard||0))/100;
   p.link=b.link?{...b.link}:null
 }
 const counterBonus=bonuses[0]?.counter||0,post=bonuses[2]?.post||0;
 const survey=bonuses[1]?.survey||23,marks=bonuses[1]?.marks||3;
 const enemies=rooms[id].map((id,i)=>{
   const {name,hp,initial}=foes[id];
   return {i,id,name,hp,max:hp,time:initial,turn:0,phase:1,mark:0,intent:null};
 });
 const s={id,mode,team,enemies,boss:enemies[0],ready:[0],actor:0,tonics:4,redirect:false,action:null,
   started:false,result:null,elapsed:0,commands:0,counters:0,relays:0,best:0,ending:0,freeze:0};
 let fraction=0,steps=0;
 const emit=(event,data={})=>notify(event,data,s);
 function plan(e,keepWarning=false){
   let [key,index]=foes[e.id].pattern[e.turn%foes[e.id].pattern.length];
   if(key==='shift'&&!enemies[0].hp){key='shriek';index=e.turn%3}
   const [name,power,period]=moves[key],area=key==='toll'||key==='refract',support=key==='shift';
   const target=area||support?-1:[index,(index+1)%3,(index+2)%3].find(i=>living(team[i]));
   e.intent={foe:e.i,key,name,target,area,support,damage:Math.round(power*(e.phase===2?1.22:1)),
     delay:period*(e.phase===2?.84:1),warned:keepWarning&&!!e.intent?.warned};
 }
 enemies.forEach(e=>plan(e));
 function forecast(){
   const queue=enemies.filter(living).sort((l,r)=>remaining(l)-remaining(r)||l.i-r.i);
   s.order=queue.map(e=>e.i);
   s.intent=queue[0]?.intent||s.intent;
   s.threat=queue.find(e=>!e.intent.support)?.intent||null;
 }
 forecast();
 function available(index,i=s.actor){
   if(!team[i])return [];
   if(index===3)return team.filter(p=>p.hp<p.max).map(p=>p.i);
   if(index===0||index===4||index===1&&i===1)
     return enemies.filter(e=>living(e)&&(index!==1||!e.mark)).map(e=>e.i);
   return [];
 }
 function list(i=s.actor,focus){
   const p=team[i];
   if(!p)return [];
   const e=enemies[focus]||enemies.find(living)||enemies[0],counter=team[0].counter;
   const threat=s.threat,attacker=threat&&enemies[threat.foe];
   const canSurvey=available(1,1).length>0,needs=available(3,i).length>0;
   const relay=boosted(162+counterBonus,attacker?.mark),direct=boosted((threat?.damage||0)+post,attacker?.mark);
   let redirect=s.redirect?'Already in transit.':!threat?'No incoming attack.':threat.area?'Cannot return a party hit.':counter?
     'Route the hit to Venn.\nRelay counter for '+relay+'.':'Return the next hit.\n'+direct+' damage to '+attacker.name+'.';
   const special=[
     [counter?'Counter is already set.':'Block Venn’s next hit.\nStrike back for '+(116+counterBonus)+'.',counter],
     [!canSurvey?'All foes already exposed.':'Deal '+survey+' and expose a foe.\nNext '+marks+' hits deal 1.5×.',!canSurvey],
     [redirect,s.redirect||!threat||threat.area]
   ][i];
   const commands=[
     {key:'attack',name:'Attack',info:'Deal '+boosted(p.strength,e.mark)+' damage to\n'+e.name+'.',aim:'enemy'},
     {key:p.skill,name:p.label,info:special[0],disabled:!!special[1],aim:i===1?'enemy':'self'},
     {key:'guard',name:'Guard',info:p.guard?'Already guarding.':p.counter?'Counter already blocks a hit.':
       id==='parasol'?'Take 25%. Keep spores\noff your time gauge.':
       id==='coffin'&&enemies[0].intent.target===i?'Take 25%. Expose\nPallbear on impact.':
       id==='mine'&&enemies[0].intent.target===i&&living(enemies[0])?'Take 25%. Expose\nSlagback on impact.':'Take a quarter of one hit.\nStart next gauge at '+Math.round(100*p.guardStart)+'%.',disabled:p.guard||p.counter,aim:'self'},
     {key:'tonic',name:'Tonic ×'+s.tonics,info:!s.tonics?'No tonics left.':!needs?'Everyone is at full health.':'Restore up to 105 HP.\nCan revive a fallen ally.',disabled:!s.tonics||!needs,aim:'ally'}
   ];
   if(p.link){
     const ally=team[p.link.with];
     commands.push({key:'attack',name:p.link.name,link:p.link,aim:'enemy',
       disabled:!p.link.uses||!ally.hp,info:p.link.detail})
   }
   return commands
 }
 function canAct(){return !s.result&&!s.action&&s.actor>=0&&s.ready.includes(s.actor)}
 function cycle(i){
   if(!canAct()||!s.ready.includes(i))return false;
   s.actor=i;emit('ready',{i});return true;
 }
 function choose(index,target){
   if(!canAct()||!Number.isInteger(index))return false;
   const i=s.actor,p=team[i],cmd=list()[index];
   if(!cmd||cmd.disabled)return false;
   const {key,aim}=cmd,targets=available(index);
   if(aim==='enemy'&&target===undefined&&targets.length===1)target=targets[0];
   if(aim!=='self'&&!targets.includes(target))return false;
   s.started=true;s.actor=-1;s.commands++;
   s.ready.splice(s.ready.indexOf(i),1);
   p.time=key==='guard'?p.guardStart:cmd.link?.carry||0;
   s.action={actor:i,key,title:key==='attack'?p.title:key==='tonic'?'Tonic':cmd.name,age:0,duration:lengths[key],
     impact:lengths[key]*.48,target:aim==='ally'?target:i,foe:aim==='enemy'?target:(s.threat||s.intent).foe,hit:false};
   if(cmd.link){
      p.link.uses--;
      Object.assign(s.action,{link:{...p.link},title:p.link.name,impact:.734,duration:1.32})
   }
   if(key==='map')s.action.marks=marks;
   emit('begin',s.action);return true;
 }
 function harmEnemy(e,base,source,ignoreMark=false){
   const marked=!ignoreMark&&e.mark>0,damage=boosted(base,marked);
   if(marked)e.mark--;
   e.hp=Math.max(0,e.hp-damage);
   s.best=Math.max(s.best,damage);
   emit('damage',{target:-1,foe:e.i,damage,marked,source,down:!e.hp});
   if(!e.hp){s.finisher=source;e.mark=0;e.time=0;emit('defeat',{foe:e.i,target:-1})}
 }
 function expose(e,count){
   if(!e.hp)return;
   e.mark=Math.max(e.mark,count);
   emit('status',{foe:e.i,target:-1,label:'Exposed ×'+e.mark});
 }
 function harmHero(p,amount,e){
   const guarded=p.guard,damage=guarded?Math.ceil(amount/4):amount;
   p.guard=false;p.hp=Math.max(0,p.hp-damage);
   if(!p.hp){
     s.ready=s.ready.filter(n=>n!==p.i);p.time=0;p.counter=false;
     if(p.i===2)s.redirect=false;
   }
   emit('damage',{target:p.i,foe:e.i,guarded,damage,down:!p.hp});
   if(guarded&&(e.id==='slag'||e.id==='coffin'))expose(e,2);
   // Spores erode partial ATB only. A full gauge is already a promised turn.
   if(!guarded&&e.id==='parasol'&&p.hp&&p.time>0&&p.time<1){
     p.time=Math.max(0,p.time-.30);
     emit('status',{target:p.i,label:'Slowed'});
   }
 }
 function enemyImpact(a,e){
   const t=a.intent;
   if(t.support){
     const ally=enemies[0];
     ally.time=Math.min(1,ally.time+.38);
     emit('status',{target:-1,foe:0,label:'Haste'});return;
   }
   if(!t.area&&s.redirect){
     s.redirect=false;a.returnType=team[0].counter?'relay':'mail';
     emit('block',{target:t.target,foe:e.i,kind:a.returnType});return;
   }
   for(const p of team){
     if(!p.hp||(!t.area&&p.i!==t.target))continue;
     if(p.counter){
       a.returnType='counter';emit('block',{target:p.i,foe:e.i,kind:'counter'});
     }else harmHero(p,t.damage,e);
   }
 }
 function impact(a){
   a.hit=true;emit('impact',a);
   const e=enemies[a.foe];
   if(a.actor===-1){enemyImpact(a,e);if(!a.intent.support)s.freeze=.066;return}
   const p=team[a.actor],q=team[a.target];
   switch(a.key){
     case 'attack':
       harmEnemy(e,p.strength+(a.link?.bonus||0),p.i);
       if(a.link&&p.i===1)expose(e,2);
       if(a.link&&p.i===2)for(const ally of team)if(ally.hp&&ally.hp<ally.max){
         const amount=Math.min(18,ally.max-ally.hp);ally.hp+=amount;
         emit('heal',{target:ally.i,amount,revived:false})
       }
       s.freeze=a.link?.092:.05;break;
     case 'map':harmEnemy(e,survey,p.i,true);expose(e,marks);s.freeze=.033;break;
     case 'counter':p.guard=false;p.counter=true;emit('status',{target:0,label:'Counter'});break;
     case 'redirect':s.redirect=true;emit('status',{target:2,label:'Redirect'});break;
     case 'guard':p.guard=true;emit('status',{target:p.i,label:'Guard'});break;
     case 'tonic':{
       const revived=q.hp===0,amount=Math.min(q.max-q.hp,TONIC);q.hp+=amount;s.tonics--;
       if(revived)q.time=.52;
       emit('heal',{target:q.i,amount,revived});break;
     }
   }
 }
 function respond(a){
   a.returned=true;
   if(a.returnType!=='mail'){team[0].counter=false;s.counters++}
   if(a.returnType==='relay')s.relays++;
   a.title={mail:'Return to sender',relay:'Relay counter',counter:'Counter'}[a.returnType];
   emit('response',a);
   harmEnemy(enemies[a.foe],a.returnType==='mail'?a.intent.damage+post:(a.returnType==='relay'?162:116)+counterBonus,a.returnType==='mail'?2:0);
   s.freeze=a.returnType==='relay'?.1:.05;
 }
 function finish(a){
   s.action=null;
   if(!enemies.some(living)||!team.some(living)){
     s.result=team.some(living)?'win':'loss';s.actor=-1;s.ready=[];emit('end',{result:s.result});return;
   }
   if(a.actor===-1){
     const e=enemies[a.foe];e.turn++;if(e.hp)plan(e);
   }
   // A target can fall before another enemy's cast. Keep elapsed ATB.
   for(const e of enemies)if(e.hp&&((e.intent.support&&!enemies[0].hp)||
     (e.intent.target>=0&&!team[e.intent.target].hp)))plan(e,true);
   const b=s.boss;
   if(b.id==='keeper'&&b.hp<=b.max/2&&b.phase===1){
     b.phase=2;plan(b,true);forecast();
     s.action={actor:-2,key:'phase',foe:0,title:'The bell quickens',age:0,duration:1.65,impact:.4,hit:true};
     emit('phase');return;
   }
   forecast();
   if(s.order.length&&enemies[s.order[0]].time>=1){beginEnemy(enemies[s.order[0]]);return}
   s.actor=s.ready[0]??-1;
   if(s.actor>=0)emit('ready',{i:s.actor});
 }
 function beginEnemy(e){
   if(s.actor>=0&&s.ready[0]!==s.actor)s.ready=[s.actor,...s.ready.filter(i=>i!==s.actor)];
   s.actor=-1;e.time=0;
   // Remember the target's defenses for the display until the enemy animation ends.
   const target=team[e.intent.target];
   const defense={counter:!!target?.counter,guard:!!target?.guard,redirect:s.redirect,relay:team[0].counter};
   s.action={actor:-1,foe:e.i,key:e.intent.key,title:e.intent.name,defense,target:e.intent.target,age:0,duration:1.28,impact:.6,intent:{...e.intent},hit:false};
   emit('begin',s.action);
 }
 function advance(dt){
   if(s.result){s.ending+=dt;return}
   if(s.freeze>0){s.freeze=Math.max(0,s.freeze-dt);return}
   if(s.action){
     const a=s.action;a.age+=dt;
     if(!a.hit&&a.age>=a.impact)impact(a);
     if(a.returnType&&!a.returned&&a.age>=a.impact+.51)respond(a);
     if(a.age>=a.duration+(a.returnType?.56:0))finish(a);
     return;
   }
   if(!s.started||(s.mode==='wait'&&s.ready.length))return;
   s.elapsed=++steps/HZ;
   for(const p of team){
     if(!p.hp||p.time>=1)continue;
     p.time=Math.min(1,p.time+dt/p.speed);
     if(p.time>1-1e-9){
       p.time=1;s.ready.push(p.i);
       if(s.actor<0){s.actor=p.i;emit('ready',{i:p.i})}
     }
   }
   for(const e of enemies){
     if(!e.hp)continue;
     e.time=Math.min(1,e.time+dt/e.intent.delay);
     if(e.time>1-1e-9)e.time=1;
     if(e.time>=.7&&!e.intent.warned){e.intent.warned=true;emit('warning',{foe:e.i})}
   }
   forecast();
   const first=enemies[s.order[0]];
   if(first.time>=1)beginEnemy(first);
 }
 function tick(seconds){
   if(!Number.isFinite(seconds)||seconds<=0)return;
   fraction+=seconds*HZ;
   const whole=Math.floor(fraction+1e-8);fraction-=whole;
   for(let k=0;k<whole;k++)advance(1/HZ);
 }
 return {s,tick,list,choose,cycle,canAct,available};
}
create.rules={party,moves,foes,rooms,HZ,TONIC};
root.BellBattle=create;
})(typeof window!=='undefined'?window:module.exports);
