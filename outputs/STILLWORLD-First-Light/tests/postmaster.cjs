// Run with node tests/postmaster.cjs. The walk-up tests drive the same
// encounter controls used by the chapter, including retry and ATB timing.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {BellBattle}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const shell={BellBattle,window:{},BellPaint:()=>({}),BellHUD:()=>({}),
  BellScene:()=>({emit(){},update(){}})};
vm.runInNewContext(fs.readFileSync(require.resolve('../encounter.js'),'utf8'),shell);
const {SliceEncounter}=shell.window;
function journey(reunited,trained){
  const p=G.restore();
  assert(G.beginChapter(p));assert(G.recruit(p));
  for(let n=3;n<=8;n++){
    assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1))
  }
  if(trained){
    for(const id of ['bridge','mine','grove','warden','latch','tidebell','governor'])assert(G.award(p,id));
    for(const i of [2,0])for(const j of [0,1,2])assert(G.train(p,i,j));
    assert(G.buy(p,15,2));assert(G.buy(p,16,0));assert(G.buy(p,6))
  }
  p.reunited=reunited;
  return G.restore(p)
}
const report={keyboard:0,summons:0,example:{}};
function walk(id,mode,trained,attackOnly=false){
  const side=id!=='parasol',expected=side?['pip','venn']:['pip'];
  const p=journey(side,trained),bonuses=()=>G.bonuses(p);
  const start=JSON.stringify(p);
  const sound={reset(){},cue(){},event(){}};
  const fight=SliceEncounter({keys:new Set(),sound,mode,voyage:8,bonuses},id,false);
  const first=fight.state();
  assert.deepEqual(Array.from(first.heroes),expected);
  assert.equal(first.tonics,4+(trained?1:0));
  assert.equal(first.links[0],+(side&&trained));
  const seen=new Set();
  let wait=0;
  for(let k=0;k<60*180;k++){
    const s=fight.state();
    assert.equal(s.party.length,expected.length);
    assert(s.ready.every(i=>i>=0&&i<s.party.length));
    if(s.action)seen.add(s.action);
    if(s.state==='win'||s.state==='loss'){
      assert.equal(s.state,attackOnly?'loss':'win');
      assert.equal(JSON.stringify(p),start,'fight changed saved inventory');
      if(id==='postmaster'&&!attackOnly){
        assert(seen.has('phase')&&seen.has('letters')&&seen.has('stamp'));
        assert.equal(s.phase,2);assert(s.relays>0)
      }
      assert.equal(s.pet,null);
      if(attackOnly){
        fight.tick(1.14);fight.key('KeyR');
        assert.equal(fight.state().commands,0);assert.equal(fight.state().tonics,first.tonics);
        assert.deepEqual(fight.state().party,first.party);
        assert.deepEqual(fight.state().pet,first.pet)
      }
      report.keyboard++;
      return {commands:s.commands,hp:s.party,relays:s.relays}
    }
    if(s.state!=='command')wait=0;
    else if(wait++>=(mode==='active'?60:0))fight.key(attackOnly?'Digit1':'KeyE');
    fight.tick(1/60)
  }
  assert.fail('No outcome for '+id)
}
for(const id of ['parasol','ray','postmaster']){
  for(const trained of [false,true])for(const mode of ['wait','active']){
    const run=walk(id,mode,trained);
    if(!trained&&mode==='wait')report.example[id]=run
  }
}
walk('postmaster','wait',false,true);
// Select and evolve companions through the checkpoint reader. Ascension
// is gated by Rank 3. Test each valid rank and its final evolved form.
const tricks={nib:'fetch',purl:'rescue',loft:'pounce',sprig:'haste',cinder:'blaze',dew:'ward'};
const ids=Object.keys(tricks);
function enter({active='nib',mode='wait',room='postmaster',rank=1,evolved=false,solo=false,trained=false}={}){
  const p=journey(!solo,trained);
  for(const id of ids){
    p.pets[id]={games:rank-1,found:false,evolved:false};
    if(evolved)assert(G.evolve(p,id))
  }
  p.companion=active;
  const restored=G.restore(p),bonuses=()=>G.bonuses(restored);
  assert.deepEqual(bonuses().pets.map(q=>q.id),ids);
  assert.equal(bonuses().pet.id,active);
  const sound={reset(){},cue(){},event(){}};
  return SliceEncounter({keys:new Set(),sound,mode,voyage:8,bonuses},room)
}
function until(fight,test){
  for(let j=0;j<2000;j++){
    if(test(fight.state()))return fight.state();
    fight.tick(1/60)
  }
  assert.fail('Turn did not settle')
}
function cast(fight){
  const prev=fight.state();
  assert.equal(prev.state,'summon');assert.equal(prev.summon.blocked,'');
  fight.key('KeyE');assert.equal(fight.state().action,'summon');
  fight.tick(1.07);assert.deepEqual(fight.state().party,prev.party);
  assert.deepEqual(fight.state().enemies,prev.enemies);
  const after=until(fight,s=>s.state!=='action');
  assert.equal(after.pet.used,true);assert.equal(after.commands,prev.commands);
  assert.equal(after.clock,prev.clock);
  assert.equal(after.actor,prev.actor);
  fight.key('Digit6');assert(!fight.state().summon.open);
  return after
}
for(const rank of [1,2,3])for(const evolved of (rank===3?[false,true]:[false]))for(const [j,id] of ids.entries()){
  const fight=enter({rank,evolved,room:id==='cinder'?'grove':'postmaster'});
  if(id==='purl'){
    fight.key('Digit6');fight.key('KeyD');fight.key('KeyE');
    assert(fight.state().summon.blocked);assert(!fight.state().summon.used);
    fight.key('KeyX');
    for(let n=0;n<2;n++){fight.key('Digit1');until(fight,s=>s.state==='command')}
    assert(fight.state().party[0]<fight.state().maxHP[0])
  }
  const before=fight.state();
  fight.key('Digit6');assert.equal(fight.state().summon.choice,'nib');
  for(let i=0;i<j;i++)fight.key('KeyD');
  assert.equal(fight.state().summon.choice,id);
  fight.tick(4);assert.deepEqual(fight.state().enemyTimes,before.enemyTimes);
  const now=cast(fight),m=evolved?2:1,n=[rank*m,(20+rank*10)*m,(15+rank*15)*m,
    Math.min(100,(20+rank*15)*m),(13+rank*13)*m,(15+rank*15)*m][j];
  assert.equal(BellBattle.companion(now.pet).amount,n);
  assert.equal(now.pet.id,id);assert.equal(now.pet.amount,n);
  if(id==='nib')assert.equal(now.tonics,before.tonics+n);
  if(id==='purl')before.maxHP.forEach((max,i)=>{
    assert.equal(now.party[i],Math.min(max,before.party[i]+Math.round(n*max/100)))
  });
  if(id==='loft'){
    assert.equal(now.enemies[0],before.enemies[0]-n);
    assert.equal(now.marks[0],evolved?2:0)
  }
  if(id==='sprig'){
    assert.equal(now.times[1],Math.min(1,before.times[1]+n/100));
    assert.deepEqual(Array.from(now.ready),[0,1])
  }
  if(id==='cinder')before.enemies.forEach((hp,i)=>assert.equal(now.enemies[i],hp-n));
  if(id==='dew'){
    assert.deepEqual(Array.from(now.wards),[n,n]);
    for(let i=0;i<2;i++){fight.key('Digit1');until(fight,s=>s.state==='command')}
    assert.equal(fight.state().party[0],before.party[0]-Math.max(0,63-n));
    assert.equal(fight.state().wards[0],Math.max(0,n-63))
  }
  report.summons++
}
// Active time runs while choosing. An enemy action takes priority and
// the picker returns to the selected companion when it completes.
const active=enter({mode:'active',active:'dew'});
active.key('Digit1');until(active,s=>s.state==='charging');
active.key('Digit6');assert.equal(active.state().summon.choice,'dew');
active.key('KeyD');assert.equal(active.state().summon.choice,'nib');
active.pause(true);active.tick(5);assert.equal(active.state().clock,0);
active.pause(false);assert.equal(active.state().state,'summon');
until(active,s=>s.action==='stamp');assert(!active.state().summon.open);
until(active,s=>s.state==='summon');assert.equal(active.state().summon.choice,'nib');
active.key('KeyX');assert.equal(active.state().state,'command');
assert(!active.state().pet.used);

const solo=enter({solo:true,room:'parasol',active:'sprig'});
solo.key('Digit6');solo.key('KeyE');assert(solo.state().summon.blocked);
solo.key('KeyX');solo.key('KeyE');until(solo,s=>s.state==='charging');
solo.key('Digit6');solo.tick(3);assert.equal(solo.state().clock,0);
assert.equal(cast(solo).times[0],.35);
const pair=enter({room:'grove',active:'loft'});
pair.key('Digit6');pair.key('KeyS');
assert.equal(pair.state().summon.foe,1);
assert.equal(pair.study().id,'coffin');
pair.pause(true);pair.refresh();pair.pause(false);
assert.equal(pair.state().summon.foe,1);
assert.deepEqual(Array.from(cast(pair).enemies),[298,328]);
const linked=enter({trained:true,rank:3,evolved:true});
linked.key('Digit6');linked.key('KeyE');
linked.tick(.82);linked.pause(true);
const frozen=linked.state().actionTime;linked.tick(2);
assert.equal(linked.state().actionTime,frozen);
linked.pause(false);until(linked,s=>s.state==='command');
assert.equal(linked.state().links[0],1);
linked.key('Digit5');assert.equal(linked.state().link,'Round Trip');
assert.equal(linked.state().links[0],0);
const retry=enter();retry.key('Digit6');cast(retry);
for(let n=0;n<60;n++){
  if(until(retry,s=>s.state==='command'||s.state==='loss').state==='loss')break;
  retry.key('Digit1')
}
assert.equal(retry.state().state,'loss');retry.tick(1.2);retry.key('KeyR');
assert.equal(retry.state().tonics,4);assert(!retry.state().summon.used);

for(const broken of [null,{}, {id:'loft',trick:'pounce',rank:0},
  {id:'nib',trick:'ward',rank:3},{id:'nib',trick:'fetch',rank:2,evolved:true}])assert.equal(BellBattle.companion(broken),null);
// Empty and partial legacy loadouts must still create the original three.
for(const size of [undefined,0,3,4,'1']){
  const legacy=Object.assign([{}],{fieldSize:size,pet:{id:'nib',trick:'fetch',rank:1}});
  const old=BellBattle('wait',()=>{},'parasol',legacy).s;
  assert.equal(old.team.length,3);assert.equal(old.boss.max,298);assert(!old.pet)
}
console.log(JSON.stringify(report,null,2));
