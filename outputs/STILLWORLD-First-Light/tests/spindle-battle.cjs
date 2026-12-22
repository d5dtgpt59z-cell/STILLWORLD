// Build legal parties from the title shortcuts or with a few earlier
// victories. Check every possible lineup and both ATB modes in each room.
'use strict';
const {BellBattle:Battle}=require('../combat/battle.js');
const {TrailGrowth:G}=require('../combat/growth.js');
const assert=require('node:assert/strict');
const encounters={trawl:5,winch:5,watch:6,clerk:6,escort:7,governor:7};
const totals={},rows=[];
const count=name=>totals[name]=(totals[name]||0)+1;
function create(id,order,mode='wait',trained=false,equip=true){
 const chapter=encounters[id],p=G.restore();
 G.beginChapter(p);G.recruit(p);
 for(let n=3;n<=chapter;n++){
   assert(G.beginVoyage(p,n));if(n<7)assert(G.join(p,n+1))
 }
 for(const [i,who] of order.entries()){
   const old=G.active(p).indexOf(who);
   if(old===i)continue;
   if(old>=0)assert(G.swap(p,old));
   assert(G.swap(p,i,who))
 }
 assert.deepEqual(G.active(p),order);
 if(trained){
   for(const k of ['bridge','mine','warden','grove','latch','tidebell'])assert(G.award(p,k));
   for(const i of order)for(const j of [0,1,2])assert(G.train(p,i,j));
   if(equip){assert(G.buy(p,2*chapter+1,order[0]));assert(G.buy(p,2*chapter+2,order[1]));assert(G.buy(p,6))}
 }
 assert.deepEqual(G.restore(p),p);
 const events=[];
 const game=Battle(mode,(kind,d,s)=>{
   if(kind==='phase')count('phase');
   if(kind==='begin'){
     count(d.key);
     if(d.actor>=0)assert.equal(d.hero,order[d.actor]);
     if(d.link){
       assert.equal(order[d.link.with],G.links[d.hero].with);
       count(d.link.name)
     }
   }
   if(kind==='damage')assert(Number.isFinite(d.damage));
   if(kind==='heal')assert(d.amount>0&&s.team[d.target].hp<=s.team[d.target].max);
   events.push({kind,...d})
 },id,G.bonuses(p));
 return {...game,p,events}
}
function ready(g){
 for(let j=0;j<350&&!g.canAct()&&!g.s.result;j++)g.tick(.05);
 assert(g.canAct())
}
function play(g,key,who){ready(g);assert(g.choose(key,who))}
// A guarded hit remains useful to Hush. The next area hit replaces
// it, while haste from Latchwing leaves it unchanged.
for(const trained of [false,true]){
 const g=create('clerk',[7,5,6],'wait',trained,false);
 play(g,2);play(g,0);play(g,0);ready(g);
 const p=g.s.team[0];
 assert.equal(p.max-p.hp,16);assert.equal(g.s.imprint.damage,63);
 assert.equal(g.s.actor,0);assert.equal(g.s.enemies[0].mark,2);
 play(g,1);g.tick(.60);
 assert.equal(g.events.filter(e=>e.kind==='damage'&&e.target<0).at(-1).damage,Math.round((trained?78:63)*1.5));
 for(let i=0;i<15;i++){
   ready(g);
   if(g.s.imprint.area&&g.s.actor===0)break;
   play(g,0)
 }
 assert.equal(g.s.imprint.damage,28);assert.equal(g.s.imprint.area,true);
 assert.equal(g.list()[1].aim,'self');play(g,trained?4:1);
 assert(g.s.action.copy.area);assert.equal(g.s.action.copy.damage,trained?43:28);
 assert.equal(g.s.action.voices.length,1);
 const start=g.s.boss.hp;
 g.tick(.8);
 assert.equal(start-g.s.boss.hp,trained?43+p.strength+24:28)
}
for(const trained of [false,true]){
 const g=create('winch',[6,4,2],'wait',trained);
 play(g,0);play(g,0);play(g,0);ready(g);
 const ally=g.s.team[1];
 assert.equal(ally.max-ally.hp,76);assert.equal(g.s.actor,0);
 const before=g.s.boss.hp;
 play(g,1);assert.equal(g.s.action.repair,1);g.tick(.56);
 assert.equal(before-g.s.boss.hp,trained?60:44);assert.equal(ally.max-ally.hp,76-(trained?58:42));
 if(trained){
   while(!g.canAct()||g.s.actor!==0){ready(g);if(g.s.actor!==0)play(g,0)}
   const prev=g.s.team.map(q=>q.hp);
   play(g,4);g.tick(.8);
   for(const q of g.s.team)assert.equal(q.hp,Math.min(q.max,prev[q.i]+36))
 }
}
{
 const g=create('escort',[5,6,7]);
 for(let i=0;i<24;i++){
   ready(g);
   if(g.s.imprint.area&&g.s.actor===2)break;
   play(g,0,0)
 }
 assert.equal(g.s.imprint.name,'Roll Call');assert.equal(g.s.imprint.area,true);
 const prev=g.s.enemies.map(e=>e.hp);play(g,1);g.tick(.60);
 assert.deepEqual(g.s.enemies.map(e=>e.hp),prev.map(hp=>hp-28))
}
function tactic(g,policy){
 const s=g.s,actor=s.team[s.actor],commands=g.list(),hero=actor.hero;
 const foes=s.enemies.filter(e=>e.hp).sort((a,b)=>a.hp-b.hp),e=foes[0];
 const weak=s.team.reduce((a,b)=>a.hp<b.hp?a:b);
 if(e.hp<=actor.strength)return [0,e.i];
 if(weak.hp<=72&&!commands[3].disabled)return [3,weak.i];
 if(policy&&!commands[2].disabled&&s.threat?.target===s.actor&&['punch','halt','surge','march'].includes(s.threat.key))return [2];
 if(commands[4]&&!commands[4].disabled&&(hero!==4||!s.bolts))return [4,e.i];
 if(!commands[1].disabled){
   if(hero===6)return [1,e.i];
   if(hero===7)return s.imprint.area&&foes.length>1||s.imprint.damage>actor.strength?[1,e.i]:[0,e.i];
   if(hero===1)return e.mark?[0,e.i]:[1,e.i];
   if(hero!==5||policy===1||e.time>(policy===2?.26:.7)||!policy&&foes.length>1)return [1]
 }
 return [0,e.i]
}
for(const [id,chapter] of Object.entries(encounters))for(const mode of ['wait','active'])for(const trained of [false,true]){
 const n=chapter===5?7:8;
 const row={id,mode,trained,wins:0,policies:[0,0,0],min:Infinity,max:0};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)for(let k=0;k<n;k++){
   if(i===j||i===k||j===k)continue;
   for(let policy=0;policy<3;policy++){
     const g=create(id,[i,j,k],mode,trained),s=g.s;
     let delay=0;
     for(let frame=0;frame<4500&&!s.result;frame++){
       if(!g.canAct())delay=0;
       else if(++delay>=7){assert(g.choose(...tactic(g,policy)));delay=0}
       g.tick(.05)
     }
     assert(s.result);
     if(s.result==='loss'&&policy<2)continue;
     assert.equal(s.result,'win',[id,mode,trained,i,j,k].join('/'));
     assert(s.enemies.every(e=>!e.hp));
     assert(G.award(g.p,id));assert.equal(G.award(g.p,id),null);
     assert.deepEqual(G.restore(g.p),g.p);
     row.wins++;row.policies[policy]++;
     row.min=Math.min(row.min,s.commands);row.max=Math.max(row.max,s.commands);
     break
   }
 }
 assert.equal(row.wins,n*(n-1)*(n-2));rows.push(row)
}
for(const key of ['salvage','mimic','Flotsam','Shadow Play','surge','spume','punch','audit','edict','halt','phase'])assert(totals[key],key);
// Use the same key handling as a desktop chapter. A retry discards
// the copied attack and resets link uses without paying out twice.
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const scope={window:{},BellBattle:Battle,BellPaint:()=>({}),BellHUD:()=>({}),
 BellScene:()=>({update(){},emit(){}})};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../encounter.js'),'utf8'),scope);
const keyboard=[];
for(const [id,chapter] of Object.entries(encounters)){
 const order=chapter===5?[6,4,2]:[7,5,6];
 const {p}=create(id,order);
 assert(G.train(p,order[0],1));
 assert(G.train(p,order[1],0));assert(G.train(p,order[2],0));
 assert(G.buy(p,chapter*2+1,order[0]));
 if(chapter===7)assert(G.buy(p,14,order[1]));
 let pay=0;const before=p.coins,exits=[];
 const api={mode:'active',grove:true,voyage:chapter,keys:new Set(),sound:{reset(){},cue(){},event(){}},
   bonuses:()=>G.bonuses(p),done:out=>exits.push(out.won),
   reward:k=>{pay++;return G.award(p,k)}};
 const f=scope.window.SliceEncounter(api,id,false),link=G.links[order[0]].name;
 f.key('Digit5');if(f.state().state==='target')f.key('KeyE');
 assert.equal(f.state().link,link);
 f.pause(true);const snap=f.state();f.tick(12);
 assert.deepEqual(snap,f.state());f.pause(false);
 f.tick(240);assert.equal(f.state().state,'loss');
 f.key('KeyR');assert.equal(f.state().commands,0);
 assert.equal(f.state().links[0],1);assert.equal(p.coins,before);
 api.mode='wait';f.tick(.05);
 for(let n=0;n<4000&&!pay;n++){
   const s=f.state();
   assert(f.goal().length>0);
   if(s.state==='target'){
     if(s.foe===0&&s.enemies[1]>0)f.key('KeyD');
     f.key('KeyE')
   }else if(s.state==='command'){
     const hero=s.heroes[s.actor];
     if(!s.commands)f.key('Digit5');
     else if(s.tonics&&s.party.some(v=>v<=67))f.key('Digit4');
     else if(!s.disabled[1]&&(s.commands<6||['noll','hush','orrik'].includes(hero)||hero==='vesper'&&s.enemyTimes[0]>.24))f.key('Digit2');
     else f.key('Digit1')
   }
   f.tick(.05)
 }
 const result=f.state();
 assert.equal(result.state,'win',id);
 assert.equal(pay,1);assert.equal(p.coins,before+result.reward.coins);
 assert.deepEqual(G.restore(p),p);
 f.tick(1.3);f.key('KeyE');f.key('KeyE');
 assert.deepEqual(exits,[true]);assert.equal(pay,1);f.destroy();
 keyboard.push({id,link,commands:result.commands,party:result.party,coins:result.reward.coins})
}
const configurations=rows.reduce((sum,r)=>sum+r.wins,0);
const attempts=rows.reduce((sum,r)=>sum+r.policies[0]+2*r.policies[1]+3*r.policies[2],0);
console.log(JSON.stringify({configurations,attempts,rows,totals,keyboard},null,2));
