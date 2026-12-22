// node tests/pacing.cjs [--json]
// Real combat clock. No editing HP, skipping animations, or guessing win rates.
// "Seconds" includes half a second per command and excludes travel and menus.
'use strict';
const assert=require('node:assert/strict');
const {BellBattle:Battle}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const extra={2:'grove',3:'latch',4:'echo',5:'trawl',6:'watch',7:'escort'};
const returns={9:[1],10:[3],11:[4,5],12:[6],13:[7]};
const roam=['parasol','ray','coffin'];
const latePatrols=[
 ['parasol','ray'],['parasol','ray'],['coffin','parasol'],['ray','coffin'],
 ['coffin','ray'],['parasol','coffin'],['ray','parasol'],['ray','coffin'],[]
];
const modes=['wait','active'];
const profiles=['start','trained','campaign','explorer'];
const bosses=n=>G.bosses[n-1];
const patrols=n=>n<8?roam:latePatrols[n-8];
const total=xs=>xs.reduce((a,b)=>a+b,0);

// Start and trained take the chapter shortcut. Campaign has all previous
// required victories. Explorer also clears side battles and traveling mobs.
// The latter two spend their wallet at this chapter's outfitter. Each
// snapshot is built independently, including every receipt and training cost.
function journey(chapter,profile='start',before=false){
 const p=G.restore();
 for(let n=1;n<=chapter;n++){
   if(n===2){assert(G.beginChapter(p));assert(G.recruit(p))}
   if(n>=3){
     assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1));
     if(!before||chapter!==n)for(const i of returns[n]||[])assert(G.recover(p,i))
   }
   if(n===chapter)break;
   if(profile==='campaign'||profile==='explorer')for(const id of bosses(n))assert(G.award(p,id));
   if(profile==='explorer'){
     if(extra[n])assert(G.award(p,extra[n]));
     if(G.deepLoot[n]){
       assert(G.takeDeep(p,n,0));assert(G.takeDeep(p,n,1));
       assert(G.award(p,G.deepLoot[n].kind))
     }
     const slots=n===1?['eastWild0','eastWild1','eastWild2','northWild0','northWild1']:
       n===2?[0,1,2,3].map(i=>'groveWild'+i):[0,1].map(i=>'voyageWild'+(2*(n-3)+i));
     for(const [i,id] of slots.entries()){
       const types=patrols(n);
       assert(G.award(p,types[i%types.length],id))
     }
     if(n===1){
       assert(G.award(p,'parasol','copperWild0'));assert(G.award(p,'coffin','copperWild1'));
       for(const id of ['purse','badge','spring'])assert(G.takeCopper(p,id))
     }
   }
 }
 if(chapter===8)p.reunited=!before;
 if(profile==='start'||profile==='trained')assert.equal(p.xp,G.thresholds[2*(chapter-1)]);
 const team=G.active(p);
 if(profile!=='start')for(const i of team){
   for(const j of [0,1,2,4,3,5].slice(0,G.points(p)))assert(G.train(p,i,j))
 }
 if(chapter>1&&(profile==='campaign'||profile==='explorer')){
   const rank=({power=0,hp=0,haste=0,guard=0})=>power+haste*.9+hp/6+guard/4;
   const kit=p.bag.map((id,i)=>({i,score:rank(G.items[id][3])})).sort((a,b)=>b.score-a.score);
   for(const [j,i] of team.entries())assert(G.equip(p,i,kit[j].i));
   for(const kind of ['weapon','armor']){
     const goods=G.catalog(p).filter(k=>G.wares[k].kind===kind);
     const choice=goods[Math.max(0,goods.length-(profile==='explorer'?1:3))];
     for(const i of team)if(!G.canBuy(p,choice,i))assert(G.buy(p,choice,i))
   }
 }
 assert.deepEqual(G.restore(p),p);
 return p
}

// Only information visible on the current turn. Focus the weakest enemy,
// finish with a basic attack, aim Survey at unmarked foes, and save tonics
// for party members in danger. Other policies trade damage for more Guard.
function decision(g,style,policy=0){
 const {team,enemies,actor,threat,redirect,imprint,boss,shield}=g.s,p=team[actor];
 const alive=enemies.filter(e=>e.hp);
 const target=style==='attack'?alive[0]:alive.sort((a,b)=>a.hp-b.hp)[0];
 const hit=[0,target.i],skill=[1,target.i];
 if(style==='attack')return hit;
 const menu=g.list(actor,target.i),use=i=>menu[i]&&!menu[i].disabled;
 if(target.hp<=menu[0].damage)return hit;
 const weakest=team.reduce((a,b)=>a.hp<=b.hp?a:b);
 const named=threat?.target===actor&&!(redirect||shield===actor||p.guard||p.counter);
 const heal=weakest.hp<=(policy>2?65:threat?.damage||65)&&!weakest.guard&&!weakest.counter;
 if(heal&&use(3)&&(!named||!weakest.hp))return [3,weakest.i];
 if(policy&&named&&use(2)&&['weigh','tug','shelter','deadbolt','recall','express','halt','borrow','auger'].includes(threat.key))return [2];
 if(policy>1&&threat?.area&&use(2)&&boss.time>=[0,0,.5,1,.2,.6,.85][policy])return [2];
 if(use(1)&&p.hero<=2&&(p.hero!==1||g.available(1).includes(target.i)))return skill;
 if(use(4))return [4,target.i];
 if(use(1)){
   if(p.hero===3||p.hero===4)return skill;
   if(p.hero===5&&boss.time>=.25)return skill;
   if(p.hero===6&&weakest.hp<weakest.max)return skill;
   if(p.hero===7&&(imprint.damage>p.strength||imprint.area&&alive.length>1))return skill
 }
 return hit
}
let runs=0;
function play(id,bonuses,{mode='wait',style='read',policy=0,delay=.5,fps=30,summon=false}={}){
 let turns=0,downs=0,guards=0,heals=0,links=0,phases=1,wait=0,frames=0;
 const g=Battle(mode,(key,d)=>{
   if(key==='begin'){
     if(d.actor===-1)turns++;
     if(d.key==='guard')guards++;
     if(d.key==='tonic')heals++;
     if(d.link)links++
   }
   if(key==='phase')phases++;
   if(key==='damage'&&d.target>=0&&d.down)downs++
 },id,bonuses),s=g.s;
 assert.equal(s.chapter,bonuses.chapter);
 assert.equal(s.tonicHP,105+5*Math.max(0,s.chapter-3));
 while(!s.result&&frames<fps*360){
   if(!g.canAct())wait=0;
   else if(wait++>=delay*fps){
     if(summon&&!s.pet.used&&!g.summonBlock(0))assert(g.summon(0));
     else assert(g.choose(...decision(g,style,policy)),id+' invalid choice');
     wait=0
   }
   frames++;g.tick(1/fps)
 }
 assert(s.result,id+' stalled');
 if(summon)assert(s.pet.used&&!g.summon(0));
 assert.equal(s.result==='win',s.enemies.every(e=>!e.hp));
 assert.equal(s.result==='loss',s.team.every(p=>!p.hp));
 runs++;
 return {outcome:s.result,commands:s.commands,seconds:Math.round(frames/fps),turns,downs,guards,heals,links,
   relays:s.relays,phases,hp:total(s.team.map(p=>p.hp)),max:total(s.team.map(p=>p.max))}
}
function won(r,key){assert.equal(r.outcome,'win',key);return r}

// Before the game clock starts, preparation only changes starting gauges.
// Cycling or summoning must never evict the other full gauge.
function prepared(id,p){
 const kit=G.bonuses(p),open=()=>Battle('wait',()=>{},id,kit);
 const normal=open();
 kit.prepared=true;
 const g=open(),s=g.s;
 assert.deepEqual(s.team.map(p=>p.time),[1,1,.72].slice(0,s.team.length));
 assert.deepEqual(s.ready,[0,1]);assert.equal(s.actor,0);
 assert.deepEqual(s.team.map(p=>p.speed),normal.s.team.map(p=>p.speed));
 assert.deepEqual(s.enemies,normal.s.enemies);
 assert(g.cycle(1));assert(g.choose(0,0));g.tick(1);
 assert.deepEqual(s.ready,[0]);assert.equal(s.actor,0);assert.equal(s.elapsed,0);
 assert(g.choose(0,0));g.tick(1);assert(!s.ready.length);
 assert.deepEqual(open().s.ready,[0,1]);
 const result=won(play(id,kit),'prepared '+id);
 assert.equal(G.bonuses(p).prepared,undefined);
 return result
}

assert.equal(G.bosses.length,16);
assert.deepEqual(bosses(16),[]);assert.deepEqual(patrols(16),[]);
const rows=[],journeyLevels=[],wild=[],reserves=[],pets=[];
for(let n=1;n<=16;n++){
 const party=Object.fromEntries(profiles.map(k=>[k,journey(n,k)]));
 const levels=Object.fromEntries(profiles.map(k=>[k,G.level(party[k].xp)]));
 assert(levels.explorer>=levels.campaign&&levels.campaign>=levels.start);
 journeyLevels.push({chapter:n,...levels});
 for(const id of bosses(n))for(const profile of profiles){
   const p=party[profile],kit=G.bonuses(p),tag=[n,id,profile].join('/');
   const attack=play(id,kit,{style:'attack'});
   const wait=won(play(id,kit),tag);
   const active=won(play(id,kit,{mode:'active'}),tag);
   assert(wait.commands<=38&&active.commands<=38,tag+' too long');
   if(n>=9&&profile==='start'){
     assert.equal(attack.outcome,'loss',tag+' no defense');
     assert.equal(wait.phases,n===15?3:2)
   }
   const setup=n<2?null:prepared(id,p);
   rows.push({n,id,profile,level:levels[profile],attack,wait,active,setup})
 }
 if(extra[n])won(play(extra[n],G.bonuses(party.start)),extra[n]);
 for(const id of patrols(n))for(const profile of ['start','explorer']){
   const early=id==='parasol'&&(n===8||n===9);
   const team=G.bonuses(early?journey(n,profile,true):party[profile]);
   const r=won(play(id,team),id+' '+n);
   const e=Battle('wait',()=>{},id,team).s.boss;
   assert(r.commands<=12);
   if(n===8&&early)assert.equal(e.max,149);
   if(n>9)assert(r.turns>0);
   wild.push({n,id,profile,hp:e.max,commands:r.commands,turns:r.turns})
 }
}

// Exhaust the ordered front lines available on the boss map. Chapter VIII
// instead has the one fixed two-person group checked above. If a formation
// fails the first policy, try guarding named attacks and incoming area hits
// at different gauge thresholds. No hero substitutions between attempts.
for(let n=2;n<=15;n++)if(n!==8)for(const mode of modes){
 const p=journey(n),id=bosses(n)[0],heroes=G.present(p),counts=Array(7).fill(0),moves=[];
 for(const i of heroes)for(const j of heroes)for(const k of heroes){
   if(i===j||i===k||j===k)continue;
   p.lineup=[i,j,k];
   const kit=G.bonuses(p);
   assert.deepEqual(kit.map(q=>q.hero),p.lineup);
   for(let policy=0;policy<counts.length;policy++){
     const r=play(id,kit,{policy,mode,delay:.35});
     if(r.outcome==='loss'&&policy<counts.length-1)continue;
     won(r,[id,mode,i,j,k].join('/'));counts[policy]++;moves.push(r.commands);
     break
   }
 }
 assert.equal(total(counts),heroes.length*(heroes.length-1)*(heroes.length-2));
 moves.sort((a,b)=>a-b);
 reserves.push({chapter:n,mode,parties:moves.length,counts,median:moves[Math.floor(moves.length/2)],max:moves.at(-1)})
}

// Repeat the same strategy search on optional dungeon pairs. The shortcut
// party has no purchased gear and only the XP earned from earlier story beats.
const pairs=[];
for(let n=2;n<=15;n++)for(const mode of modes){
 const id=G.deepLoot[n].kind,p=journey(n),heroes=G.present(p),moves=[];
 const before=[8,9].includes(n)?G.bonuses(journey(n,'start',true)):null;
 function verify(kit){
   for(let policy=0;policy<7;policy++){
     const r=play(id,kit,{mode,policy,delay:.35});
     if(r.outcome==='loss'&&policy<6)continue;
     won(r,[id,mode,kit.map(q=>q.hero)].join('/'));
     moves.push(r.commands);break
   }
 }
 if(before)verify(before);
 if(n===8)verify(G.bonuses(p));
 else for(const i of heroes)for(const j of heroes)for(const k of heroes){
   if(i===j||i===k||j===k)continue;
   p.lineup=[i,j,k];verify(G.bonuses(p))
 }
 assert.equal(moves.length,(before?1:0)+(n===8?1:heroes.length*(heroes.length-1)*(heroes.length-2)));
 moves.sort((a,b)=>a-b);
 const explorer=won(play(id,G.bonuses(journey(n,'explorer')),{mode}),id);
 pairs.push({chapter:n,mode,parties:moves.length,median:moves[Math.floor(moves.length/2)],max:moves.at(-1),explorer:explorer.commands})
}

// Check every companion with a full front line, including the optional
// ready queue. Cinder's evolved attack also drains every surviving gauge.
for(const id of ['nib','purl','loft','sprig','cinder','dew'])for(const evolved of [false,true]){
 const p=journey(15);
 p.pets[id]={games:evolved?2:0,found:false,evolved:false};p.companion=id;
 if(evolved)assert(G.evolve(p,id));
 const kit=G.bonuses(G.restore(p));
 kit.prepared=true;
 const r=won(play('archive',kit,{summon:true}),id);
 pets.push({id,evolved,commands:r.commands,heals:r.heals});
 if(id!=='cinder')continue;
 const g=Battle('wait',()=>{},'grove',kit),s=g.s;
 const old=s.enemies.map(e=>e.time);
 assert(g.cycle(1));assert(g.summon(0));g.tick(2.3);
 assert.deepEqual(s.ready,[1,0]);assert.equal(s.actor,1);assert.equal(s.commands,0);
 assert.equal(s.elapsed,0);assert(!g.summon(0));
 for(const e of s.enemies){
   assert.equal(e.max-e.hp,evolved?104:26);
   assert.equal(e.time,Math.max(0,old[e.i]-(evolved ? .25 : 0)))
 }
}
const late=rows.filter(v=>v.n>=9);
function sum(profile,key){
 return total(late.filter(v=>v.profile===profile).map(v=>v.wait[key]))
}
assert(sum('trained','commands')<sum('start','commands'));
assert(sum('campaign','commands')<sum('trained','commands'));
assert(sum('explorer','seconds')<sum('start','seconds'));
for(const id of roam){
 const early=Battle('wait',()=>{},id,G.bonuses(journey(1))).s.boss;
 const late=Battle('wait',()=>{},id,G.bonuses(journey(15))).s.boss;
 assert(late.max>early.max&&late.time>early.time&&late.intent.delay<early.intent.delay);
 assert.equal(late.intent.damage,early.intent.damage)
}
const gate=G.bonuses(journey(15));
for(const fps of [30,60,120]){
 const r=play('archive',gate,{fps});
 const {seconds,...a}=r,{seconds:ref,...b}=play('archive',gate);
 assert.deepEqual(a,b);assert(Math.abs(seconds-ref)<=2)
}
const report={runs,formations:total(reserves.map(r=>r.parties)),journeyLevels,rows,wild,reserves,pets,pairs,pairFormations:total(pairs.map(r=>r.parties))};
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else{
 console.table(rows.filter(r=>r.profile==='start').map(({n,id,level,attack,wait,active})=>({
    chapter:n,id,level,attackOnly:attack.outcome,commands:wait.commands,seconds:wait.seconds,
    activeCommands:active.commands,afterTraining:rows.find(r=>r.id===id&&r.profile==='trained').wait.commands,
    withPurchases:rows.find(r=>r.id===id&&r.profile==='campaign').wait.commands
 })));
 console.log(report.runs,'simulations including',report.formations,'ordered lineups and timing combinations.')
}
