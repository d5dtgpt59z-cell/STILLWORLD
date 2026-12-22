'use strict';
// node tests/growth.cjs > notes/checks/growth.json
// Public training, gear and combat inputs only. Record the results of a
// fixed policy so the effects of training can be compared between builds.
const assert = require('node:assert/strict');
const {TrailGrowth:G} = require('../combat/growth.js');
const {BellBattle} = require('../combat/battle.js');
const [ATTACK,SPECIAL,GUARD,TONIC,LINK] = [0,1,2,3,4];
const heroes = [0,1,2], modes = ['wait','active'];
const rooms = ['bridge','mine','parasol','coffin','ray'];
const report = {rewards:[],repeatsBlocked:0,skillDecisions:0,gearChanges:0,
  openings:0,teamAttacks:0,partnerChecks:0,balance:[]};

const route = [
  ['parasol','eastWild0',30,3], ['coffin','eastWild1',30,4], ['ray','eastWild2',30,5],
  ['bridge','bridge',60,6], ['ray','northWild0',30,5], ['parasol','northWild1',30,3],
  ['mine','mine',55,7]
];
function replay(n=route.length){
  const p=G.restore();
  for(const [id,slot] of route.slice(0,n))assert(G.award(p,id,slot));
  return p
}
function rejectRepeat(p,id,slot){
  const original=structuredClone(p);
  assert.equal(G.award(p,id,slot),null);
  assert.deepEqual(p,original);report.repeatsBlocked++;
}
{
  const p=G.restore();
  assert.deepEqual(p.gear,[-1,-1,-1]);
  assert.deepEqual(p.bag,[0,1,2]);
  for(const [i,threshold] of [0,30,84,145,215].entries()){
    assert.equal(G.level(threshold),i+1);
    if(i)assert.equal(G.level(threshold-1),i);
  }
  for(const [id,slot,xp,item] of route){
    const old=p.xp,level=G.level(old+xp),cash=p.coins;
    const receipt=G.award(p,id,slot);
    assert.deepEqual(receipt,{xp,coins:p.coins-cash,old,total:old+xp,item,level,name:G.items[item][0],
      base:G.thresholds[level-1],next:G.thresholds[level]||0,up:level>G.level(old)});
    assert.equal(p.bag.at(-1),item);
    rejectRepeat(p,id,slot);
    report.rewards.push({slot,xp:p.xp,level,item:receipt.name});
  }
  assert.equal(p.xp,265);assert.equal(G.level(p.xp),5);
  const practice=G.restore();
  for(const id of rooms){assert(G.award(practice,id));rejectRepeat(practice,id)}
  assert.equal(practice.xp,205);
}

// Every reachable pair of branch depths, including leaves at the point cap.
const branches=[[0,2,4],[1,3,5]];
assert.deepEqual(G.trainingLevels,[1,4,9,15,22,30]);
for(const [j,threshold] of G.trainingLevels.entries()){
  const p=G.restore();
  p.xp=G.thresholds[threshold-1];
  assert.equal(G.points(p),j+1);
  assert.equal(G.nextPoint(p),G.trainingLevels[j+1]||null);
  if(j){p.xp--;assert.equal(G.points(p),j)}
}
for(const [index,chapter] of [1,3,5,9,12,16].entries()){
  const rank=index+1,checkpoint=G.restore();
  if(chapter>1){
    assert(G.beginChapter(checkpoint));assert(G.recruit(checkpoint));
    for(let n=3;n<=chapter;n++){
      assert(G.beginVoyage(checkpoint,n));if(n<7)assert(G.join(checkpoint,n+1));
      if(n===9)assert(G.recover(checkpoint,1))
    }
  }
  assert.equal(G.points(checkpoint),rank);
  for(const i of heroes)for(let l=0;l<=3;l++)for(let r=0;r<=3;r++){
    if(l+r>rank)continue;
    const depths=[l,r],owned=branches.flatMap((b,k)=>b.slice(0,depths[k]));
    for(const j of branches.flat()){
      const p=G.restore(checkpoint);
      for(const k of owned)assert(G.train(p,i,k));
      const old=p.skills[i],side=j%2,position=branches[side].indexOf(j);
      const learn=position===depths[side]&&l+r<rank;
      const refund=position===depths[side]-1;
      assert.equal(G.train(p,i,j),learn||refund);
      assert.equal(p.skills[i],learn||refund?old^(1<<j):old);
      assert.equal(G.spent(p.skills[i]),l+r+Number(learn)-Number(refund));
      for(const other of heroes)if(other!==i)assert.equal(p.skills[other],0);
      assert.deepEqual(G.restore(JSON.parse(JSON.stringify(p))),p);
      report.skillDecisions++;
    }
  }
}
function trained(choices,items=[]){
  // An old chapter I save reached level 5 before the new milestones.
  // Preserve all five previously earned points after a second reload.
  const old=replay();
  assert.equal(G.points(old),2);
  delete old.steps;
  const p=G.restore(old);
  assert.equal(G.points(p),5);assert.deepEqual(G.restore(p),p);
  for(const i of heroes){
    for(const j of choices)assert(G.train(p,i,j));
    if(items[i]!==undefined)assert(G.equip(p,i,p.bag.indexOf(items[i])));
  }
  return p
}
function battle(p,mode='wait',id='bridge'){
  return BellBattle(mode,undefined,id,G.bonuses(p))
}
function until(g,done){
  for(let frame=0;frame<120*80;frame++){
    if(done())return;
    g.tick(1/120)
  }
  assert.fail('Stalled '+g.s.id+' '+g.s.mode)
}
function command(g,i,index,target){
  until(g,g.canAct);
  assert.equal(g.s.actor,i);
  assert(g.choose(index,target));
}
{
  const p=replay();
  for(const [item,[hp,power,haste,guard]] of [
    [0,3,0,0],[12,0,0,0],[0,0,4,0],[0,0,0,15],
    [25,0,0,0],[0,6,0,0],[0,0,9,0],[15,5,0,0]
  ].entries())for(const i of heroes){
    assert(G.equip(p,i,p.bag.indexOf(item)));
    const g=battle(p),a=g.s.team[i],base=BellBattle.rules.party[i];
    assert.equal(a.max,base[1]+16+hp);assert.equal(a.hp,a.max);
    assert.equal(a.strength,base[3]+2+power);
    assert.equal(a.speed,base[2]/(1+haste/100));
    assert.equal(a.guardStart,(36+guard)/100);
    if(i===0){command(g,i,GUARD);assert.equal(a.time,a.guardStart)}
    assert(G.equip(p,i,-1));report.gearChanges+=2;
  }
  const lens=p.bag.indexOf(5),second=p.bag.lastIndexOf(5);
  assert.notEqual(lens,second);
  for(const [i,slot] of [[0,lens],[1,second],[2,0],[2,lens]]){
    assert(G.equip(p,i,slot));report.gearChanges++;
  }
  assert.deepEqual(p.gear,[0,second,lens]);
  assert.deepEqual(G.restore(JSON.parse(JSON.stringify(p))),p);
  assert(!G.equip(p,0,p.bag.length));
  const g=battle(trained([0,2,4],[5,6,2]));
  assert.deepEqual(g.s.team.map(a=>a.max),[266,191,186]);
  assert.deepEqual(g.s.team.map(a=>a.strength),[74,45,38]);
  g.s.team.forEach((p,i)=>assert(Math.abs(p.speed-[5.65,6.1/1.19,4.9/1.14][i])<1e-12));
}

// Resolve the same opening with and without the three signature upgrades.
for(const mode of modes)for(const learned of [false,true]){
  const p=learned?trained([0,2]):G.restore();
  for(const counter of [0,1])for(const redirect of [0,1]){
    const g=battle(p,mode),{s}=g;
    assert(!g.choose(LINK,0));
    command(g,0,counter);command(g,1,SPECIAL);
    until(g,g.canAct);
    assert.equal(s.boss.mark,learned?4:3);
    const survey=learned?38:23,venn=learned?60:58,pip=learned?38:36;
    assert.equal(s.boss.max-s.boss.hp,(counter?0:venn)+survey);
    command(g,2,redirect);
    until(g,()=>s.boss.turn===1);
    const returned=counter?(redirect?162:116)+(learned?12:0):redirect?64+(learned?20:0):0;
    assert.equal(s.boss.max-s.boss.hp,(counter?0:venn)+survey+1.5*((redirect?0:pip)+returned));
    assert.equal(s.relays,counter*redirect);
    report.openings++;
  }
}

// Cycle through both ranks of team attacks. A move costs only its leader's
// turn. Count consumption, damage, exposure and healing at the actual impact.
for(const mode of modes)for(const encore of [false,true]){
  const p=encore?trained([1,3,5]):G.restore();
  if(!encore)for(const i of heroes)assert(G.train(p,i,1));
  const g=battle(p,mode),{s}=g,attempts=[0,0,0],limit=encore?2:1;
  while(attempts.some(v=>v<limit)){
    until(g,g.canAct);
    const i=s.actor,leader=s.team[i],partner=s.team[(i+1)%3];
    if(attempts[i]===limit){assert(!g.choose(LINK));command(g,i,ATTACK);continue}
    const charge=partner.time,before=s.boss.hp,mark=s.boss.mark;
    const health=s.team.map(a=>a.hp);
    assert.equal(g.list()[LINK].link.with,partner.i);
    command(g,i,LINK,0);
    assert.equal(leader.time,encore?.25:0);
    assert.equal(leader.link.uses,limit-++attempts[i]);
    assert.equal(s.action.title,['Northbound','Star Mail','Round Trip'][i]);
    g.tick(.70);assert.equal(s.boss.hp,before);
    until(g,()=>s.action.hit);
    assert.equal(before-s.boss.hp,Math.round(([90,57,52][i]+(encore?2:0))*(mark?1.5:1)));
    assert.equal(s.boss.mark,i===1?Math.max(2,mark-1):Math.max(0,mark-1));
    assert.equal(partner.time,charge);
    for(const a of s.team)assert.equal(a.hp,Math.min(a.max,health[a.i]+(i===2?18:0)));
    report.teamAttacks++;
  }
  for(const i of heroes){
    assert(g.list(i)[LINK].disabled);
    assert.equal(battle(p,mode).s.team[i].link.uses,limit);
  }
  const mine=battle(p,mode,'mine');
  assert(!mine.choose(LINK));assert(!mine.choose(LINK,2));
  command(mine,0,LINK,1);
  until(mine,()=>mine.s.action.hit);
  assert.deepEqual(mine.s.enemies.map(a=>a.hp),[490,encore?43:45]);
  report.teamAttacks++;
}
// Let an Active Keeper knock out Venn. Pip cannot use Round Trip until
// Sable revives him. That failed attempt must leave the charge intact.
{
  const p=G.restore();assert(G.train(p,2,1));
  const g=battle(p,'active'),{s}=g;
  command(g,0,ATTACK);
  until(g,()=>!s.team[0].hp&&g.canAct());
  assert(g.cycle(2));assert(g.list()[LINK].disabled);assert(!g.choose(LINK));
  assert.equal(s.team[2].link.uses,1);report.partnerChecks++;
  assert(g.cycle(1));command(g,1,TONIC,0);
  command(g,2,LINK,0);until(g,()=>s.action.hit);
  assert.deepEqual(s.team.map(a=>a.hp),[123,25,30]);
  report.partnerChecks++;report.teamAttacks++;
}

// This is an instant-decision regression check, not a human difficulty
// estimate. Play at each display rate twice. A trained team leads with its
// learned moves and falls back to signature skills, then basic attacks.
function simulate(p,id,mode,fps){
  const {s,canAct,choose,list,tick,available}=battle(p,mode,id);
  let duos=0,steps=0;
  const events=[];
  while(!s.result&&steps++<fps*180){
    if(canAct()){
      const menu=list(),i=s.actor;
      const foe=s.enemies.filter(e=>e.hp).at(-1).i;
      const lowest=s.team.reduce((a,b)=>a.hp<b.hp?a:b);
      let move=ATTACK,target=foe;
      if(lowest.hp<60&&!menu[TONIC].disabled){move=TONIC;target=lowest.i}
      else if(menu[LINK]&&!menu[LINK].disabled){move=LINK;duos++}
      else if(!menu[SPECIAL].disabled&&(i!==1||available(SPECIAL).includes(foe)))move=SPECIAL;
      assert(choose(move,target));
      events.push([i,move,target,s.tonics,s.team.map(a=>a.hp),s.enemies.map(a=>a.hp)])
    }
    tick(1/fps)
  }
  assert(s.result,'Unfinished '+id+' '+mode+' '+fps);
  return {events,result:s.result,commands:s.commands,relays:s.relays,duos,best:s.best,party:s.team.map(a=>a.hp)}
}
const starter=G.restore();
for(const i of heroes)assert(G.train(starter,i,1));
const builds={untrained:G.restore(),firstLinks:starter,mastered:trained([0,1,2,3,5],[5,6,7])};
const rates=[30,60,120,144];
report.rates=rates;
report.activeVariations=[];
report.simulations=report.repeatChecks=report.rateChecks=0;
for(const [build,p] of Object.entries(builds))for(const mode of modes)for(const id of rooms){
  let reference;
  for(const fps of rates){
    const result=simulate(p,id,mode,fps);
    assert.deepEqual(simulate(p,id,mode,fps),result);
    report.simulations+=2;report.repeatChecks++;
    if(reference){
      if(mode==='wait')assert.deepEqual(result,reference,[build,id,mode,fps].join(' '));
      else{
        // In Active the next video frame may be on either side of a
        // warning or strike. Record that variation, check the outcome.
        assert.equal(result.result,reference.result);
        if(JSON.stringify(result)!==JSON.stringify(reference)){
          const {events,...totals}=result;
          report.activeVariations.push({build,id,fps,...totals})
        }
      }
      report.rateChecks++;
    }else reference=result
  }
  const {events,...totals}=reference;
  assert.equal(totals.result,'win',[build,id,mode].join(' '));
  assert.equal(totals.duos>0,build!=='untrained');
  report.balance.push({build,mode,id,...totals})
}
console.log(JSON.stringify(report,null,2));
