'use strict';
// Run with node tests/decisions.cjs. Exercise the keyboard controller with
// the real ATB clock, default party and no saved upgrades. The field stub
// starts a fixed encounter at contact. It never supplies battle decisions.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {BellBattle} = require(process.cwd()+'/combat/battle.js');
const {TrailGrowth} = require(process.cwd()+'/combat/growth.js');

const frame = 1/60;
const source = fs.readFileSync(path.join(__dirname,'encounter.js'),'utf8');
const silent = {reset(){},cue(){},event(){}};
const scope = {
  BellBattle, TrailGrowth, window:{},
  BellPaint:()=>({}), BellHUD:()=>({}),
  BellScene:()=>({update(){},emit(){}}),
  FieldScene:()=>({state:()=>({stride:0}),update:()=> 'battle'})
};
vm.runInNewContext(source,scope,{filename:'encounter.js'});

const deciding = s=>s.state==='command'||s.state==='target';
const ended = s=>s.state==='win'||s.state==='loss';
function until(fight,test) {
  for(let n=0;n<900;n++){
    const s=fight.state();
    if(test(s))return s;
    fight.tick(frame);
  }
  assert.fail('Missing expected state in '+fight.state().id);
}
function enter(id,mode){
  // Use the chapter's shortcut level and roster, with no earlier victories,
  // learned moves, preparation, purchases, or companion assistance.
  const chapter=BellBattle.rules.patrols[id]?.chapter||({grove:2,latch:3,echo:4,trawl:5,watch:6,escort:7})[id]||
    TrailGrowth.bosses.findIndex(rooms=>rooms.includes(id))+1||1;
  const p=TrailGrowth.restore();
  if(chapter>1){
    assert(TrailGrowth.beginChapter(p));assert(TrailGrowth.recruit(p));
    for(let n=3;n<=chapter;n++){
      assert(TrailGrowth.beginVoyage(p,n));
      if(n<7)assert(TrailGrowth.join(p,n+1));
      if(n===9)assert(TrailGrowth.recover(p,1))
    }
    if(chapter===8)p.reunited=true
  }
  assert.equal(TrailGrowth.level(p.xp),chapter*2-1);
  const api={mode,sound:silent,keys:new Set(),reduced:false,voyage:chapter,
    bonuses:()=>TrailGrowth.bonuses(p)};
  const fight=scope.window.SliceEncounter(api,id,false);
  const first=until(fight,deciding);
  assert.equal(first.actor,0);
  assert.equal(first.commands,0);
  return fight;
}

function profile(id,mode,delay,miss=-1){
  const fight=enter(id,mode);
  const inputs=[],actions=[];
  let left=0,interruptions=0;
  // Each visible menu, including target selection, has its own think time.
  // If an attack interrupts, the next interactive frame starts a new wait.
  for(let n=0;n<60*360;n++){
    const s=fight.state();
    if(ended(s)){
      const record={outcome:s.state,commands:s.commands,party:[...s.party],
        foes:[...s.enemies],relays:s.relays,best:s.best,interruptions};
      assert.equal(actions.length,s.commands);
      assert.equal(s.state==='win',s.enemies.every(hp=>hp===0));
      assert.equal(s.state==='loss',s.party.every(hp=>hp===0));
      return {record,inputs,actions};
    }
    let pending=deciding(s);
    if(!pending)left=0;
    else if(left++>=Math.round(delay/frame)){
      const key=s.state==='command'&&s.commands===miss?'Digit1':'KeyE';
      inputs.push([s.actor,s.command,s.foe,key]);
      fight.key(key);
      const after=fight.state();
      if(after.commands!==s.commands){
        assert.equal(after.commands,s.commands+1);
        actions.push([after.actionActor,after.action,after.actionFoe]);
      }
      pending=deciding(after);
      left=0;
    }
    fight.tick(frame);
    if(pending&&fight.state().actionActor===-1)interruptions++;
  }
  assert.fail('No result after 360 s for '+[id,mode,delay,miss].join('/'));
}

function relay(){
  const fight=enter('bridge','wait');
  for(const [actor,command] of ['counter','map','redirect'].entries()){
    const s=until(fight,deciding);
    assert.equal(s.actor,actor);
    assert.equal(s.command,command);
    fight.key('KeyE');
  }
  const s=until(fight,v=>v.relays>0);
  assert.equal(s.commands,3);
  assert.equal(s.best,243);
  assert.deepEqual([...s.party],[230,175,152]);
  return {commands:s.commands,damage:s.best,party:[...s.party]};
}

function mineTarget(){
  const fight=enter('mine','active');
  // Venn attacks Slagback. Sable selects Tinwhistle, then deliberately
  // waits for Shift Change instead of confirming the target immediately.
  fight.key('Digit1');
  if(fight.state().foe!==0)fight.key('KeyA');
  fight.key('KeyE');
  assert.equal(fight.state().actionFoe,0);
  const s=until(fight,deciding);
  assert.equal(s.actor,1);
  fight.key('Digit1');
  if(fight.state().foe!==1)fight.key('KeyD');
  const before=fight.state();
  assert.equal(before.state,'target');
  assert.equal(before.foe,1);
  const enemy=until(fight,t=>t.actionActor===-1);
  assert.equal(enemy.action,'shift');
  const after=until(fight,deciding);
  assert.equal(after.actor,before.actor);
  assert.equal(after.commands,1);
  assert.equal(after.state,'target','Active lost a valid target after Shift Change');
  assert.equal(after.foe,before.foe);
  assert.equal(after.command,before.command);
  fight.key('KeyE');
  const used=fight.state();
  assert.equal(used.commands,2);
  assert.equal(used.action,'attack');
  assert.equal(used.actionActor,1);
  assert.equal(used.actionFoe,1);
  return {interruption:enemy.action,actor:'Sable',target:after.names[after.foe],confirmed:true};
}

const report={fps:60,waitSeconds:[0,1,3],activeSeconds:[.5,1,1.5,2,2.5],
  relay:relay(),repeatedE:{},bridgeMisses:[],runs:0};
function decisions(id,miss=-1){
  const wait=report.waitSeconds.map(seconds=>profile(id,'wait',seconds,miss));
  // In Wait mode compare the actual key/target/command sequence, not just HP.
  for(const trial of wait.slice(1))assert.deepEqual(trial,wait[0]);
  const active=report.activeSeconds.map(seconds=>profile(id,'active',seconds,miss).record);
  report.runs+=wait.length+active.length;
  return {wait:wait[0].record,active};
}
for(const id of Object.keys(BellBattle.rules.rooms)){
  // A personal trial needs the quest hero and a recovered party at IX
  // or later. tests/quest-battle.cjs covers those actual starting parties.
  if(BellBattle.rules.quests[id])continue;
  const rows=decisions(id);
  if(id.startsWith('deep'))console.error(id, rows.wait.outcome,rows.wait.commands,rows.wait.party,rows.wait.foes,rows.active.map(x=>x.outcome[0]).join(''));
  report.repeatedE[id]=rows;
}
// Make one deliberate Attack substitution per run. Use E for every other
// choice, including legal skill fallbacks and target confirmation.
for(let n=0;n<10;n++){
  const sample=decisions('bridge',n);
  report.bridgeMisses.push({attackAt:n+1,...sample});
}
report.openingRecovery=report.bridgeMisses.slice(0,3).filter(r=>r.wait.outcome==='win').length;
report.mineTarget=mineTarget();
assert.equal(report.openingRecovery,3,'A single opening error led to a wipe in Wait');
console.log(JSON.stringify(report,null,2));
