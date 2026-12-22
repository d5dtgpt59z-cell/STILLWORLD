// Chapter XV. Exercise the actual household controls on both routes.
'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const knocks=[];
const env={window:{GameScore:{knock:(delay=0)=>knocks.push(delay)}},ChapterLines:{},
  CrossingRooms:{7:{kitBoat:{},home:{}}},Crossings:{},MenuInk:()=>({})};
vm.runInNewContext(fs.readFileSync(require.resolve('../sequel/finale.js'),'utf8'),env);
const story=env.Crossings[15];
assert.match(env.ChapterLines.mRing,/P0 You give him one\./);
for(const witness of [true,false])for(const talk of [0,1]){
 const seen=[];
 let b={room:'measure'},game;
 const api={keys:new Set(),direction:k=>k==='KeyA'?-1:k==='KeyD'?1:0,ok:k=>k==='KeyE',
   live(){},checkpoint(){},fx(){},flag:k=>k==='witnessWire'&&witness,
   say(keys,done){for(const key of [keys].flat()){assert(env.ChapterLines[key]);seen.push(key)}done?.()},
   choose(label,items,done){done(talk)}};
 const journey=()=>({api,b,save:k=>b[k]=true,place:room=>b.room=room,open:k=>game.open(k)});
 const visit=k=>story.visit(k,journey());
 const load=()=>{
   b=JSON.parse(JSON.stringify(b));
   game=story.games(api,b,k=>story.solve(k,journey()))
 };
 assert.equal(story.point('circuit',b,{clears:{}}),false);
 load();knocks.length=0;visit('circuit');
 assert.equal(seen.includes('mWitness'),witness);
 const route=[0,2,1,2,1,0,0];
 for(const [i,expected] of route.entries()){
   if(i===2){
     game.key('KeyX');assert(!game.active());
     load();knocks.length=0;visit('circuit');
     assert.equal(b.lineIndex,2);assert.equal(seen.filter(k=>k==='mWitness').length,Number(witness))
   }
   if(i===6){
     assert.equal(b.room,'lastStep');visit('glass');visit('rope');
     assert.equal(b.waited,!talk);assert(seen.includes(talk?'mTalk':'mWait'));assert(seen.includes('mBoy'));
     assert.equal(knocks.shift(),0)
   }
   assert.deepEqual(knocks.splice(0),expected===1?[0]:[0,.39]);
   if(expected===1)game.key('KeyA');
   game.key('KeyE');assert(game.state().miss);
   assert.equal((b.millReplies||[]).length,i);
   game.key(expected===0?'KeyA':'KeyD');game.key('KeyE');
   assert.equal(b.millReplies.length,i+1)
 }
 assert(!game.active());assert(b.rope);
 visit('turn');visit('down');assert.equal(b.room,'blue');
 const flags=story.carry(b);assert(flags.locksBroken);
 assert.deepEqual(Array.from(flags.millReplies),route.map(n=>['stairs','wait','ferry'][n]));
}
console.log('Seven replies, declined requests, resume, both witness paths and both waits passed.');
