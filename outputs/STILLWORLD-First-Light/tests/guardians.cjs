// Run with node tests/guardians.cjs. Exercises chapters IX through XV.
'use strict';
const assert=require('node:assert/strict');
const {BellBattle:Battle}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const encounters=['leviathan','briar','diver','conductor','bailiff','sentinel','archive'];
function journey(id,trained=false){
 const p=G.restore(),chapter=9+encounters.indexOf(id);
 assert(G.beginChapter(p));assert(G.recruit(p));
 for(let n=3;n<=chapter;n++){
   assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1));
   for(const i of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]})[n]||[])assert(G.recover(p,i))
 }
 if(trained){
   for(const k of ['bridge','mine','warden','grove','latch','tidebell','winch','clerk','governor','postmaster'])assert(G.award(p,k));
   for(const i of G.active(p))for(const j of [0,1,2])assert(G.train(p,i,j));
   assert(G.buy(p,15,0));assert(G.buy(p,16,2));assert(G.buy(p,6));
 }
 return G.restore(p)
}
// Try the default offense first, then guard single threats, then
// protect against party hits when the enemy approaches its next turn.
// No purchases, summons or training are needed for any lineup.
function tactic(g,policy){
 const s=g.s,actor=s.team[s.actor],commands=g.list(),hero=actor.hero,e=s.boss;
 const weak=s.team.reduce((a,b)=>a.hp<b.hp?a:b);
 if(e.hp<=actor.strength)return [0,e.i];
 const {guard,mend,area,haste}=policy;
 const protect=guard&&!commands[2].disabled&&s.threat.target===s.actor&&
   ['weigh','tug','shelter','deadbolt','recall','express'].includes(s.threat.key);
 if(weak.hp<=mend&&!commands[3].disabled&&(!protect||!weak.hp))return [3,weak.i];
 if(protect||s.threat.area&&e.time>=area&&!commands[2].disabled)return [2];
 if(!commands[1].disabled){
   if(hero===1||hero===6)return [1,e.i];
   if(hero===7)return s.imprint.damage>actor.strength?[1,e.i]:[0,e.i];
   if(hero!==5||e.time>haste)return [1]
 }
 return [0,e.i]
}
const policies=[
 {guard:false,mend:76,area:1,haste:.7},
 {guard:true,mend:76,area:1,haste:-1},
 {guard:true,mend:40,area:.6,haste:.24},
 {guard:true,mend:40,area:.4,haste:.5},
 {guard:true,mend:90,area:.6,haste:.24},
];
const rows=[];
for(const id of encounters)for(const mode of ['wait','active']){
 const p=journey(id),n=p.recovered.length;
 const row={id,mode,wins:0,policies:policies.map(()=>0),min:Infinity,max:0};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   if(i===j||i===k||j===k)continue;
   p.lineup=[i,j,k];
   assert.deepEqual(G.active(G.restore(p)),p.lineup);
   for(let policy=0;policy<policies.length;policy++){
     const g=Battle(mode,()=>{},id,G.bonuses(p)),s=g.s;
     let delay=0;
     for(let frame=0;frame<6000&&!s.result;frame++){
       if(!g.canAct())delay=0;
       else if(++delay>=7){assert(g.choose(...tactic(g,policies[policy])));delay=0}
       g.tick(.05)
     }
     assert(s.result);
     if(s.result==='loss'&&policy<policies.length-1)continue;
     assert.equal(s.result,'win',[id,mode,i,j,k].join('/'));
     row.wins++;row.policies[policy]++;
     row.min=Math.min(row.min,s.commands);row.max=Math.max(row.max,s.commands);
     break
   }
 }
 assert.equal(row.wins,n*(n-1)*(n-2));rows.push(row)
}

// Resolve the actual attack animation up to the impact tick. Check
// consequences before a later attack can spend a newly exposed hit.
function hit(id,key,defend=false,ward=false){
 const p=journey(id);
 if(ward){p.pets.dew={games:2,found:true,evolved:true};p.companion='dew'}
 const g=Battle('wait',()=>{},id,G.bonuses(p)),s=g.s,b=s.boss;
 if(ward)assert(g.summon(0));
 for(let k=0;k<60*30;k++){
   const a=s.action;
   if(a?.actor===-1&&a.key===key){
     const start={hp:b.hp,times:s.team.map(t=>t.time)};
     assert(!a.hit);
     g.tick(a.impact);
     assert(a.hit);
     return {...start,s,b,a}
   }
   if(g.canAct())assert(g.choose(defend&&s.actor===s.threat.target&&!g.list()[2].disabled?2:0));
   g.tick(1/60)
 }
 assert.fail(id+' never used '+key)
}
for(const [id,key] of [['leviathan','tug'],['archive','shelter']]){
 const {s,times}=hit(id,key);
 assert(Math.abs(times[0]-s.team[0].time-.35)<1e-6);
 for(const ward of [false,true]){
   const {b,s,times}=hit(id,key,true,ward);
   assert.equal(b.mark,2);assert.equal(s.team[0].time,times[0])
 }
}
for(const guarded of [false,true]){
 const {hp,b}=hit('briar','sap',guarded);
 assert.equal(b.hp,hp+(guarded?0:36));
 assert.equal(hit('conductor','express',guarded).b.time,guarded?0:.3);
 const {a,b:scales}=hit('bailiff','weigh',guarded);
 assert.equal(a.target,0);
 assert.equal(scales.mark,guarded?3:0);
 assert.equal(hit('sentinel','deadbolt',guarded).b.mark,guarded?3:0)
}
assert.equal(hit('bailiff','weigh',true,true).b.mark,3);
assert.equal(hit('sentinel','deadbolt',false,true).b.mark,3);
assert.equal(hit('diver','vent').b.mark,3);
assert.equal(hit('archive','roll').b.mark,2);
{
 const p=journey('bailiff');
 p.lineup=[2,4,1];
 const g=Battle('wait',()=>{},'bailiff',G.bonuses(p));
 assert.equal(g.s.intent.target,1,'Judgment must follow HP when the party switches')
}

// Attack through the thresholds using the ordinary ATB clock. Watch one
// exposed strike spend a conduit, then exercise both ways to block Stay.
for(const defend of ['guard','redirect','none']){
 const g=Battle('wait',()=>{},'archive',G.bonuses(journey('archive',true))),s=g.s,b=s.boss;
 for(const p of s.team)p.max=p.hp=2000; // Isolate the block responses from attrition.
 let slow=false,stay=false;
 for(let frame=0;frame<18000&&!stay;frame++){
   if(g.canAct()){
     const block=b.phase===3&&s.intent.name==='Stay';
     if(block&&defend==='guard'&&s.actor===s.intent.target&&!s.team[s.actor].guard)assert(g.choose(2));
     else if(block&&defend==='redirect'&&s.actor===2&&!s.redirect)assert(g.choose(1));
     else if(b.phase===2&&s.actor===1&&b.mark===0)assert(g.choose(1));
     else assert(g.choose(0))
   }
   const a=s.action,cast=b.time;
   const exposed=b.phase===2&&b.mark>0&&a?.key==='attack'&&!a.hit&&cast>.12;
   const last=b.phase===3&&a?.actor===-1&&a.intent.name==='Stay'&&!a.hit;
   if(last)s.team[0].ward=60;
   g.tick(1/60);
   if(exposed&&a.hit){
     assert(Math.abs(b.time-cast+.12)<1e-6);slow=true
   }
   if(last&&a.hit){
     assert.equal(s.team[0].ward,60);
     assert.deepEqual(s.team.slice(1).map(p=>p.ward||0),defend==='none'?[0,0]:[24,24],defend);
     stay=true
   }
 }
 assert(slow&&stay,JSON.stringify({defend,slow,stay,result:s.result,phase:b.phase}))
}

// Exercise the chapter keyboard adapter. The untrained run uses only E.
// The trained route retries after a wipe, summons Dew, then uses a team
// attack. Both paths must return to the field and pay the reward once.
const fs=require('node:fs'),vm=require('node:vm');
const shell={BrokenBell:{create:()=>null},BellBattle:Battle,window:{},BellPaint:()=>({}),BellHUD:()=>({}),
 BellScene:()=>({emit(){},update(){}})};
vm.runInNewContext(fs.readFileSync(require.resolve('../encounter.js'),'utf8'),shell);
const keyboard=[];
for(const id of encounters)for(const mode of ['wait','active'])for(const trained of [false,true]){
 const p=journey(id,trained),seen=new Set(),phases=new Set(),exits=[];
 if(trained){p.pets.dew={games:2,found:true,evolved:true};p.companion='dew'}
 let paid=0;
 const sound={reset(){},cue(){},event(evt,d){if(evt==='begin')seen.add(d.key)}};
 const api={mode,sound,voyage:p.voyage,keys:new Set(),bonuses:()=>G.bonuses(p),
   reward:k=>{paid++;return G.award(p,k)},done:v=>exits.push(v.won)};
 const f=shell.window.SliceEncounter(api,id);
 const initial=f.state();
 assert.deepEqual(initial.heroes,['venn','sable','pip']);
 assert.equal(f.study().id,id);assert.equal(f.study().seen[id].hp,Battle.rules.foes[id].hp);
 if(trained){
   f.key('Digit6');assert.equal(f.state().state,'summon');
   f.pause(true);const snap=f.state();f.tick(15);f.key('KeyE');
   assert.deepEqual(f.state(),snap);f.pause(false);f.key('KeyE');
   f.tick(2.4);assert.deepEqual(f.state().wards,[120,120,120]);
   f.key('Digit5');assert.equal(f.state().link,'Northbound');
   api.mode='active';f.tick(240);assert.equal(f.state().state,'loss');
   f.key('KeyR');assert.equal(paid,0);api.mode=mode;seen.clear();
   assert.deepEqual({...f.state(),time:0},{...initial});
   f.key('Digit6');f.key('KeyE')
 }
 let wait=0;
 for(let k=0;k<30*180&&!paid;k++){
   const s=f.state();
   phases.add(s.phase);
   if(s.state==='command'){
     if(wait++>=15)f.key(trained&&!s.commands?'Digit5':'KeyE')
   }else wait=0;
   if(s.state==='target')f.key('KeyE');
   if(s.state==='loss')break;
   f.tick(1/30)
 }
 const result=f.state();
 assert.equal(result.state,'win',[id,mode,trained].join('/'));
 assert.equal(paid,1);assert(result.reward?.coins>0);
 assert.deepEqual(Array.from(phases),id==='archive'?[1,2,3]:[1,2]);
 if(trained){assert(seen.has('summon'));assert.equal(result.pet.used,true)}
 else for(const [move] of Battle.rules.foes[id].pattern)assert(seen.has(move),id+' missed '+move);
 assert.deepEqual(G.restore(p),p);
 assert.equal(G.award(p,id),null);
 f.tick(1.3);f.key('KeyE');f.key('KeyE');
 assert.deepEqual(exits,[true]);assert.equal(paid,1);
 f.destroy();keyboard.push({id,mode,trained,commands:result.commands})
}
console.log(JSON.stringify({configurations:rows.reduce((n,r)=>n+r.wins,0),rows,keyboard},null,2));
