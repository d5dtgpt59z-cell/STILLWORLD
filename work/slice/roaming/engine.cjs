'use strict';
// Run with node tests/engine.cjs. Only public inputs drive the battle.
const assert = require('node:assert/strict');
const { BellBattle } = require('../../../outputs/STILLWORLD-First-Light/combat/battle.js');
const [ATTACK, SPECIAL, GUARD, TONIC] = [0, 1, 2, 3];
const frame = 1 / 60;
function fresh(mode = 'wait') {
  const log = [];
  const engine = BellBattle(mode, (type, a, s) => {
    log.push({type, ...a, at:s.elapsed, phase:s.boss.phase, hp:s.team.map(p => p.hp),
      turn:s.boss.turn, mark:s.boss.mark, time:s.team.map(p => p.time),
      incoming:{...s.intent}});
  });
  return {...engine, events:type => log.filter(e => e.type === type)};
}
function until(g, done) {
  for (let n = 0; n < 1200; n++) {
    if (done()) return;
    g.tick(frame);
  }
  assert.fail('Stalled battle: ' + JSON.stringify(g.s));
}
function play(g, actor, cmd, target) {
  until(g, g.canAct);
  assert.equal(g.s.actor, actor);
  assert.equal(g.choose(cmd, target), true);
  assert.equal(g.canAct(), false);
  assert.equal(g.choose(ATTACK), false);
  assert.equal(g.cycle(actor), false);
}
for (const mode of ['wait','active']) {
  const g = fresh(mode), initial = fresh(mode).s;
  g.tick(45);
  assert.deepEqual(g.s, initial, 'The first command starts the clock');
  assert.equal(g.cycle(1), false);
  assert.equal(g.choose(-1), false);
  assert.equal(g.choose(TONIC, 0), false);
  assert.deepEqual(g.s, initial);
  play(g, 0, ATTACK);
  g.tick(.3);
  assert.equal(g.s.elapsed, 0);
  assert.equal(g.s.boss.hp, initial.boss.max);
  until(g, g.canAct);
  assert.equal(g.s.actor, 1);
  if (mode === 'wait') {
    const snapshot = JSON.stringify(g.s);
    g.tick(30);
    assert.equal(JSON.stringify(g.s), snapshot, 'Wait mode must pause all gauges');
  } else {
    until(g, () => g.s.ready.length === 2);
    assert.deepEqual(g.s.ready, [1,2]);
    assert.equal(g.cycle(2), true);
    until(g, () => g.s.boss.turn === 1);
    assert.equal(g.s.actor, 2, 'Restore the selected hero after an enemy action');
    assert.equal(g.s.team[0].hp, 166);
    assert.equal(g.events('warning').length, 1);
    g.tick(90);
    assert.equal(g.s.result, 'loss', 'The Keeper can act through an open Active menu');
    assert.deepEqual(g.s.ready, []);
  }
}

// Check all eight permutations of attacks and character skills through the first hit.
for (const counter of [0,1]) for (const map of [0,1]) for (const redirect of [0,1]) {
  const g = fresh(), {s} = g;
  play(g, 0, counter);
  play(g, 1, map);
  play(g, 2, redirect);
  until(g, () => s.boss.turn === 1);
  const response = counter ? (redirect ? 162 : 116) : (redirect ? 64 : 0);
  const scale = map ? 1.5 : 1;
  const total = (counter ? 0 : 58) + (map ? 23 : 43) + (redirect ? 0 : 36 * scale) + response * scale;
  assert.equal(s.boss.max - s.boss.hp, total);
  assert.equal(s.boss.mark, map ? 3 - (1 - redirect) - Number(response > 0) : 0);
  assert.equal(s.team[0].hp, response ? 230 : 166);
  assert.equal(s.counters, counter);
  assert.equal(s.relays, counter * redirect);
  assert.equal(s.redirect, false);
  assert.equal(s.team[0].counter, false);
  assert.equal(g.events('response').length, Number(response > 0));
}
{
  const g = fresh(), {s} = g;
  play(g, 0, GUARD);
  assert.equal(s.team[0].time, .36);
  play(g, 1, ATTACK);
  assert.equal(g.list(0)[GUARD].disabled, true);
  play(g, 2, ATTACK);
  until(g, g.canAct);
  assert.equal(s.actor, 0);
  assert.equal(s.team[0].hp, 214);
  assert.equal(s.team[0].guard, false);
  assert.equal(g.choose(TONIC, 12), false);
  assert.equal(g.choose(TONIC, 1), false);
  assert.equal(g.choose(TONIC), false);
  play(g, 0, TONIC, 0);
  until(g, () => !s.action);
  assert.equal(g.events('heal')[0].amount, 16);
  assert.equal(s.team[0].hp, 230);
  assert.equal(s.tonics, 3);
}
function run(skills, mode = 'wait', fps = 60, delay = 0) {
  const g = fresh(mode), {s} = g;
  let wall = 0, thinking = 0;
  while (!s.result && wall < 200) {
    if (g.canAct()) {
      thinking += 1 / fps;
      if (thinking >= delay) {
        const p = s.team[s.actor], commands = g.list();
        const target = s.team.reduce((a,b) => a.hp <= b.hp ? a : b);
        const heal = skills.includes('T') && target.hp < 65 && !commands[TONIC].disabled;
        const special = skills.includes(p.name[0]) && !commands[SPECIAL].disabled;
        const choice = heal ? TONIC : special ? SPECIAL : ATTACK;
        assert.equal(g.choose(choice, choice === TONIC ? target.i : 0), true);
        thinking = 0;
      }
    }
    g.tick(1/fps);
    wall += 1/fps;
    for (const p of s.team) {
      assert(p.hp >= 0 && p.hp <= p.max);
      assert(p.time >= 0 && p.time <= 1);
      if (!p.hp) assert(!s.ready.includes(p.i));
    }
    assert(s.ready.length === new Set(s.ready).size);
    if (s.actor >= 0) assert(s.ready.includes(s.actor));
    assert(s.boss.mark >= 0 && s.boss.mark <= 3);
  }
  assert(s.result, 'Timeout');
  assert.equal(g.events('phase').length, 1);
  assert.equal(g.events('phase')[0].phase, 2);
  assert(g.events('begin').some(e => e.actor === -1 && e.phase === 2 && e.intent.delay < 3.9));
  assert.equal(g.events('end').length, 1);
  assert.equal(s.action, null);
  assert.equal(g.canAct(), false);
  assert.equal(g.choose(ATTACK), false);
  assert.equal(g.cycle(0), false);
  assert.deepEqual(s.ready, []);
  assert.equal(s.boss.hp === 0, s.result === 'win');
  assert.equal(s.team.every(p => p.hp === 0), s.result === 'loss');
  const report = {mode, skills: skills || 'Attack', fps, delay, result:s.result, commands:s.commands,
    hp:s.team.map(p => p.hp).join('/'), boss:s.boss.hp, best:s.best, relays:s.relays,
    counters:s.counters, tonics:s.tonics, elapsed:+s.elapsed.toFixed(1), seconds:+wall.toFixed(1)};
  g.tick(15);
  assert.equal(g.events('end').length, 1);
  assert(s.ending >= 14.99);
  const reset = fresh(mode).s;
  assert.deepEqual(reset.team.map(p => p.hp), [230,175,152]);
  assert.equal(reset.boss.hp, reset.boss.max);
  assert.equal(reset.tonics, 4);
  assert.deepEqual([reset.result,reset.started,reset.commands,reset.actor], [null,false,0,0]);
  return {report,g};
}
const attacks = run(''), combo = run('VSP'), survival = run('VSPT');
assert.equal(attacks.report.result, 'loss');
assert.equal(combo.report.result, 'win');
assert.equal(combo.report.best, 243);
assert(combo.report.relays > 0);
assert(combo.g.events('response').some(a => a.key === 'toll' && a.returnType === 'counter'));
assert(!combo.g.events('begin').some(a => a.key === 'redirect' && a.incoming.area));
assert(!combo.g.events('begin').some(a => a.key === 'map' && a.mark > 0));
assert.equal(survival.report.result, 'win');
assert(survival.g.s.team.every(p => p.hp > 0));
const revived = survival.g.events('heal').find(a => a.revived);
assert(revived, 'A fallen companion was revived');
assert.equal(revived.hp[revived.target], 105);
assert.equal(revived.time[revived.target], .52);
assert.equal(survival.report.tonics, 0);
assert.equal(survival.g.list(0)[TONIC].disabled, true);
for (const fps of [24,30,50,59,75,90,120,144,240]) {
  for (const reference of [combo, survival]) {
    const sample = run(reference.report.skills, 'wait', fps).report;
    assert.deepEqual({...sample, fps:60, seconds:reference.report.seconds}, reference.report);
    assert(Math.abs(sample.seconds - reference.report.seconds) < .6);
  }
}
const active = [0,.5,1,1.5,2,3].map(d => run('VSP', 'active', 60, d).report);
assert.equal(active[0].result, 'win');
assert.equal(active.at(-1).result, 'loss');
console.table([attacks.report,...['V','S','P','VS','VP','SP'].map(k => run(k).report),
  combo.report, survival.report, ...active]);
console.log('Engine checks passed. V, S and P use their own skill whenever available. T prioritizes a tonic below 65 HP.');
