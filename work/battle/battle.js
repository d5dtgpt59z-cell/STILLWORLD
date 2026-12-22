// The Bell Keeper. Times are in seconds. The battle clock and the staging clock are separate.
// Input and presentation read the same command list as the combat resolver.
(function(root){
'use strict';
const roster=[
 ['Venn',230,5.65,58,1,'counter','Counter'],
 ['Sable',175,6.10,43,.82,'map','Survey'],
 ['Pip',152,4.90,36,.47,'redirect','Redirect']
];
const patterns=[
 ['fist',0],['crush',1],['toll',-1],['fist',2],['crush',0],['toll',-1],
 ['crush',2],['fist',1],['toll',-1],['crush',0],['crush',1],['toll',-1]
];
const moves={fist:['Stone Fist',64,3.75],crush:['Hammerfall',92,4.55],toll:['Last Toll',38,4.35]};
const turnLength={attack:.92,counter:.83,map:1.08,redirect:.96,guard:.69,tonic:.99};
const power=105;
function create(mode='wait',notify=()=>{}){
 const team=roster.map(([name,max,speed,strength,time,skill,label],i)=>({i,name,id:name.toLowerCase(),hp:max,max,speed,strength,time,skill,label,guard:false,counter:false}));
 const s={mode,team,ready:[0],actor:0,boss:{max:1340,hp:1340,phase:1,mark:0,time:.06,turn:0},tonics:4,redirect:false,
  action:null,started:false,result:null,elapsed:0,commands:0,counters:0,relays:0,best:0,ending:0};
 const boss=s.boss;
 function emit(event,detail={}){notify(event,detail,s)}
 function plan(){
   const [key,j]=patterns[boss.turn%patterns.length],area=j<0;
   const target=area?-1:[j,(j+1)%3,(j+2)%3].find(n=>team[n].hp>0);
   const [name,dmg,delay]=moves[key];
   s.intent={key,name,target,area,damage:Math.round(dmg*(boss.phase===2?1.22:1)),delay:delay*(boss.phase===2?.84:1),warned:false};
 }
 plan();
 function list(i=s.actor){
   const p=team[i];
   if(!p)return [];
   const stance=team[0].counter;
   const special=[
    [stance?'Counter is already set.':'Block a hit. Return 116\nor 174 if exposed.',stance],
    [boss.mark?'Weak point already exposed.':'Deal 23. The next 3 hits\ndeal 1.5× damage.',!!boss.mark],
    [s.redirect?'Mail is already in transit.':s.intent.area?'Cannot redirect Last Toll.':stance?'Send the hit to Venn for\na '+(boss.mark?243:162)+'-point counter.':'Return the next single hit\nto the Keeper.',s.redirect||s.intent.area]
   ][i];
   const needs=team.some(q=>q.hp<q.max);
   return [
    {key:'attack',name:'Attack',info:'Deal '+Math.round(p.strength*(boss.mark?1.5:1))+' damage to the\nBell Keeper.'},
    {key:p.skill,name:p.label,info:special[0],disabled:special[1]},
    {key:'guard',name:'Guard',info:p.guard?'Already guarding.':p.counter?'Counter already blocks a hit.':'Block most of the next hit.\nRecover faster.',disabled:p.guard||p.counter},
    {key:'tonic',name:'Tonic ×'+s.tonics,info:!s.tonics?'Out of tonics.':!needs?'Everyone is at full health.':'Heal 105 HP or revive\none companion.',disabled:!s.tonics||!needs}
   ];
 }
 function canAct(){return !s.result&&!s.action&&s.actor>=0}
 function cycle(i){
   if(!canAct()||!s.ready.includes(i))return false;
   s.actor=i;emit('ready',{i});return true;
 }
 function choose(index,target){
   if(!canAct())return false;
   const i=s.actor,p=team[i],cmd=list()[index];
   if(!cmd||cmd.disabled)return false;
   const key=cmd.key;
   if(key==='tonic'&&(!team[target]||team[target].hp>=team[target].max))return false;
   s.started=true;s.actor=-1;s.commands++;
   s.ready.splice(s.ready.indexOf(i),1);
   p.time=key==='guard'?.36:0;
   const title=key==='attack'?['Rush','North Star','Express'][i]:cmd.name;
   s.action={actor:i,key,title:key==='tonic'?'Tonic':title,age:0,duration:turnLength[key],impact:turnLength[key]*.48,target:key==='tonic'?target:i,hit:false};
   emit('begin',s.action);return true;
 }
 function harmBoss(base,source,ignoreMark=false){
   const marked=!ignoreMark&&boss.mark>0;
   const damage=Math.round(base*(marked?1.5:1));
   if(marked)boss.mark--;
   boss.hp=Math.max(0,boss.hp-damage);
   s.best=Math.max(s.best,damage);emit('damage',{target:-1,damage,marked,source});
 }
 function damageHero(i,amount){
   const p=team[i];
   if(p.hp<=0)return;
   const guarded=p.guard;
   const damage=guarded?Math.ceil(amount/4):amount;
   p.guard=false;
   p.hp=Math.max(0,p.hp-damage);
   if(!p.hp){
     s.ready=s.ready.filter(n=>n!==i);p.time=0;p.counter=false;
   }
   emit('damage',{target:i,guarded,damage,down:!p.hp});
 }
 function enemyImpact(a){
   const single=!a.intent.area,venn=team[0];
   if(single&&s.redirect){
     s.redirect=false;
     if(venn.counter)a.returnType='relay';
     else a.returnType='mail';
     emit('block',{target:a.intent.target,kind:a.returnType});return;
   }
   for(const p of team){
     if(!p.hp||(single&&p.i!==a.intent.target))continue;
     if(p.counter){
       a.returnType='counter';emit('block',{target:0,kind:'counter'});
     }else damageHero(p.i,a.intent.damage);
   }
 }
 function impact(a){
   a.hit=true;emit('impact',a);
   if(a.actor<0){enemyImpact(a);return}
   const p=team[a.actor],q=team[a.target];
   switch(a.key){
    case 'attack':harmBoss(p.strength,p.i);break;
    case 'map':harmBoss(23,1,true);boss.mark=3;emit('status',{target:-1,label:'Exposed ×3'});break;
    case 'counter':p.guard=false;p.counter=true;emit('status',{target:0,label:'Counter'});break;
    case 'redirect':s.redirect=true;emit('status',{target:2,label:'Redirect'});break;
    case 'guard':p.guard=true;emit('status',{target:p.i,label:'Guard'});break;
    case 'tonic':{
     const revived=q.hp===0;
     const amount=Math.min(q.max-q.hp,power);q.hp+=amount;s.tonics--;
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
   harmBoss(a.returnType==='mail'?a.intent.damage:a.returnType==='relay'?162:116,a.returnType==='mail'?2:0);
 }
 function finish(a){
   s.action=null;
   if(!boss.hp||team.every(p=>!p.hp)){
     s.result=!boss.hp?'win':'loss';s.actor=-1;s.ready=[];emit('end',{result:s.result});return;
   }
   if(a.actor===-1){boss.turn++;plan()}
   if(boss.hp<=boss.max/2&&boss.phase===1){
     const warned=s.intent.warned;boss.phase=2;plan();s.intent.warned=warned;
     s.action={actor:-2,key:'phase',title:'The bell quickens',age:0,duration:1.65,impact:.4,hit:true};
     emit('phase');return;
   }
   s.actor=s.ready[0]??-1;
   if(s.actor>=0)emit('ready',{i:s.actor});
 }
 function advance(dt){
   if(s.result){s.ending+=dt;return}
   if(s.action){
     const a=s.action;
     a.age+=dt;
     if(!a.hit&&a.age>=a.impact)impact(a);
     if(a.returnType&&!a.returned&&a.age>=a.impact+.51)respond(a);
     if(a.age>=a.duration+(a.returnType?.56:0))finish(a);
     return;
   }
   if(!s.started||(s.mode==='wait'&&s.ready.length))return;
   s.elapsed+=dt;
   for(const p of team){
     if(!p.hp||p.time>=1)continue;
     p.time=Math.min(1,p.time+dt/p.speed);
     if(p.time>=1){s.ready.push(p.i);if(s.actor<0){s.actor=p.i;emit('ready',{i:p.i})}}
   }
   boss.time=Math.min(1,boss.time+dt/s.intent.delay);
   if(boss.time>.7&&!s.intent.warned){s.intent.warned=true;emit('warning')}
   if(boss.time>=1){
     if(s.actor>=0&&s.ready[0]!==s.actor)s.ready=[s.actor,...s.ready.filter(i=>i!==s.actor)];
     s.actor=-1;boss.time=0;
     s.action={actor:-1,key:s.intent.key,title:s.intent.name,age:0,duration:1.28,impact:.6,intent:{...s.intent},hit:false};
     emit('begin',s.action);
   }
 }
 function tick(seconds){
    // Substeps keep close races deterministic at different display rates.
    for(let left=seconds;left>1e-8;left-=1/120)advance(Math.min(left,1/120));
 }
 return {s,tick,list,choose,cycle,canAct};
}
root.BellBattle=create;
})(typeof window!=='undefined'?window:module.exports);
