'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const routes=require('../routes.json');
const noop=()=>{};
const w={TideActors:{stepDistance:()=>27},ChapterLines:{},TrailGrowth:{active:()=>[0,1,2]},MenuInk:()=>({}),BellBattle:{rules:{quests:Object.fromEntries(routes.map(q=>[q.id,{name:q.id}]))}},GroveScene:()=>({}),ReturnView:()=>({})};
w.window=w;
for(const name of ['campaign','assets','towns','grove/walk','grove/places','voyage/places','crossing/rooms','sequel/early','sequel/late','sequel/finale','sequel/morning','quests/places','quests/trials'])
 vm.runInNewContext(fs.readFileSync(name+'.js','utf8'),w,{filename:name+'.js'});
function execute(route,i,pace){
  let record={step:0},q,copy,complete=false,fought=false,exited=false;
  const api={keys:new Set(),step:noop,ok:k=>k==='KeyE',tip:noop,fx:noop,checkpoint(){copy=JSON.stringify(record)}};
  const enter=()=>q=w.QuestPlace(api,{},i,record,{solved(){record.step++;complete=true},fight(){fought=true},exit(){exited=true}});
  const tap=k=>{q.key('Key'+k.toUpperCase());q.tick(.05)};
  const go=id=>{
    const [x,y]=route[id];
    for(let j=0;j<11;j++){
      const {x:a,y:b}=q.state(),dx=x-a,dy=y-b;
      if(Math.max(Math.abs(dx),Math.abs(dy))<12)break;
      const dirs=[];
      if(Math.abs(dx)>=12)dirs.push(dx>0?'KeyD':'KeyA');
      if(Math.abs(dy)>=12)dirs.push(dy>0?'KeyS':'KeyW');
      const step=Math.min(...[dx,dy].map(Math.abs).filter(n=>n>=12)),n=Math.max(1,Math.round(step*Math.sqrt(dirs.length)/pace));
      if(pace>10)dirs.push('ShiftLeft');
      for(const k of dirs)api.keys.add(k);
      for(let z=0;z<n;z++)q.tick(.05);
      api.keys.clear();q.tick(.05);
      if(Math.hypot(a-q.state().x,b-q.state().y)<.1)break
    }
    const {x:a,y:b,near}=q.state();
    if(Math.max(Math.abs(x-a),Math.abs(y-b))>=12)throw Error([route.id,id,'stuck at',a,b,'wanted',x,y]);
    assert.equal(near,id==='boss'?route.id:id);
    tap('e')
  };
  enter();go('trail');go('tool');go('trial');assert(q.busy());
  const seq=route.answer;
  tap(seq[0]);tap('x');assert(!q.busy());const snap=JSON.stringify(record.map);
  record=JSON.parse(copy);enter();assert.equal(JSON.stringify(record.map),snap);tap('e');assert(q.busy());
  tap('r');for(let k of seq)tap(k);
  assert(complete,'missing solve '+JSON.stringify(q.state()));assert(!fought);
  record=JSON.parse(copy);enter();assert.equal(record.step,1);
  go('boss');assert(fought);
  go('exit');assert(exited);
  console.log('OK',route.id,pace)
}
for(const pace of [12.5,7.55])routes.forEach((q,i)=>{try{execute(q,i,pace)}catch(e){console.log(String(e));process.exitCode=1}})
