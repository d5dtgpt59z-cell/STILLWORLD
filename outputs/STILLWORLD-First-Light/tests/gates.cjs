// node tests/gates.cjs [--json]
// Regression test for the field gates. Use real chapter code, maps, movement,
// objectives, interaction keys and receipts. Stand in for drawing, dialogue,
// puzzle screens and the ATB controller. Browser journeys play the fights.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {TrailGrowth: G} = require('../combat/growth.js');
const {BellBattle} = require('../combat/battle.js');
const no = () => {};
const view = () => ({});
const puzzle = () => {
  let opened;
  return {open: id => { opened=id }, active: () => !!opened, help: () => opened,
    state: () => ({opened})};
};
const w = {ChapterLines:{}, TrailGrowth:G, BellBattle,
  GroveScene:view, VoyageView:view, CrossingView:view, ReturnView:view, SequelView:view,
  GroveLocks:puzzle, VoyageGames:puzzle, CrossingGames:puzzle, ReturnGames:puzzle};
w.window = w;
for (const module of ['campaign','towns','roaming','grove/places','grove/walk','grove/chapter',
  'voyage/places','voyage/line','voyage/abbey','voyage/rest','crossing/rooms',
  'crossing/quay','crossing/city','crossing/spire','returns/pets','returns/round',
  'sequel/early','sequel/late','sequel/finale','voyage/chapter']) {
  const file = module+'.js';
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'), w, {filename:file});
}
// First action that requires a victory. Some gates start another puzzle,
// others advance a journal flag or finish the chapter.
const gates = {
  2:['gate','tide'], 3:['gauge','balance'], 4:['keys','organ'],
  5:['spool','splice'], 6:['roll'], 7:['wind','load'], 8:['station',null,'reply'],
  9:['survey'], 10:['families'], 11:['cylinder'], 12:['hose'],
  13:['archive',null,'finished'], 14:['blue',null,'finished'], 15:['circuit','relay']
};

// These late journals already hold the *next* puzzle flag. The end of the
// chapter must require victory even if there is no need to solve it again.
const departures = {
  2:['square','pier','news'], 3:['landing','farewell','roll'],
  4:['lens','glass','focus'], 5:['quay','coach','spliced'],
  6:['city','night','stamped'], 7:['red','westGate','letters'],
  8:['platform','train','reply'], 9:['saltmead','platform','survey'],
  10:['crossing','families','lamps'], 11:['pressure','rail','cylinder'],
  12:['cab','horn','steam'], 13:['scales','archive'],
  14:['threshold','blue'], 15:['blue','lantern','chair']
};

function party(n) {
  const p = G.restore();
  G.beginChapter(p);
  G.recruit(p);
  for (let k=3;k<=n;k++) {
    assert(G.beginVoyage(p,k));
    if (k<=6) assert(G.join(p,k+1));
    for (const hero of ({9:[1],10:[3],11:[4,5],12:[6],13:[7]})[k]||[]) assert(G.recover(p,hero));
  }
  if (n===8) p.reunited=true;
  return p;
}

function test(n) {
  const story = n===2 ? {boss:'warden',rooms:w.GrovePlaces}
    : n===3 ? w.SoundingLine : n===4 ? w.LongRest : w.Crossings[n];
  const {rooms,boss} = story;
  if (story.games) story.games = puzzle;
  const room = n===2 ? 'vault' : Object.keys(rooms).find(key=>rooms[key].mobs?.some(m=>m[0]===boss));
  const arena = rooms[room];
  const [id,lock,flag=id] = gates[n];
  const gate = arena.stops.find(s=>s[0]===id);
  const mob = n===2 ? ['warden',835,561] : arena.mobs.find(s=>s[0]===boss);
  const fresh = {room,arrived:true,vaultIntro:true,joined5:true,['seen_'+room]:true};
  const p = party(n);
  const at = ([,x,y]) => ({x,y});
  let sailed=0, fights=0, win=false;
  const api = {
    keys:new Set(), reduced:true, ok:k=>k==='KeyE', checkpoint:no, fx:no, tip:no,
    flag:()=>false, mark:no, live:no, music:{cue:no}, sail:()=>sailed++,
    say:(_,next)=>next?.(), choose:(_,choices,next)=>next(0),
    fight(q,done) {
      assert.equal(q.slot,boss);
      assert.equal(q.prepared,true,'Missing preparation on encounter');
      fights++;
      if (win) assert(G.award(p,q.kind,q.slot),'Victory must award the actual encounter');
      done(win);
    }
  };
  function load(save) {
    const copy=JSON.parse(JSON.stringify(save));
    const chapter = n===2 ? w.LanternGrove(api,p,7,copy) : w.Voyage(api,p,7,copy,n);
    chapter.begin();
    return chapter;
  }
  const visible = game=>game.state().monsters.some(q=>q.slot===boss);
  function gateCheck(save,allowed) {
    const game = load({...save,...at(gate)});
    assert.equal(visible(game),!allowed);
    if (!allowed) assert.equal(game.state().goal,boss);
    // The Archive removes the circuit prompt altogether until the win.
    if (!allowed && n===15) assert(!game.state().targets.some(t=>t[0]===id));
    else assert.equal(game.state().near,id);
    game.key('KeyE');
    const s=game.state();
    if (lock) assert.equal(s.opened,allowed ? lock : undefined);
    else assert.equal(!!s.progress[flag],allowed);
    assert.equal(s.room,room);
    if (!allowed) assert(!s.progress.completed && !s.progress.finished);
  }
  const [last,exit,requirement] = departures[n];
  const end = {...fresh,room:last,prepared:true};
  if (requirement) end[requirement]=true;
  function endCheck(allowed) {
    const stop = rooms[last].stops.find(q=>q[0]===exit);
    const game = load({...end,...at(stop)});
    assert.equal(game.state().near,exit);
    game.key('KeyE');
    assert.equal(game.state().state==='complete',allowed,'End-card guard');
    assert.equal(!!game.snapshot().completed,allowed);
  }
  const ready = {...fresh,prepared:true};
  gateCheck(ready,false);
  endCheck(false);

  // An old end card remains playable. No free win, XP or duplicate item.
  if (n>=9) {
    assert(G.grant(p,'peace'+n),'Missing old reward');
    assert.equal(G.grant(p,'prep'+n),false,'Paid twice for preparation');
  }
  const other = Object.keys(rooms).find(key=>key!==room);
  const finished = load({...fresh,room:other,finished:true,completed:true,quiet:true});
  assert.equal(finished.state().state,'complete');
  assert.equal(finished.room,other);
  finished.key('KeyE');
  assert.equal(sailed,1);
  const done = load({...fresh,completed:true,quiet:true});
  assert(!visible(done));
  assert(!p.clears[boss]);

  // Old saves may be across a one-way exit. Return to the arena, preserve
  // the preparation and clear stale footsteps from the other side.
  // Some players were already back at the exit when the old bypass
  // was retired. In II the returned flag used to point at the stairs.
  const {prepared,...legacyEnd} = end;
  if(n===2) Object.assign(legacyEnd,{returned:true,solved:true,ledger:true,shell:true});
  const lateSave=load({...legacyEnd,quiet:true});
  assert.equal(lateSave.room,room);
  assert.equal(lateSave.state().goal,boss,'Resumed objective must lead to the unfinished fight');
  assert(visible(lateSave));

  const partial=load({...fresh,room:other,quiet:true,x:0,y:0,dir:'W'});
  assert.equal(partial.room,room);
  assert(visible(partial));
  const migrated=partial.snapshot();
  assert(migrated.prepared && !Object.hasOwn(migrated,'quiet'));
  assert.deepEqual([migrated.x,migrated.y],Array.from(arena.spawn));
  gateCheck(migrated,false);
  const old=load({...fresh,quiet:true,...at(mob)});
  assert.equal(old.state().near,boss);
  const before=JSON.stringify(p);
  old.key('KeyE');
  assert.equal(fights,1);
  assert.equal(JSON.stringify(p),before,'Loss awarded a victory');
  assert(visible(old));
  gateCheck(old.snapshot(),false);

  // A retry must still be available. Only the real victory receipt opens
  // the protected interaction, including after reloading the checkpoint.
  win=true;
  old.key('KeyE');
  assert.equal(fights,2);
  assert.equal(p.clears[boss],boss);
  assert(!visible(old));
  assert.deepEqual(G.restore(JSON.parse(JSON.stringify(p))),p);
  gateCheck(old.snapshot(),true);
  endCheck(true);
  if(n===2) {
    const returning=load({...legacyEnd,room,quiet:true});
    assert.equal(returning.state().goal,'stairs','After the victory, direct the player back to town');
  }
  assert.equal(sailed,1);
  return {chapter:n,boss,room,gate:id,exit};
}

const report={passed:true,chapters:[],failures:[]};
for (let n=2;n<=15;n++) {
  try { report.chapters.push(test(n)) }
  catch(e) {
    report.failures.push({chapter:n,error:e.message});
    report.passed=false;
    console.error('Chapter '+n,e);
    process.exitCode=1;
  }
}
if (process.argv.includes('--json')) console.log(JSON.stringify(report,null,2));
else console.log('Guardian gates passed ('+report.chapters.length+'/14)',report.chapters.map(row=>row.boss).join(', '));
