'use strict';
// Run with node tests/copper-battle.cjs. Only drawing and sound are stubs.
// Play the keyboard controller on the real ATB clock, with no combat cheats.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const {BellBattle} = require('../combat/battle.js');
const {TrailGrowth:G} = require('../combat/growth.js');
const scope = {BellBattle,window:{},BellPaint:()=>({}),BellHUD:()=>({}),
  BellScene:()=>({update(){},emit(){}})};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../encounter.js'),'utf8'),scope);
function enter(mode='wait',prepared=false,id='stoker'){
  const p=G.restore(),rewards=[],returns=[];
  G.openHarbor(p);G.joinPip(p);G.award(p,'bridge');G.progress(p,{joined:true});
  assert.equal(G.level(p.xp),3);
  const api={mode,keys:new Set(),sound:{reset(){},cue(){},event(){}},copper:true,
    bonuses:()=>Object.assign(G.bonuses(p),{prepared}),
    reward:kind=>{
      assert.equal(kind,id);
      const prize=G.award(p,id,id==='stoker'?id:id==='parasol'?'copperWild0':'copperWild1');
      rewards.push(prize);
      return prize
    },done:({won})=>returns.push(won)};
  const fight=scope.window.SliceEncounter(api,id);
  assert.deepEqual([...fight.state().heroes],['venn','sable','pip']);
  return {...fight,rewards,returns}
}
function until(f,test,decide){
  for(let n=0;n<60*150;n++){
    const s=f.state();
    if(test(s))return s;
    if(decide&&s.state==='command')f.key(decide(s));
    if(s.state==='target')f.key('KeyE');
    f.tick(1/60)
  }
  assert.fail('Timeout during '+f.state().intent+' / '+f.state().state)
}
const attack=()=> 'Digit1',confirm=()=> 'KeyE';
const result=s=>s.state==='win'||s.state==='loss';
const ready=s=>result(s)&&s.ending>1.1;
const cast=name=>s=>s.action===name;
const hit=name=>s=>s.action===name&&s.actionTime>.66;
const damage=(a,b)=>a.party.map((hp,i)=>hp-b.party[i]);
function cycle(venn,pip,blocked){
  const f=enter();
  const opening=s=>s.actor===0?venn:s.actor===1?'Digit2':pip;
  const first=until(f,cast('shovel'),opening);
  const contact=until(f,hit('shovel'));
  assert.equal(damage(first,contact)[0],!blocked?63:venn==='Digit3'?16:0);
  const windup=until(f,cast('backdraft'),s=>s.disabled[2]?'Digit1':'Digit3');
  assert.equal(windup.backfire,blocked);
  assert.equal(f.study().seen.stoker.target,blocked?'Stoker':'Party');
  assert.ok(windup.marks[0]>0);
  const burst=until(f,hit('backdraft'));
  assert.equal(windup.enemies[0]-burst.enemies[0],blocked?80:0);
  assert.deepEqual(burst.marks,windup.marks);
  if(blocked)assert.deepEqual(windup.party,burst.party);
  else assert.deepEqual(damage(windup,burst),[7,7,28]);
  const next=until(f,s=>s.intent==='shovel',attack);
  assert.equal(next.backfire,false);
  assert.equal(f.study().seen.stoker.target,'Sable');
}
cycle('Digit1','Digit1',false);
cycle('Digit3','Digit1',true);
cycle('Digit2','Digit1',true);
cycle('Digit1','Digit2',true);
cycle('Digit2','Digit2',true);

const fresh=enter(),primed=enter('wait',true);
assert.deepEqual(primed.state().times,fresh.state().times.map(v=>Math.min(1,v+.25)));
const unguarded=until(fresh,cast('backdraft'),attack);
assert.deepEqual(damage(unguarded,until(fresh,hit('backdraft'))),[28,28,28]);

const victories=[];
function clear(f,decide){
  const end=until(f,result,decide);
  assert.equal(end.state,'win');
  assert.equal(f.rewards.length,1);
  if(end.id==='stoker'){
    const {xp,coins,name}=end.reward;
    assert.deepEqual([xp,coins,name],[35,35,'Emberglass'])
  }
  f.key('KeyE');assert.deepEqual(f.returns,[]);
  until(f,ready);f.key('KeyE');f.key('KeyE');
  assert.deepEqual(f.returns,[true]);assert.equal(f.rewards.length,1);
  victories.push({id:end.id,mode:end.mode,commands:end.commands,hp:end.party})
}
clear(primed,confirm);
for(const mode of ['wait','active']){
  clear(enter(mode),confirm);
  clear(enter(mode),attack)
}
for(const id of ['parasol','coffin'])clear(enter('wait',false,id),confirm);
for(const retry of [true,false]){
  const f=enter('active',true),start=f.state();
  f.key('Digit1');
  assert.equal(until(f,ready).state,'loss');
  assert.deepEqual(f.rewards,[]);
  f.key(retry?'KeyR':'KeyQ');
  if(retry){
    const again=f.state();
    for(const key of ['party','times','enemies','intent','backfire','commands'])
      assert.deepEqual(again[key],start[key]);
    clear(f,confirm)
  }else assert.deepEqual(f.returns,[false])
}
console.log(JSON.stringify({cycles:5,victories,retries:true},null,2));
