'use strict';
// Run with node tests/quest-battle.cjs. Use the real rules, growth and
// keyboard controller in one browser-like namespace. Only art/audio are stubs.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scope={
  BellPaint:()=>({}),BellHUD:()=>({}),
  BellScene:()=>({emit(){},update(){}})
};
scope.window=scope;
for(const name of ['combat/battle.js','combat/growth.js','combat/bell-entry.js','encounter.js']){
  const source=fs.readFileSync(path.join(__dirname,'..',name),'utf8');
  vm.runInNewContext(source,scope,{filename:name})
}
const {BellBattle:B,TrailGrowth:G,SliceEncounter}=scope;
const {quests,signatures,trialMoves,party}=B.rules;
const chapters=[9,9,9,10,11,11,12,13];
function start(i,chapter=chapters[i]){
  const p=G.restore();
  assert(G.beginChapter(p));assert(G.recruit(p));
  for(let n=3;n<=chapter;n++){
    assert(G.beginVoyage(p,n));
    if(n<7)assert(G.join(p,n+1));
    for(const hero of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]}[n]||[]))assert(G.recover(p,hero));
  }
  assert.equal(G.level(p.xp),chapter*2-1);
  assert(G.embark(p,i));
  p.quests[i].step=1; // on the last input of the field trial
  assert.equal(G.active(p)[0],i);
  return p
}
function run(i,mode,delay,chapter=chapters[i]){
  const id='vow'+i,p=start(i,chapter);
  const sound={reset(){},cue(){},event(){}};
  const api={mode,reduced:true,keys:new Set(),sound,voyage:chapter,
    bonuses:()=>G.bonuses(p),reward:id=>G.award(p,id)};
  const fight=SliceEncounter(api,id,false),seen=new Set();
  const first=fight.state();
  assert.equal(first.heroes[0],party[i][0].toLowerCase());
  assert.equal(first.quest,quests[id].name);
  assert.equal(first.commandName,i>=6?'Guard':party[i][6]);
  assert(!first.signatures.some(Boolean));
  let wait=0;
  for(let n=0;n<30*160;n++){
    const s=fight.state();
    seen.add(s.phase);
    if(s.state==='win'||s.state==='loss'){
      assert.equal(s.state,'win',id+' '+mode+' '+s.commands+' commands left '+s.enemies+' HP');
      assert.equal(seen.size,2);
      assert(s.reward?.quest);
      assert.equal(s.reward.name,G.weapons[i].name);
      assert.equal(s.reward.ability,signatures[i].name);
      assert.equal(s.reward.old,s.reward.total);
      assert.equal(G.award(p,id),null);
      const reloaded=G.restore(JSON.parse(JSON.stringify(p)));
      assert.equal(G.award(reloaded,id),null);
      assert(G.stats(reloaded,i).signature);
      return s.commands
    }
    if(s.state==='command'||s.state==='target'){
      if(wait++>=delay){fight.key('KeyE');wait=0}
    }else wait=0;
    fight.tick(1/30)
  }
  assert.fail('Timed out on '+id)
}
assert.equal(Object.keys(quests).length,8);
assert.equal(new Set(signatures.map(s=>s.name)).size,8);
assert.equal(new Set(Object.values(quests).map(s=>s.base)).size,8);
for(const [id,q] of Object.entries(quests)){
  assert(q.note&&q.tip&&q.line&&q.loss);
  assert.equal(q.chapter,chapters[q.hero]);
  for(const [key] of q.pattern)assert(trialMoves[key]?.[3]);
  const wait=run(q.hero,'wait',0);
  assert.equal(run(q.hero,'wait',36),wait);
  console.log(id,q.name,'wait',wait,'active',run(q.hero,'active',12),'late',run(q.hero,'wait',0,16))
}

// Resolve a single action on the exact 120 Hz clock. Pin only the initial
// gauges or wounds needed to isolate a particular counter or passive.
function check(i,signed=false,id='vow'+i){
  const p=start(i);
  if(signed)assert(G.award(p,'vow'+i).quest);
  const game=B('wait',()=>{},id,G.bonuses(p)),{s}=game;
  const [lead,second,third]=s.team,b=s.boss;
  second.time=third.time=.23;
  b.time=.69;
  const special=game.list()[1];
  assert.equal(special.key,party[i][5]);
  assert.equal(special.name,signed?signatures[i].name:party[i][6]);
  assert.equal(!!special.signature,signed);
  function resolve(){
    const a=s.action;
    for(let j=0;j<310&&s.action===a;j++)game.tick(1/120);
    assert.notEqual(s.action,a);
    return a
  }
  function cast(n=1){
    assert(game.choose(n));
    return resolve()
  }
  function foe(){
    b.time=.999;
    game.tick(1/120);
    assert.equal(s.action.actor,-1);
    return resolve()
  }
  return {s,b,lead,second,third,cast,foe}
}
function close(a,b){assert(Math.abs(a-b)<1e-8,a+' != '+b)}
for(const signed of [false,true]){
  {
    const {b,lead,cast,foe}=check(0,signed);
    cast();assert.equal(foe().returnType,'counter');
    assert.equal(b.mark,2);assert.equal(lead.hp,lead.max);
    assert(lead.time>(signed?.30:0)&&lead.time<(signed?.31:.01))
  }
  {
    const {b,cast}=check(1,signed);
    cast();close(b.time,signed?.39:.69);
    assert(b.mark>=3);
    const attack=check(1,signed);
    attack.b.mark=2;attack.cast(0);
    close(attack.b.time,.57);assert.equal(attack.b.mark,1)
  }
  {
    const {b,s,cast,foe}=check(2,signed);
    for(const ally of s.team)ally.hp-=37;
    cast();assert.equal(foe().returnType,'mail');
    for(const p of s.team)assert.equal(p.hp,p.max-(signed?13:37));
    assert(s.team[0].time>.25&&s.team[0].time<.26);
    assert(b.hp<b.max)
  }
  {
    const {b,s,cast,foe}=check(3,signed);
    s.team[1].ward=57;
    cast();assert.equal(s.team[1].ward,57);
    assert.equal(s.team[0].ward||0,signed?24:0);
    assert.equal(foe().returnType,'split');assert.equal(b.mark,1);
    const clean=check(3);clean.b.hp-=100;
    clean.cast(0);const hp=clean.b.hp;clean.foe();
    assert.equal(clean.b.hp,hp+60)
  }
  {
    const {b,s,cast,foe}=check(4,signed);
    cast();assert.equal(s.bolts,2);
    assert.equal(b.max-b.hp,signed?s.boltPower:0);
    close(b.time,signed?.49:.69);
    foe();close(b.time,.3);
    const guard=check(4);guard.second.guard=true;
    guard.cast(0);guard.foe();close(guard.b.time,0)
  }
  {
    const {b,s,lead,second,third,cast,foe}=check(5,signed);
    second.time=.90;
    cast();assert.equal(b.mark,2);close(b.time,.44);
    close(lead.time,signed?.16:0);close(third.time,signed?.39:.23);
    assert.equal(s.ready.includes(1),signed);
    const drain=check(5);drain.third.guard=true;
    drain.cast(0);drain.foe();
    assert(drain.second.time<.1&&drain.third.time>.23)
  }
  {
    const {b,lead,second,third,cast,foe}=check(6,signed);
    lead.hp-=72;second.hp-=54;third.hp-=12;
    cast();assert.equal(b.mark,2);
    assert.equal(second.hp,second.max-(signed?22:54));
    assert.equal(third.hp,third.max-(signed?0:12));
    const flood=check(6);
    flood.cast(0);flood.foe();
    assert.equal(flood.b.intent.key,'dredge');
    const weakest=flood.s.team.reduce((a,b)=>a.hp/a.max<=b.hp/b.max?a:b);
    assert.equal(flood.b.intent.target,weakest.i)
  }
  {
    const {s,b,cast}=check(7,signed);
    s.imprint={name:'Ink Blot',damage:97,key:'blot',area:false};
    const a=cast();
    assert.equal(b.mark,signed?2:3);
    assert.equal(b.max-b.hp,a.copy.damage+(signed?Math.round(Math.round(a.copy.damage/2)*1.5):0));
    const pair=check(7,signed,'mine');
    pair.s.imprint={name:'Carbon Paper',damage:40,key:'copies',area:true};
    const copy=pair.cast().copy.damage;
    for(const e of pair.s.enemies)assert.equal(e.max-e.hp,copy+(signed?Math.round(copy/2):0))
  }
}
console.log('All personal trials and signature effects passed.');
