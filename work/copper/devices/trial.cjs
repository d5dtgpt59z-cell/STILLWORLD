const assert=require('node:assert/strict');
global.window=global;
require(require('node:path').resolve('copper/devices.js'));
const api={keys:new Set(),fx(){},ok:code=>['KeyE','Enter'].includes(code)};
const copy=x=>JSON.parse(JSON.stringify(x));
function setup(k,data={},down=false){
  const log=[],work=copy(data);
  const d=CopperDevice(api,work,(...xs)=>log.push(xs),()=>log.push('back'),()=>log.push('saved'));
  d.open(k,down);
  return {work,d,log,press(keys){
    for(const code of keys){
      d.key('Key'+code);d.tick(.016);
      const check=d.state();
      if(check){
        const shadow=CopperDevice(api,copy(work),()=>{},()=>{},()=>{});
        shadow.open(k,down);
        assert.deepEqual(shadow.state(),{...check,msg:''});
      }
    }
    return d.state();
  }};
}
const report={};
for(const [k,answer] of [['pump','WWWWDWWWE'],['rail','WDSDWE'],['rail','WDSDSE']]){
  const result=k==='pump'?['pump']:['rail',answer.endsWith('WE')?'trestle':'seam'];
  let m=setup(k);assert(m.press('E').msg);
  const orig=m.press('R');
  for(let j=0;j<answer.length;j++){
    const partial=m.press('R'+answer.slice(0,j));
    assert.equal(m.press('X'),null);
    assert.equal(m.log.at(-1),'back');
    m=setup(k,m.work);
    assert.deepEqual(m.d.state(),partial);
    assert.equal(m.press(answer.slice(j)),null);
    assert.deepEqual(m.log.at(-1),result);
    m.d.open(k);assert.deepEqual(m.press('R'),orig)
  }
  assert.equal(m.press(answer+'E'),null);
  assert.deepEqual(m.log.at(-1),result);
}
for(const k of ['rail','pump']){
  const blank=setup(k).d.state();
  for(const bad of [null,{},'0',false,{cursor:0,levels:[null,null,null]},{cursor:8,levels:[4,4,4]},{cursor:1,levels:[1,-10,2]},{cursor:0,levels:[9,1,2]},{cursor:0,levels:[8,3,0]}]){
    const d=setup(k,{[k]:bad});
    assert.deepEqual(d.d.state(),blank)
  }
  const key=({cursor,work})=>cursor+'/'+work;
  const queue=[{}],states=new Map(),exits=new Set(),sources=new Map();
  for(const w of queue){
    const x=setup(k,w).d.state(),p=key(x);
    if(states.has(p))continue;
    states.set(p,x);
    if(k==='pump'){
      assert(x.work.every(n=>Number.isInteger(n)&&n>=0&&n<=8));
      assert.equal(x.work.reduce((a,b)=>a+b,0),12)
    }
    for(const c of 'AWDS'){
      const m=setup(k,w),state=m.press(c),f=key(state);
      if(!sources.has(f))sources.set(f,new Set());
      sources.get(f).add(p);
      if(!states.has(f))queue.push(m.work)
    }
    const e=setup(k,w);
    if(!e.press('E')){
      exits.add(p);
      assert.deepEqual(e.log.at(-1),k==='pump'?['pump']:['rail',x.route])
    }
  }
  assert.equal(exits.size,k==='pump'?2:6);
  const done=new Set(exits);
  for(const id of done)for(const prev of sources.get(id))done.add(prev);
  assert.equal(done.size,states.size);
  report[k]={reachable:states.size,withExit:done.size,solved:exits.size}
}
console.log(JSON.stringify(report));
{
 const m=setup('rail',{},true);
 m.d.open('rail',true);
 assert(m.press('WDSDWE').msg.startsWith('Bridge out'));
 assert.equal(m.d.state().route,null);
 assert.equal(m.press('SE'),null);
 assert.deepEqual(m.log.at(-1),['rail','seam'])
}
