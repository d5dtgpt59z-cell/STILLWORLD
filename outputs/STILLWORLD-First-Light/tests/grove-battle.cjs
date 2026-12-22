'use strict';
// Node-only tests. All combat state is produced by real commands and clock
// updates. Every formation below is reached by swapping with the reserve.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {TrailGrowth:G}=require('../combat/growth.js');
const {BellBattle:Battle}=require('../combat/battle.js');
const frame=1/60;
function party(trained=false){
  const p=G.restore();
  if(trained){
    assert(G.award(p,'bridge'));
    assert(G.award(p,'mine'))
  }
  G.beginChapter(p);G.recruit(p);
  if(trained){
    assert.equal(G.points(p),2);
    for(let i=0;i<4;i++){
      assert(G.train(p,i,0));assert(G.train(p,i,1));
      assert(!G.train(p,i,2),'Steady Feet and its equivalents unlock with a third point')
    }
    for(let i=0;i<3;i++)assert(G.buy(p,6));
    assert(G.buy(p,0,3));assert(G.buy(p,3,3))
  }
  return p
}
function* orders(p){
  const seen=new Set(),q=[p];
  while(q.length){
    const row=q.shift(),key=G.active(row).join('');
    if(seen.has(key))continue;
    seen.add(key);yield row;
    for(let i=0;i<3;i++){
      const next=G.restore(row);
      assert(G.swap(next,i));q.push(next)
    }
  }
  assert.equal(seen.size,24)
}
const tally={};
const add=k=>tally[k]=(tally[k]||0)+1;
function encounter(id,p,mode='wait'){
  const members=G.active(p),bonuses=G.bonuses(p);
  const events=[];
  const g=Battle(mode,(type,d,s)=>{
    if(type==='begin'){
      if(d.actor>=0){
        assert.equal(d.hero,members[d.actor]);
        if(d.link){
          assert.equal(members[d.link.with],G.links[d.hero].with);
          add(d.link.name)
        }
      }
      add(d.key)
    }
    if(type==='status')assert.equal(s.team[d.target]?.hero??-1,
      ({Split:3,Redirect:2,Counter:0})[d.label]??s.team[d.target]?.hero??-1);
    if(type==='block'){
      if(d.kind==='split')assert(members.includes(3)&&!s.split);
      if(d.kind==='relay')assert(members.includes(0)&&members.includes(2));
      add('block-'+d.kind)
    }
    if(type==='phase'){assert.equal(s.boss.phase,2);add('phase')}
    if(type==='response')add('return-'+d.title);
    events.push({type,...d,hp:s.team.map(a=>a.hp)})
  },id,bonuses);
  const {s}=g;
  assert.equal(s.tonics,p.stock+4);
  assert.equal(s.actor,0);assert.deepEqual(s.ready,[0]);
  for(const [slot,h] of members.entries()){
    const q=s.team[slot],stats=G.stats(p,h),row=Battle.rules.party[h];
    assert.equal(q.max,row[1]+stats.hp);
    assert.equal(q.strength,row[3]+stats.power);
    assert.equal(q.speed,row[2]/(1+stats.haste/100));
    assert.equal(q.skill,row[5]);
    assert.equal(q.name,row[0]);
    assert.equal(q.link?.with,stats.link?.with);
    assert.equal(q.time,Battle.rules.party[slot][4]);
  }
  return Object.assign(g,{events})
}
function until(g,pred){
  for(let i=0;i<60*25;i++){
    if(pred())return;
    g.tick(frame)
  }
  assert.fail('Stalled at '+JSON.stringify(g.s))
}
function play(g,command,target){
  until(g,g.canAct);
  assert(g.choose(command,target))
}
// A double intercepts Borrowed Time. If Pip has already committed a
// Redirect, the double waits for Nightfall and protects the weakest hero.
for(const redirect of [true,false]){
  const p=party();
  assert(G.swap(p,0));
  const g=encounter('warden',p);
  play(g,1);play(g,0);assert(g.s.split);
  play(g,redirect?1:0);
  until(g,()=>g.s.boss.turn===1);
  assert.equal(g.s.split,redirect);
  assert.equal(g.s.team[1].hp,g.s.team[1].max);
  const returned=g.events.find(e=>e.type==='damage'&&e.source===(redirect?2:0));
  assert.equal(returned.damage,redirect?69:83);
  if(redirect){
    while(g.s.boss.turn===1){
      if(g.canAct())play(g,0);
      g.tick(.1)
    }
    assert.equal(g.s.team[2].hp,g.s.team[2].max);
    assert(!g.s.split)
  }
}
// Guard has an intentional benefit on this particular attack. It leaves
// the Warden exposed for two separate hits.
{
  const g=encounter('warden',party());
  play(g,0);play(g,2);play(g,0);
  until(g,()=>g.s.boss.turn===1);
  assert.equal(g.s.team[1].hp,g.s.team[1].max-Math.ceil(69/4));
  assert.equal(g.s.boss.mark,2);
  assert(!g.events.some(e=>e.label==='Slowed'));
}
{
  const g=encounter('warden',party());
  play(g,0);play(g,0);play(g,0);
  until(g,()=>g.s.boss.turn===1);
  assert(g.events.some(e=>e.label==='Slowed'&&e.target===1));
  assert.equal(g.s.boss.mark,0)
}
// Split riposte plus Venn's counter on one party strike.
{
  const p=party();assert(G.swap(p,1));
  const g=encounter('warden',p);
  play(g,1);play(g,1);play(g,0);
  until(g,()=>g.s.boss.turn===1);
  for(let i=0;g.s.boss.turn===1;i++){
    assert(i<300);
    if(g.canAct())play(g,g.s.actor===1?1:0);
    g.tick(.1)
  }
  const both=g.events.find(e=>e.type==='response'&&e.saved>=0&&e.returnType==='counter');
  assert(both);assert.equal(both.saved,2);
  assert.deepEqual(g.s.team.map(h=>h.max-h.hp),[0,36,0]);
}
function act(g){
  const {team,actor,enemies}=g.s,p=team[actor],list=g.list();
  const weak=team.reduce((a,b)=>a.hp<=b.hp?a:b);
  const e=enemies.find(a=>a.hp);
  if(list[0].damage>=e.hp)return [0,e.i];
  if(weak.hp<65&&!list[3].disabled)return [3,weak.i];
  if(list[4]&&!list[4].disabled&&(!g.s.split||p.hero!==3))return [4,e.i];
  if(!list[1].disabled&&(p.hero!==1||!e.mark))return [1,p.hero===1?e.i:undefined];
  return [0,e.i]
}
const rows=[];
for(const trained of [false,true])for(const id of ['grove','warden'])for(const mode of ['wait','active']){
  let wins=0,losses=0,min=Infinity,max=0;
  for(const p of orders(party(trained))){
    const g=encounter(id,p,mode),s=g.s;
    let delay=0;
    for(let i=0;i<60*240&&!s.result;i++){
      if(g.canAct()){
        if(++delay>=18){assert(g.choose(...act(g)));delay=0}
      }else delay=0;
      g.tick(frame)
    }
    assert(s.result,'No outcome for '+membersOf(s));
    assert.equal(s.result==='win',s.enemies.every(e=>!e.hp));
    assert.equal(s.result==='loss',s.team.every(m=>!m.hp));
    if(s.result==='win')wins++;else losses++;
    min=Math.min(min,s.commands);max=Math.max(max,s.commands)
  }
  assert.equal(wins,24,'A party cannot clear '+id+' in '+mode+' mode');
  rows.push({id,mode,trained,wins,losses,min,max})
}
function membersOf(s){return s.team.map(p=>p.name).join(' / ')}
// Run the chapter controller with a silent, headless stage. This checks
// party changes before command one and the exact field return callbacks.
const scope={window:{},BellBattle:Battle,BellPaint:()=>({}),BellHUD:()=>({}),
    BellScene:()=>({emit(){},update(){}})};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../encounter.js'),'utf8'),scope);
const keyboard=[];
for(const id of ['grove','warden']){
  const p=party(true),rewards=[],exits=[];
  const api={
    mode:'wait',keys:new Set(),sound:{reset(){},cue(){},event(){}},
    bonuses:()=>G.bonuses(p),reward:name=>{rewards.push(name);return G.award(p,name)},done:out=>exits.push(out.won)
  };
  const f=scope.window.SliceEncounter(api,id,false);
  assert(!f.locked());
  assert(G.swap(p,0));f.refresh();
  assert.deepEqual([...f.state().heroes],['morrow','sable','pip']);
  assert.equal(f.state().tonics,7);
  f.key('Digit5');
  if(id==='grove'){
    assert.equal(f.state().state,'target');
    f.key('KeyD');assert.equal(f.state().foe,1);
    f.key('KeyA');f.key('KeyE')
  }
  assert.equal(f.state().link,'Night Bloom');assert(f.locked());
  f.tick(.78);assert(f.state().split);
  f.pause(true);const paused=JSON.stringify(f.state());f.tick(20);
  assert.equal(JSON.stringify(f.state()),paused);f.pause(false);
  for(let i=0;i<3000&&!f.state().reward;i++){
    if(['command','target'].includes(f.state().state))f.key('KeyE');
    f.tick(.1)
  }
  assert.equal(f.state().state,'win');
  assert.deepEqual(rewards,[id]);assert.deepEqual(exits,[]);
  const reward=f.state().reward;
  assert.equal(reward.coins,id==='grove'?40:60);
  assert.deepEqual(G.restore(p),p);
  f.tick(2);f.key('KeyE');f.key('KeyE');assert.deepEqual(exits,[true]);
  f.destroy();
  const defeat=scope.window.SliceEncounter(api,id,false);
  api.mode='active';
  for(const key of ['KeyR','KeyQ']){
    defeat.key('Digit1');
    if(id==='grove')defeat.key('KeyE');
    for(let i=0;i<20&&defeat.state().state!=='loss';i++)defeat.tick(15);
    assert.equal(defeat.state().state,'loss');
    defeat.tick(2);defeat.key(key);
    if(key==='KeyR'){
      assert.equal(defeat.state().commands,0);
      assert.equal(defeat.state().tonics,7)
    }
  }
  assert.deepEqual(rewards,[id]);assert.deepEqual(exits,[true,false]);
  defeat.destroy();keyboard.push({id,exits,rewards,coins:reward.coins})
}
for(const k of ['split','block-split','return-Briar return','return-Double counter','Night Bloom','Northbound','Star Mail','Round Trip','night','borrow','snuff','phase','tonic'])assert(tally[k]>0,k);
console.log(JSON.stringify({formations:24,battles:rows.reduce((n,r)=>n+r.wins+r.losses,0),rows,tally,keyboard},null,2))
