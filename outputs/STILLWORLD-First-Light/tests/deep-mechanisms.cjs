'use strict';
// Exercise only the public input and save interface. Every reachable layout
// admits an undo path to an independently solved board, including jammed boats.
const assert=require('node:assert/strict');
global.window=global;
require('../dungeons/mechanisms.js');
const {DeepMechanism:build}=global;
const expected=[
 'WDDWDDWE','WWDDWDDWDE','DWDDWAWAAWDWE','WASDWDSDWASAWASAWASDWDSDWASE',
 'DDWAWAWDWDDWAWE','WDWDDWE','SSDWDWDSSDWWE','WDDSDWWSAAWWDDDE','WDWDWDWE',
 'WWDSSE','WDWDSSDE','WDSDSDWE','WWDWDWDDE','WWWDWWE'
];
const guideText=require('node:fs').readFileSync(require('node:path').resolve(__dirname,'../notes/Dungeon-mechanisms.md'),'utf8');
const printed=Array.from(guideText.matchAll(/`([WASDE ]+)`/g),m=>m[1].replaceAll(' ',''));
assert.deepEqual(printed,expected,'Puzzle guide and keyboard checks disagree');
let saves=0,solved=0,reloads=0,undo=0;
function run(chapter,path='',reduce=false){
 const diary={path},keys=new Set(['KeyS']);
 const api={reduced:reduce,keys,fx(){},ok:code=>code==='KeyE',live(t){
  assert(t.length&&!/undefined|NaN/.test(t),t)
 }};
 let wins=0;
 const device=build(api,chapter,diary,()=>{wins++;solved++},()=>{saves++});
 assert(!device.active()&&device.state()===null);
 device.open();assert(device.active()&&!keys.size);
 const press=k=>{device.key('Key'+k);device.tick(.16);return device.state()};
 const read=()=>{
   const {cursor,work,ready}=device.state();
   return JSON.stringify({cursor,work,ready})
 };
 return {press,read,diary,active:device.active,wins:()=>wins,state:device.state}
}
const puzzles=[];
for(let ch=2;ch<=15;ch++){
 const guide=expected[ch-2];
 assert.equal(build.answers[ch],guide);
 const start=run(ch).read();
 for(const bad of [undefined,0,'oops',[],null,{},'A'.repeat(4097)]){
    assert.equal(run(ch,bad).read(),start)
 }
 for(let k=0;k<guide.length;k++){
   let game=run(ch);
   for(const code of guide.slice(0,k))game.press(code);
   const before=game.read();
   game.press('X');
   assert(!game.active()&&game.wins()===0);
   game=run(ch,JSON.parse(JSON.stringify(game.diary)).path,true);
   assert.equal(game.read(),before);reloads++;
   for(const code of guide.slice(k))game.press(code);
   assert(!game.active()&&game.wins()===1);
   game.press('E');game.press('R');
   assert.equal(game.wins(),1)
 }
 const keyList='WASD';
 const queue=[''],seen=new Set([start]);
 let shortest=Infinity,solutions=0;
 for(let pos=0;pos<queue.length;pos++){
    const path=queue[pos],before=run(ch,path);
    const state=before.state();
    if(state.ready){
      shortest=Math.min(shortest,path.length+1);
      assert.equal(before.press('E'),null);assert.equal(before.wins(),1);solutions++
    }else {
      assert(before.press('E').msg);
      assert.equal(before.wins(),0)
    }
    for(const k of keyList){
      const b=run(ch,path);
      const saved=b.read(),out=b.press(k);
      if(out.msg){assert.equal(b.read(),saved);continue}
      const after=b.read();
      if(!seen.has(after)){
        seen.add(after);queue.push(b.diary.path);
        assert.equal(run(ch,b.diary.path).read(),after)
      }
      if(b.diary.path.endsWith(k)&&b.diary.path.length===path.length+1){
        b.press('Q');assert.equal(b.read(),saved);undo++
      }
      b.press('R');assert.equal(b.read(),start)
    }
    assert(seen.size<6000,'Unbounded board '+ch)
 }
 assert(solutions>0);assert(shortest<=guide.length);
 puzzles.push({chapter:ch,name:build.titles[ch],reachable:seen.size,solutions,shortest})
}
console.log(JSON.stringify({puzzles,saves,solved,reloads,undo,passed:true},null,2));
