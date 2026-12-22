'use strict';
// node tests/mine.cjs • Use only player commands and the public clock.
const assert = require('node:assert/strict');
const {BellBattle} = require('../../../outputs/STILLWORLD-First-Light/combat/battle.js');
const [ATTACK, SKILL, GUARD] = [0, 1, 2];
const [SLAG, BAT] = [0, 1];

function mine(mode='wait') {
  const log = [];
  const g = BellBattle(mode, (event, a, s) => {
    log.push({event, ...a, meter:s.boss.time, time:s.elapsed});
    if (event==='begin' && a.actor===-1 && !a.intent.support)
      assert(s.team[a.intent.target].hp > 0, 'Enemy must target a living hero');
  }, 'mine');
  function play(cmd, target) {
    assert(g.s.commands < 40, 'Excessive command count');
    assert(g.choose(cmd, target));
    for (let n=0; n<2400 && !g.canAct() && !g.s.result; n++) g.tick(1/120);
    assert(g.canAct() || g.s.result, 'Stalled encounter');
  }
  function reject(cmd, target) {
    const before = JSON.stringify(g.s);
    assert.equal(g.choose(cmd, target), false);
    assert.equal(JSON.stringify(g.s), before);
  }
  return {...g, play, reject, log, moves:()=>log.filter(a=>a.event==='begin' && a.actor===-1)};
}

// The 58 + 23 + 54 opening silences Tinwhistle before it can help Slagback.
{
  const g = mine(), [slag, bat] = g.s.enemies;
  assert.deepEqual(g.available(ATTACK), [SLAG, BAT]);
  for (const t of [undefined, -1, 2, '1']) g.reject(ATTACK,t);
  g.play(ATTACK,BAT);
  assert.deepEqual(g.available(SKILL), [SLAG, BAT]);
  g.reject(SKILL);
  g.play(SKILL,BAT);
  assert.deepEqual([bat.hp,bat.mark,slag.mark], [54,3,0]);
  assert.deepEqual(g.available(SKILL,1), [SLAG]);
  g.play(ATTACK,BAT);
  assert.deepEqual([bat.hp,bat.mark,slag.hp], [0,0,490]);
  assert.deepEqual(g.moves().map(a=>a.key), ['coals']);
  assert.deepEqual(g.available(ATTACK), [SLAG]);
  g.reject(ATTACK,BAT);
  g.play(ATTACK);
  g.reject(SKILL,BAT);
}

// Defend the opening charge, then knock out Slagback during a pending Shift.
{
  const g = mine(), {s} = g, [slag, bat] = s.enemies;
  g.play(GUARD);
  g.play(ATTACK,SLAG);
  g.play(ATTACK,SLAG);
  const [shift, coals] = g.moves();
  const boosts = () => g.log.filter(a=>a.event==='status' && a.label==='Haste');
  assert.deepEqual([shift.key,coals.key], ['shift','coals']);
  assert(Math.abs(boosts()[0].meter - shift.meter - .38) < 1e-9);
  assert(coals.time < 3.1);
  assert.deepEqual([s.team[0].hp,s.team[0].guard,slag.mark], [212,false,2]);
  for (const damage of [87,65,36]) {
    const hp = slag.hp;
    g.play(ATTACK,SLAG);
    assert.equal(hp-slag.hp,damage);
  }
  assert.equal(slag.mark,0);
  while (slag.hp > s.team[s.actor].strength) g.play(ATTACK,SLAG);
  assert.equal(boosts()[1].meter,1, 'Haste is capped at one full gauge');
  assert.equal(bat.intent.key,'shift');
  const charge = bat.time;
  g.play(ATTACK,SLAG);
  assert(!s.result && !slag.hp && bat.time > charge);
  assert.deepEqual([s.intent.key,s.intent.foe,s.intent.support], ['shriek',BAT,false]);
  assert.deepEqual(g.available(ATTACK), [BAT]);
  g.reject(ATTACK,SLAG);
  while (!s.result) g.play(ATTACK);
  assert.equal(g.moves().at(-1).key,'shriek');
  assert.equal(boosts().length,2);
  assert.equal(s.result,'win');
}

// Support must leave Redirect armed. The next hostile move spends the relay.
{
  const g = mine();
  assert.deepEqual([g.s.intent.key,g.s.threat.key], ['shift','coals']);
  g.play(SKILL);
  g.play(SKILL,SLAG);
  g.play(SKILL);
  assert.deepEqual(g.moves().map(a=>a.key), ['shift','coals']);
  assert.deepEqual(g.s.enemies.map(e=>e.hp), [224,135]);
  assert.deepEqual(g.s.team.map(p=>p.hp), [230,175,152]);
  assert.deepEqual([g.s.relays,g.s.redirect,g.s.boss.mark], [1,false,2]);
}

// In Active, the surviving enemies must find another target after Venn falls.
{
  const g = mine('active');
  assert(g.choose(ATTACK,SLAG));
  g.tick(120);
  assert(g.moves().some(a=>a.key==='coals' && a.intent.target!==0));
  assert.equal(g.s.result,'loss');
}
console.log('Copper Lift checks passed for both knockout orders, support, Guard, targeting and defeat.');
