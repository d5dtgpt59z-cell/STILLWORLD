// Simulate the two coasts with actual purchases, legal party swaps and
// keyboard-equivalent commands. No direct edits to gauges, damage or HP.
'use strict';
const {BellBattle:Battle}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const fits=id=>id==='latch'||id==='tidebell'?3:4;
const counts={},trials=[];
const count=k=>counts[k]=(counts[k]||0)+1;
const ids=['latch','tidebell','echo','chorus'];
function party(chapter,order,trained=false){
 const p=G.restore();
 G.beginChapter(p);G.recruit(p);G.beginVoyage(p,3);G.join(p,4);
 if(chapter===4){G.beginVoyage(p,4);G.join(p,5)}
 for(let i=0;i<3;i++){
   if(G.active(p)[i]===order[i])continue;
   const slot=G.active(p).indexOf(order[i]);
   if(slot>=0)assert(G.swap(p,slot));
   assert(G.swap(p,i,order[i]))
 }
 assert.deepEqual(G.active(p),order);
 if(trained){
   for(const id of ['bridge','mine','warden','grove'])assert(G.award(p,id));
   if(chapter===4)for(const id of ['latch','tidebell'])assert(G.award(p,id));
   // The third point unlocks at level 9. In chapter III, make the
   // trained fixture earn the difference from the earlier roads.
   if(chapter===3)for(const slot of ['eastWild0','eastWild1','eastWild2','northWild0','northWild1','groveWild0']){
     assert(G.award(p,'ray',slot))
   }
   assert(G.points(p)>=3);
   for(const i of order){
     assert(G.train(p,i,0));assert(G.train(p,i,1));assert(G.train(p,i,2))
   }
   assert(G.buy(p,chapter===4?9:7,order[0]));
   assert(G.buy(p,chapter===4?10:8,order[1]));
   assert(G.buy(p,6))
 }
 assert.deepEqual(G.restore(p),p);
 return p
}
function start(id,order,trained=false,mode='wait'){
 const p=party(fits(id),order,trained);
 const events=[];
 const game=Battle(mode,(kind,d,s)=>{
   if(kind==='begin'){
     if(d.actor>=0){
       assert.equal(d.hero,order[d.actor]);
       if(d.link){
         assert.equal(order[d.link.with],G.links[d.hero].with);
         count(d.link.name)
       }
     }else if(d.intent.support){
       assert.notEqual(d.intent.ally,d.foe);assert(s.enemies[d.intent.ally].hp)
     }
     count(d.key)
   }
   if(kind==='bolt'){assert(order.includes(4));count('bolt')}
   if(kind==='phase')count('phase');
   events.push({kind,...d})
 },id,G.bonuses(p));
 return {...game,p,events}
}
function ready(g){
 for(let i=0;i<300&&!g.canAct()&&!g.s.result;i++)g.tick(.05);
 assert(g.canAct())
}
function play(g,cmd,target){ready(g);assert(g.choose(cmd,target))}
function close(a,b){assert(Math.abs(a-b)<1e-7)}
// Orrik winds a pair of shots. A follow-up on Survey consumes the newly
// exposed weak point once. The next attack cannot spend both shots again.
for(const trained of [false,true]){
 const g=start('tidebell',[4,1,2],trained),s=g.s;
 play(g,1);ready(g);
 assert.equal(s.bolts,2);assert(g.list(0)[1].disabled);
 play(g,1,1);ready(g);
 assert.equal(s.bolts,1);assert.equal(s.enemies[1].mark,trained?3:2);
 const damage=g.events.filter(x=>x.kind==='damage'&&x.source===0);
 assert.equal(damage.length,1);assert.equal(damage[0].damage,trained?81:63);
 play(g,0,1);ready(g);
 assert.equal(s.bolts,0);assert(!g.list(0)[1].disabled);
 assert.equal(g.events.filter(x=>x.kind==='bolt').length,2)
}
// Attune damages every living foe. Reduced gauges must never go negative.
// Team attacks activate only with the matching partner in the active group.
for(const trained of [false,true]){
 const g=start('chorus',[5,4,2],trained),s=g.s;
 const before=s.enemies.map(e=>e.time),loss=trained?42:30;
 play(g,1);g.tick(.6);
 for(const [j,e] of s.enemies.entries()){
   assert.equal(e.max-e.hp,loss);
   close(e.time,Math.max(0,before[j]-.25))
 }
 if(!trained)continue;
 play(g,4,1);ready(g);assert.equal(s.bolts,2);
 assert.equal(g.events.filter(x=>x.kind==='bolt').length,0);
 play(g,0,1);ready(g);assert.equal(s.bolts,1);
 assert.equal(s.actor,0);
 const partial=s.enemies.map(e=>e.time);
 play(g,4,0);g.tick(.79);
 for(const [j,e] of s.enemies.entries())close(e.time,Math.max(0,partial[j]-.45));
 assert.equal(g.list(0)[4].disabled,true)
}
// Unwinding an enemy gauge must also cancel its previous warning.
{
 const g=start('chorus',[4,2,5]),s=g.s;
 play(g,0,1);play(g,0,1);ready(g);
 assert.equal(s.actor,2);
 const prev=s.enemies.map(e=>e.time);
 play(g,1);g.tick(.6);
 for(const [j,e] of s.enemies.entries()){
   close(e.time,Math.max(0,prev[j]-.25));
   if(e.time<.7)assert(!e.intent.warned)
 }
}
// Keep the party selected by the player. Heal when weak, focus the lower
// HP enemy, and spend the special while it can still affect that enemy.
function act(g,policy){
 const s=g.s,i=s.actor,p=s.team[i],cmd=g.list();
 const foes=s.enemies.filter(e=>e.hp).sort((a,b)=>a.hp-b.hp),e=foes[0];
 const weak=s.team.reduce((a,b)=>a.hp<b.hp?a:b);
 if(e.hp<=p.strength)return [0,e.i];
 if(weak.hp<=75&&!cmd[3].disabled)return [3,weak.i];
 if(policy&&!cmd[2].disabled&&s.threat?.target===i&&['borrow','peal'].includes(s.threat.key))return [2];
 if(cmd[4]&&!cmd[4].disabled&&(p.hero!==4||!s.bolts))return [4,e.i];
 if(!cmd[1].disabled){
   if(p.hero===1){if(!e.mark)return [1,e.i]}
   else if(p.hero!==5||policy===1||e.time>(policy===2?.26:.70)||!policy&&foes.length>1)return [1]
 }
 return [0,e.i]
}
// Start with the same ordinary pressure/healing policy for every
// lineup. After a loss, try guarding the Warden's two single strikes
// while Attune plays each turn or only if it can drain a full beat.
for(const id of ids)for(const mode of ['wait','active'])for(const trained of [false,true]){
 const n=fits(id)+2,r={id,mode,trained,attempts:0,wins:0,policies:[0,0,0],min:Infinity,max:0};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   if(i===j||i===k||j===k)continue;
   const group=[i,j,k];
   for(let policy=0;policy<3;policy++){
     const g=start(id,group,trained,mode),s=g.s;
     let delay=0;
     for(let frame=0;frame<4800&&!s.result;frame++){
       if(g.canAct()){
         if(++delay>=7){assert(g.choose(...act(g,policy)));delay=0}
       }else delay=0;
       g.tick(.05)
     }
     assert(s.result);
     assert.equal(s.result==='win',s.enemies.every(e=>!e.hp));
     assert.equal(s.result==='loss',s.team.every(p=>!p.hp));
     r.attempts++;
     if(s.result==='loss'&&policy<2)continue;
     assert.equal(s.result,'win',id+' '+mode+' '+group.join('/'));
     r.min=Math.min(r.min,s.commands);r.max=Math.max(r.max,s.commands);
     assert(G.award(g.p,id));assert.equal(G.award(g.p,id),null);
     assert.deepEqual(G.restore(g.p),g.p);
     r.wins++;r.policies[policy]++;
     break
   }
 }
 assert.equal(r.wins,n*(n-1)*(n-2));
 trials.push(r)
}
for(const k of ['turn','needle','build','Clock Post','Duet','bolt','tune','peal','refrain','phase'])assert(counts[k]>0,k);
// Use the real keyboard controller to change the formation before the
// first command, lose an unattended fight, retry and take the reward once.
const scope={window:{},BellBattle:Battle,BellPaint:()=>({}),BellHUD:()=>({}),
 BellScene:()=>({update(){},emit(){}})};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../encounter.js'),'utf8'),scope);
const keyboard=[];
for(const id of ids){
 const chapter=fits(id),p=party(chapter,chapter===3?[0,1,2]:[0,4,2]);
 const links=chapter===3?'Clock Post':'Duet',cash=p.coins,exits=[],wins=[];
 const api={mode:'active',voyage:chapter,grove:true,keys:new Set(),sound:{reset(){},cue(){},event(){}},
   bonuses:()=>G.bonuses(p),done:out=>exits.push(out.won),
   reward:k=>{wins.push(k);return G.award(p,k)}};
 const f=scope.window.SliceEncounter(api,id,false);
 assert(!f.locked());assert(G.swap(p,0));assert(G.train(p,chapter+1,1));
 f.refresh();
 assert.equal(f.state().heroes[0],chapter===3?'orrik':'vesper');
 f.key('Digit5');
 if(id!=='latch'){
   assert.equal(f.state().state,'target');
   f.key('KeyD');assert.equal(f.state().foe,1);
   f.key('KeyA');f.key('KeyE')
 }
 assert.equal(f.state().link,links);assert(f.locked());
 f.pause(true);const checkpoint=f.state();f.tick(12);
 assert.deepEqual(f.state(),checkpoint);f.pause(false);
 f.tick(200);assert.equal(f.state().state,'loss');
 f.key('KeyR');assert.equal(f.state().commands,0);
 assert.equal(f.state().bolts,0);assert.equal(f.state().tonics,4);
 assert.equal(f.state().links[0],1);assert.equal(p.coins,cash);
 api.mode='wait';f.tick(.05);
 for(let frame=0;frame<4000&&!wins.length;frame++){
   const s=f.state();
   if(s.state==='target')f.key('KeyE');
   if(s.state==='command')f.key(!s.commands?'Digit5':'KeyE');
   f.tick(.05)
 }
 assert.equal(f.state().state,'win',id);
 assert.deepEqual(wins,[id]);assert.deepEqual(exits,[]);
 assert.equal(p.coins,cash+f.state().reward.coins);
 f.tick(1.3);f.key('KeyE');f.key('KeyE');assert.deepEqual(exits,[true]);
 f.destroy();
 api.mode='active';
 const again=scope.window.SliceEncounter(api,id,false);
 again.key('Digit1');if(id!=='latch')again.key('KeyE');
 again.tick(200);assert.equal(again.state().state,'loss');
 again.key('KeyQ');assert.deepEqual(exits,[true,false]);assert.deepEqual(wins,[id]);
 again.destroy();
 keyboard.push({id,exits,wins,link:links,coins:p.coins-cash})
}
const configurations=trials.reduce((n,r)=>n+r.wins,0),attempts=trials.reduce((n,r)=>n+r.attempts,0);
console.log(JSON.stringify({configurations,attempts,trials,counts,keyboard},null,2))
