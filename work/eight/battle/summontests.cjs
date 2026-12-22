// Use the field team's actual two slots. Exercise the picker's keyboard
// semantics independently of the companion recruitment and bonding screens.
const tricks={nib:'fetch',purl:'rescue',loft:'pounce',sprig:'haste',cinder:'blaze',dew:'ward'};
const ids=Object.keys(tricks);
function enter({active='nib',mode='wait',room='postmaster',rank=1,evolved=false,solo=false}={}){
  const p=journey(!solo,false);
  const pets=ids.map(id=>({id,name:id[0].toUpperCase()+id.slice(1),trick:tricks[id],rank,evolved,art:id+(evolved?'Evo':'')}));
  const bonuses=()=>Object.assign(G.bonuses(p),{pets,pet:pets.find(q=>q.id===active)});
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
for(const rank of [1,2,3])for(const evolved of [false,true])for(const [j,id] of ids.entries()){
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
  const now=cast(fight),n=(evolved?2:1)*[rank,20+rank*10,15+rank*15,20+rank*15,13+rank*13,15+rank*15][j];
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
assert.deepEqual(Array.from(cast(pair).enemies),[298,328]);
const retry=enter();retry.key('Digit6');cast(retry);
for(let n=0;n<60;n++){
  if(until(retry,s=>s.state==='command'||s.state==='loss').state==='loss')break;
  retry.key('Digit1')
}
assert.equal(retry.state().state,'loss');retry.tick(1.2);retry.key('KeyR');
assert.equal(retry.state().tonics,4);assert(!retry.state().summon.used);
