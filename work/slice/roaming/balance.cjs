'use strict';
// Run with node tests/balance.cjs or node tests/balance.cjs --json > results.json.
// These fixed decisions measure different approaches to the same enemies.
// They cannot estimate human win rates. Times run from the first menu to
// the result event, including player decisions, action staging and hit-stop.
// Only choose() and tick() change the battle. No HP edits or skipped animations.
const assert = require('node:assert/strict');
const {BellBattle} = require('../../../outputs/STILLWORLD-First-Light/combat/battle.js');
const [ATTACK, SPECIAL, GUARD, TONIC] = [0,1,2,3];

// Focus the front enemy unless "Bat" is selected. Skills use each hero's
// signature whenever legal on that target. "Read intent" adds situational
// guarding and finishes off weak targets. Healing takes priority below 65 HP.
const policies = {
  'Attack': {},
  'Attack + tonic': {heal:true},
  'Skills': {skills:true},
  'Skills + tonic': {skills:true, heal:true},
  'Read intent': {skills:true, heal:true, react:true}
};
const minePolicies = {
  ...policies,
  'Bat first': {bat:true},
  'Bat + skills': {bat:true, skills:true, heal:true},
  'Bat + intent': {bat:true, skills:true, heal:true, react:true}
};

function decide(g, policy) {
  const {team,enemies,actor,intent,threat,redirect} = g.s;
  const p = team[actor], commands = g.list();
  const can = i => !commands[i].disabled;
  const alive = enemies.filter(e => e.hp > 0);
  const enemy = policy.bat ? alive.at(-1) : alive[0];
  const attack = [ATTACK, enemy.i];
  // No forecast of future turns. Read only the current warning and HP.
  if (policy.react && enemy.hp <= p.strength) return attack;
  const lowest = team.reduce((a,b) => a.hp <= b.hp ? a : b);
  if (policy.heal && lowest.hp < 65 && can(TONIC)) return [TONIC, lowest.i];
  if (policy.react && threat) {
    // Take out Tinwhistle before Shift Change if it is the current priority.
    if (enemy.id === 'whistle' && intent.key === 'shift') {
      if (p.skill === 'map' && g.available(SPECIAL).includes(enemy.i)) return [SPECIAL, enemy.i];
      return attack;
    }
    if (threat.key === 'coals' && !redirect) {
      // Guarding Hot Coals exposes Slagback. Don't steal the hit with Redirect.
      if (threat.target === actor && can(GUARD)) return [GUARD];
      if (actor === 2 && team[threat.target].guard) return attack;
    }
    if (threat.area && actor !== 0 && can(GUARD)) return [GUARD];
  }
  if (policy.skills && can(SPECIAL)) {
    if (p.skill === 'map') {
      if (g.available(SPECIAL).includes(enemy.i)) return [SPECIAL, enemy.i];
    } else return [SPECIAL];
  }
  return attack;
}

function run(id, strategy, mode, seconds, fps) {
  const policy = (id === 'mine' ? minePolicies : policies)[strategy];
  const counts = {guards:0, heals:0, foes:0, shifts:0, downs:0};
  const g = BellBattle(mode, (type, a) => {
    if (type === 'damage' && a.target >= 0 && a.down) counts.downs++;
    if (type !== 'begin') return;
    if (a.actor === -1) counts.foes++;
    if (a.key === 'shift') counts.shifts++;
    if (a.key === 'guard') counts.guards++;
    if (a.key === 'tonic') counts.heals++;
  }, id);
  const s = g.s;
  assert.equal(s.enemies.length, id === 'mine' ? 2 : 1);
  let frames = 0, held = 0;
  const delayFrames = Math.ceil(seconds * fps);
  while (!s.result && frames < 360 * fps) {
    // Measure decision time only while the menu is open. In Active, a new
    // decision begins after an enemy interrupts, even for the same hero.
    if (!g.canAct()) held = 0;
    else if (held++ >= delayFrames) {
      const args = decide(g, policy);
      assert.equal(g.choose(...args), true,
        `${id} / ${strategy}: invalid choice ${args} for hero ${s.actor}`);
      held = 0;
    }
    g.tick(1/fps);
    frames++;
  }
  assert(s.result, `Stalled battle: ${id}, ${mode}, ${strategy}, ${seconds}s`);
  assert.equal(s.result === 'win', s.enemies.every(e => !e.hp));
  assert.equal(s.result === 'loss', s.team.every(p => !p.hp));
  return {
    id, strategy, mode, delay:seconds, fps, outcome:s.result,
    wallSec:+(frames/fps).toFixed(2), clockSec:+s.elapsed.toFixed(2),
    turns:s.commands, ...counts, relays:s.relays, best:s.best,
    party:s.team.map(p => p.hp).join('/'),
    enemy:s.enemies.map(e => e.hp).join('/')
  };
}

function comparison() {
  const samples = [];
  for (const id of ['bridge','mine']) {
    const options = id === 'mine' ? minePolicies : policies;
    for (const name of Object.keys(options)) {
      for (const mode of ['wait','active']) {
        for (const seconds of mode === 'wait' ? [0,1,3] : [0,.5,1,1.5,2]) {
          for (const fps of [30,60,120,144]) samples.push(run(id,name,mode,seconds,fps));
        }
      }
    }
  }
  return samples;
}

function summarize(samples) {
  // Compare endpoint decisions, not fractional timings. Active inputs can
  // straddle a deadline at a different render rate. Surface that explicitly.
  const groups = new Map();
  for (const row of samples) {
    const {id,strategy,mode,delay,fps,wallSec,clockSec,...rest} = row;
    const key = [id,strategy,mode,mode === 'wait' ? '*' : delay].join('/');
    if (!groups.has(key)) groups.set(key,{endpoints:new Set(), outcomes:new Set()});
    const group = groups.get(key);
    group.endpoints.add(JSON.stringify(rest));
    group.outcomes.add(rest.outcome);
  }
  const variations = [...groups].filter(([,g]) => g.endpoints.size > 1).map(([k]) => k);
  const outcomeChanges = variations.filter(k => groups.get(k).outcomes.size > 1);
  return {runs:samples.length, variations, outcomeChanges, samples};
}

if (require.main === module) {
  const report = summarize(comparison());
  if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
  else {
    console.log('Wait with 1 s per command at 60 fps');
    console.table(report.samples.filter(v => v.mode === 'wait' && v.delay === 1 && v.fps === 60));
    console.log('Active at 60 fps, varied time per uninterrupted decision');
    console.table(report.samples.filter(v =>
      v.mode === 'active' && v.fps === 60 &&
      (v.strategy === 'Skills + tonic' || v.strategy === (v.id === 'mine' ? 'Bat + intent' : 'Read intent'))));
    console.log(report.runs, 'runs across 30, 60, 120 and 144 fps.');
    console.log('Endpoint variations across frame rates or Wait delays:',report.variations);
    console.log('Win/loss changes across frame rates or Wait delays:',report.outcomeChanges);
  }
  assert(!report.variations.some(k => k.includes('/wait/')), 'Wait outcome changed with speed or delay');
}
module.exports = {run,comparison,summarize};
